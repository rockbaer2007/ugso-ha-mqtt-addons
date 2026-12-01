export const stateToolTypes = ['ha_js_action_wait', 'ha_js_wait_result', 'ha_js_binary_status',
  'ha_js_binary_branch', 'ha_js_state_for', 'ha_js_threshold', 'ha_js_debounce', 'ha_js_throttle', 'ha_js_cancel_gate'];

export function registerStateTools(B, generator, language, entityField, jsTypes, catalog, known) {
  const tr = (de, en, fr) => ({de, en, fr})[language()] ?? en;
  const id = (block, field = 'ENTITY') => {
    const value = block.getFieldValue(field);
    if (typeof value !== 'string' || !/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(value)) throw Error('Invalid entity ID');
    return JSON.stringify(value);
  };
  const seconds = (block, field, positive = true) => {
    const value = Number(block.getFieldValue(field));
    if (!Number.isFinite(value) || value < (positive ? 0.001 : 0) || value > 86400) throw Error('Invalid seconds');
    return Math.round(value * 1000);
  };
  const state = block => {
    const value = block.getFieldValue('STATE');
    if (typeof value !== 'string' || !value || value.length > 255) throw Error('Invalid state');
    return JSON.stringify(value);
  };
  const named = block => {
    const name = block.getFieldValue('NAME');
    if (typeof name !== 'string' || !name.trim() || name.length > 128) throw Error('Invalid gate name');
    return JSON.stringify(name);
  };
  const field = (block, name = 'ENTITY') => B.fieldRegistry.fromJson({...entityField('switch.demo'), name});
  const statement = block => { block.setPreviousStatement(true); block.setNextStatement(true); };
  const root = (block, label, colour = '#a25b7e') => {
    block.appendDummyInput('TITLE').appendField(label);
    block.appendDummyInput('ENTITY_ROW').appendField(field(block), 'ENTITY');
    block.setColour(colour); block.setInputsInline(false);
  };
  const actions = [
    ...['switch', 'light', 'fan', 'input_boolean'].flatMap(domain => ['turn_on', 'turn_off', 'toggle'].map(service => domain + '.' + service)),
    'input_number.set_value', 'input_text.set_value', 'input_select.select_option', 'button.press', 'input_button.press',
    'script.turn_on', 'script.turn_off', 'automation.turn_on', 'automation.turn_off', 'automation.trigger',
  ];
  B.Blocks.ha_js_action_wait = {init() {
    root(this, tr('Aktion ausführen und Zustand abwarten', 'Run action and await state', 'Exécuter une action et attendre l’état'), '#557fa3');
    this.appendDummyInput('ACTION_ROW').appendField(tr('Aktion', 'Action', 'Action')).appendField(new B.FieldDropdown(actions.map(a => [a, a])), 'ACTION');
    this.appendValueInput('DATA').appendField(tr('Daten (optional)', 'Data (optional)', 'Données (facultatives)'));
    this.appendDummyInput('WATCH_ROW').appendField(tr('Beobachte', 'Observe', 'Observer')).appendField(field(this, 'WATCH_ENTITY'), 'WATCH_ENTITY');
    this.appendDummyInput('GOAL_ROW').appendField(tr('Zielzustand', 'Target state', 'État cible')).appendField(new B.FieldTextInput('on'), 'STATE')
      .appendField(tr('Zeitlimit (s)', 'Timeout (s)', 'Délai maximal (s)')).appendField(new B.FieldNumber(10, 0.001, 86400, 0.001), 'SECONDS');
    this.appendStatementInput('SUCCESS').appendField(tr('erreicht', 'reached', 'atteint'));
    this.appendStatementInput('ERROR').appendField(tr('Zeitlimit / Fehler', 'timeout / error', 'délai / erreur'));
    statement(this);
    this.setTooltip(tr('WRITE für das Aktionsziel und READ für die beobachtete Entität erforderlich. Wartet auf Aktionsannahme und aktuellen HA-Zielzustand. Keine Wiederholung; Zeitlimit macht eine Aktion nicht rückgängig.',
      'Requires WRITE for the action target and READ for the observed entity. Awaits action acceptance and the current HA target state. No retry; timing out does not undo an action.',
      'WRITE requis pour la cible de l’action et READ pour l’entité observée. Attend l’acceptation et l’état cible actuel dans HA. Aucun nouvel essai ; un délai expiré n’annule pas une action.'));
  }};
  generator.forBlock.ha_js_action_wait = (block, code) => {
    const action = block.getFieldValue('ACTION');
    if (!actions.includes(action)) throw Error('Unsupported action');
    return `{\nlet ugsoWaitResult;\ntry { ugsoWaitResult = await ha.actionAndWait(${JSON.stringify(action)}, ${id(block)}, {entity:${id(block, 'WATCH_ENTITY')}, state:${state(block)}, timeoutMs:${seconds(block, 'SECONDS')}, data:${code.valueToCode(block, 'DATA', 0) || '{}'}}); } catch (error) { ugsoWaitResult = {ok:false, reason:"action_error", error:String(error.message || error)}; }\nif (ugsoWaitResult.ok) {\n${code.statementToCode(block, 'SUCCESS')}} else {\n${code.statementToCode(block, 'ERROR')}}\n}\n`;
  };
  B.Blocks.ha_js_wait_result = {init() {
    this.appendDummyInput().appendField(tr('Ergebnis der Zustandsaktion', 'State action result', 'Résultat de l’action d’état'));
    this.setOutput(true, 'String'); this.setColour('#557fa3');
    this.setTooltip(tr('Nur im Erfolgs-/Fehlerzweig: success, timeout, action_error oder disconnected.',
      'Only inside its success/error branch: success, timeout, action_error or disconnected.',
      'Uniquement dans une branche de résultat : success, timeout, action_error ou disconnected.'));
  }};
  generator.forBlock.ha_js_wait_result = block => {
    let parent = block.getSurroundParent();
    while (parent && parent.type !== 'ha_js_action_wait') parent = parent.getSurroundParent();
    if (!parent) throw Error('State action result must be inside an action-wait branch');
    return ['ugsoWaitResult.reason', 0];
  };
  B.Blocks.ha_js_binary_status = {init() {
    this.appendDummyInput().appendField(tr('Ein/Aus-Zustand von', 'On/off status of', 'État marche/arrêt de')).appendField(field(this), 'ENTITY');
    this.setOutput(true, 'String'); this.setColour('#8a6635');
    this.setTooltip(tr('Gibt on, off oder unknown zurück. Fehlende, nicht verfügbare und andere Zustände sind unknown, niemals automatisch wahr.',
      'Returns on, off or unknown. Missing, unavailable and other states are unknown, never automatically true.',
      'Renvoie on, off ou unknown. Les états absents, indisponibles ou autres donnent unknown, jamais automatiquement vrai.'));
  }};
  generator.forBlock.ha_js_binary_status = block => [`ha.binaryStatus(${id(block)})`, 0];
  B.Blocks.ha_js_binary_branch = {init() {
    root(this, tr('Ein/Aus-Zustand prüfen', 'Check on/off status', 'Vérifier l’état marche/arrêt'), '#8a6635');
    for (const [name, label] of [['ON', 'on'], ['OFF', 'off'], ['UNKNOWN', tr('unbekannt / nicht verfügbar', 'unknown / unavailable', 'inconnu / indisponible')]]) this.appendStatementInput(name).appendField(label);
    statement(this);
    this.setTooltip(tr('Prüft beim Erreichen des Bausteins. Für spätere Änderungen einen Trigger verwenden.',
      'Checks when this block is reached. Use a trigger for subsequent changes.', 'Vérifie lorsque ce bloc est atteint. Utiliser un déclencheur pour les changements ultérieurs.'));
  }};
  generator.forBlock.ha_js_binary_branch = (block, code) => `{\nconst ugsoBinaryStatus = ha.binaryStatus(${id(block)});\nif (ugsoBinaryStatus === "on") {\n${code.statementToCode(block, 'ON')}} else if (ugsoBinaryStatus === "off") {\n${code.statementToCode(block, 'OFF')}} else {\n${code.statementToCode(block, 'UNKNOWN')}}\n}\n`;
  B.Blocks.ha_js_state_for = {init() {
    root(this, tr('Wenn Zustand bestehen bleibt', 'When state remains stable', 'Si un état reste stable'));
    this.appendDummyInput('OPTIONS').appendField(tr('Zustand', 'State', 'État')).appendField(new B.FieldTextInput('on'), 'STATE')
      .appendField(tr('für (s)', 'for (s)', 'pendant (s)')).appendField(new B.FieldNumber(5, 0, 86400, 0.001), 'SECONDS');
    this.appendStatementInput('DO');
    this.setTooltip(tr('Erst nach einem Wechsel in diesen Zustand. Einmal nach ununterbrochener Haltezeit; andere Zustände, Verbindungsabbruch und Projektneustart setzen die Zeit zurück. Kein Startauslöser.',
      'Only after a transition into this state. Once after the uninterrupted hold time; other states, disconnects and project restarts reset it. Not a startup trigger.',
      'Après un changement vers cet état uniquement. Une fois après la durée continue ; autres états, déconnexion et redémarrage réinitialisent la durée. Aucun déclenchement initial.'));
  }};
  generator.forBlock.ha_js_state_for = (block, code) => `ha.onStateFor(${id(block)}, ${state(block)}, ${seconds(block, 'SECONDS', false)}, async (ugsoTriggerEvent) => {\n${code.statementToCode(block, 'DO')}});\n`;
  B.Blocks.ha_js_threshold = {init() {
    root(this, tr('Wenn Zahlenwert eine Schwelle kreuzt', 'When a numeric value crosses a threshold', 'Si une valeur numérique franchit un seuil'));
    this.appendDummyInput('THRESHOLD_ROW').appendField(new B.FieldDropdown([
      [tr('über', 'above', 'au-dessus'), 'above'], [tr('unter', 'below', 'en dessous'), 'below']]), 'DIRECTION')
      .appendField(new B.FieldNumber(100), 'THRESHOLD');
    this.appendDummyInput('HYSTERESIS_ROW').appendField(tr('Hysterese', 'Hysteresis', 'Hystérésis')).appendField(new B.FieldNumber(5, 0), 'HYSTERESIS');
    this.appendStatementInput('DO');
    this.setTooltip(tr('Exklusive Schwelle; kein Startauslöser. Hysterese bestimmt die Rückkehr zum erneuten Scharfschalten. Ungültige Werte erzeugen keinen Schaltimpuls; nach Wiederverbindung beginnt eine neue Beobachtung.',
      'Exclusive threshold; no startup event. Hysteresis controls rearming. Invalid values never trigger; observation starts afresh after reconnection.',
      'Seuil exclusif ; aucun déclenchement initial. L’hystérésis commande le réarmement. Aucune impulsion sur valeur invalide ; nouvelle observation après reconnexion.'));
  }};
  generator.forBlock.ha_js_threshold = (block, code) => {
    const direction = block.getFieldValue('DIRECTION'), threshold = Number(block.getFieldValue('THRESHOLD')), hysteresis = Number(block.getFieldValue('HYSTERESIS'));
    if (!['above', 'below'].includes(direction) || !Number.isFinite(threshold) || !Number.isFinite(hysteresis) || hysteresis < 0) throw Error('Invalid threshold');
    return `ha.onThreshold(${id(block)}, ${JSON.stringify(direction)}, ${threshold}, ${hysteresis}, async (ugsoTriggerEvent) => {\n${code.statementToCode(block, 'DO')}});\n`;
  };
  for (const kind of ['debounce', 'throttle']) {
    const type = 'ha_js_' + kind;
    B.Blocks[type] = {init() {
      this.appendDummyInput('TITLE').appendField(kind === 'debounce' ? tr('Entprellen', 'Debounce', 'Anti-rebond') : tr('Drosseln', 'Throttle', 'Limiter la fréquence'))
        .appendField(new B.FieldTextInput(kind), 'NAME');
      this.appendDummyInput('DURATION_ROW').appendField(tr('Zeitraum (s)', 'Interval (s)', 'Intervalle (s)'))
        .appendField(new B.FieldNumber(1, 0.001, 86400, 0.001), 'SECONDS');
      this.appendStatementInput('DO'); statement(this); this.setInputsInline(false); this.setColour('#7a8639');
      this.setTooltip(kind === 'debounce' ? tr('Letzter Aufruf nach Ruhezeit. Gleicher Name ersetzt den wartenden Aufruf im Projekt. Folgende äußere Blöcke warten nicht. Abbruch bei Verbindungsverlust/Neustart.',
        'Latest call after a quiet period. The same project-local name replaces the pending call. Outer following blocks do not wait. Cancelled on disconnect/restart.',
        'Dernier appel après une période calme. Le même nom dans le projet remplace l’appel en attente. Les blocs suivants n’attendent pas. Annulé à la déconnexion/au redémarrage.') :
        tr('Erster Aufruf sofort, weitere im Zeitraum ignorieren. Kein nachlaufender Aufruf und kein überlappender laufender Callback desselben Namens. Namen gelten pro Projekt.',
          'First call immediately; further calls in the interval are ignored. No trailing call or overlapping running callback of the same name. Names are project-local.',
          'Premier appel immédiat ; suivants ignorés pendant l’intervalle. Aucun appel final ni chevauchement du callback du même nom. Noms propres au projet.'));
    }};
    generator.forBlock[type] = (block, code) => `ha.${kind}(${named(block)}, ${seconds(block, 'SECONDS')}, async () => {\n${code.statementToCode(block, 'DO')}});\n`;
  }
  B.Blocks.ha_js_cancel_gate = {init() {
    this.appendDummyInput().appendField(tr('Zeitfilter stoppen', 'Cancel time filter', 'Annuler le filtre temporel'))
      .appendField(new B.FieldDropdown([[tr('Entprellen', 'Debounce', 'Anti-rebond'), 'debounce'], [tr('Drosseln', 'Throttle', 'Limitation'), 'throttle']]), 'KIND')
      .appendField(new B.FieldTextInput('debounce'), 'NAME');
    statement(this); this.setColour('#7a8639');
    this.setTooltip(tr('Entfernt die wartende Zeitfilterung. Bereits gestartete Aktionen können nicht zurückgenommen werden.',
      'Removes the pending time filter. Already started actions cannot be undone.', 'Supprime le filtre en attente. Les actions déjà démarrées ne peuvent pas être annulées.'));
  }};
  generator.forBlock.ha_js_cancel_gate = block => {
    const kind = block.getFieldValue('KIND');
    if (!['debounce', 'throttle'].includes(kind)) throw Error('Invalid gate kind');
    return `ha.cancelGate(${named(block)}, ${JSON.stringify(kind)});\n`;
  };
  // These are JS-only blocks, not native Blocks A actions or conditions.
  for (const type of stateToolTypes) jsTypes.push(type);
}

export function addStateToolsToolbox(toolbox, mode) {
  if (mode !== 'js') return;
  for (const [anchor, types] of [
    ['ha_js_action', ['ha_js_action_wait', 'ha_js_wait_result']],
    ['convert_toboolean', ['ha_js_binary_branch', 'ha_js_binary_status']],
    ['ha_js_on_state', ['ha_js_state_for', 'ha_js_threshold']],
    ['ha_js_timeout_fixed', ['ha_js_debounce', 'ha_js_throttle', 'ha_js_cancel_gate']],
  ]) {
    const category = toolbox.contents?.find(c => c.contents?.some(b => b.type === anchor));
    if (!category) throw Error('State-tools toolbox category missing: ' + anchor);
    for (const type of [...types].reverse()) if (!category.contents.some(b => b.type === type)) category.contents.unshift({kind: 'block', type});
  }
}
