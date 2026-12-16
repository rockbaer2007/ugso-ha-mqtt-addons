import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {connectHomeAssistant} from '../runtime/ha-connection.mjs';
import {timerDuration} from '../runtime/timer-duration.mjs';
import {testRun} from '../runtime/test-run.mjs';
import {helperSpec,helperIssue,jsonHelperValue,provisionHelper} from '../web/iobroker-create-state.js';
import {virtualPoints,setVirtualMapping,openVirtualPoints} from '../web/virtual-points.js';
const dom=new JSDOM('<body></body>');
for(const name of ['window','document','HTMLElement','Element','DOMParser','XMLSerializer'])globalThis[name]=dom.window[name];
after(()=>dom.window.close());
const {importIoBroker,generateBlocks,getBlockCatalog}=await import('../web/vendor/pro-blocks.js');
getBlockCatalog('de','js');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function connectionFixture() {
 const sockets=[],events=[],errors=[],online=[];let release,reached;
 const pending=new Promise(resolve=>{reached=resolve;});
 class Socket extends EventTarget {
  commands=[];
  constructor(){super();sockets.push(this);queueMicrotask(()=>this.receive({type:'auth_required'}));}
  receive(body){this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(body)}));}
  close(){this.closed=true;this.dispatchEvent(new Event('close'));}
  send(raw){
   const command=JSON.parse(raw);
   this.commands.push(command);
   const response=()=>this.receive(command.type==='auth'?{type:'auth_ok'}:{type:'result',id:command.id,success:true,
    result:command.type==='get_config'?{state:'RUNNING',time_zone:'UTC'}:command.type==='get_states'?[]:null});
   if(command.type==='call_service'||sockets.length>1&&command.event_type==='probe_event') {release=response;reached();}
   else queueMicrotask(response);
  }
 }
 return {sockets,events,errors,online,pending,release:()=>release(),
  connect:()=>connectHomeAssistant({token:'offline-only',readable:[],writable:['rest_command.probe'],events:['probe_event','later_event']},
   e=>events.push(e),e=>errors.push(e),Socket,value=>online.push(value))};
}
test('closing a project rejects late HTTP completion and blocks new subscriptions and reads',async()=>{
 const f=connectionFixture(),ha=await f.connect();ha.start();
 const response=ha.httpGet('rest_command.probe');await f.pending;
 ha.close();f.release();
 await assert.rejects(response,/Runtime stopped/);
 assert.throws(()=>ha.subscribe('probe_event'),/Runtime stopped/);
 await assert.rejects(ha.calendarEvents('calendar.test',0,1),/Runtime stopped/);
 await assert.rejects(ha.entitiesBy('area','demo'),/Runtime stopped/);
 await sleep(10);assert.deepEqual(f.events,[]);assert.deepEqual(f.errors,[]);
});
test('stop during restored subscription cannot resurrect a closed HA connection',async()=>{
 const f=connectionFixture(),ha=await f.connect();ha.start();ha.subscribe('probe_event');ha.subscribe('later_event');
 await sleep(5);f.sockets[0].close();await f.pending;
 ha.close();f.release();await sleep(20);
 assert.equal(ha.connected(),false);assert.equal(f.sockets[1].closed,true);
 assert.deepEqual(f.online,[false]);assert.deepEqual(f.errors,[]);
 assert.equal(f.sockets[1].commands.some(c=>c.event_type==='later_event'),false);
});
test('timer durations reject NaN strings fractions negatives infinity overflow and zero intervals',async()=>{
 for(const value of [NaN,Infinity,-1,0.5,'100','bad',null,2147483648]) {
  assert.throws(()=>timerDuration(value),/Invalid timer duration/);
 }
 assert.equal(timerDuration(0),0);assert.equal(timerDuration(2147483647),2147483647);
 assert.throws(()=>timerDuration(0,true),/Invalid timer duration/);
 for(const code of ['await ha.pause(NaN);','ha.timeout("bad", "10", ()=>{});','ha.interval("bad",0,()=>{});']) {
  let result,error;try{result=await testRun(code);}catch(caught){error=caught;}
  if(error)assert.match(error.message,/Invalid timer duration/);
  else {assert.equal(result.ok,false);assert.match(JSON.stringify(result),/Invalid timer duration/);}
 }
 const result=await testRun('const duration=20+30; await ha.pause(duration); ha.log("pause"); ha.timeout("t",duration,()=>ha.log("timeout")); ha.interval("i",duration*2,()=>ha.log("interval"));');
 assert.equal(result.ok,true,JSON.stringify(result));
 assert.deepEqual(result.trace.filter(r=>r.type==='log').map(r=>r.message),['pause','timeout','interval','interval']);
});
test('imported variable timeout and interval preserve connected expressions and timer names',async()=>{
 const log=word=>`<block type="debug"><value name="TEXT"><shadow type="text"><field name="TEXT">${word}</field></shadow></value></block>`;
 for(const [kind,input] of [['timeout','DELAY_MS'],['interval','INTERVAL_MS']]) {
  const xml=`<xml><variables><variable id="d">duration</variable></variables><block type="variables_set"><field name="VAR" id="d">duration</field><value name="VALUE"><block type="math_number"><field name="NUM">75</field></block></value><next><block type="timeouts_set${kind}_variable"><field name="NAME">own_timer</field><value name="${input}"><block type="variables_get"><field name="VAR" id="d">duration</field></block></value><statement name="STATEMENT">${log(kind)}</statement></block></next></block></xml>`;
  const source=generateBlocks(importIoBroker(xml),'Variable duration');
  assert.match(source,new RegExp('ha\\.'+kind+'\\('));assert.doesNotMatch(source,/NaN/);
  const result=await testRun(source);assert.equal(result.ok,true,JSON.stringify(result));
  assert.deepEqual(result.trace.filter(r=>r.type==='log').map(r=>r.message),kind==='timeout'?[kind]:[kind,kind]);
 }
});
const jsonBlock=value=>({type:'iob_create_state',extraState:{source:'0_userdata.0.json_probe',valueType:'json'},
 inputs:{VALUE:{block:{type:'text',fields:{TEXT:value}}}}});
