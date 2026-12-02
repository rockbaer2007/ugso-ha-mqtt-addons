import {entityList,validEntityList} from './block-entity-list.js';

export function registerEntityStateGroup(B, generator, language, entityField, jsTypes) {
  const tr = (de,en,fr) => ({de,en,fr})[language()] ?? en;
  B.Blocks.ha_js_entities_match = {init() {
    this.appendDummyInput().appendField(tr('Entitäten prüfen','Check entities','Vérifier des entités'))
      .appendField(new B.FieldDropdown([
        [tr('alle','all','toutes'),'all'],
        [tr('mindestens eine','at least one','au moins une'),'any'],
        [tr('keine','none','aucune'),'none']]),'MODE');
    const spec = entityField('binary_sensor.bewegung, light.flur');
    this.appendDummyInput().appendField(B.fieldRegistry.fromJson({...spec,type:'ugso_field_ha_choice',name:'ENTITIES',
      choice:{...spec.choice,kind:'entity_id',commaList:true,multiline:true}}),'ENTITIES');
    this.appendDummyInput().appendField(tr('Zustand','State','État')).appendField(new B.FieldTextInput('on'),'STATE');
    this.setOutput(true,'Boolean');this.setInputsInline(false);this.setColour('#8070ac');
    this.setTooltip(tr(
      'Prüft 1–100 Entitäten auf denselben exakten Zustandstext, z. B. on, off oder halb. Alle / mindestens eine / keine. Fehlt eine Entität oder ist sie unknown/unavailable, ergibt jeder Modus falsch. READ für alle Ziele nötig. Prüft nur beim Erreichen; spätere Änderungen benötigen einen Trigger.',
      'Checks 1–100 entities against the same exact state text, e.g. on, off or half. All / at least one / none. If any entity is missing or unknown/unavailable, every mode returns false. Requires READ for every target. Checks when reached; use a trigger for subsequent changes.',
      'Compare 1 à 100 entités au même texte d’état exact, par exemple on, off ou moitié. Toutes / au moins une / aucune. Si une entité est absente ou unknown/unavailable, chaque mode renvoie faux. READ requis pour chaque cible. Vérifie à cet instant ; utiliser un déclencheur pour les changements suivants.'));
  }};
  generator.forBlock.ha_js_entities_match = block => {
    const raw=block.getFieldValue('ENTITIES'),state=block.getFieldValue('STATE'),mode=block.getFieldValue('MODE');
    if(typeof raw!=='string'||raw.length>25700||!validEntityList(raw))
      throw Error(tr('Entitätenprüfung: 1–100 gültige Entitäten auswählen.','Entity check: select 1–100 valid entities.','Vérification : sélectionner 1 à 100 entités valides.'));
    const ids=entityList(raw);
    if(!['all','any','none'].includes(mode)||typeof state!=='string'||!state.length||state.length>255)throw Error('Invalid entity state comparison');
    return [`ha.entitiesMatch(${JSON.stringify([...new Set(ids)])},${JSON.stringify(state)},${JSON.stringify(mode)})`,0];
  };
  jsTypes.push('ha_js_entities_match');
}

export function addEntityStateGroupToolbox(toolbox,mode) {
  if(mode!=='js')return;
  const category=toolbox.contents?.find(c=>c.contents?.some(b=>b.type==='ha_js_state_is'));
  if(!category)throw Error('Logic category unavailable');
  if(!category.contents.some(b=>b.type==='ha_js_entities_match'))category.contents.unshift({kind:'block',type:'ha_js_entities_match'});
}
