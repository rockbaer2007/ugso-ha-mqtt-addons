import test from 'node:test';
import assert from 'node:assert/strict';
import {createStateTools} from '../runtime/state-tools.mjs';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {addStateToolsToolbox, registerStateTools, stateToolTypes} from '../web/state-tools-blocks.js';
import * as BlocklyModule from 'blockly/core';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const flush = async () => { for (let i=0;i<8;i++) await Promise.resolve(); };
function fixture(initial = 'off', action = async () => {}) {
  let time = 0;
  const states = new Map([['switch.demo', {state: initial, attributes: {}}]]);
  const callbacks = [], errors = [];
  const tools = createStateTools({read: id => states.get(id) ?? null, action,
    invoke: (fn, ...args) => { try { const result=fn(...args); result?.catch?.(e=>errors.push(e)); return result; } catch(e) {errors.push(e);throw e;} },
    now: () => time});
  return {tools, states, callbacks, errors,
    advance: at => {time=at;tools.tick();},
    change: (state, at=time, entity='switch.demo') => {
      time=at;const previous=states.get(entity)??null,current=state===null?null:{state,attributes:{}};
      if(current)states.set(entity,current);else states.delete(entity);
      tools.dispatch({type:'state',entity,previous,current});
    }};
}
test('binary status preserves on/off and never coerces unavailable, missing or arbitrary text to true', () => {
  const f=fixture();
  for(const [input,expected] of [['on','on'],['off','off'],['unknown','unknown'],['unavailable','unknown'],['half','unknown'],['','unknown'],[null,'unknown']]) {
    f.change(input);assert.equal(f.tools.binaryStatus('switch.demo'),expected);
  }
  assert.equal(f.tools.binaryStatus('sensor.absent'),'unknown');
  assert.throws(()=>f.tools.binaryStatus('switch.demo\''));
});
test('wait is installed before action and requires both acknowledgement and the current target state', async () => {
  let acknowledge, called=0;
  const f=fixture('off',()=>{called++;return new Promise(r=>{acknowledge=r;});});
  let completed=false;
  const result=f.tools.actionAndWait('switch.turn_on','switch.demo',{state:'on',timeoutMs:1000}).then(x=>{completed=true;return x;});
  assert.equal(called,1);f.change('on',10);await flush();assert.equal(completed,false);
  f.change('off',20);acknowledge();await flush();assert.equal(completed,false);
  f.change('on',30);assert.deepEqual(await result,{ok:true,reason:'success'});
});
test('a current matching state still requires successful action acceptance; failures can be handled', async () => {
  const f=fixture('on',async()=>{throw Error('denied');});
  const result=await f.tools.actionAndWait('switch.turn_on','switch.demo',{state:'on',timeoutMs:100});
  assert.equal(result.ok,false);assert.equal(result.reason,'action_error');assert.equal(result.error,'denied');
  const good=fixture('on');assert.equal((await good.tools.actionAndWait('switch.turn_on','switch.demo',{state:'on',timeoutMs:100})).ok,true);
});
test('timeouts resolve once without retry or a late successful continuation', async () => {
  let acknowledge,calls=0;
  const f=fixture('off',()=>{calls++;return new Promise(r=>{acknowledge=r;});});
  const pending=f.tools.actionAndWait('switch.turn_on','switch.demo',{state:'on',timeoutMs:100});
  f.advance(100);assert.deepEqual(await pending,{ok:false,reason:'timeout'});
  acknowledge();f.change('on',101);await flush();assert.equal(calls,1);assert.equal(f.tools.nextDue(),Infinity);
});
test('separate observed entity and invalid inputs do not bypass read validation', async () => {
  let calls=0;
  const tools=createStateTools({read:()=>{throw Error('READ denied');},action:()=>calls++,invoke:fn=>fn(),now:()=>0});
  await assert.rejects(tools.actionAndWait('switch.turn_on','switch.demo',{entity:'binary_sensor.feedback',state:'on',timeoutMs:1}),/READ denied/);
  assert.equal(calls,0);
  const f=fixture();
  await assert.rejects(f.tools.actionAndWait('switch.turn_on','switch.demo',{state:'on',timeoutMs:0}));
  await assert.rejects(f.tools.actionAndWait('switch.turn_on','switch.demo',{state:'on',timeoutMs:Infinity}));
});
test('stable-state trigger has no startup event, resets on changes and ignores attribute-only notifications', () => {
  const f=fixture('on'),out=[];f.tools.onStateFor('switch.demo','on',100,e=>out.push(e.current.state));
  f.advance(500);assert.deepEqual(out,[]);
  f.change('off',510);f.change('on',520);f.change('on',560);f.advance(619);assert.deepEqual(out,[]);
  f.advance(620);assert.deepEqual(out,['on']);f.advance(1000);assert.equal(out.length,1);
  f.change('off',1100);f.change('on',1110);f.change('off',1150);f.advance(2000);assert.equal(out.length,1);
});
test('zero hold time is a transition trigger and unsubscribe releases it', () => {
  const f=fixture(),out=[];const stop=f.tools.onStateFor('switch.demo','on',0,()=>out.push(1));
  f.change('on');assert.equal(out.length,1);stop();f.change('off');f.change('on');assert.equal(out.length,1);
});
for(const direction of ['above','below']) test('numeric threshold '+direction+' is exclusive, rearms with hysteresis and ignores invalid recovery', () => {
  const f=fixture(direction==='above'?'90':'110'),out=[];
  f.tools.onThreshold('switch.demo',direction,100,5,e=>out.push(e.current.state));
  const values=direction==='above'?['100','101','102','99','101','95','101']:['100','99','98','101','99','105','99'];
  for(const value of values)f.change(value);
  assert.equal(out.length,2);
  f.change('unavailable');f.change(direction==='above'?'120':'80');assert.equal(out.length,2);
  f.change(direction==='above'?'95':'105');f.change(direction==='above'?'101':'99');assert.equal(out.length,3);
  assert.throws(()=>f.tools.onThreshold('switch.demo',direction,Infinity,0,()=>{}));
  assert.throws(()=>f.tools.onThreshold('switch.demo',direction,1,-1,()=>{}));
});
test('debounce keeps only the last callback after a quiet period and supports cancellation and independent names', async () => {
  const f=fixture(),out=[];
  f.tools.debounce('a',100,()=>out.push(1));f.advance(50);f.tools.debounce('a',100,()=>out.push(2));
  f.tools.debounce('b',20,()=>out.push(3));f.advance(70);await flush();assert.deepEqual(out,[3]);
  f.advance(149);assert.deepEqual(out,[3]);f.advance(150);await flush();assert.deepEqual(out,[3,2]);
  f.tools.debounce('a',100,()=>out.push(4));assert.equal(f.tools.cancelGate('a'),true);f.advance(300);assert.deepEqual(out,[3,2]);
});
test('throttle is leading-only and never overlaps the active callback, even after cancellation', async () => {
  const f=fixture(),out=[];let finish;
  assert.equal(f.tools.throttle('a',100,()=>{out.push(1);return new Promise(r=>{finish=r;});}),true);
  assert.equal(f.tools.throttle('a',100,()=>out.push(2)),false);
  f.advance(200);assert.equal(f.tools.throttle('a',100,()=>out.push(3)),false);
  f.tools.cancelGate('a','throttle');assert.equal(f.tools.throttle('a',100,()=>out.push(4)),false);
  finish();await flush();assert.equal(f.tools.throttle('a',100,()=>out.push(5)),true);await flush();
  f.advance(400);assert.deepEqual(out,[1,5]);
});
test('disconnect cancels waits, stable periods and pending gates; reconnect establishes a fresh baseline', async () => {
  const f=fixture(),out=[];
  f.tools.onStateFor('switch.demo','on',100,()=>out.push('stable'));f.change('on',10);
  f.tools.debounce('d',100,()=>out.push('debounce'));
  const pending=f.tools.actionAndWait('switch.turn_off','switch.demo',{state:'off',timeoutMs:1000});
  f.tools.connection(false);assert.equal((await pending).reason,'disconnected');f.advance(500);assert.deepEqual(out,[]);
  f.tools.connection(true);f.advance(1000);assert.deepEqual(out,[]);
  f.change('off',1010);f.change('on',1020);f.advance(1120);assert.deepEqual(out,['stable']);
});
test('named filter and subscription limits are bounded, callbacks remain independently removable', () => {
  const f=fixture();
  for(let i=0;i<32;i++)f.tools.debounce('d'+i,100,()=>{});
  assert.throws(()=>f.tools.debounce('overflow',100,()=>{}));
  assert.doesNotThrow(()=>f.tools.debounce('d0',100,()=>{}));
  for(let i=0;i<32;i++)f.tools.onStateFor('switch.demo','on',10,()=>{});
  assert.throws(()=>f.tools.onStateFor('switch.demo','on',10,()=>{}));
});
const b=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
const log=value=>b('ha_js_log',{}, {VALUE:b('text',{TEXT:value})});
const snapshot=(...blocks)=>({blocks:{languageVersion:0,blocks}});
test('shipped generators produce the new ordered action branches and direct binary status without boolean coercion', async () => {
  const wait=b('ha_js_action_wait',{ENTITY:'light.flur',WATCH_ENTITY:'light.flur',ACTION:'light.turn_on',STATE:'on',SECONDS:1},
    {SUCCESS:log('success'),ERROR:log('error')});
  const source=generateBlocks(snapshot(wait),'Wait');assert.match(source,/await ha.actionAndWait/);
  const result=await testRun(source);
  assert.ok(result.trace.some(e=>e.type==='log'&&e.message==='success'));assert.ok(!result.trace.some(e=>e.message==='error'));
  const binary=b('ha_js_binary_branch',{ENTITY:'sensor.absent'},{ON:log('on'),OFF:log('off'),UNKNOWN:log('unknown')});
  const unknown=await testRun(generateBlocks(snapshot(binary),'Binary'));
  assert.deepEqual(unknown.trace.filter(e=>e.type==='log').map(e=>e.message),['unknown']);
});
test('simulator advances stable-state and debounce time without real writes or sleeps', async () => {
  const stable=b('ha_js_state_for',{ENTITY:'light.flur',STATE:'on',SECONDS:2},{DO:log('stable')});
  const debounce=b('ha_js_debounce',{NAME:'test',SECONDS:1},{DO:log('debounce')});
  const result=await testRun(generateBlocks(snapshot(stable,debounce),'Virtual time'));
  const messages=result.trace.filter(e=>e.type==='log').map(e=>e.message);
  assert.ok(messages.includes('stable'));assert.ok(messages.includes('debounce'));
  assert.ok(result.trace.some(e=>e.type==='simulated-state-tool'));
});
test('simulator exposes a real timeout branch for an unobserved feedback entity', async () => {
  const wait=b('ha_js_action_wait',{ENTITY:'light.flur',WATCH_ENTITY:'binary_sensor.feedback',ACTION:'light.turn_on',STATE:'on',SECONDS:1},
    {SUCCESS:log('success'),ERROR:b('ha_js_log',{}, {VALUE:b('ha_js_wait_result')})});
  const result=await testRun(generateBlocks(snapshot(wait),'Timeout'));
  assert.deepEqual(result.trace.filter(e=>e.type==='log').map(e=>e.message),['timeout']);
});
test('checked actions nested in reusable procedures make the definition and caller await completion', async () => {
  const action=b('ha_js_action_wait',{ENTITY:'light.flur',WATCH_ENTITY:'light.flur',ACTION:'light.turn_on',STATE:'on',SECONDS:1},
    {SUCCESS:log('procedure reached'),ERROR:log('procedure failed')});
  const definition=b('procedures_defnoreturn',{NAME:'checked'},{STACK:action});
  const call={type:'procedures_callnoreturn',extraState:{name:'checked',params:[]},next:{block:log('after procedure')}};
  const source=generateBlocks(snapshot(definition,call),'Procedure');
  assert.match(source,/async function checked/);assert.match(source,/await checked\(\)/);
  const result=await testRun(source);
  assert.deepEqual(result.trace.filter(e=>e.type==='log').map(e=>e.message),['procedure reached','after procedure']);
});
test('TypeScript exposes all new APIs with checked state, direction, result and duration arguments', () => {
  assert.deepEqual(checkTypeScript('const status: "on" | "off" | "unknown" = ha.binaryStatus("switch.demo");\nconst result = await ha.actionAndWait("switch.turn_on", "switch.demo", {state:"on", timeoutMs:1000});\nha.onStateFor("switch.demo", "on", 100, event => ha.log(event.current?.state ?? "unknown"));\nha.onThreshold("sensor.power", "above", 100, 5, () => {});\nha.debounce("d", 100, () => {});\nha.throttle("t", 100, () => {});\nha.cancelGate("d");'),[]);
  assert.ok(checkTypeScript('ha.onThreshold("sensor.power", "sideways", 1, 0, () => {});').length);
});
test('new palette entries are grouped in existing JS categories without changing Blocks A', () => {
  const toolbox={contents:['ha_js_action','convert_toboolean','ha_js_on_state','ha_js_timeout_fixed'].map(type=>({contents:[{type}]}))};
  addStateToolsToolbox(toolbox,'js');addStateToolsToolbox(toolbox,'js');
  assert.equal(toolbox.contents.flatMap(c=>c.contents).filter(b=>stateToolTypes.includes(b.type)).length,stateToolTypes.length);
  const native={contents:[]};addStateToolsToolbox(native,'yaml');assert.deepEqual(native,{contents:[]});
});
test('all nine blocks retain entity IDs, decimal fields and branches through DE EN FR save/load', () => {
  const B=Reflect.get(BlocklyModule,'default')??BlocklyModule;
  let locale='de';
  registerStateTools(B,{forBlock:{}},()=>locale,text=>({type:'field_input',name:'ENTITY',text}),[],new Set(),new Set());
  for(locale of ['de','en','fr']) {
    const w=new B.Workspace(),copy=new B.Workspace();
    try {
      for(const type of stateToolTypes) {
        const block=w.newBlock(type);
        if(block.getField('ENTITY'))block.setFieldValue('input_boolean.example','ENTITY');
        if(block.getField('WATCH_ENTITY'))block.setFieldValue('sensor.feedback','WATCH_ENTITY');
        if(block.getField('SECONDS'))block.setFieldValue(0.125,'SECONDS');
      }
      const saved=B.serialization.workspaces.save(w);B.serialization.workspaces.load(saved,copy);
      assert.deepEqual(B.serialization.workspaces.save(copy),saved);
      for(const block of copy.getTopBlocks()) {
        if(block.getField('ENTITY'))assert.equal(block.getFieldValue('ENTITY'),'input_boolean.example');
        if(block.getField('WATCH_ENTITY'))assert.equal(block.getFieldValue('WATCH_ENTITY'),'sensor.feedback');
        if(block.getField('SECONDS'))assert.equal(block.getFieldValue('SECONDS'),0.125);
      }
      const wait=copy.getTopBlocks().find(b=>b.type==='ha_js_action_wait');
      assert.ok(wait.toString().includes({de:'Aktion ausführen',en:'Run action',fr:'Exécuter une action'}[locale]));
      const binary=copy.getTopBlocks().find(b=>b.type==='ha_js_binary_branch');
      assert.ok(binary.getInput('ON')&&binary.getInput('OFF')&&binary.getInput('UNKNOWN'));
    } finally {w.dispose();copy.dispose();}
  }
});

