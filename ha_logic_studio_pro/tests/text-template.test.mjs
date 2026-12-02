import test from 'node:test';
import assert from 'node:assert/strict';
import {templateText,templateTokens} from '../web/text-template.js';
import {registerTextTemplates,textTemplateYaml} from '../web/text-template-blocks.js';
import {generateBlocks,getBlockCatalog} from '../web/vendor/pro-blocks.js';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import {JSDOM} from 'jsdom';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dom=new JSDOM('<body></body>');
for(const name of ['window','document','HTMLElement','Element','DOMParser','XMLSerializer'])globalThis[name]=dom.window[name];
test.after(()=>dom.window.close());
const b=(type,fields={},inputs={},extraState)=>({type,fields,...(extraState?{extraState}:{}),inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
const snapshot=(...blocks)=>({blocks:{languageVersion:0,blocks}});

test('named placeholders are repeated, ordered by template and never recursively expanded',()=>{
 assert.equal(templateText('Die Leistung beträgt {leistung} W: {leistung}',{leistung:33.25}),'Die Leistung beträgt 33.25 W: 33.25');
 assert.equal(templateText('{a}/{b}/{a}',{b:'{a}',a:0}),'0/{a}/0');
 assert.equal(templateText('🌡 {temp} °C\n{status}',{temp:-0.5,status:'bereit & <ok>'}),'🌡 -0.5 °C\nbereit & <ok>');
});
test('missing keys remain visible, empty/null values and booleans are explicit',()=>{
 assert.equal(templateText('{missing}|{zero}|{false}|{empty}|{nil}|{undef}',{zero:0,false:false,empty:'',nil:null,undef:undefined}),'{missing}|0|false|||');
 assert.equal(templateText('{{name}} = {name}; }} {{',{name:true}),'{name} = true; } {');
 assert.equal(templateText(''),'');
 assert.equal(templateText('{constructor}'),'{constructor}');
});
test('templates treat code as data, ignore inherited properties and never call getters',()=>{
 assert.equal(templateText('${process.exit()} {% x %} {x}',{x:'{{ states() }}'}),'${process.exit()} {% x %} {{ states() }}');
 const values=Object.create({secret:'bad'});values.name='ok';assert.equal(templateText('{secret}/{name}',values),'{secret}/ok');
 let called=false;Object.defineProperty(values,'getter',{enumerable:true,get(){called=true;return 'bad';}});
 assert.throws(()=>templateText('{getter}',values),/getters/);assert.equal(called,false);
});
test('invalid inputs and resource limits fail rather than coercing objects',()=>{
 for(const values of [null,[],1,'x',{x:NaN},{x:Infinity},{x:{}},{x:[]},{x:()=>1},JSON.parse('{"__proto__":"x"}'),{constructor:'x'},{'not a name':1}])assert.throws(()=>templateText('{x}',values));
 assert.throws(()=>templateTokens('x'.repeat(8193)),/8192/);
 assert.throws(()=>templateText('{a}'.repeat(10),{a:'x'.repeat(4000)}),/32768/);
 assert.throws(()=>templateText('',Object.fromEntries(Array.from({length:33},(_,i)=>['x'+i,i]))),/32/);
});
test('JS and typed TS execute identical templates inside QuickJS',async()=>{
 const source=`log(ha.templateText('Power {w} W, on {on}, missing {missing}',{w:33.25,on:false}));`;
 assert.deepEqual(checkTypeScript(source),[]);
 for(const language of ['javascript','typescript']){const result=await testRun(source,language);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['Power 33.25 W, on false, missing {missing}']);}
});
test('shipped Blocks JS emits executable named text with connected numeric and state values',async()=>{
 const block=b('ha_js_text_template',{TEMPLATE:'W {power} / {state} / {power}',NAME0:'power',NAME1:'state'},
  {VALUE0:b('math_number',{NUM:33.25}),VALUE1:b('text',{TEXT:'on'})},{items:2});
 const source=generateBlocks(snapshot(b('ha_js_log',{}, {VALUE:block})),'Text');
 const result=await testRun(source);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['W 33.25 / on / 33.25']);
});
test('native Blocks A generates Jinja data without requiring the Studio runtime',()=>{
 const template=b('ugso_text_template',{TEMPLATE:'Power {w} W / {on} / {{w}}',NAME0:'w',NAME1:'on'},
  {VALUE0:b('ugso_number',{NUM:33.25}),VALUE1:b('ugso_boolean',{BOOL:'true'})},{items:2});
 const root=b('ugso_automation',{}, {TRIGGERS:b('ugso_start_trigger'),ACTIONS:b('ugso_log_action',{LEVEL:'info'},{MESSAGE:template})});
 // A real native script fixture uses the same value reader as log/MQTT/helper actions.
 const result=generateBlocks(snapshot(root),'Text');assert.match(result,/33\.25/);assert.match(result,/Power/);assert.doesNotMatch(result,/ha\.templateText/);
});
test('gear state, names and connected values survive JSON/XML save-load in DE EN FR',()=>{
 const B=Blockly.default??Blockly;let locale='de';registerTextTemplates(B,{forBlock:{}},()=>locale,null,[],new Set(),new Set());
 for(locale of ['de','en','fr'])for(const type of ['ha_js_text_template','ugso_text_template']){
  const w=new B.Workspace();try{
   const block=w.newBlock(type);block.loadExtraState({items:2});block.setFieldValue('Leistung {solar} {name}','TEMPLATE');block.setFieldValue('solar','NAME0');block.setFieldValue('name','NAME1');
   const value=w.newBlock('math_number');value.setFieldValue(33.25,'NUM');block.getInput('VALUE0').connection.connect(value.outputConnection);
   const state=B.serialization.workspaces.save(w);w.clear();B.serialization.workspaces.load(state,w);const restored=w.getBlocksByType(type)[0];
   assert.equal(restored.itemCount_,2);assert.equal(restored.getFieldValue('NAME0'),'solar');assert.equal(restored.getInputTargetBlock('VALUE0').getFieldValue('NUM'),33.25);
   const xml=B.Xml.workspaceToDom(w);w.clear();B.Xml.domToWorkspace(xml,w);assert.equal(w.getBlocksByType(type)[0].getFieldValue('NAME1'),'name');
  }finally{w.dispose();}
 }
});
test('gear reordering retains names with their connections, supports zero inputs and rejects oversized state',()=>{
 const B=Blockly.default??Blockly,w=new B.Workspace();try{
  const block=w.newBlock('ha_js_text_template');block.loadExtraState({items:2});block.setFieldValue('a','NAME0');block.setFieldValue('b','NAME1');
  const first=w.newBlock('math_number');block.getInput('VALUE0').connection.connect(first.outputConnection);
  const root=w.newBlock('ugso_text_template_container'),a=w.newBlock('ugso_text_template_item'),c=w.newBlock('ugso_text_template_item');
  root.getInput('STACK').connection.connect(a.previousConnection);a.nextConnection.connect(c.previousConnection);block.saveConnections(root);
  a.previousConnection.disconnect();c.previousConnection.disconnect();root.getInput('STACK').connection.connect(c.previousConnection);c.nextConnection.connect(a.previousConnection);block.compose(root);
  assert.equal(block.getFieldValue('NAME0'),'b');assert.equal(block.getFieldValue('NAME1'),'a');assert.equal(block.getInputTargetBlock('VALUE1'),first);
  c.previousConnection.disconnect();block.compose(root);assert.equal(block.itemCount_,0);
  assert.throws(()=>block.loadExtraState({items:33}));assert.throws(()=>block.loadExtraState({items:-1}));
 }finally{w.dispose();}
});
test('duplicate names and disconnected inputs cannot silently generate a template',()=>{
 const block={itemCount_:2,getFieldValue:key=>key==='TEMPLATE'?'{a}':'a',getInputTargetBlock:()=>({isEnabled:()=>true})};
 assert.throws(()=>textTemplateYaml(block,()=> '1'),/unique/);
 block.itemCount_=1;block.getInputTargetBlock=()=>null;assert.throws(()=>textTemplateYaml(block,()=> '1'),/connect/);
});

test('actual live QuickJS worker executes named templates without HA transport',()=>new Promise((resolve,reject)=>{
 const child=spawn(process.execPath,[fileURLToPath(new URL('../runtime/live-run.mjs',import.meta.url))],{stdio:['pipe','pipe','pipe']});
 const rows=[];let buffer='',stderr='';const timeout=setTimeout(()=>{child.kill();reject(Error('Live template timeout '+stderr));},7000);
 child.stdin.end(JSON.stringify({source:"log(ha.templateText('W {w}; {on}; {missing}',{w:33.25,on:false}));",language:'javascript'}));
 child.stderr.on('data',x=>stderr+=x);child.stdout.on('data',x=>{buffer+=x;let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);if(line)rows.push(JSON.parse(line));}if(rows.some(x=>x.type==='log'||x.type==='error'))child.kill();});
 child.on('error',reject);child.on('close',()=>{clearTimeout(timeout);try{assert.equal(stderr,'');assert.deepEqual(rows.filter(x=>x.type==='error'),[]);assert.deepEqual(rows.filter(x=>x.type==='log').map(x=>x.text),['W 33.25; false; {missing}']);resolve();}catch(e){reject(e);}});
}));
