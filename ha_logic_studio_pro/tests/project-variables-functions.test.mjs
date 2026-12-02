import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {JSDOM} from 'jsdom';
import {createProjectVariables,variableValue,variableKey} from '../runtime/project-variables.mjs';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as German from 'blockly/msg/de';
import {registerProjectVariables} from '../web/project-variable-blocks.js';
const dom=new JSDOM('<body></body>');
for(const name of ['window','document','HTMLElement','Element','DOMParser','XMLSerializer'])globalThis[name]=dom.window[name];
test.after(()=>dom.window.close());
const {generateBlocks,getBlockCatalog}=await import('../web/vendor/pro-blocks.js');
const b=(type,fields={},inputs={},extraState)=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}])),...(extraState?{extraState}:{})});
const snapshot=(...blocks)=>({blocks:{languageVersion:0,blocks}});
async function storeTest(fn){const dir=await mkdtemp(join(tmpdir(),'studio-vars-'));try{await fn({file:join(dir,'vars.json'),owner:'a'.repeat(64)});}finally{await rm(dir,{recursive:true,force:true});}}

test('persistent scalar variables restore without overwriting 0 false empty or null',async()=>storeTest(async storage=>{
 let store=await createProjectVariables(storage);
 for(const [name,value]of [['zero',0],['flag',false],['empty',''],['nothing',null],['decimal',33.25]]){await store.define(name,99);await store.set(name,value);}
 store=await createProjectVariables(storage);
 for(const [name,value]of [['zero',0],['flag',false],['empty',''],['nothing',null],['decimal',33.25]])assert.equal(await store.define(name,99),value);
}));
test('nonpersistent variables reset and persistent mode cannot be silently changed',async()=>storeTest(async storage=>{
 let store=await createProjectVariables(storage);await store.define('temp',1,false);await store.set('temp',2);
 await store.define('saved',3);await assert.rejects(store.define('saved',0,false));
 store=await createProjectVariables(storage);assert.equal(await store.define('temp',1,false),1);assert.equal(await store.define('saved',0,false),0);
 await store.set('saved',9);store=await createProjectVariables(storage);assert.equal(await store.define('saved',0,true),3);
}));
test('writes are ordered and acknowledged only after storage succeeds',async()=>storeTest(async storage=>{
 const store=await createProjectVariables(storage);await store.define('counter',0);
 await Promise.all(Array.from({length:20},(_,i)=>store.set('counter',i)));
 assert.equal(store.get('counter'),19);const restored=await createProjectVariables(storage);assert.equal(await restored.define('counter',0),19);
}));
test('storage ownership corruption and duplicate keys fail without overwriting the file',async()=>storeTest(async storage=>{
 for(const doc of [{version:1,owner:'b'.repeat(64),values:[]},{version:1,owner:storage.owner,values:[['x',1],['x',2]]}]){
  const raw=JSON.stringify(doc);await writeFile(storage.file,raw);await assert.rejects(createProjectVariables(storage));assert.equal(await readFile(storage.file,'utf8'),raw);
 }
}));
test('variable names value limits and declared-before-use are checked',async()=>{
 for(const name of ['', '../secret','constructor','prototype','x'.repeat(49)])assert.throws(()=>variableKey(name));
 for(const value of [undefined,{},[],NaN,Infinity,'x'.repeat(4097)])assert.throws(()=>variableValue(value));
 const store=await createProjectVariables();assert.throws(()=>store.get('missing'));await assert.rejects(store.set('missing',1));
 for(let i=0;i<64;i++)await store.define('v'+i,i,false);await assert.rejects(store.define('overflow',0,false));
});
test('project namespaces and ordinary variables remain independent',async()=>storeTest(async storage=>{
 const a=await createProjectVariables(storage),other=await createProjectVariables({...storage,file:storage.file+'.other',owner:'b'.repeat(64)});
 await a.define('same',5);assert.equal(await other.define('same',9),9);
}));
test('JS TS simulation supports define set get and never writes persistent host files',async()=>{
 const source=`await ha.defineVariable('count',0);await ha.setVariable('count',33.25);log(ha.getVariable('count'));await ha.defineVariable('flag',false);log(ha.getVariable('flag'));`;
 assert.deepEqual(checkTypeScript(source),[]);
 for(const language of ['javascript','typescript'])assert.deepEqual((await testRun(source,language)).trace.filter(x=>x.type==='log').map(x=>x.message),['33.25','false']);
});
test('guest rejects nonfinite numbers and undefined before JSON transport can convert them to null',async()=>{
 for(const value of ['Infinity','NaN','undefined'])await assert.rejects(testRun(`await ha.defineVariable('bad',${value});`));
});
function realRun(source,storage,homeAssistant={token:'offline-test',readAll:false,writeAll:false}) {
 return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['--import',new URL('./fixtures/state-tools-preload.mjs',import.meta.url).href,new URL('../runtime/live-run.mjs',import.meta.url).pathname.replace(/^\/(.:\/)/,'$1')],{stdio:['pipe','pipe','pipe']});
  child.stdin.end(JSON.stringify({source,language:'javascript',homeAssistant,projectData:storage}));
  const messages=[];let buffer='',stderr='';const timer=setTimeout(()=>{child.kill();reject(Error('Variable runtime timed out '+JSON.stringify(messages)+stderr));},7000);
  child.stderr.on('data',data=>{stderr+=data;});
  child.stdout.on('data',data=>{buffer+=data;let end;while((end=buffer.indexOf('\n'))>=0){messages.push(JSON.parse(buffer.slice(0,end)));buffer=buffer.slice(end+1);}if(messages.some(row=>row.type==='log'||row.type==='error'))child.kill();});
  child.on('error',reject);child.on('close',()=>{clearTimeout(timer);resolve({messages,stderr});});
 });
}
test('real QuickJS bridge restores a variable in a second process without HA permissions',async()=>storeTest(async storage=>{
 const first=await realRun(`await ha.defineVariable('counter',0);await ha.setVariable('counter',33.25);log(ha.getVariable('counter'));`,storage);
 const next=await realRun(`await ha.defineVariable('counter',0);log(ha.getVariable('counter'));`,storage);
 for(const result of [first,next]){assert.equal(result.stderr,'');assert.deepEqual(result.messages.filter(x=>x.type==='error'),[]);assert.deepEqual(result.messages.filter(x=>x.type==='log').map(x=>x.text),['33.25']);}
}));
test('real persistent variables work without an HA connection',async()=>storeTest(async storage=>{
 const result=await realRun(`await ha.defineVariable('offline',false);await ha.setVariable('offline',true);log(ha.getVariable('offline'));`,storage,null);
 assert.deepEqual(result.messages.filter(x=>x.type==='error'),[]);assert.deepEqual(result.messages.filter(x=>x.type==='log').map(x=>x.text),['true']);
}));
test('Blocks JS generates ordered persistent variable calls',async()=>{
 const root=b('ha_js_project_variable_define',{KEY:'count',PERSIST:'TRUE'},{VALUE:b('math_number',{NUM:0})});
 root.next={block:b('ha_js_project_variable_set',{KEY:'count'},{VALUE:b('math_number',{NUM:33.25})})};
 root.next.block.next={block:b('ha_js_log',{}, {VALUE:b('ha_js_project_variable_get',{KEY:'count'})})};
 const source=generateBlocks(snapshot(root),'vars');assert.match(source,/await ha.defineVariable/);assert.match(source,/await ha.setVariable/);
 assert.deepEqual((await testRun(source)).trace.filter(x=>x.type==='log').map(x=>x.message),['33.25']);
});
test('Blocks A exports native helper storage and local restored variables',()=>{
 const restore=b('ugso_project_variable_define',{KEY:'count',ENTITY:'input_text.test'},{VALUE:b('ugso_number',{NUM:0})});
 restore.next={block:b('ugso_project_variable_set',{KEY:'count',ENTITY:'input_text.test'},{VALUE:b('ugso_number',{NUM:33.25})})};
 const root=b('ugso_automation',{}, {TRIGGERS:b('ugso_start_trigger'),ACTIONS:restore});
 const source=generateBlocks(snapshot(root),'native');assert.match(source,/from_json/);assert.match(source,/input_text.set_value/);assert.match(source,/to_json/);assert.doesNotMatch(source,/ha.defineVariable/);
});
function functionSnapshot(mode){
 const def=b('procedures_defreturn',{NAME:'echo'}, {RETURN:b('variables_get',{VAR:{id:'value-id'}})}, {hasStatements:false,params:[{id:'value-id',name:'eingang'}]});
 const call=b('procedures_callreturn',{}, {ARG0:b(mode==='js'?'math_number':'ugso_number',{NUM:33.25})},{name:'echo',params:['eingang']});
 const root=mode==='js'?b('ha_js_log',{}, {VALUE:call}):b('ugso_automation',{}, {TRIGGERS:b('ugso_start_trigger'),ACTIONS:b('ugso_log_action',{LEVEL:'info'},{MESSAGE:call})});
 return {...snapshot(def,root),variables:[{id:'value-id',name:'eingang'}]};
}
test('named function input and return work in actual Blocks JS QuickJS execution',async()=>{
 const source=generateBlocks(functionSnapshot('js'),'functions');assert.match(source,/function echo/);
 assert.deepEqual((await testRun(source)).trace.filter(x=>x.type==='log').map(x=>x.message),['33.25']);
});
test('named function automatically awaits persistent variable writes before returning',async()=>{
 const snap=functionSnapshot('js'),def=snap.blocks.blocks[0];def.extraState.hasStatements=true;
 const initial=b('ha_js_project_variable_define',{KEY:'result',PERSIST:'TRUE'},{VALUE:b('math_number',{NUM:0})});
 initial.next={block:b('ha_js_project_variable_set',{KEY:'result'},{VALUE:b('variables_get',{VAR:{id:'value-id'}})})};
 def.inputs.STACK={block:initial};def.inputs.RETURN={block:b('ha_js_project_variable_get',{KEY:'result'})};
 const source=generateBlocks(snap,'async named function');assert.match(source,/async function echo/);assert.match(source,/await echo/);
 assert.deepEqual((await testRun(source)).trace.filter(x=>x.type==='log').map(x=>x.message),['33.25']);
});
test('Blocks A expands named parameter and return as native Jinja',()=>{
 const source=generateBlocks(functionSnapshot('yaml'),'native functions');assert.match(source,/33.25/);assert.doesNotMatch(source,/function echo|ha\.getVariable/);
});
test('DE EN FR catalog places new variables and existing named functions in their categories',()=>{
 for(const locale of ['de','en','fr'])for(const mode of ['js','yaml']){
  const rows=getBlockCatalog(locale,mode),prefix=mode==='js'?'ha_js_':'ugso_';
  for(const kind of ['define','set','get']){const row=rows.find(x=>x.type===prefix+'project_variable_'+kind);assert.ok(row,locale+'/'+mode+'/'+kind);assert.ok(row.description);assert.match(row.category,/Variab|Variable/);}
  assert.ok(rows.find(x=>x.type==='procedures_defreturn'));
 }
});
test('new variable names flags helpers and function parameters survive JSON and XML reload',()=>{
 const B=Blockly.default??Blockly;
 B.setLocale(German);
 registerProjectVariables({...B,fieldRegistry:{fromJson:spec=>new B.FieldTextInput(spec.text)}},{forBlock:{}},()=> 'de',()=>({text:''}),[],new Set(),new Set());
 for(const mode of ['js','yaml'])for(const format of ['json','xml']){
  const w=new B.Workspace(),copy=new B.Workspace();w.ugsoJs=copy.ugsoJs=mode==='js';
  try{
   const block=w.newBlock((mode==='js'?'ha_js_':'ugso_')+'project_variable_define');block.setFieldValue('retained','KEY');
   if(mode==='js')block.setFieldValue('FALSE','PERSIST');else block.setFieldValue('input_text.retained','ENTITY');
   B.serialization.blocks.append(functionSnapshot(mode).blocks.blocks[0],w);
   if(format==='json')B.serialization.workspaces.load(B.serialization.workspaces.save(w),copy);
   else B.Xml.domToWorkspace(B.Xml.textToDom?B.Xml.textToDom(B.Xml.domToText(B.Xml.workspaceToDom(w))):B.utils.xml.textToDom(B.Xml.domToText(B.Xml.workspaceToDom(w))),copy);
   const saved=copy.getBlocksByType(block.type)[0];assert.equal(saved.getFieldValue('KEY'),'retained');assert.equal(saved.getFieldValue(mode==='js'?'PERSIST':'ENTITY'),mode==='js'?'FALSE':'input_text.retained');
   assert.deepEqual(copy.getBlocksByType('procedures_defreturn')[0].getProcedureDef().slice(0,2),['echo',['eingang']]);
  }finally{w.dispose();copy.dispose();}
 }
});
