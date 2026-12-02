const key = block => {
  const name=block.getFieldValue('KEY');
  if(!/^[a-z][a-z0-9_]{0,47}$/.test(name)||['constructor','prototype'].includes(name))throw Error('Invalid project variable name');
  return name;
};
const helper = block => {
  const id=block.getFieldValue('ENTITY');
  if(!/^input_text\.[a-z0-9_]+$/.test(id))throw Error('Select an input_text helper for persistence');
  return id;
};
export function projectVariableYaml(block,read) {
  const name=key(block);
  if(block.type==='ugso_project_variable_get')return name;
  const entity=helper(block), value=read('VALUE');
  if(block.type==='ugso_project_variable_define')return {variables:{[name]:`{{ states(${JSON.stringify(entity)}) | from_json(${value}) }}`}};
  if(block.type==='ugso_project_variable_set')return {action:'input_text.set_value',target:{entity_id:entity},data:{value:`{{ (${value}) | to_json }}`}};
  throw Error('Unknown project variable block');
}
export function registerProjectVariables(B,generator,language,entityField,jsTypes,catalog,known) {
  const tr=(de,en,fr)=>({de,en,fr})[language()]??en;
  for(const mode of ['js','yaml'])for(const kind of ['define','set','get']) {
    const type=(mode==='js'?'ha_js_':'ugso_')+'project_variable_'+kind;
    B.Blocks[type]={init() {
      this.appendDummyInput().appendField(kind==='define'?tr('Projektvariable laden / anlegen','Load / define project variable','Charger / définir variable du projet'):kind==='set'?tr('Projektvariable speichern','Save project variable','Enregistrer variable du projet'):tr('Projektvariable','Project variable','Variable du projet'))
        .appendField(new B.FieldTextInput('zaehler'),'KEY');
      if(kind!=='get') {
        if(mode==='js'&&kind==='define')this.appendDummyInput().appendField(tr('dauerhaft','persistent','persistante')).appendField(new B.FieldCheckbox('TRUE'),'PERSIST');
        if(mode==='yaml'){
          this.appendDummyInput().appendField(tr('Speicherhelfer','Storage helper','Assistant de stockage')).appendField(B.fieldRegistry.fromJson(entityField('input_text.projekt_speicher')),'ENTITY');
          this.getField('ENTITY').choiceSpec_={kind:'entity_id',domains:['input_text']};
        }
        this.appendValueInput('VALUE').appendField(kind==='define'?tr('Startwert falls neu','Initial value if new','Valeur initiale si nouvelle'):tr('Wert','Value','Valeur'));
        this.setPreviousStatement(true,mode==='js'?null:'Action');this.setNextStatement(true,mode==='js'?null:'Action');
      } else this.setOutput(true,mode==='js'?null:['String','Boolean','RuntimeNumber','Value']);
      this.setColour('#a65b80');
      this.setTooltip(mode==='js'?tr('Eigener Projektname: Zahl, Text, Boolean oder null. Laden vor Lesen/Schreiben. Dauerhaft überlebt Projekt-/App-Neustarts. Keine HA-Entität. Normale Blockly-Variablen bleiben unverändert.','Project-local name: number, text, boolean or null. Load before reading/writing. Persistence survives project/app restarts. No HA entity. Ordinary Blockly variables are unchanged.','Nom local au projet : nombre, texte, booléen ou null. Charger avant lecture/écriture. Persistance après redémarrage du projet/de l’app. Sans entité HA. Variables Blockly ordinaires inchangées.'):
        tr('Blocks A: vorhandenen input_text-Helfer als JSON-Speicher verwenden, maximal 255 Zeichen. Laden setzt die lokale HA-Variable. Nach Speichern erneut laden, um die lokale Variable zu aktualisieren. Helfer ohne initial anlegen, damit HA ihn wiederherstellt.','Blocks A: existing input_text helper stores JSON, at most 255 characters. Load sets the local HA variable. Load again after saving to refresh the local value. Create helper without initial so HA restores it.','Blocks A : assistant input_text existant pour JSON, 255 caractères maximum. Charger définit la variable HA locale. Recharger après enregistrement. Assistant sans initial pour restauration par HA.'));
    }};
    if(mode==='js') {
      jsTypes.push(type);
      generator.forBlock[type]=(block,code)=>{
        const name=JSON.stringify(key(block));
        if(kind==='get')return [`ha.getVariable(${name})`,0];
        const value=code.valueToCode(block,'VALUE',0);if(!value)throw Error('Connect project variable value');
        return kind==='define'?`await ha.defineVariable(${name},${value},${block.getFieldValue('PERSIST')==='TRUE'});\n`:`await ha.setVariable(${name},${value});\n`;
      };
    } else {catalog.add(type);known.add(type);}
  }
  // Keep the native Blockly gear editor and serialization for named function inputs.
  for(const type of ['procedures_defreturn','procedures_defnoreturn']) {
    const init=B.Blocks[type].init;
    B.Blocks[type].init=function(){init.call(this);this.setTooltip(tr('Eigene Funktion: Name am Block, benannte Eingänge über das Zahnrad. Parameter mit Variablenblöcken lesen. Rückgabewert am Rückgabe-Eingang. Blocks A: Wertfunktionen ohne Aktionen/Rekursion; Aufrufe werden in HA/Jinja aufgelöst.','Custom function: edit name on block, named inputs through the gear. Read parameters using variable blocks; connect the return value. Blocks A: value functions without actions/recursion; calls expand into HA/Jinja.','Fonction personnalisée : nom sur le bloc, entrées nommées via engrenage. Lire les paramètres avec les blocs de variable ; connecter le retour. Blocks A : fonctions de valeur sans actions/récursion, appels développés en HA/Jinja.'));};
  }
}
export function addProjectVariableToolbox(toolbox,mode) {
  const category=toolbox.contents?.find(c=>['VARIABLE','UGSO_VARIABLES'].includes(c.custom)||c.contents?.some(x=>['variables_set','ugso_variable_set'].includes(x.type)));
  if(!category)throw Error('Variable toolbox missing');
  // Dynamic variable flyouts are extended by registerProjectVariableFlyout below.
  if(category.custom){category.contents=projectVariableFlyout(category.contents??[],mode);return;}
  for(const kind of ['define','set','get'])category.contents.push({kind:'block',type:(mode==='js'?'ha_js_':'ugso_')+'project_variable_'+kind});
}
export function projectVariableFlyout(rows,mode) {
  return [...rows,...['define','set','get'].map(kind=>({kind:'block',type:(mode==='js'?'ha_js_':'ugso_')+'project_variable_'+kind,
    ...(kind!=='get'?{inputs:{VALUE:{shadow:{type:mode==='js'?'math_number':'ugso_number',fields:{NUM:0}}}}}:{})}))];
}
