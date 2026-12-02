import {templateTokens} from './text-template.js';

const validName = name => typeof name === 'string' && /^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(name) && !['__proto__','prototype','constructor'].includes(name);
function entries(block, read) {
  const rows = [], seen = new Set();
  for (let i = 0; i < block.itemCount_; i++) {
    const name = block.getFieldValue('NAME' + i);
    if (!validName(name) || seen.has(name)) throw Error('Text template: unique placeholder names required');
    seen.add(name);
    if (!block.getInputTargetBlock('VALUE' + i)?.isEnabled()) throw Error('Text template: connect each named value');
    rows.push([name, read('VALUE' + i)]);
  }
  templateTokens(block.getFieldValue('TEMPLATE'));
  return rows;
}

// Blocks A emits a native HA/Jinja expression, with all text quoted as data.
export function textTemplateYaml(block, read) {
  const values = new Map(entries(block, read));
  const parts = templateTokens(block.getFieldValue('TEMPLATE')).map(token => {
    if (!token.name) return JSON.stringify(token.text);
    if (!values.has(token.name)) return JSON.stringify('{' + token.name + '}');
    const value = values.get(token.name);
    return `('' if (${value}) is none else ('true' if (${value}) is sameas true else ('false' if (${value}) is sameas false else (${value}) | string)))`;
  });
  return '(' + (parts.join(' ~ ') || '""') + ')';
}

export function registerTextTemplates(B, generator, language, _entityField, jsTypes, catalog, known) {
  const tr = (de,en,fr) => ({de,en,fr})[language()] ?? en;
  const colour = '#5c9d89', container = 'ugso_text_template_container', item = 'ugso_text_template_item';
  B.Blocks[container] = {init() {
    this.appendDummyInput().appendField(tr('Platzhalter','Placeholders','Paramètres'));
    this.appendStatementInput('STACK').setCheck('TextTemplateEntry');
    this.setColour(colour); this.contextMenu = false;
  }};
  B.Blocks[item] = {init() {
    this.appendDummyInput().appendField(tr('benannter Wert','named value','valeur nommée'));
    this.setPreviousStatement(true,'TextTemplateEntry'); this.setNextStatement(true,'TextTemplateEntry');
    this.setColour(colour); this.contextMenu = false;
  }};
  const mutator = 'ugso_text_template_mutator';
  B.Extensions.registerMutator(mutator, {
    saveExtraState() {return {items:this.itemCount_};},
    loadExtraState(state) {
      if (!Number.isInteger(state.items) || state.items < 0 || state.items > 32) throw Error('Invalid template input count');
      this.itemCount_ = state.items; this.updateInputs_();
    },
    mutationToDom() {const node = B.utils.xml.createElement('mutation');node.setAttribute('items',String(this.itemCount_));return node;},
    domToMutation(node) {this.loadExtraState({items:Number(node.getAttribute('items'))});},
    updateInputs_() {
      for (let i = 0; i < this.itemCount_; i++) if (!this.getInput('VALUE'+i)) {
        this.appendValueInput('VALUE'+i).appendField(tr('für','for','pour'))
          .appendField(new B.FieldTextInput(i ? 'wert'+(i+1) : 'leistung', value => validName(value) ? value : null),'NAME'+i);
      }
      for (let i=this.itemCount_; this.getInput('VALUE'+i); i++) this.removeInput('VALUE'+i);
    },
    decompose(workspace) {
      const root=workspace.newBlock(container);root.initSvg();let connection=root.getInput('STACK').connection;
      for(let i=0;i<this.itemCount_;i++){const child=workspace.newBlock(item);child.initSvg();connection.connect(child.previousConnection);connection=child.nextConnection;}
      return root;
    },
    saveConnections(root) {
      let i=0;for(let child=root.getInputTargetBlock('STACK');child;child=child.getNextBlock())if(!child.isInsertionMarker()) {
        child.templateValue_={name:this.getFieldValue('NAME'+i),connection:this.getInput('VALUE'+i++)?.connection.targetConnection};
      }
    },
    compose(root) {
      const rows=[];for(let child=root.getInputTargetBlock('STACK');child;child=child.getNextBlock())if(!child.isInsertionMarker())rows.push(child.templateValue_);
      if(rows.length>32) return;
      for(let i=0;i<this.itemCount_;i++)this.getInput('VALUE'+i).connection.targetConnection?.disconnect();
      this.itemCount_=rows.length;this.updateInputs_();
      // Keep names and connections together when entries are moved in the gear dialog.
      const used=new Set(rows.filter(Boolean).map(row=>row.name));
      rows.forEach((row,i)=>{let name=row?.name;if(!name){let n=i+1;while(used.has('wert'+n))n++;name='wert'+n;used.add(name);}this.setFieldValue(name,'NAME'+i);row?.connection?.reconnect(this,'VALUE'+i);});
    },
  }, undefined, [item]);
  for (const type of ['ha_js_text_template','ugso_text_template']) B.Blocks[type]={init() {
    this.appendDummyInput().appendField(tr('Textvorlage','Text template','Modèle de texte'));
    this.appendDummyInput().appendField(new B.FieldTextInput(tr('Die Leistung beträgt {leistung} W','Power is {leistung} W','La puissance est de {leistung} W')),'TEMPLATE');
    this.setOutput(true,type==='ha_js_text_template'?'String':null);this.setColour(colour);this.setInputsInline(false);
    this.itemCount_=1;B.Extensions.apply(mutator,this,true);this.updateInputs_();
    this.setTooltip(tr('Benannte Platzhalter {name}; Eingänge über das Zahnrad hinzufügen. Fehlende Namen bleiben sichtbar; null ergibt leeren Text. {{ und }} ergeben einzelne Klammern. Keine Codeausführung. Namen: A–Z, a–z, 0–9, Unterstrich; nicht mit einer Zahl beginnen. Maximal 32 Werte.','Named placeholders {name}; add inputs through the gear. Missing names stay visible; null becomes empty text. {{ and }} produce literal braces. No code execution. Names: A–Z, a–z, 0–9, underscore; do not start with a digit. At most 32 values.','Paramètres nommés {name} ; ajouter des entrées via l’engrenage. Les noms absents restent visibles ; null devient du texte vide. {{ et }} donnent des accolades littérales. Sans exécution de code. Noms : A–Z, a–z, 0–9, souligné ; sans chiffre initial. Au plus 32 valeurs.'));
  }};
  generator.forBlock.ha_js_text_template=(block,code)=>{
    const values=entries(block,key=>code.valueToCode(block,key,0));
    if(values.some(([,value])=>!value))throw Error('Text template: value required');
    return [`ha.templateText(${JSON.stringify(block.getFieldValue('TEMPLATE'))},{${values.map(([key,value])=>JSON.stringify(key)+':('+value+')').join(',')}})`,0];
  };
  jsTypes.push('ha_js_text_template');catalog.add('ugso_text_template');known.add('ugso_text_template');
}

export function addTextTemplateToolbox(toolbox, mode) {
  const type=mode==='js'?'ha_js_text_template':'ugso_text_template';
  const category=toolbox.contents?.find(c=>c.contents?.some(b=>b.type===(mode==='js'?'text':'ugso_text')));
  if(!category)throw Error('Text toolbox category unavailable');
  if(!category.contents.some(b=>b.type===type))category.contents.push({kind:'block',type,inputs:{VALUE0:{shadow:{type:mode==='js'?'math_number':'ugso_number',fields:{NUM:33.25}}}}});
}
