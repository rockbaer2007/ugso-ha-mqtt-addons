import test from 'node:test';
import assert from 'node:assert/strict';
import {createStateTools} from '../runtime/state-tools.mjs';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {registerEntityStateGroup} from '../web/entity-state-group-block.js';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import * as Blockly from 'blockly/core';

function fixture(values) {
  const reads=[];
  const tools=createStateTools({read:id=>{reads.push(id);return values[id]===null?null:{state:values[id]};},invoke:fn=>fn(),now:()=>0});
  return {tools,reads};
}
test('all/any/none compare exact raw state text and react to fresh values',()=>{
  const values={'switch.a':'on','switch.b':'off'},f=fixture(values),ids=Object.keys(values);
  assert.equal(f.tools.entitiesMatch(ids,'on','all'),false);
  assert.equal(f.tools.entitiesMatch(ids,'on','any'),true);
  assert.equal(f.tools.entitiesMatch(ids,'on','none'),false);
  assert.equal(f.tools.entitiesMatch(ids,'halb','none'),true);
  values['switch.b']='on';assert.equal(f.tools.entitiesMatch(ids,'on'),true);
  values['switch.a']='halb';values['switch.b']='halb';assert.equal(f.tools.entitiesMatch(ids,'halb'),true);
  assert.equal(f.tools.entitiesMatch(ids,'HALB'),false);
  assert.equal(f.tools.entitiesMatch(ids,'true'),false);
});
test('missing, unknown, unavailable and offline groups never satisfy any mode',()=>{
  for(const state of [null,undefined,'','unknown','unavailable'])for(const mode of ['all','any','none']){
    const f=fixture({'switch.a':'on','switch.b':state});
    assert.equal(f.tools.entitiesMatch(['switch.a','switch.b'],'on',mode),false);
  }
  const f=fixture({'switch.a':'on'});f.tools.connection(false);
  for(const mode of ['all','any','none'])assert.equal(f.tools.entitiesMatch(['switch.a'],'on',mode),false);
});
test('group inputs are bounded and validated before reading; duplicates read once',()=>{
  const f=fixture({'switch.a':'on'});
  for(const ids of [[],null,['bad'],['switch.a',"switch.b'"],Array(101).fill('switch.a')])assert.throws(()=>f.tools.entitiesMatch(ids,'on'));
  assert.throws(()=>f.tools.entitiesMatch(['switch.a'],'on','invalid'));
  for(const value of [true,1,null,'','x'.repeat(256)])assert.throws(()=>f.tools.entitiesMatch(['switch.a'],value));
  assert.equal(f.reads.length,0);assert.equal(f.tools.entitiesMatch(['switch.a','switch.a'],'on'),true);assert.deepEqual(f.reads,['switch.a']);
});
test('any and none cannot short circuit READ permission checks',()=>{
  let reads=0;
  const tools=createStateTools({read:id=>{reads++;if(id==='switch.denied')throw Error('READ denied');return {state:'on'};},now:()=>0,invoke:fn=>fn()});
  for(const mode of ['all','any','none'])assert.throws(()=>tools.entitiesMatch(['switch.a','switch.denied'],'on',mode),/READ denied/);
  assert.equal(reads,6);
});
const block=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
test('actual Blockly generator and QuickJS run all three modes without actions',async()=>{
  let first,last;
  for(const mode of ['all','any','none']){
    const item=block('ha_js_log',{}, {VALUE:block('ha_js_entities_match',{ENTITIES:'binary_sensor.bewegung, light.flur',STATE:'on',MODE:mode})});
    if(last)last.next={block:item};else first=item;last=item;
  }
  const source=generateBlocks({blocks:{languageVersion:0,blocks:[first]}},'Entity group');
  assert.match(source,/ha\.entitiesMatch/);
  const result=await testRun(source);
  assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['false','true','false']);
  assert.ok(result.trace.every(x=>['log','read'].includes(x.type)),JSON.stringify(result.trace));
});
test('entity group API works in JS and typed TS simulation, including absent entities',async()=>{
  const source=`log(ha.entitiesMatch(['binary_sensor.bewegung'],'on','all'));log(ha.entitiesMatch(['sensor.absent'],'on','none'));`;
  assert.deepEqual(checkTypeScript(source),[]);
  for(const language of ['javascript','typescript']){
    const result=await testRun(source,language);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['true','false']);
  }
});
test('DE EN FR fields and HA multiselect specification survive saving and loading',()=>{
  const B=Blockly.default??Blockly;let locale='de';const specs=[];
  const registry={fromJson:spec=>{specs.push(spec);return new B.FieldTextInput(spec.text);}};
  registerEntityStateGroup({...B,fieldRegistry:registry},{forBlock:{}},()=>locale,text=>({type:'ugso_field_ha_choice',text,choice:{kind:'entity_id'}}),[]);
  for(locale of ['de','en','fr']){
    const w=new B.Workspace();try{
      const b=w.newBlock('ha_js_entities_match');b.setFieldValue('switch.a, switch.b','ENTITIES');b.setFieldValue('none','MODE');b.setFieldValue('halb','STATE');
      const saved=B.serialization.workspaces.save(w);w.clear();B.serialization.workspaces.load(saved,w);const restored=w.getTopBlocks()[0];
      assert.equal(restored.getFieldValue('ENTITIES'),'switch.a, switch.b');assert.equal(restored.getFieldValue('MODE'),'none');assert.equal(restored.getFieldValue('STATE'),'halb');
      assert.match(restored.getTooltip(),{de:/READ für alle/,en:/READ for every/,fr:/READ requis/}[locale]);
    }finally{w.dispose();}
  }
  assert.ok(specs.every(s=>s.type==='ugso_field_ha_choice'&&s.choice.commaList===true&&s.choice.kind==='entity_id'&&s.choice.multiline===true));
});
test('group block rejects malformed stored IDs instead of emitting executable input',()=>{
  const generator={forBlock:{}};registerEntityStateGroup({Blocks:{}},generator,()=> 'en',null,[]);
  for(const ids of ['', 'invalid', 'switch.a,switch.b\''])
    assert.throws(()=>generator.forBlock.ha_js_entities_match({getFieldValue:k=>({ENTITIES:ids,STATE:'on',MODE:'all'})[k]}),/valid entities/);
});
