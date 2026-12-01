export const projectServiceTypes = ['ha_js_data_define','ha_js_data_set','ha_js_data_value','ha_js_data_entity',
  'ha_js_notify_actions','ha_js_notify_result','ha_js_calendar_query','ha_js_calendar_events'];

export function registerProjectServices(B,generator,language,entityField,jsTypes) {
  const tr = (de,en,fr) => ({de,en,fr})[language()] ?? en;
  const statement = block => { block.setPreviousStatement(true);block.setNextStatement(true);block.setInputsInline(false); };
  const key = block => {
    const value = block.getFieldValue('KEY');
    if (!/^[a-z][a-z0-9_]{0,47}$/.test(value)) throw Error('Invalid data point key');
    return JSON.stringify(value);
  };
  const text = (block,name,max=200) => {
    const value = block.getFieldValue(name);
    if (typeof value !== 'string' || value.length > max) throw Error('Invalid text');
    return JSON.stringify(value);
  };
  const inside = (block,type) => {
    let parent = block.getSurroundParent();
    while (parent && parent.type !== type) parent = parent.getSurroundParent();
    if (!parent) throw Error('Result block must be inside its matching branch');
  };
  B.Blocks.ha_js_data_define = {init() {
    this.appendDummyInput().appendField(tr('Virtuellen Datenpunkt definieren','Define virtual data point','Définir un point virtuel')).appendField(new B.FieldTextInput('demo'),'KEY');
    this.appendDummyInput().appendField(tr('Name','Name','Nom')).appendField(new B.FieldTextInput('Studio Demo'),'NAME');
    this.appendDummyInput().appendField(tr('Typ','Type','Type')).appendField(new B.FieldDropdown([
      [tr('Zahl','Number','Nombre'),'number'],[tr('Text','Text','Texte'),'string'],[tr('Logikwert','Boolean','Booléen'),'boolean']]),'TYPE')
      .appendField(tr('Einheit','Unit','Unité')).appendField(new B.FieldTextInput(''),'UNIT');
    this.appendValueInput('INITIAL').appendField(tr('Startwert','Initial value','Valeur initiale'));
    this.appendDummyInput().appendField(tr('Dauerhaft speichern','Persist value','Conserver la valeur')).appendField(new B.FieldCheckbox('TRUE'),'PERSIST');
    statement(this);this.setColour('#557fa3');
    this.setTooltip(tr('Pro Projekt eigener sensor.logic_studio_… mit WRITE-Freigabe. Startwert nur beim ersten Definieren. Dauerhafte Werte werden beim nächsten Projektstart wiederhergestellt; keine echte Sensorintegration oder Geräteansteuerung.',
      'Project-owned sensor.logic_studio_… requires WRITE permission. Initial value only on first definition. Persistent values restore on the next project start; not a device integration or physical command.',
      'Capteur sensor.logic_studio_… propre au projet, autorisation WRITE requise. Valeur initiale uniquement à la première définition. Restauration au prochain démarrage du projet ; aucune commande physique.'));
  }};
  generator.forBlock.ha_js_data_define = (block,code) => {
    const type = block.getFieldValue('TYPE'), persist = block.getFieldValue('PERSIST');
    if (!['number','string','boolean'].includes(type) || !['TRUE','FALSE'].includes(persist)) throw Error('Invalid data point type');
    const initial = code.valueToCode(block,'INITIAL',0);
    if (!initial) throw Error('Data point initial value required');
    return `await ha.defineDataPoint(${key(block)}, {name:${text(block,'NAME',100)},type:${JSON.stringify(type)},unit:${text(block,'UNIT',32)},initial:${initial},persist:${persist==='TRUE'}});\n`;
  };
  B.Blocks.ha_js_data_set = {init() {
    this.appendValueInput('VALUE').appendField(tr('Datenpunkt setzen','Set data point','Définir la valeur')).appendField(new B.FieldTextInput('demo'),'KEY');
    statement(this);this.setColour('#557fa3');
    this.setTooltip(tr('Vorher im Projekt definieren. Wartet auf HA-Bestätigung und bei dauerhaften Datenpunkten auf Speicherung.',
      'Define first in this project. Awaits HA confirmation and storage for persistent data points.',
      'Définir d’abord dans ce projet. Attend la confirmation HA et l’enregistrement si persistant.'));
  }};
  generator.forBlock.ha_js_data_set = (block,code) => {
    const value = code.valueToCode(block,'VALUE',0);if (!value) throw Error('Data point value required');
    return `await ha.setDataPoint(${key(block)}, ${value});\n`;
  };
  for (const [type,label,method] of [
    ['ha_js_data_value',()=>tr('Wert des Datenpunkts','Data point value','Valeur du point'),'getDataPoint'],
    ['ha_js_data_entity',()=>tr('HA-Entität des Datenpunkts','Data point HA entity','Entité HA du point'),'dataPointEntity'],
  ]) {
    B.Blocks[type] = {init() {this.appendDummyInput().appendField(label()).appendField(new B.FieldTextInput('demo'),'KEY');this.setOutput(true,type==='ha_js_data_entity'?'String':null);this.setColour('#557fa3');this.setTooltip(tr('Erst nach Definieren im selben Projekt verwenden.','Use after defining in the same project.','Utiliser après définition dans le même projet.'));}};
    generator.forBlock[type] = block => [`ha.${method}(${key(block)})`,0];
  }
  const container='ugso_notify_buttons',item='ugso_notify_button';
  B.Blocks[container]={init() {this.appendDummyInput().appendField(tr('Antwortschaltflächen (1–3)','Response buttons (1–3)','Boutons de réponse (1–3)'));this.appendStatementInput('STACK').setCheck('NotifyButton');this.setColour('#8d5b9c');this.contextMenu=false;}};
  B.Blocks[item]={init() {this.appendDummyInput().appendField(tr('Antwortschaltfläche','Response button','Bouton de réponse'));this.setPreviousStatement(true,'NotifyButton');this.setNextStatement(true,'NotifyButton');this.setColour('#8d5b9c');this.contextMenu=false;}};
  B.Extensions.registerMutator('ugso_notify_buttons_mutator',{
    buttonCount_:2,
    saveExtraState() {return {count:this.buttonCount_};},
    loadExtraState(state) {if (!Number.isInteger(state.count)||state.count<1||state.count>3)throw Error('One to three buttons required');this.buttonCount_=state.count;this.updateButtons_();},
    updateButtons_() {
      for(let i=0;i<this.buttonCount_;i++) if(!this.getInput('DO'+i)) this.appendStatementInput('DO'+i)
        .appendField(tr('Antwort','Response','Réponse')).appendField(new B.FieldTextInput(i?'no':'yes'),'KEY'+i)
        .appendField(new B.FieldTextInput(i?tr('Nein','No','Non'):tr('Ja','Yes','Oui')),'TITLE'+i);
      for(let i=this.buttonCount_;this.getInput('DO'+i);i++)this.removeInput('DO'+i);
      if(this.getInput('ERROR'))this.moveInputBefore('ERROR',null);
    },
    decompose(workspace) {const root=workspace.newBlock(container);root.initSvg();let connection=root.getInput('STACK').connection;for(let i=0;i<this.buttonCount_;i++){const child=workspace.newBlock(item);child.initSvg();connection.connect(child.previousConnection);connection=child.nextConnection;}return root;},
    saveConnections(root) {let i=0;for(let child=root.getInputTargetBlock('STACK');child;child=child.getNextBlock()){if(child.isInsertionMarker())continue;child.savedButton_={key:this.getFieldValue('KEY'+i),title:this.getFieldValue('TITLE'+i),connection:this.getInput('DO'+i++)?.connection.targetConnection};}},
    compose(root) {
      const rows=[];for(let child=root.getInputTargetBlock('STACK');child;child=child.getNextBlock())if(!child.isInsertionMarker())rows.push(child.savedButton_??{});
      if(!rows.length||rows.length>3)return;
      for(let i=0;i<this.buttonCount_;i++)this.getInput('DO'+i).connection.targetConnection?.disconnect();
      this.buttonCount_=rows.length;this.updateButtons_();rows.forEach((row,i)=>{this.setFieldValue(row.key??'answer'+(i+1),'KEY'+i);this.setFieldValue(row.title??tr('Antwort','Response','Réponse')+' '+(i+1),'TITLE'+i);row.connection?.reconnect(this,'DO'+i);});
    },
  },undefined,[item]);
  B.Blocks.ha_js_notify_actions={init() {
    this.jsonInit({message0:tr('Benachrichtigung mit Antworten %1','Notification with responses %1','Notification avec réponses %1'),args0:[{type:'input_dummy'}],colour:'#8d5b9c',mutator:'ugso_notify_buttons_mutator'});
    this.appendDummyInput().appendField(tr('Companion-Dienst','Companion service','Service Companion')).appendField(new B.FieldTextInput('notify.mobile_app_example'),'SERVICE');
    this.appendValueInput('MESSAGE').appendField(tr('Nachricht','Message','Message'));
    this.appendValueInput('TITLE').appendField(tr('Titel','Title','Titre'));
    this.appendDummyInput().appendField(tr('Zeitlimit (s)','Timeout (s)','Délai (s)')).appendField(new B.FieldNumber(60,0.05,86400,0.001),'SECONDS');
    this.updateButtons_();this.appendStatementInput('ERROR').appendField(tr('Zeitlimit / Fehler','Timeout / error','Délai / erreur'));
    statement(this);this.setTooltip(tr('1–3 Antworten über Zahnrad. WRITE für notify.mobile_app_… und EVENT mobile_app_notification_action erforderlich. Einmalige Antwort nur für diese Anfrage. Projektstopp/Neustart verwirft wartende Antworten.',
      '1–3 responses using the gear. Requires WRITE notify.mobile_app_… and EVENT mobile_app_notification_action. One response matched to this request only. Stop/restart discards pending responses.',
      '1–3 réponses via engrenage. WRITE notify.mobile_app_… et EVENT mobile_app_notification_action requis. Une réponse propre à cette demande. Arrêt/redémarrage : attente abandonnée.'));
  }};
  generator.forBlock.ha_js_notify_actions=(block,code)=>{
    const buttons=[],keys=new Set();for(let i=0;i<block.buttonCount_;i++){const key=block.getFieldValue('KEY'+i),title=block.getFieldValue('TITLE'+i);if(!/^[a-z][a-z0-9_]{0,31}$/.test(key)||keys.has(key)||!title.trim()||title.length>100)throw Error('Invalid/duplicate response button');keys.add(key);buttons.push({key,title});}
    const seconds=Number(block.getFieldValue('SECONDS'));if(!Number.isFinite(seconds)||seconds<0.05||seconds>86400)throw Error('Invalid notification timeout');
    const service=block.getFieldValue('SERVICE');if(!/^notify\.mobile_app_[a-z0-9_]+$/.test(service))throw Error('Companion mobile_app service required');
    const cases=buttons.map((button,i)=>`${i?'else ':''}if(ugsoNotificationResult.reason==='response' && ugsoNotificationResult.action===${JSON.stringify(button.key)}) {\n${code.statementToCode(block,'DO'+i)}}`).join(' ');
    return `{\nlet ugsoNotificationResult;\ntry {ugsoNotificationResult=await ha.notifyWithActions(${JSON.stringify(service)},{message:${code.valueToCode(block,'MESSAGE',0)||'""'},title:${code.valueToCode(block,'TITLE',0)||'""'},buttons:${JSON.stringify(buttons)},timeoutMs:${Math.round(seconds*1000)}});}catch(error){ugsoNotificationResult={reason:'error',error:String(error.message||error)};}\n${cases} else {\n${code.statementToCode(block,'ERROR')}}\n}\n`;
  };
  B.Blocks.ha_js_notify_result={init() {this.appendDummyInput().appendField(tr('Benachrichtigungsergebnis','Notification result','Résultat de notification')).appendField(new B.FieldDropdown([[tr('Grund','Reason','Motif'),'reason'],[tr('Antwort','Response','Réponse'),'action'],[tr('Fehler','Error','Erreur'),'error']]),'FIELD');this.setOutput(true,'String');this.setColour('#8d5b9c');this.setTooltip(tr('Nur in einem Antwort-/Fehlerzweig.','Only inside a response/error branch.','Uniquement dans une branche de réponse/erreur.'));}};
  generator.forBlock.ha_js_notify_result=block=>{inside(block,'ha_js_notify_actions');const field=block.getFieldValue('FIELD');if(!['reason','action','error'].includes(field))throw Error('Invalid result field');return [`(ugsoNotificationResult.${field} || '')`,0];};
  B.Blocks.ha_js_calendar_query={init() {
    this.appendDummyInput().appendField(tr('Kalendertermine abfragen','Query calendar events','Consulter le calendrier')).appendField(B.fieldRegistry.fromJson(entityField('calendar.example')),'ENTITY');
    this.appendValueInput('START').appendField(tr('Von (Datum/Zeit)','From (date/time)','Du (date/heure)'));
    this.appendValueInput('END').appendField(tr('Bis (Datum/Zeit)','Until (date/time)','Au (date/heure)'));
    this.appendDummyInput().appendField(tr('Titel enthält (leer = alle)','Title contains (empty = all)','Titre contient (vide = tous)')).appendField(new B.FieldTextInput(''),'FILTER');
    this.appendStatementInput('DO').appendField(tr('mit Terminen','with events','avec événements'));
    this.appendStatementInput('ERROR').appendField(tr('bei Fehler','on error','en cas d’erreur'));
    statement(this);this.setColour('#a25b7e');this.setTooltip(tr('Nur lesend, READ-Freigabe erforderlich. Maximal 366 Tage und 1000 Termine. ISO-Zeit mit Zeitzone oder Zeitstempel in ms. Leere Liste ist Erfolg. Ganztägige Daten bleiben Kalenderdaten.',
      'Read-only; READ permission required. At most 366 days and 1000 events. ISO time with time zone or timestamp in ms. Empty list is success. All-day dates remain calendar dates.',
      'Lecture seule ; READ requis. 366 jours et 1000 événements maximum. Date ISO avec fuseau ou horodatage en ms. Liste vide : succès. Dates entières conservées.'));
  }};
  generator.forBlock.ha_js_calendar_query=(block,code)=>{
    const entity=block.getFieldValue('ENTITY');if(!/^calendar\.[a-z0-9_]+$/.test(entity))throw Error('Calendar entity required');
    const start=code.valueToCode(block,'START',0),end=code.valueToCode(block,'END',0);if(!start||!end)throw Error('Calendar start and end required');
    return `{\nlet ugsoCalendarEvents=[],ugsoCalendarError='';\ntry{ugsoCalendarEvents=await ha.calendarEvents(${JSON.stringify(entity)},${start},${end},${text(block,'FILTER')});}catch(error){ugsoCalendarError=String(error.message||error);}\nif(!ugsoCalendarError){\n${code.statementToCode(block,'DO')}}else{\n${code.statementToCode(block,'ERROR')}}\n}\n`;
  };
  B.Blocks.ha_js_calendar_events={init() {this.appendDummyInput().appendField(tr('Kalenderergebnis','Calendar result','Résultat du calendrier')).appendField(new B.FieldDropdown([[tr('Termine','Events','Événements'),'events'],[tr('Fehlertext','Error text','Message d’erreur'),'error']]),'FIELD');this.setOutput(true);this.setColour('#a25b7e');this.setTooltip(tr('Nur innerhalb der Kalenderabfrage. Termine: summary, start, end, allDay, description, location.','Only inside calendar query. Events: summary, start, end, allDay, description, location.','Dans la requête uniquement. Événements : summary, start, end, allDay, description, location.'));}};
  generator.forBlock.ha_js_calendar_events=block=>{inside(block,'ha_js_calendar_query');return [block.getFieldValue('FIELD')==='error'?'ugsoCalendarError':'ugsoCalendarEvents',0];};
  for(const type of projectServiceTypes)jsTypes.push(type);
}
export function addProjectServicesToolbox(toolbox,mode) {
  if(mode!=='js')return;
  for(const [anchor,types] of [['ha_js_state',['ha_js_data_define','ha_js_data_set','ha_js_data_value','ha_js_data_entity']],['ha_js_notify',['ha_js_notify_actions','ha_js_notify_result']],['ha_js_time',['ha_js_calendar_query','ha_js_calendar_events']]]) {
    const category=toolbox.contents?.find(c=>c.contents?.some(b=>b.type===anchor));
    if(!category)throw Error('Project-services category missing: '+anchor);
    for(const type of [...types].reverse())if(!category.contents.some(b=>b.type===type))category.contents.unshift({kind:'block',type});
  }
}
