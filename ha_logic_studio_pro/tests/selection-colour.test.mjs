import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {temperatureConvert,temperatureClamp,selectionExpression,selectionSpec,selectedEntities} from '../web/selection-colour.js';
import {readEntitySelection} from '../runtime/entity-selection.mjs';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import {registerSelectionColour,selectionColourYaml} from '../web/selection-colour-blocks.js';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import {readFile} from 'node:fs/promises';
const dom=new JSDOM('<body></body>');
for(const name of ['window','document','HTMLElement','Element','DOMParser','XMLSerializer'])globalThis[name]=dom.window[name];
test.after(()=>dom.window.close());
const {generateBlocks,getBlockCatalog}=await import('../web/vendor/pro-blocks.js');
const b=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
const snap=block=>({blocks:{languageVersion:0,blocks:[block]}});

test('Kelvin and Mired conversions preserve decimals and round trip',()=>{
 assert.equal(temperatureConvert(4000),250);assert.equal(temperatureConvert(250),4000);
 assert.ok(Math.abs(temperatureConvert(temperatureConvert(2700))-2700)<1e-9);
 assert.equal(temperatureConvert(1000000),1);
});
test('colour temperature rejects strings booleans nonfinite zero and extreme values',()=>{
 for(const value of ['4000',null,true,NaN,Infinity,-1,0,0.5,1000001,{},[]])assert.throws(()=>temperatureConvert(value));
});
test('Kelvin clamping uses inclusive ordered integer bounds and rounds .5 up',()=>{
 assert.equal(temperatureClamp(1000,2000,6500),2000);assert.equal(temperatureClamp(9999,2000,6500),6500);
 assert.equal(temperatureClamp(3333.5,2000,6500),3334);assert.equal(temperatureClamp(2000,2000,2000),2000);
 for(const args of [[4000,6500,2000],[4000,2000.5,6500],[0,2000,6500],[NaN,2000,6500],['4000',2000,6500],[4000,0,6500]])assert.throws(()=>temperatureClamp(...args));
});
test('selection validates IDs and domain before building fixed quoted Jinja',()=>{
 assert.match(selectionExpression('area','wohnzimmer','light'),/area_entities\("wohnzimmer"\)/);
 assert.match(selectionExpression('device','ab12'),/device_entities/);assert.match(selectionExpression('label','energie'),/label_entities/);
 for(const args of [['floor','x'],['area',''],['area','x") }} evil'],['label','x','.*'],['area',null]])assert.throws(()=>selectionSpec(...args));
});
test('lists are sorted unique domain-filtered and never expand READ permissions',()=>{
 assert.deepEqual(selectedEntities(['sensor.b','light.a','sensor.b','sensor.a'],'sensor',{has:id=>id!=='sensor.b'}),['sensor.a']);
 assert.deepEqual(selectedEntities([],''),[]);
 assert.throws(()=>selectedEntities(['not an id'],''));assert.throws(()=>selectedEntities(Array.from({length:101},(_,i)=>'sensor.x'+i),''),/100/);
});
test('read-only HA selection authenticates only to fixed template endpoint and filters results',async()=>{
 let request;
 const result=await readEntitySelection({token:'test-only',readable:['light.a']},'area','demo','light',async(url,options)=>{
  request={url,options};return new Response(JSON.stringify(['light.b','light.a','light.a']));
 });
 assert.deepEqual(result,['light.a']);assert.equal(request.url,'http://supervisor/core/api/template');
 assert.equal(request.options.method,'POST');assert.equal(request.options.redirect,'error');
 assert.equal(request.options.headers.Authorization,'Bearer test-only');assert.match(JSON.parse(request.options.body).template,/area_entities/);
});
test('HA query errors malformed data and oversized responses fail explicitly',async()=>{
 for(const response of [new Response('no',{status:403}),new Response('{}'),new Response('x'.repeat(1000001))])
  await assert.rejects(readEntitySelection({readAll:true},'label','demo','',async()=>response));
 let called=false;await assert.rejects(readEntitySelection({},'invalid','x','',async()=>{called=true;}));assert.equal(called,false);
});
test('JS and TS APIs execute simulation and pure colour helpers consistently',async()=>{
 const source=`log((await ha.entitiesBy('area','demo','light')).join(','));log(ha.temperatureConvert(4000));log(ha.temperatureClamp(7000,2000,6500));`;
 assert.deepEqual(checkTypeScript(source),[]);
 for(const language of ['javascript','typescript']) {
  const result=await testRun(source,language);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['light.flur','250','6500']);
  assert.ok(result.trace.some(x=>x.type==='simulated-project-service'));
 }
});
test('Blocks JS emits awaited list queries and executable colour expressions',async()=>{
 for(const kind of ['area','device','label']) {
  const source=generateBlocks(snap(b('ha_js_log',{}, {VALUE:b('ha_js_entities_'+kind,{TARGET:'demo',DOMAIN:''})})),'selection');
  assert.match(source,/await ha.entitiesBy/);const result=await testRun(source);assert.ok(result.ok);
 }
 const source=generateBlocks(snap(b('ha_js_log',{}, {VALUE:b('ha_js_temperature_convert',{UNIT:'kelvin'},{VALUE:b('math_number',{NUM:4000})})})),'temperature');
 assert.deepEqual((await testRun(source)).trace.filter(x=>x.type==='log').map(x=>x.message),['250']);
});
test('Blocks A exports native Jinja expressions without Studio runtime calls',()=>{
 for(const value of [b('ugso_entities_area',{TARGET:'demo',DOMAIN:'light'}),b('ugso_temperature_convert',{UNIT:'kelvin'},{VALUE:b('ugso_number',{NUM:4000})})]) {
  const root=b('ugso_automation',{}, {TRIGGERS:b('ugso_start_trigger'),ACTIONS:b('ugso_log_action',{LEVEL:'info'},{MESSAGE:value})});
  const source=generateBlocks(snap(root),'native');assert.doesNotMatch(source,/ha\.entitiesBy|ha\.temperature/);assert.match(source,/area_entities|1000000/);
 }
});
test('catalog includes all ten blocks in the appropriate list/colour categories in DE EN FR',()=>{
 for(const locale of ['de','en','fr'])for(const mode of ['js','yaml']){
  const entries=getBlockCatalog(locale,mode),prefix=mode==='js'?'ha_js_':'ugso_';
  for(const name of ['entities_area','entities_device','entities_label','temperature_convert','temperature_clamp']){
   const entry=entries.find(x=>x.type===prefix+name);assert.ok(entry,locale+'/'+mode+'/'+name);assert.ok(entry.description);assert.ok(entry.category);
  }
 }
});
test('saved selector, domain and connected values survive Blockly JSON and XML reload',()=>{
 const B=Blockly.default??Blockly;
 // The shipped registry has already registered the native HA field.
 const types=[],catalog=new Set(),known=new Set();let locale='de';
 registerSelectionColour({...B,fieldRegistry:{fromJson:spec=>new B.FieldTextInput(spec.text)}},{forBlock:{}},()=>locale,()=>({type:'field_input',text:''}),types,catalog,known);
 for(locale of ['de','en','fr'])for(const prefix of ['ha_js_','ugso_']){
  const w=new B.Workspace();try{
   const block=w.newBlock(prefix+'entities_area');block.setFieldValue('demo','TARGET');block.setFieldValue('light','DOMAIN');
   for(const format of ['json','xml']){
    const saved=format==='json'?B.serialization.workspaces.save(w):B.Xml.workspaceToDom(w);w.clear();
    if(format==='json')B.serialization.workspaces.load(saved,w);else B.Xml.domToWorkspace(saved,w);
    assert.equal(w.getBlocksByType(prefix+'entities_area')[0].getFieldValue('TARGET'),'demo');
    assert.equal(w.getBlocksByType(prefix+'entities_area')[0].getFieldValue('DOMAIN'),'light');
   }
  }finally{w.dispose();}
 }
});
test('shipped picker routing allows HA registry choices in Blocks JS as well as Blocks A',async()=>{
 const source=await readFile(new URL('../web/vendor/pro-blocks.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/===\s*"yaml"\s*&&\s*\["area_id","label_id","floor_id","device_id"\]/);
 assert.match(source,/\["area_id","label_id","floor_id","device_id"\]\.includes/);
});