function realRuntime(source, expected, failure = false, config = {}, disconnect = false) {
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['--import',new URL('./fixtures/state-tools-preload.mjs',import.meta.url).href,
      fileURLToPath(new URL('../runtime/live-run.mjs',import.meta.url))],
      {env:{...process.env,UGSO_TEST_ACTION_FAILURE:failure?'1':'0',UGSO_TEST_DISCONNECT:disconnect?'1':'0'},stdio:['pipe','pipe','pipe']});
    child.stdin.end(JSON.stringify({source,language:'javascript',homeAssistant:{token:'offline-test',readAll:true,writeAll:true,...config}}));
    const messages=[];let buffer='',stderr='';
    const timeout=setTimeout(()=>{child.kill();reject(Error('Runtime timed out: '+JSON.stringify(messages)+stderr));},7000);
    child.stderr.on('data',x=>{stderr+=x;});
    child.stdout.on('data',x=>{
      buffer+=x;let end;
      while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);if(line)messages.push(JSON.parse(line));}
      if(messages.filter(m=>m.type==='log').length>=expected||messages.some(m=>m.type==='error'))child.kill();
    });
    child.on('error',reject);child.on('close',()=>{clearTimeout(timeout);resolve({messages,stderr});});
  });
}
test('real QuickJS waits for observed feedback and continues in order', async()=>{
  const r=await realRuntime('const result=await ha.actionAndWait("switch.turn_on","switch.demo",{state:"on",timeoutMs:1000});ha.log(result.reason);ha.log(ha.readState("switch.demo"));',2);
  assert.equal(r.stderr,'');assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['success','on']);
});
test('real QuickJS math API computes independent averages, counter deltas and kWh without HA writes',async()=>{
 const source=`ha.log(ha.movingAverage('a',10,2));ha.log(ha.movingAverage('a',20,2));ha.log(ha.counterDelta('c',100));ha.log(ha.counterDelta('c',101.5));ha.log(ha.energyFromPower('e',1000,{maxGapMs:3600000},0));ha.log(ha.energyFromPower('e',1000,{maxGapMs:3600000},3600000));ha.log(ha.resetCalculation('a'));`;
 const r=await realRuntime(source,7);assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['10','15','0','1.5','0','1','true']);
});
test('real reconnect signal clears energy baseline instead of integrating stale power',async()=>{
 const r=await realRuntime(`ha.log('initial:'+ha.energyFromPower('e',1000));ha.timeout('check-energy',1500,()=>ha.log(ha.energyFromPower('e',1000)===0?'energy baseline cleared':'unexpected energy'));`,4,false,{},true);
 assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);const logs=r.messages.filter(m=>m.type==='log').map(m=>m.text);assert.ok(logs.includes('initial:0'));assert.ok(logs.includes('energy baseline cleared'));assert.ok(logs.some(m=>m.includes('wiederhergestellt')));
});
test('real sequence awaits recoverable HA actions and real pauses in order',async()=>{
 const source=`const start=Date.now();await ha.forEachEntity(['switch.demo','switch.second'],async(id)=>{await ha.callEntityAction('switch.turn_on',id);ha.log(id);},{pauseMs:80});ha.log(Date.now()-start>=80?'pause OK':'too fast');`;
 const r=await realRuntime(source,3);
 assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['switch.demo','switch.second','pause OK']);
});
test('real sequence handles WRITE denial and service failure without a fatal host error',async()=>{
 for(const failure of [false,true]){
  const source=`await ha.forEachEntity(['switch.demo','switch.second'],async id=>{await ha.callEntityAction('switch.turn_on',id);ha.log('unexpected');},{errorMode:'continue',onError:async(error,id)=>ha.log('handled:'+id)});ha.log('finished');`;
  const r=await realRuntime(source,3,failure,failure?{}:{writeAll:false,writable:[]});
  assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['handled:switch.demo','handled:switch.second','finished']);
 }
});
test('real QuickJS handles rejected action in its branch without stopping the project', async()=>{
  const r=await realRuntime('const result=await ha.actionAndWait("switch.turn_on","switch.demo",{state:"on",timeoutMs:1000});ha.log(result.reason);ha.log("still running");',2,true);
  assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['action_error','still running']);
});
test('real QuickJS uses timeout branch for absent feedback', async()=>{
  const r=await realRuntime('const result=await ha.actionAndWait("switch.turn_on","switch.demo",{entity:"sensor.power",state:"101",timeoutMs:100});ha.log(result.reason);',1);
  assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['timeout']);
});
test('real QuickJS processes new stable and threshold subscriptions with current sensor feedback', async()=>{
  const r=await realRuntime('ha.onStateFor("sensor.power","101",50,()=>ha.log("stable"));ha.onThreshold("sensor.power","above",100,5,()=>ha.log("crossed"));await ha.setSensorState("sensor.power",101);',2);
  assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['crossed','stable']);
});
test('real QuickJS applies trailing debounce and leading throttle callbacks', async()=>{
  const r=await realRuntime('ha.debounce("d",100,()=>ha.log("old"));ha.debounce("d",100,()=>ha.log("latest"));ha.throttle("t",100,()=>ha.log("first"));ha.throttle("t",100,()=>ha.log("ignored"));',2);
  assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(r.messages.filter(m=>m.type==='log').map(m=>m.text),['first','latest']);
});
test('real bridge enforces WRITE and checks a separate READ target before any action', async()=>{
  const denied=await realRuntime('const result=await ha.actionAndWait("switch.turn_on","switch.demo",{state:"on",timeoutMs:1000});ha.log(result.reason);ha.log(ha.readState("switch.demo"));',2,false,{writeAll:false,writable:[]});
  assert.deepEqual(denied.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(denied.messages.filter(m=>m.type==='log').map(m=>m.text),['action_error','off']);
  const unreadable=await realRuntime('try {await ha.actionAndWait("switch.turn_on","switch.demo",{entity:"sensor.power",state:"101",timeoutMs:1000});} catch(error){ha.log("read denied");}ha.log(ha.readState("switch.demo"));',2,false,{readAll:false,readable:['switch.demo'],writeAll:true});
  assert.deepEqual(unreadable.messages.filter(m=>m.type==='error'),[]);
  assert.deepEqual(unreadable.messages.filter(m=>m.type==='log').map(m=>m.text),['read denied','off']);
});
test('real reconnect signal cancels pending waits and hold periods without firing on the new baseline', async()=>{
  const r=await realRuntime('let stable=0;ha.onStateFor("switch.demo","on",200,()=>stable++);ha.timeout("finish",1500,()=>ha.log("stable:"+stable));const result=await ha.actionAndWait("switch.turn_on","switch.demo",{entity:"sensor.power",state:"101",timeoutMs:2000});ha.log(result.reason);',4,false,{},true);
  assert.deepEqual(r.messages.filter(m=>m.type==='error'),[]);
  const logs=r.messages.filter(m=>m.type==='log').map(m=>m.text);
  assert.ok(logs.includes('disconnected'));assert.ok(logs.includes('stable:0'));assert.ok(logs.some(m=>m.includes('wiederhergestellt')));
});
