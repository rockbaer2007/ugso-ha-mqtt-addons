// Generic Blockly variables carry Value; validity is checked when the timer starts.
export function registerTimerInputs(Blockly, generator, language, _entityField, jsTypes) {
  for (const type of ['ha_js_timeout','ha_js_interval']) {
    const definition = Blockly.Blocks[type], original = definition.init;
    definition.init = function () {
      original.call(this);
      this.getInput('MS').setCheck(['Number','Value']);
    };
  }
  const tr=(de,en,fr)=>({de,en,fr})[language()]??en;
  Blockly.Blocks.ha_js_pause_dynamic={init() {
    this.appendValueInput('MS').setCheck(['Number','Value']).appendField(tr('Pause in ms','Pause in ms','Pause en ms'));
    this.setPreviousStatement(true);this.setNextStatement(true);this.setColour('#a5a55b');
    this.setTooltip(tr('Wartet die berechneten ganzen Millisekunden. Zahlenwert nötig; keine Textinterpretation.','Wait for the calculated integer milliseconds. Requires a number; no text interpretation.','Attend le nombre calculé de millisecondes entières. Nombre requis, sans interprétation de texte.'));
  }};
  generator.forBlock.ha_js_pause_dynamic=(block,code)=>{
    const value=code.valueToCode(block,'MS',0);if(!value)throw Error(tr('Dauer anschließen.','Connect duration.','Connecter la durée.'));
    return `await ha.pause(${value});\n`;
  };
  Blockly.Blocks.ha_js_duration_ms={init() {
    this.appendValueInput('VALUE').setCheck(['Number','Value']).appendField(tr('Dauer','Duration','Durée'));
    this.appendDummyInput().appendField(new Blockly.FieldDropdown([['ms','1'],['s','1000'],['min','60000']]),'UNIT');
    this.setInputsInline(true);this.setOutput(true,'Number');this.setColour('#a5a55b');
    this.setTooltip(tr('Wandelt einen Zahlenwert nach Millisekunden um. Texte und ungültige Zahlen werden abgewiesen.','Convert a numeric value to milliseconds. Reject strings and invalid numbers.','Convertit un nombre en millisecondes. Rejette le texte et les nombres invalides.'));
  }};
  generator.forBlock.ha_js_duration_ms=(block,code)=>{
    const value=code.valueToCode(block,'VALUE',0),unit=block.getFieldValue('UNIT');
    if(!value||!['1','1000','60000'].includes(unit))throw Error('Invalid duration input/unit');
    return [`(()=>{const value=(${value});if(typeof value!=='number'||!Number.isFinite(value))throw Error('Invalid timer duration');return value*${unit};})()`,0];
  };
  jsTypes.push('ha_js_pause_dynamic','ha_js_duration_ms');
}

export function addTimerToolbox(toolbox,mode) {
  if(mode!=='js')return;
  const category=toolbox.contents?.find(c=>c.contents?.some(b=>b.type==='ha_js_pause'));
  if(!category)throw Error('Timer toolbox missing');
  for(const type of ['ha_js_pause_dynamic','ha_js_duration_ms'])if(!category.contents.some(b=>b.type===type))category.contents.push({kind:'block',type});
}
