import test from 'node:test';
import assert from 'node:assert/strict';
import * as BlocklyModule from 'blockly/core';
import {javascriptGenerator} from 'blockly/javascript';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {registerProjectStart, addProjectStartToolbox, jsProjectStart, yamlProjectStart} from '../web/project-start-block.js';
const B = Reflect.get(BlocklyModule, 'default') ?? BlocklyModule;
let language = 'de';
registerProjectStart(B, javascriptGenerator, () => language, null, [], new Set(), new Set());
const block = (type, fields = {}, inputs = {}) => ({type, fields,
  inputs: Object.fromEntries(Object.entries(inputs).map(([name, value]) => [name, {block: value}]))});
const workspace = (...blocks) => ({blocks: {languageVersion: 0, blocks}});
const chain = (first, next) => ({...first, next: {block: next}});
const log = value => block('ha_js_log', {}, {VALUE: value});
const text = value => block('text', {TEXT: value});
const set = value => block('ha_js_sensor_state_decimal', {ENTITY: 'sensor.fake_wecker', STATE: value});
const init = block(jsProjectStart, {}, {DO: chain(
  {...block('controls_if', {}, {
    IF0: block('logic_compare', {OP: 'EQ'}, {A: block('ha_js_state', {ENTITY: 'switch.wecker_relay'}), B: text('off')}),
    DO0: set(33.25), ELSE: set(0),
  }), extraState: {hasElse: true}}, log(block('ha_js_state', {ENTITY: 'sensor.fake_wecker'})))});

test('startup reads the current state once and awaits output before following debug', async () => {
  const code = generateBlocks(workspace(init), 'Startup');
  assert.match(code, /await ha\.setSensorState/);
  assert.doesNotMatch(code, /onState|interval|timeout/);
  for (const [current, expected] of [['off',33.25], ['on',0]]) {
    const trace = [], states = {'switch.wecker_relay': current, 'sensor.fake_wecker': -1};
    const ha = {waitForReady: async ids => {assert.deepEqual(ids,['switch.wecker_relay']);}, readState: id => states[id], log: value => trace.push(String(value)),
      setSensorState: async (id,value) => { await new Promise(resolve => setTimeout(resolve,10)); states[id]=value; }};
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    await new AsyncFunction('ha',code)(ha);
    assert.deepEqual(trace,[String(expected)]);
    assert.equal(states['sensor.fake_wecker'],expected);
  }
});

test('native Blocks A exports a single Home Assistant start trigger and retains actions', () => {
  const code = generateBlocks(workspace(block('ugso_automation', {}, {
    TRIGGERS: block(yamlProjectStart), ACTIONS: block('ugso_sensor_state_decimal', {ENTITY:'sensor.fake_wecker', STATE:33.25}),
  })), 'Startup A');
  const data = JSON.parse(code.slice(code.indexOf('const automation = ') + 19,code.indexOf(';\nha.previewAutomation')));
  assert.deepEqual(data.triggers,[{trigger:'homeassistant',event:'start'}]);
  assert.deepEqual(data.actions,[{event:'logic_studio_set_sensor_state',event_data:{entity_id:'sensor.fake_wecker',state:33.25}}]);
});

test('both toolboxes contain one start block, and repeated augmentation is idempotent', () => {
  for (const mode of ['js','yaml']) {
    const toolbox={contents:[{kind:'category',contents:[{type:mode==='js'?'ha_js_on_state':'ugso_start_trigger'}]}]};
    addProjectStartToolbox(toolbox,mode); addProjectStartToolbox(toolbox,mode);
    assert.equal(toolbox.contents[0].contents.filter(item=>item.type===(mode==='js'?jsProjectStart:yamlProjectStart)).length,1);
  }
});

test('start blocks round-trip in DE EN FR and preserve native connection types', () => {
  for (language of ['de','en','fr']) for (const type of [jsProjectStart,yamlProjectStart]) {
    const w=new B.Workspace(), restored=new B.Workspace();
    try {
      const start=w.newBlock(type);
      assert.match(start.getTooltip(),language==='de'?/Einmal|einmal/:language==='en'?/Once|once/:/Une fois|une fois/);
      assert.ok(start.toString().includes({de:'Beim Projektstart',en:'When project starts',fr:'Au démarrage du projet'}[language]));
      B.serialization.workspaces.load(B.serialization.workspaces.save(w),restored);
      const copy=restored.getTopBlocks()[0];
      assert.equal(copy.type,type);
      if(type===jsProjectStart) { assert.ok(copy.getInput('DO')); assert.equal(copy.previousConnection,null); }
      else assert.deepEqual(copy.previousConnection.getCheck(),['Trigger']);
    } finally {w.dispose();restored.dispose();}
  }
});

test('disabled startup does not generate an initialization write', () => {
  const disabled={...init,disabledReasons:['MANUALLY_DISABLED']};
  assert.throws(()=>generateBlocks(workspace(disabled),'Disabled'),/Keine ausführbaren|No executable/);
  assert.doesNotMatch(generateBlocks(workspace(disabled,log(text('active'))),'Disabled'),/setSensorState/);
});

function live(source) {
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['--import',new URL('./fixtures/sensor-runtime-preload.mjs',import.meta.url).href,
      fileURLToPath(new URL('../runtime/live-run.mjs',import.meta.url))],
      {env:{...process.env,UGSO_TEST_WAIT_FOR_READY:'1'},stdio:['pipe','pipe','pipe']});
    // Release mock transitions only after guest initialization and subscriptions.
    // CI may load QuickJS later than a fixed timer started during HA connection.
    child.stdin.end(JSON.stringify({source:source+'\nawait ha.fireEvent("logic_studio_test_ready");',language:'javascript',
      homeAssistant:{token:'offline-test',readAll:true,writeAll:true,events:['logic_studio_test_ready']}}));
    const messages=[];let output='',errors='';
    const deadline=setTimeout(()=>{child.kill();reject(Error(JSON.stringify(messages)+errors));},7000);
    child.stderr.on('data',x=>{errors+=x;});
    child.stdout.on('data',x=>{
      output+=x;
      let end;
      while((end=output.indexOf('\n'))>=0) { const row=output.slice(0,end);output=output.slice(end+1);if(row)messages.push(JSON.parse(row)); }
      if(messages.filter(x=>x.type==='log').length>=4||messages.some(x=>x.type==='error'))child.kill();
    });
    child.on('error',reject);
    child.on('close',()=>{clearTimeout(deadline);resolve({messages,errors});});
  });
}
test('real QuickJS starts once, receives later changes without repeating init, and initializes a fresh runtime again', async () => {
  const changes=block('ha_js_on_state',{ENTITY:'switch.wecker_relay',CHANGE:'changed'},
    {BODY:log(block('ha_js_state',{ENTITY:'switch.wecker_relay'}))});
  const code=generateBlocks(workspace(init,changes),'Init and changes');
  for(let restart=0;restart<2;restart++) {
    const result=await live(code);
    assert.equal(result.errors,'');
    assert.deepEqual(result.messages.filter(x=>x.type==='error'),[]);
    assert.deepEqual(result.messages.filter(x=>x.type==='log').map(x=>x.text),['33.25','on','off','on']);
  }
});
