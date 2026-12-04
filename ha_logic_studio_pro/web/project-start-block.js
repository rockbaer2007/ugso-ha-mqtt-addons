export const jsProjectStart = 'ha_js_project_start';
export const yamlProjectStart = 'ugso_project_start';

const labels = {
  de: ['Beim Projektstart',
    'Einmal pro Start dieses Blocks-JS-Projekts, auch bei Autostart. Aktuelle Zustände lesen und Aktionen von oben nach unten ausführen. Kein erneuter Aufruf bei Zustandsänderung, Neuladen des Editors oder Wiederverbindung.',
    'Native Blocks-A-Automation: einmal beim Start von Home Assistant. In „Wenn“ der Automation einsetzen. Das Öffnen des Editors, ein App-Neustart oder das Neuladen der Automationen löst diesen Auslöser nicht aus.'],
  en: ['When project starts',
    'Once per start of this Blocks JS project, including autostart. Read current states and run actions from top to bottom. State changes, editor reloads and reconnections do not run it again.',
    'Native Blocks A automation: once when Home Assistant starts. Place in the automation trigger input. Opening the editor, restarting the app or reloading automations does not fire this trigger.'],
  fr: ['Au démarrage du projet',
    'Une fois par démarrage de ce projet Blocks JS, y compris le démarrage automatique. Lire les états actuels et exécuter les actions de haut en bas. Aucun nouvel appel lors des changements d’état, du rechargement de l’éditeur ou des reconnexions.',
    'Automatisation native Blocks A : une fois au démarrage de Home Assistant. Placer dans les déclencheurs de l’automatisation. Ouvrir l’éditeur, redémarrer l’application ou recharger les automatisations ne déclenche pas ce bloc.'],
};

export function registerProjectStart(B, generator, language, _entityField, jsTypes, catalog, known) {
  B.Blocks[jsProjectStart] = {init() {
    const [label, tooltip] = labels[language()] ?? labels.en;
    this.appendDummyInput().appendField(label);
    this.appendStatementInput('DO');
    this.setColour('#a25b7e');
    this.setTooltip(tooltip);
  }};
  B.Blocks[yamlProjectStart] = {init() {
    const [label, , tooltip] = labels[language()] ?? labels.en;
    this.appendDummyInput().appendField(label);
    this.setPreviousStatement(true, 'Trigger');
    this.setNextStatement(true, 'Trigger');
    this.setColour('#a25b7e');
    this.setTooltip(tooltip);
  }};
  // Wait before the first condition, never replay a partially executed body.
  generator.forBlock[jsProjectStart] = (block, code) => {
    const body = block.getInputTargetBlock('DO');
    const active = (body?.getDescendants(false) || []).filter(child => child.isEnabled());
    const initialized = new Set(active.filter(child => ['ha_js_sensor_state','ha_js_sensor_state_decimal'].includes(child.type))
      .map(child => child.getFieldValue('ENTITY')));
    const ids = [...new Set(active.filter(child => ['ha_js_state','ha_js_value','ha_js_attribute'].includes(child.type))
      .map(child => child.getFieldValue('ENTITY')).filter(id => id && !initialized.has(id)))];
    return '{\nawait ha.waitForReady(' + JSON.stringify(ids) + ');\n' + code.statementToCode(block, 'DO') + '}\n';
  };
  jsTypes.push(jsProjectStart);
  catalog.add(yamlProjectStart);
  known.add(yamlProjectStart);
}

export function addProjectStartToolbox(toolbox, mode) {
  const type = mode === 'js' ? jsProjectStart : yamlProjectStart;
  const category = toolbox.contents?.find(item => item.contents?.some(block =>
    mode === 'js' ? block.type === 'ha_js_on_state' : block.type === 'ugso_start_trigger'));
  if (!category) throw Error('Project-start trigger category missing');
  if (!category.contents.some(block => block.type === type)) category.contents.unshift({kind: 'block', type});
}