test('named variables in original time fields import safely with units, while code expressions stay unsupported',async()=>{
 const log='<block type="debug"><value name="TEXT"><block type="text"><field name="TEXT">after wait</field></block></value></block>';
 for(const [type,field]of [['timeouts_wait','DELAY'],['timeouts_settimeout','DELAY'],['timeouts_setinterval','INTERVAL']]) {
  const callback=type==='timeouts_wait'?'<next>'+log+'</next>':'<statement name="STATEMENT">'+log+'</statement>';
  const xml=`<xml><variables><variable id="d">duration</variable></variables><block type="variables_set"><field name="VAR" id="d">duration</field><value name="VALUE"><block type="math_number"><field name="NUM">2</field></block></value><next><block type="${type}"><field name="NAME">variable timer</field><field name="${field}">duration</field><field name="UNIT">sec</field>${callback}</block></next></block></xml>`;
  const snapshot=importIoBroker(xml),source=generateBlocks(snapshot,'Named variable duration');
  assert.doesNotMatch(source,/NaN/);assert.match(source,/value\*1000/);
  const result=await testRun(source);assert.equal(result.ok,true,JSON.stringify(result));
  assert.deepEqual(result.trace.filter(r=>r.type==='log').map(r=>r.message),type==='timeouts_setinterval'?['after wait','after wait']:['after wait']);
  assert.throws(()=>generateBlocks(importIoBroker(xml.replace('>duration</field><field name="UNIT"','>duration + arbitrary()</field><field name="UNIT"')),'Unsupported expression'));
 }
});
test('dynamic pause propagates await through Blockly procedures',async()=>{
 const pause={type:'ha_js_pause_dynamic',inputs:{MS:{block:{type:'math_number',fields:{NUM:25}}}}};
 const definition={type:'procedures_defnoreturn',fields:{NAME:'pause_test'},inputs:{STACK:{block:pause}}};
 const call={type:'procedures_callnoreturn',extraState:{name:'pause_test',params:[]}};
 const source=generateBlocks({blocks:{blocks:[definition,call]}},'Procedure wait');
 assert.match(source,/async function pause_test/);assert.match(source,/await pause_test\(\)/);
 const result=await testRun(source+'\nha.log("after");');assert.equal(result.ok,true,JSON.stringify(result));
 assert.deepEqual(result.trace.filter(r=>r.type==='log').map(r=>r.message),['after']);
});
test('JSON import maps to a bounded text helper without mutating original values or metadata',async()=>{
 const block=jsonBlock('{ "a": [1,true,null], "label": "ok" }'),before=structuredClone(block);
 const spec=helperSpec(block,'JSON example');assert.equal(spec.domain,'input_text');assert.equal(spec.json,true);
 assert.equal(spec.initial,'{"a":[1,true,null],"label":"ok"}');assert.equal(helperIssue(block),'json-text');
 const calls=[];await provisionHelper(async c=>{calls.push(c);return {id:'json_probe'};},spec);
 assert.equal(calls[0].type,'input_text/create');assert.equal(calls[1].service_data.value,spec.initial);
 assert.deepEqual(block,before);
 const snapshot={blocks:{blocks:[block]}};const point=virtualPoints(snapshot)[0];
 assert.equal(point.type,'JSON → input_text');assert.deepEqual(point.domains,['input_text']);
 assert.throws(()=>setVirtualMapping(snapshot,point.id,'input_boolean.wrong'));
 setVirtualMapping(snapshot,point.id,'input_text.json_probe');
 assert.equal(virtualPoints(snapshot)[0].entity,'input_text.json_probe');
});
test('invalid oversized or nonfinite JSON never creates a helper, including direct provisioning',async()=>{
 for(const value of ['bad','{"a":1e999}',JSON.stringify('x'.repeat(254))]) {
  const block=jsonBlock(value);assert.equal(helperSpec(block,'No'),undefined);
  assert.ok(['invalid-json','json-too-long'].includes(helperIssue(block)));
 }
 assert.equal(jsonHelperValue(JSON.stringify('x'.repeat(253))).length,255);
 assert.throws(()=>jsonHelperValue({n:NaN}),/invalid-json/);
 const calls=[];await assert.rejects(provisionHelper(async c=>calls.push(c),{domain:'input_text',name:'No',json:true,initial:'bad',config:{max:255}}));
 assert.deepEqual(calls,[]);
});
test('JSON diagnostics are complete and safe in DE EN FR, and larger JSON offers no creation',()=>{
 for(const locale of ['de','en','fr'])for(const value of ['{"ok":true}',JSON.stringify('x'.repeat(260))]){
  const snapshot={blocks:{blocks:[jsonBlock(value)]}};let view;
  openVirtualPoints({locale,snapshot:()=>snapshot,states:()=>({}),assign(){},pick(){},dialog(title,root){
   view=document.createElement('dialog');view.append(root,document.createElement('button'));document.body.append(view);return view;
  }});
  assert.match(view.textContent,/255/);assert.match(view.textContent,/JSON/);
  assert.equal(view.querySelectorAll('.virtual-point-actions button').length,value.length>255?1:2);
  view.remove();
 }
});
