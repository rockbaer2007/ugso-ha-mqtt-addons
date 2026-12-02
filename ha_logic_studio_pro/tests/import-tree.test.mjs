import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {ioBrokerSources,ioBrokerXml} from '../web/iobroker-import-format.js';
import {virtualPoints,setVirtualMapping,applyWorkspaceMapping,openVirtualPoints,visitBlocks} from '../web/virtual-points.js';
import {testRun} from '../runtime/test-run.mjs';
const dom=new JSDOM('<body></body>');
for(const name of ['window','document','HTMLElement','Element','DOMParser','XMLSerializer'])globalThis[name]=dom.window[name];
test.after(()=>dom.window.close());
const {importIoBroker,generateBlocks,validateBlockSnapshot,getBlockCatalog}=await import('../web/vendor/pro-blocks.js');
getBlockCatalog('de','js');
const log=text=>`<block type="debug"><field name="Severity">info</field><value name="TEXT"><shadow type="text"><field name="TEXT">${text}</field></shadow></value></block>`;
const xml='<xml>'+log('übernommen ✓')+'</xml>';
test('real ioBroker export forms: individual block workspace XML encoded JS and script JSON',()=>{
 const encoded='//'+btoa(encodeURIComponent(xml));
 const formats=[xml,log('übernommen ✓'),'throw Error("never executed");\n'+encoded,JSON.stringify({_id:'script.js.probe',common:{engineType:'Blockly',name:'Probe',source:encoded}})];
 for(const source of formats){const snapshot=importIoBroker(source);validateBlockSnapshot(snapshot);assert.equal(snapshot.blocks.blocks[0].inputs.VALUE.block?.fields.TEXT??snapshot.blocks.blocks[0].inputs.VALUE.shadow?.fields.TEXT,'übernommen ✓');}
 assert.match(ioBrokerXml('//'+Buffer.from(xml,'utf8').toString('base64')),/übernommen ✓/);
});
test('script collections allow explicit selection and never execute unrelated JavaScript',()=>{
 const doc={'script.js.a':{common:{name:'A',engineType:'Blockly',source:xml}},'script.js.b':{common:{name:{en:'B'},engineType:'Blockly',source:xml}},'script.js.c':{common:{engineType:'Javascript/js',source:'throw Error("not Blockly")'}}};
 assert.deepEqual(ioBrokerSources(JSON.stringify(doc)).map(x=>x.name),['A','B']);assert.throws(()=>importIoBroker(JSON.stringify(doc)),/Select one/);
 assert.equal(ioBrokerSources(JSON.stringify([doc['script.js.a']])).length,1);
});
test('malformed dangerous or oversized imports fail without evaluating source',()=>{
 for(const source of ['{"broken"',JSON.stringify({common:{engineType:'Javascript/js',source:'log(1)'}}),'<xml><block></xml>','<!DOCTYPE xml><xml>'+log('x')+'</xml>','<xml><!ENTITY x SYSTEM "file:///x"></xml>','throw Error("never")','x'.repeat(1000001)])assert.throws(()=>importIoBroker(source));
});
test('disabled blocks remain disabled while the next active sibling still runs',async()=>{
 const disabled=log('DO_NOT_RUN').replace('<block ','<block disabled="true" collapsed="true" ');
 const withNext=disabled.replace('</value></block>','</value><next>'+log('active')+'</next></block>');
 const snapshot=importIoBroker('<xml>'+withNext+'</xml>');
 assert.deepEqual(snapshot.blocks.blocks[0].disabledReasons,['MANUALLY_DISABLED']);assert.equal(snapshot.blocks.blocks[0].collapsed,true);
 const source=generateBlocks(snapshot,'disabled import');assert.doesNotMatch(source,/DO_NOT_RUN/);assert.deepEqual((await testRun(source)).trace.filter(x=>x.type==='log').map(x=>x.message),['active']);
});
test('current Blockly disabled-reasons metadata remains disabled after JSON and encoded imports',async()=>{
 const source='<xml>'+log('must remain disabled').replace('<block ','<block disabled-reasons="MANUALLY_DISABLED" ')+' '+log('runs')+'</xml>';
 for(const text of [source,'//'+btoa(encodeURIComponent(source)),JSON.stringify({common:{engineType:'Blockly',source}})]){
  const snapshot=importIoBroker(text);assert.deepEqual(snapshot.blocks.blocks[0].disabledReasons,['MANUALLY_DISABLED']);
  assert.deepEqual((await testRun(generateBlocks(snapshot,'reasons'))).trace.filter(x=>x.type==='log').map(x=>x.message),['runs']);
 }
});
test('comments and block data survive conversion and validated Blockly save/load',()=>{
 const source=log('comment').replace('<value','<comment pinned="false" w="220" h="100">Hinweis &amp; Text</comment><data>own data</data><value');
 const snapshot=importIoBroker(source);assert.equal(snapshot.blocks.blocks[0].icons.comment.text,'Hinweis & Text');assert.equal(snapshot.blocks.blocks[0].data,'own data');validateBlockSnapshot(snapshot);
});
const fixture=await readFile(new URL('./fixtures/iobroker-create-state.xml',import.meta.url),'utf8');
test('virtual tree deduplicates all source references and updates every matching input only',()=>{
 const snapshot=importIoBroker(fixture),point=virtualPoints(snapshot)[0];assert.equal(point.id,'0_userdata.0.ugso_create_state_probe');assert.equal(point.refs.length,3);assert.equal(point.type,'number');assert.equal(point.spec.initial,17);
 const before=structuredClone(snapshot);assert.equal(setVirtualMapping(snapshot,point.id,'input_number.test'),3);
 const result=virtualPoints(snapshot,{'input_number.test':{state:'0'}})[0];assert.equal(result.value,'0');assert.equal(result.entity,'input_number.test');assert.equal(result.refs.length,3);
 assert.equal(snapshot.blocks.blocks[0].inputs.VALUE.shadow.fields.NUM,before.blocks.blocks[0].inputs.VALUE.shadow.fields.NUM);
 assert.throws(()=>setVirtualMapping(snapshot,point.id,'switch.physical'));
});
test('tree marks conflicting mappings and respects false empty and unavailable HA states',()=>{
 const snapshot=importIoBroker(fixture);setVirtualMapping(snapshot,virtualPoints(snapshot)[0].id,'input_number.a');
 for(const value of [false,'',0,'unavailable'])assert.equal(virtualPoints(snapshot,{'input_number.a':{state:value}})[0].value,value);
 const point=virtualPoints(snapshot)[0];point.refs[1].block.fields[point.refs[1].field]='input_number.b';assert.equal(virtualPoints(snapshot)[0].conflict,true);
});
test('tree exposes helper metadata without treating an initial value as a current HA value',()=>{
 const snapshot=importIoBroker(fixture),point=virtualPoints(snapshot)[0];assert.equal(point.value,undefined);assert.equal(point.spec.initial,17);
 snapshot.blocks.blocks[0].disabledReasons=['MANUALLY_DISABLED'];assert.equal(virtualPoints(snapshot)[0].inactive,true);
});
test('direct-link source and target mappings retain distinct fields and helper restrictions',async()=>{
 const snapshot=importIoBroker(await readFile(new URL('./fixtures/iobroker-direct.xml',import.meta.url),'utf8'));
 const points=virtualPoints(snapshot);assert.equal(points.length,2);const target=points.find(p=>p.id.endsWith('_target'));assert.ok(target.domains.includes('input_number'));assert.throws(()=>setVirtualMapping(snapshot,target.id,'light.real'));
});
test('live workspace mapping preserves blocks and creates one undo group',()=>{
 let group='old';const events=[];
 const block={ioBrokerSource:'0_userdata.0.test',getField:()=>true,getFieldValue:()=>block.value,setFieldValue:v=>{block.value=v;},value:'—'};
 const B={Events:{getGroup:()=>group,setGroup:v=>{events.push(v);group=v;}}};
 assert.equal(applyWorkspaceMapping({getAllBlocks:()=>[block]},B,block.ioBrokerSource,'input_number.test',['input_number']),1);assert.equal(block.value,'input_number.test');assert.deepEqual(events,[true,'old']);
});
test('live workspace mapping rolls back if any existing field rejects the new target',()=>{
 const blocks=[{value:'input_number.old'}, {value:'input_number.old'}].map((row,i)=>({...row,ioBrokerSource:'0_userdata.0.test',getField:()=>true,getFieldValue(){return this.value;},setFieldValue(value){if(i===0||value==='input_number.old')this.value=value;}}));
 assert.throws(()=>applyWorkspaceMapping({getAllBlocks:()=>blocks},{Events:{getGroup:()=>'',setGroup(){}}},'0_userdata.0.test','input_number.new'));
 assert.deepEqual(blocks.map(b=>b.value),['input_number.old','input_number.old']);
});
test('DE EN FR dialog uses a collapsible tree search filter and safe text rendering',()=>{
 for(const locale of ['de','en','fr']){
  const snapshot=importIoBroker(fixture);let view;
  openVirtualPoints({locale,snapshot:()=>snapshot,states:()=>({}),assign(){},pick(){},dialog(title,root){view=document.createElement('dialog');view.append(document.createElement('h2'),root,document.createElement('button'));document.body.append(view);return view;}});
  assert.ok(view.querySelectorAll('details').length>=2);assert.equal(view.querySelectorAll('.virtual-point-row[data-source]').length,1);
  const search=view.querySelector('input[type=search]');search.value='not found';search.dispatchEvent(new window.Event('input'));assert.equal(view.querySelectorAll('.virtual-point-row[data-source]').length,0);view.remove();
 }
});
test('tree bounds reject excessive recursion before any mutation',()=>{
 const root={type:'text'},snapshot={blocks:{blocks:[root]}};let p=root;for(let i=0;i<105;i++){p.next={block:{type:'text'}};p=p.next.block;}assert.throws(()=>visitBlocks(snapshot,()=>{}));
});

