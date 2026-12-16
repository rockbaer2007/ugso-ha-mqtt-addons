// Generic Blockly variables carry Value; validity is checked when the timer starts.
export function registerTimerInputs(Blockly) {
  for (const type of ['ha_js_timeout','ha_js_interval']) {
    const definition = Blockly.Blocks[type], original = definition.init;
    definition.init = function () {
      original.call(this);
      this.getInput('MS').setCheck(['Number','Value']);
    };
  }
}
