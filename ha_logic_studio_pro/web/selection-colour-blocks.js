import {selectionExpression,selectionSpec} from './selection-colour.js';

export function selectionColourYaml(block,read) {
  const type=block.type.replace(/^ugso_/,''),field=name=>block.getFieldValue(name);
  if(type.startsWith('entities_'))return selectionExpression(type.slice(9),field('TARGET'),field('DOMAIN'));
  const value=read('VALUE'),valid=v=>`((${v}) is number and (${v}) is not boolean and 1 <= (${v}) <= 1000000)`;
  if(type==='temperature_convert')return `(1000000 / (${value}) if ${valid(value)} else (none + 1))`;
  if(type==='temperature_clamp') {
    const min=read('MIN'),max=read('MAX');
    return `((([${min}, ([${value}, ${max}] | min)] | max) + 0.5) | round(0, 'floor') | int if ${[value,min,max].map(valid).join(' and ')} and (${min}) <= (${max}) and (${min}) == (${min} | int) and (${max}) == (${max} | int) else (none + 1))`;
  }
  throw Error('Unknown selection/colour block');
}
export function registerSelectionColour(B,generator,language,entityField,jsTypes,catalog,known) {
  const tr=(de,en,fr)=>({de,en,fr})[language()]??en;
  for(const mode of ['js','yaml']) {
    const prefix=mode==='js'?'ha_js_':'ugso_';
    for(const [kind,labels]of [['area',['Bereich','Area','Zone']],['device',['Gerät','Device','Appareil']],['label',['Label','Label','Étiquette']]]) {
      const type=prefix+'entities_'+kind;
      B.Blocks[type]={init(){
        this.appendDummyInput().appendField(tr('Entitätenliste aus','Entity list from','Liste d’entités de')).appendField(tr(...labels));
        const spec=entityField('');
        this.appendDummyInput().appendField(B.fieldRegistry.fromJson({...spec,type:'ugso_field_ha_choice',name:'TARGET',text:'',choice:{kind:kind+'_id'}}),'TARGET');
        this.appendDummyInput().appendField(tr('Domäne (leer = alle)','Domain (empty = all)','Domaine (vide = tous)')).appendField(new B.FieldTextInput(''),'DOMAIN');
        this.setOutput(true,mode==='js'?'Array':null);this.setColour('#8070ac');this.setInputsInline(false);
        this.setTooltip(tr('Aktuelle Zuordnung beim Ausführen abfragen. Labels nur direkt an Entitäten. Sortiert, ohne Duplikate; keine Treffer = leere Liste. Blocks JS: nur READ-freigegebene Ziele, höchstens 100. Keine zusätzlichen Schreibrechte.','Query current membership when reached. Only labels directly on entities. Sorted and unique; no matches = empty list. Blocks JS: READ-permitted targets only, at most 100. No additional write permissions.','Interroger l’affectation actuelle à l’exécution. Étiquettes directement sur les entités uniquement. Triée, sans doublons ; aucun résultat = liste vide. Blocks JS : cibles autorisées en READ, au plus 100. Aucun droit d’écriture ajouté.'));
      }};
      if(mode==='js')generator.forBlock[type]=block=>{const target=block.getFieldValue('TARGET'),domain=block.getFieldValue('DOMAIN');selectionSpec(kind,target,domain);return [`(await ha.entitiesBy(${JSON.stringify(kind)},${JSON.stringify(target)},${JSON.stringify(domain)}))`,0];};
      if(mode==='js')jsTypes.push(type);else{catalog.add(type);known.add(type);}
    }
    for(const operation of ['convert','clamp']) {
      const type=prefix+'temperature_'+operation;
      B.Blocks[type]={init(){
        this.appendValueInput('VALUE').appendField(tr('Farbtemperatur','Colour temperature','Température de couleur'));
        if(operation==='convert')this.appendDummyInput().appendField(new B.FieldDropdown([['Kelvin → Mired','kelvin'],['Mired → Kelvin','mired']]),'UNIT');
        else {this.appendValueInput('MIN').appendField(tr('Minimum K','Minimum K','Minimum K'));this.appendValueInput('MAX').appendField(tr('Maximum K','Maximum K','Maximum K'));}
        this.setOutput(true,mode==='js'?'Number':null);this.setColour('#ad6841');this.setInputsInline(false);
        this.setTooltip(tr('Kelvin ↔ Mired: 1000000 / Wert, ohne Rundung. Begrenzen: ganzzahlige Kelvin innerhalb Min/Max. Zahlen 1–1000000, keine Texte, Null oder ungültigen Werte. Keine Lampe schalten; HA verwendet color_temp_kelvin.','Kelvin ↔ Mired: 1000000 / value, without rounding. Clamp: integer Kelvin within min/max. Numbers 1–1000000, no strings, zero or invalid values. Does not switch a light; HA uses color_temp_kelvin.','Kelvin ↔ Mired : 1000000 / valeur, sans arrondi. Limiter : Kelvin entiers dans min/max. Nombres de 1 à 1000000 ; sans texte, zéro ou valeur invalide. Ne commande aucune lampe ; HA utilise color_temp_kelvin.'));
      }};
      if(mode==='js')generator.forBlock[type]=(block,code)=>{
        if(operation==='convert'&&!['kelvin','mired'].includes(block.getFieldValue('UNIT')))throw Error('Invalid temperature unit');
        const args=(operation==='convert'?['VALUE']:['VALUE','MIN','MAX']).map(key=>{const value=code.valueToCode(block,key,0);if(!value)throw Error('Connect colour temperature inputs');return value;});
        return [`ha.${operation==='convert'?'temperatureConvert':'temperatureClamp'}(${args.join(',')})`,0];
      };
      if(mode==='js')jsTypes.push(type);else{catalog.add(type);known.add(type);}
    }
  }
}
export function addSelectionColourToolbox(toolbox,mode) {
  const prefix=mode==='js'?'ha_js_':'ugso_',number=mode==='js'?'math_number':'ugso_number';
  for(const category of toolbox.contents??[]) {
    if(category.contents?.some(block=>block.type===(mode==='js'?'lists_create_with':'ugso_list_new')))
      for(const kind of ['area','device','label'])category.contents.push({kind:'block',type:prefix+'entities_'+kind});
    if(category.contents?.some(block=>block.type===(mode==='js'?'colour_picker':'ugso_colour')))
      for(const operation of ['convert','clamp'])category.contents.push({kind:'block',type:prefix+'temperature_'+operation,inputs:Object.fromEntries((operation==='convert'?[['VALUE',4000]]:[['VALUE',4000],['MIN',2000],['MAX',6500]]).map(([name,value])=>[name,{shadow:{type:number,fields:{NUM:value}}}]))});
  }
}
