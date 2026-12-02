import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {jsonPathValue} from '../runtime/value-tools.mjs';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {registerValueTools} from '../web/value-tools-blocks.js';
import * as Blockly from 'blockly/core';

test('JSON paths read nested data and array indices without modifying the source',()=>{
 const input={daten:{solar:{leistung:33.25}},devices:[{value:0.5}]},before=JSON.stringify(input);
 assert.equal(jsonPathValue(input,'daten.solar.leistung',0),33.25);
 assert.equal(jsonPathValue(input,'devices[0].value',0),0.5);
 assert.equal(jsonPathValue(input.devices,'[0].value',0),0.5);
 assert.equal(JSON.stringify(input),before);
});
test('JSON path fallback preserves null, false, zero and empty text',()=>{
 for(const value of [null,false,0,''])assert.equal(jsonPathValue({a:value},'a','fallback'),value);
 assert.equal(jsonPathValue({},'a.b',99),99);assert.equal(jsonPathValue({a:null},'a.b',99),99);
 assert.equal(jsonPathValue({a:undefined},'a',99),99);assert.equal(jsonPathValue({},'a'),null);
});
test('JSON paths never traverse inherited properties or invoke getters',()=>{
 const input=Object.create({secret:3});let reads=0;
 Object.defineProperty(input,'value',{get(){reads++;return 4;}});
 assert.equal(jsonPathValue(input,'secret',99),99);assert.equal(jsonPathValue(input,'value',99),99);assert.equal(reads,0);
});
test('JSON path grammar rejects code, wildcards, prototype names and excessive paths',()=>{
 for(const path of ['',null,'a[01]','a[-1]','a[*]','a..b','a[0]b','a()','a.__proto__.b','constructor','prototype','a.'.repeat(65)+'x','x'.repeat(513)])
  assert.throws(()=>jsonPathValue({},path,0),/Invalid JSON path/,String(path));
});
const block=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
test('shipped JSON-path block generates and runs in the actual QuickJS simulator',async()=>{
 const path=block('ha_js_json_path',{PATH:'brightness_pct'},{OBJECT:block('ha_js_object'),FALLBACK:block('math_number',{NUM:0.5})});
 const source=generateBlocks({blocks:{languageVersion:0,blocks:[block('ha_js_log',{}, {VALUE:path})]}},'JSON path');
 assert.match(source,/ha\.jsonPath/);
 const result=await testRun(source);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['30']);
});
test('JSON path is available in hand-written JS and typed TS simulation',async()=>{
 const source=`const data={devices:[{power:33.25}]}; log(ha.jsonPath(data,'devices[0].power',0)); log(ha.jsonPath(data,'missing',0.5));`;
 const result=await testRun(source);assert.deepEqual(result.trace.filter(x=>x.type==='log').map(x=>x.message),['33.25','0.5']);
 assert.deepEqual(checkTypeScript(source),[]);
 const ts=await testRun(source,'typescript');assert.deepEqual(ts.trace.filter(x=>x.type==='log').map(x=>x.message),['33.25','0.5']);
});
test('JSON path fields survive DE EN FR workspace round trips',()=>{
 const B=Blockly.default??Blockly;let locale='de';registerValueTools(B,{forBlock:{}},()=>locale,null,[]);
 for(const language of ['de','en','fr']){
  locale=language;const w=new B.Workspace();
  try{
   const first=w.newBlock('ha_js_json_path');first.setFieldValue('devices[0].power','PATH');
   const saved=B.serialization.workspaces.save(w);w.clear();B.serialization.workspaces.load(saved,w);
   const restored=w.getTopBlocks()[0];assert.equal(restored.getFieldValue('PATH'),'devices[0].power');
   assert.match(restored.getTooltip(),{de:/Fehlender Pfad/,en:/Missing paths/,fr:/Si absent/}[locale]);
  }finally{w.dispose();}
 }
});
test('actual live QuickJS worker exposes JSON path without any HA transport',()=>new Promise((resolve,reject)=>{
 const child=spawn(process.execPath,[fileURLToPath(new URL('../runtime/live-run.mjs',import.meta.url))],{stdio:['pipe','pipe','pipe']});
 const messages=[];let buffer='',stderr='';const timeout=setTimeout(()=>{child.kill();reject(Error('Live worker timeout '+stderr));},7000);
 child.stdin.end(JSON.stringify({source:"log(ha.jsonPath({a:[{value:33.25}]},'a[0].value',0));",language:'javascript'}));
 child.stderr.on('data',x=>stderr+=x);child.stdout.on('data',x=>{buffer+=x;let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);if(line)messages.push(JSON.parse(line));}if(messages.some(x=>x.type==='log'||x.type==='error'))child.kill();});
 child.on('error',reject);child.on('close',()=>{clearTimeout(timeout);try{assert.equal(stderr,'');assert.deepEqual(messages.filter(x=>x.type==='error'),[]);assert.deepEqual(messages.filter(x=>x.type==='log').map(x=>x.text),['33.25']);resolve();}catch(e){reject(e);}});
}));