test('helper dialog creates once initializes then maps all references without changing permissions',async()=>{
 const snapshot=importIoBroker(fixture),calls=[],states={};let view;
 openVirtualPoints({locale:'en',snapshot:()=>snapshot,states:()=>states,hass:{states,user:{is_admin:true},async callWS(message){calls.push(message);if(message.type==='input_number/create')return{id:'tree_test'};states['input_number.tree_test']={state:'17'};}},assign:(point,entity)=>setVirtualMapping(snapshot,point.id,entity),pick(){},dialog(title,root){view=document.createElement('dialog');view.append(document.createElement('h2'),root,document.createElement('button'));document.body.append(view);return view;}});
 const create=[...view.querySelectorAll('button')].find(b=>b.textContent==='Create helper');assert.equal(create.disabled,false);create.click();
 const confirm=[...view.querySelectorAll('button')].find(b=>b.textContent==='Confirm creation');await confirm.onclick();
 assert.deepEqual(calls.map(c=>c.type),['input_number/create','call_service']);assert.equal(calls[1].service_data.value,17);
 const point=virtualPoints(snapshot,states)[0];assert.equal(point.entity,'input_number.tree_test');assert.equal(point.refs.length,3);assert.equal(point.value,'17');
 assert.equal([...view.querySelectorAll('button')].find(b=>b.textContent==='Create helper').disabled,true);view.remove();
});

test('non-admin helper creation is disabled and filtering does not imply the workspace is empty',()=>{
 const snapshot=importIoBroker(fixture);let view;
 openVirtualPoints({locale:'de',snapshot:()=>snapshot,states:()=>({}),hass:{states:{},user:{is_admin:false},callWS(){throw Error('must not call');}},assign(){},pick(){},dialog(title,root){view=document.createElement('dialog');view.append(root);document.body.append(view);return view;}});
 assert.equal([...view.querySelectorAll('button')].find(b=>b.textContent==='Helfer anlegen').disabled,true);
 const search=view.querySelector('input[type=search]');search.value='nothing';search.dispatchEvent(new window.Event('input'));assert.match(view.textContent,/Keine passenden Datenpunkte/);view.remove();
});
