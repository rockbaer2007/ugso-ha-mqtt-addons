import {entityList,validEntityList} from './block-entity-list.js';

export const entitySequenceTypes=['ha_js_entities_each','ha_js_each_entity','ha_js_each_error','ha_js_entity_action'];
export function registerEntitySequence(B,generator,language,entityField,jsTypes) {
 const tr=(de,en,fr)=>({de,en,fr})[language()]??en;
 const actions=[...['light','switch','fan','input_boolean'].flatMap(d=>['turn_on','turn_off','toggle'].map(s=>d+'.'+s)),
  'input_number.set_value','input_text.set_value','input_select.select_option','button.press','input_button.press',
  'script.turn_on','script.turn_off','automation.turn_on','automation.turn_off','automation.trigger'];
 const scoped=(block,errorOnly=false)=>{
  for(let parent=block.getSurroundParent();parent;parent=parent.getSurroundParent())if(parent.type==='ha_js_entities_each'){
   if(!errorOnly||parent.getInputTargetBlock('ERROR')?.getDescendants(false).includes(block))return;
   break;
  }
  throw Error(tr('Listenwert nur im passenden Listenablauf verwenden; Fehlertext nur im Fehlerzweig.','Use list values inside their sequence; error text only inside its error branch.','Utiliser les valeurs dans leur boucle ; le texte d’erreur uniquement dans sa branche d’erreur.'));
 };
 B.Blocks.ha_js_entities_each={init(){
  this.appendDummyInput().appendField(tr('Entitäten nacheinander bearbeiten','Process entities sequentially','Traiter les entités une par une'));
  const spec=entityField('light.flur, light.wohnzimmer');
  this.appendDummyInput().appendField(B.fieldRegistry.fromJson({...spec,type:'ugso_field_ha_choice',name:'ENTITIES',
   choice:{...spec.choice,kind:'entity_id',commaList:true,multiline:true}}),'ENTITIES');
  this.appendDummyInput().appendField(tr('Pause dazwischen (s)','Pause between entries (s)','Pause entre les entrées (s)'))
   .appendField(new B.FieldNumber(0,0,3600,0.001),'PAUSE');
  this.appendDummyInput().appendField(tr('Bei Fehler','On error','En cas d’erreur')).appendField(new B.FieldDropdown([
   [tr('abbrechen','stop','arrêter'),'stop'],[tr('fortsetzen','continue','continuer'),'continue']]),'MODE');
  this.appendStatementInput('DO').appendField(tr('je Entität','for each entity','pour chaque entité'));
  this.appendStatementInput('ERROR').appendField(tr('bei Fehler','on error','en cas d’erreur'));
  this.setPreviousStatement(true);this.setNextStatement(true);this.setInputsInline(false);this.setColour('#73945a');
  this.setTooltip(tr('1–100 Entitäten in ausgewählter Reihenfolge; doppelte IDs einmal. Wartet auf jeden Aktions- und Fehlerzweig. Pause nur zwischen Einträgen. Standard: nach Fehlerzweig abbrechen. Verbindungsabbruch beendet den Ablauf ohne Wiederholung. Aktionen behalten ihre READ/WRITE-Prüfungen.','1–100 entities in selected order; duplicate IDs once. Awaits each action and error branch. Pause only between entries. Default: stop after error branch. Disconnection aborts without retry. Actions retain their READ/WRITE checks.','1 à 100 entités dans l’ordre choisi ; doublons une seule fois. Attend chaque action et branche d’erreur. Pause uniquement entre entrées. Par défaut : arrêt après la branche d’erreur. Déconnexion sans reprise. Les contrôles READ/WRITE restent actifs.'));
 }};
 generator.forBlock.ha_js_entities_each=(block,code)=>{
  const raw=block.getFieldValue('ENTITIES'),seconds=Number(block.getFieldValue('PAUSE')),mode=block.getFieldValue('MODE');
  if(typeof raw!=='string'||raw.length>25700||!validEntityList(raw)||!Number.isFinite(seconds)||seconds<0||seconds>3600||!['stop','continue'].includes(mode))throw Error('Invalid entity sequence configuration');
  return `await ha.forEachEntity(${JSON.stringify(entityList(raw))},async (ugsoEachEntity,ugsoEachIndex)=>{\n${code.statementToCode(block,'DO')}},{pauseMs:${Math.round(seconds*1000)},errorMode:${JSON.stringify(mode)},onError:async (ugsoEachError,ugsoEachEntity,ugsoEachIndex)=>{\n${code.statementToCode(block,'ERROR')}}});\n`;
 };
 for(const [type,errorOnly]of [['ha_js_each_entity',false],['ha_js_each_error',true]]){
  B.Blocks[type]={init(){
   this.appendDummyInput().appendField(errorOnly?tr('Listenfehler · Text','List error · text','Erreur de liste · texte'):tr('Aktuelle Listenentität','Current list entity','Entité actuelle de la liste'));
   this.setOutput(true,'String');this.setColour('#73945a');
   this.setTooltip(errorOnly?tr('Fehlertext der aktuellen Entität, nur im Fehlerzweig.','Error text for the current entity, only in the error branch.','Texte d’erreur de l’entité actuelle, uniquement dans la branche d’erreur.'):tr('Entitäts-ID des aktuellen Eintrags im nächsten umgebenden Listenablauf.','Entity ID of the current entry in the nearest enclosing sequence.','ID de l’entrée actuelle de la boucle englobante la plus proche.'));
  }};
  generator.forBlock[type]=block=>{scoped(block,errorOnly);return [errorOnly?'ugsoEachError':'ugsoEachEntity',0];};
 }
 B.Blocks.ha_js_entity_action={init(){
  this.appendDummyInput().appendField(tr('HA-Aktion mit Entitätswert','HA action with entity value','Action HA avec une valeur d’entité'))
   .appendField(new B.FieldDropdown(actions.map(a=>[a,a])),'ACTION');
  this.appendValueInput('ENTITY').setCheck('String').appendField(tr('Entität','Entity','Entité'));
  this.appendValueInput('DATA').appendField(tr('Daten (optional)','Data (optional)','Données (facultatif)'));
  this.setPreviousStatement(true);this.setNextStatement(true);this.setInputsInline(false);this.setColour('#557fa3');
  this.setTooltip(tr('Ziel aus einem Textbaustein oder der aktuellen Listenentität. Wartet auf HA-Bestätigung. WRITE und unterstützte Aktion der Zieldomäne erforderlich; keine zusätzlichen Ziele in Daten.','Target from text or the current list entity. Awaits HA acknowledgement. Requires WRITE and a supported action for the target domain; no extra targets in data.','Cible depuis un texte ou l’entité actuelle. Attend la confirmation HA. WRITE et une action prise en charge pour le domaine cible sont requis ; aucune cible supplémentaire dans les données.'));
 }};
 generator.forBlock.ha_js_entity_action=(block,code)=>{
  const action=block.getFieldValue('ACTION'),target=code.valueToCode(block,'ENTITY',0);
  if(!actions.includes(action)||!target)throw Error(tr('HA-Aktion: Entitätswert anschließen.','HA action: connect an entity value.','Action HA : connecter une valeur d’entité.'));
  return `await ha.callEntityAction(${JSON.stringify(action)},${target},${code.valueToCode(block,'DATA',0)||'{}'});\n`;
 };
 jsTypes.push(...entitySequenceTypes);
}
export function addEntitySequenceToolbox(toolbox,mode){
 if(mode!=='js')return;
 const loops=toolbox.contents?.find(c=>c.contents?.some(b=>b.type==='controls_repeat_ext'));
 const actions=toolbox.contents?.find(c=>c.contents?.some(b=>b.type==='ha_js_action'));
 if(!loops||!actions)throw Error('Sequence toolbox categories unavailable');
 for(const type of entitySequenceTypes.slice(0,3))if(!loops.contents.some(b=>b.type===type))loops.contents.push({kind:'block',type});
 if(!actions.contents.some(b=>b.type==='ha_js_entity_action'))actions.contents.push({kind:'block',type:'ha_js_entity_action',inputs:{ENTITY:{shadow:{type:'text',fields:{TEXT:'light.flur'}}}}});
}
