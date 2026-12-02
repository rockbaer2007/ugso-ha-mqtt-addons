import test from 'node:test';
import assert from 'node:assert/strict';
import {createStateTools} from '../runtime/state-tools.mjs';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {registerEntitySequence} from '../web/entity-sequence-blocks.js';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import * as Blockly from 'blockly/core';
const ids=['light.a','light.b','light.c'];
const fixture=(extra={})=>createStateTools({read:()=>{throw Error('Unexpected READ');},invoke:fn=>fn(),now:()=>0,...extra});
test('sequence awaits each callback and pause, snapshots and deduplicates selected order',async()=>{
 const order=[],tools=fixture({pause:async ms=>order.push('pause:'+ms)}),selected=[ids[0],ids[0],ids[1]];
 const result=await tools.forEachEntity(selected,async(id,index)=>{order.push(id+':'+index);await Promise.resolve();order.push('done');selected.push(ids[2]);},{pauseMs:25});
 assert.deepEqual(order,['light.a:1','done','pause:25','light.b:2','done']);assert.deepEqual(result,{processed:2,failed:0});
});
test('continue waits for per-entry error branch before pausing and moving on',async()=>{
 const out=[],t=fixture({pause:async ms=>out.push(ms)});
 const result=await t.forEachEntity(ids,async id=>{out.push(id);if(id===ids[1])throw Error('failed');},{pauseMs:10,errorMode:'continue',onError:async(e,id,i)=>{await Promise.resolve();out.push(e+id+i);}});
 assert.deepEqual(out,[ids[0],10,ids[1],'failedlight.b2',10,ids[2]]);assert.deepEqual(result,{processed:2,failed:1});
});
test('default stop runs handler once and aborts; error handler failures always stop',async()=>{
 for(const handlerFails of [false,true]){
  const out=[],t=fixture({pause:()=>out.push('pause')});
  await assert.rejects(t.forEachEntity(ids,async id=>{out.push(id);throw Error('original');},{errorMode:handlerFails?'continue':'stop',onError:async()=>{out.push('handler');if(handlerFails)throw Error('handler failure');}}),handlerFails?/handler failure/:/original/);
  assert.deepEqual(out,[ids[0],'handler']);
 }
});
test('all IDs and bounded options are checked before any callback',async()=>{
 const t=fixture({pause:async()=>{}});let called=0;const cb=()=>called++;
 for(const group of [null,[],['bad'],['light.a',"light.b'"],Array(101).fill('light.a')])await assert.rejects(t.forEachEntity(group,cb));
 for(const options of [null,[],{pauseMs:-1},{pauseMs:0.5},{pauseMs:3600001},{pauseMs:NaN},{pauseMs:true},{errorMode:'retry'},{onError:1}])await assert.rejects(t.forEachEntity(ids,cb,options));
 await assert.rejects(t.forEachEntity(ids,null));assert.equal(called,0);
});
test('disconnect during callback or pause aborts and cannot resume after reconnect',async()=>{
 for(const during of ['callback','pause']){
  const out=[];let t;
  const disconnect=()=>{t.connection(false);t.connection(true);};
  t=fixture({pause:async()=>{out.push('pause');disconnect();}});
  await assert.rejects(t.forEachEntity(ids,async id=>{out.push(id);if(during==='callback')disconnect();},{pauseMs:1,errorMode:'continue',onError:()=>out.push('error branch')}),/disconnected/);
  assert.deepEqual(out,during==='callback'?[ids[0]]:[ids[0],'pause']);
  t.connection(false);await assert.rejects(t.forEachEntity(ids,()=>{}),/disconnected/);
 }
});
test('four-sequence limit and cleanup on successful and failed callbacks',async()=>{
 const t=fixture();let release;const pending=new Promise(r=>release=r);
 const active=Array.from({length:4},()=>t.forEachEntity([ids[0]],()=>pending));
 await assert.rejects(t.forEachEntity(ids,()=>{}),/four/);release();await Promise.all(active);
 for(let i=0;i<6;i++)await assert.rejects(t.forEachEntity(ids,()=>{throw Error('x');}),/x/);
 assert.deepEqual(await t.forEachEntity(ids,()=>{}),{processed:3,failed:0});
});
const b=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
const log=value=>b('ha_js_log',{}, {VALUE:value});
const snapshot=(...blocks)=>({blocks:{languageVersion:0,blocks}});
const sequence=(body,error,extra={})=>b('ha_js_entities_each',{ENTITIES:'light.flur, switch.demo',PAUSE:0.025,MODE:'continue',...extra},{DO:body,...(error?{ERROR:error}:{})});
test('shipped Blockly and QuickJS sequence awaits supported actions, delay and error branch',async()=>{
 const action=b('ha_js_entity_action',{ACTION:'light.turn_on'},{ENTITY:b('ha_js_each_entity')});
 action.next={block:log(b('text',{TEXT:'success'}))};
 const root=sequence(action,log(b('ha_js_each_error')));root.next={block:log(b('text',{TEXT:'finished'}))};
 const source=generateBlocks(snapshot(root),'Sequence');assert.match(source,/await ha.forEachEntity/);assert.match(source,/await ha.callEntityAction/);
 const result=await testRun(source);
 const messages=result.trace.filter(x=>x.type==='log').map(x=>x.message);
 assert.equal(messages[0],'success');assert.match(messages[1],/Aktion.*light.turn_on/);assert.equal(messages[2],'finished');
});
test('nested sequences scope current entity to the nearest callback',async()=>{
 const inner=sequence(log(b('ha_js_each_entity')),null,{ENTITIES:'light.flur',PAUSE:0,MODE:'stop'});
 inner.next={block:log(b('ha_js_each_entity'))};
 const source=generateBlocks(snapshot(sequence(inner,null,{ENTITIES:'switch.a, switch.b',PAUSE:0})), 'Nested');
 const result=await testRun(source);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['light.flur','switch.a','light.flur','switch.b']);
});
test('orphan context helpers and error helper in normal branch cannot compile',()=>{
 for(const item of [log(b('ha_js_each_entity')),log(b('ha_js_each_error')),sequence(log(b('ha_js_each_error')))])assert.throws(()=>generateBlocks(snapshot(item),'Bad'),/Listen|list|liste/i);
});
test('sequence JS/TS API awaits completion with simulated pauses',async()=>{
 const source=`await ha.forEachEntity(['light.flur','binary_sensor.bewegung'],async(id,index)=>{log(index+':'+id);},{pauseMs:250});log('finished');`;
 assert.deepEqual(checkTypeScript(source),[]);
 for(const language of ['javascript','typescript']){
  const result=await testRun(source,language),logs=result.trace.filter(x=>x.type==='log').map(x=>x.message);
  assert.deepEqual(logs,['1:light.flur','2:binary_sensor.bewegung','finished']);
 }
});
test('procedures containing sequence or dynamic action and their callers are awaited',async()=>{
 for(const body of [sequence(log(b('ha_js_each_entity')),null,{ENTITIES:'light.flur',PAUSE:0,MODE:'stop'}),b('ha_js_entity_action',{ACTION:'light.turn_on'},{ENTITY:b('text',{TEXT:'light.flur'})})]){
  const definition=b('procedures_defnoreturn',{NAME:'sequenceTest'},{STACK:body});
  const call={type:'procedures_callnoreturn',extraState:{name:'sequenceTest',params:[]},next:{block:log(b('text',{TEXT:'after procedure'}))}};
  const source=generateBlocks(snapshot(definition,call),'Procedure');assert.match(source,/async function sequenceTest/);assert.match(source,/await sequenceTest\(/);
  const result=await testRun(source);assert.equal(result.trace.filter(x=>x.type==='log').at(-1).message,'after procedure');
 }
});
test('DE EN FR HA multiselect, pause and failure mode survive workspace roundtrip',()=>{
 const B=Blockly.default??Blockly;let locale='de';const specs=[];
 registerEntitySequence({...B,fieldRegistry:{fromJson:s=>{specs.push(s);return new B.FieldTextInput(s.text);}}},{forBlock:{}},()=>locale,text=>({type:'ugso_field_entity',text}),[]);
 for(locale of ['de','en','fr']){
  const w=new B.Workspace();try{
   const action=w.newBlock('ha_js_entity_action');assert.equal(action.getFieldValue('ACTION'),'light.turn_on');action.dispose();
   const item=w.newBlock('ha_js_entities_each');item.setFieldValue('switch.a, switch.b','ENTITIES');item.setFieldValue(0.125,'PAUSE');item.setFieldValue('continue','MODE');
   const saved=B.serialization.workspaces.save(w);w.clear();B.serialization.workspaces.load(saved,w);const restored=w.getTopBlocks()[0];
   assert.equal(restored.getFieldValue('ENTITIES'),'switch.a, switch.b');assert.equal(restored.getFieldValue('PAUSE'),0.125);assert.equal(restored.getFieldValue('MODE'),'continue');assert.match(restored.getTooltip(),/READ\/WRITE/);
  }finally{w.dispose();}
 }
 assert.ok(specs.every(s=>s.type==='ugso_field_ha_choice'&&s.choice.commaList&&s.choice.multiline));
});
