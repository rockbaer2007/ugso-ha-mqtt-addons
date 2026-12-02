export const valueToolTypes=['ha_js_json_path'];

export function registerValueTools(B,generator,language,_entityField,jsTypes) {
 const tr=(de,en,fr)=>({de,en,fr})[language()]??en;
 B.Blocks.ha_js_json_path={init(){
  this.appendValueInput('OBJECT').appendField(tr('JSON-Pfad lesen','Read JSON path','Lire un chemin JSON'));
  this.appendDummyInput().appendField(tr('Pfad','Path','Chemin')).appendField(new B.FieldTextInput('daten.solar.leistung'),'PATH');
  this.appendValueInput('FALLBACK').appendField(tr('Ersatz bei fehlendem Pfad','Fallback for missing path','Valeur si chemin absent'));
  this.setOutput(true);this.setInputsInline(false);this.setColour('#a88b4a');
  this.setTooltip(tr('Liest verschachtelte eigene Objektschlüssel und Listenindizes, z. B. daten.solar.leistung oder geraete[0].wert. Fehlender Pfad liefert den Ersatzwert; 0, falsch, leerer Text und null bleiben erhalten. Keine Wildcards oder Codeausführung.','Reads nested own object keys and list indices, e.g. daten.solar.leistung or devices[0].value. Missing paths return the fallback; 0, false, empty text and null are preserved. No wildcards or code execution.','Lit les clés propres imbriquées et les indices de liste, par exemple daten.solar.leistung ou appareils[0].valeur. Si absent, renvoie la valeur de remplacement ; 0, faux, texte vide et null sont conservés. Sans joker ni exécution de code.'));
 }};
 generator.forBlock.ha_js_json_path=(block,code)=>{
  const object=code.valueToCode(block,'OBJECT',0),fallback=code.valueToCode(block,'FALLBACK',0)||'null',path=block.getFieldValue('PATH');
  if(!object)throw Error(tr('JSON-Pfad: Objekt anschließen.','JSON path: connect an object.','Chemin JSON : connecter un objet.'));
  if(typeof path!=='string'||path.length>512||!path.trim())throw Error('Invalid JSON path');
  return [`ha.jsonPath(${object},${JSON.stringify(path)},${fallback})`,0];
 };
 for(const type of valueToolTypes)jsTypes.push(type);
}

export function addValueToolsToolbox(toolbox,mode) {
 if(mode!=='js')return;
 const category=toolbox.contents?.find(c=>c.contents?.some(b=>b.type==='ha_js_object_get'));
 if(!category)throw Error('Object category unavailable');
 if(!category.contents.some(b=>b.type==='ha_js_json_path'))category.contents.unshift({kind:'block',type:'ha_js_json_path',inputs:{FALLBACK:{shadow:{type:'math_number',fields:{NUM:0}}}}});
}
