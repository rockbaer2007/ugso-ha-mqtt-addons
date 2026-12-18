import test from 'node:test';
import assert from 'node:assert/strict';
import {deviceFeatures,domainCapability,domainState} from '../web/device-domains.js';
import {renderDevice} from '../web/devices.js';
import {generatedType} from '../web/page-generator.js';
import {getWidgetDefinition} from '../web/widget-registry.js';
import {localizeDeviceGroups,deviceLabel} from '../web/device-locales.js';
import '../web/widget-sets/devices.js';
const kinds={cover:'cover',fan:'fan',media_player:'media',lock:'lock',vacuum:'vacuum',binary_sensor:'binary'};
const entry=domain=>({state:domain==='lock'?'locked':'on',attributes:{supported_features:Object.values(deviceFeatures[domain]||{}).reduce((a,b)=>a|b,0),current_position:35,percentage:40,volume_level:.5}});
class Element{
 constructor(tag,doc){Object.assign(this,{tag,doc,children:[],style:{setProperty(){}},dataset:{},attrs:{},hidden:false});}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(){}
 checkValidity(){return Number(this.value)>=Number(this.min)&&Number(this.value)<=Number(this.max);}
 querySelectorAll(selector){const all=this.children.flatMap(n=>[n,...n.querySelectorAll('*')]);return selector==='*'?all:all.filter(n=>selector==='input,button'?['input','button'].includes(n.tag):false);}
 querySelector(selector){return this.querySelectorAll('*').find(n=>selector==='[role=switch]'&&n.attrs.role==='switch');}
}
function fixture(domain,{runtime=true,readOnly=false,confirm=true,write=async()=>{}}={}){
 const doc={createElement:tag=>new Element(tag,doc),activeElement:null,defaultView:{confirm:()=>confirm,setTimeout:f=>f()}},widget={entityId:domain+'.test',deviceKind:kinds[domain],presentation:'tile',readOnly};
 let current=entry(domain);const card=renderDevice(widget,doc,{runtime,getEntry:()=>current,write});
 return{card,doc,widget,setEntry:value=>{current=value;card.updateDevice();},buttons:()=>card.querySelectorAll('input,button').filter(n=>n.tag==='button'),inputs:()=>card.querySelectorAll('input,button').filter(n=>n.tag==='input')};
}
test('new domains map to additive native types in both presentations with stable locale fields',()=>{
 for(const [domain,kind]of Object.entries(kinds)){
  assert.equal(generatedType({id:domain+'.test'}),'device-'+kind+'-tile');
  for(const p of ['tile','floorplan']){const d=getWidgetDefinition('device-'+kind+'-'+p);assert.equal(d.defaults.deviceKind,kind);assert.equal(d.propertyGroups.filter(g=>g.css).length,5);assert.deepEqual(localizeDeviceGroups(d.propertyGroups,'fr').map(g=>g.id),localizeDeviceGroups(d.propertyGroups,'en').map(g=>g.id));assert.notEqual(deviceLabel(d.label,'fr'),d.label);}
 }
});
test('every command requires the right domain, feature and a currently available state',()=>{
 for(const [domain,actions]of Object.entries(deviceFeatures))for(const action of Object.keys(actions)){
  const widget={entityId:domain+'.test',deviceKind:kinds[domain]};assert.equal(domainCapability(widget,entry(domain),action),true);
  assert.equal(domainCapability({...widget,deviceKind:'value'},entry(domain),action),false);
  assert.equal(domainCapability(widget,{...entry(domain),state:'unavailable'},action),false);
  if(domain!=='lock')assert.equal(domainCapability(widget,{state:'on',attributes:{}},action),false);
 }
 assert.equal(domainCapability({entityId:'lock.test',deviceKind:'lock'},{state:'locked',attributes:{code_format:'code'}},'unlock'),false);
});
test('binary contact semantics and HA activity states are translated without writing',()=>{
 const w={entityId:'binary_sensor.window'};
 assert.equal(domainState(w,{state:'on',attributes:{device_class:'window'}},'en'),'Open');
 assert.equal(domainState(w,{state:'off',attributes:{device_class:'motion'}},'fr'),'Aucun mouvement');
 assert.equal(domainState({entityId:'lock.x'},{state:'jammed'},'de'),'Blockiert');
 assert.equal(fixture('binary_sensor').buttons().length,0);
});
test('editor and read-only modes never dispatch; slider values follow live updates',async()=>{
 for(const opts of [{runtime:false},{readOnly:true}]){let writes=0;const f=fixture('fan',{...opts,write:async()=>writes++});assert.ok(f.buttons().every(b=>b.disabled));await f.buttons()[0].onclick();assert.equal(writes,0);}
 const f=fixture('media_player');assert.equal(f.inputs()[0].value,'50');f.setEntry({state:'playing',attributes:{supported_features:4,volume_level:.2}});assert.equal(f.inputs()[0].value,'20');assert.ok(f.buttons().every(b=>b.hidden));
});
test('loss and recovery of capabilities disable stale handlers and restore controls',async()=>{
 let writes=0;const f=fixture('cover',{write:async()=>writes++});const open=f.buttons()[0];f.setEntry({state:'unavailable',attributes:{supported_features:15}});assert.equal(open.disabled,true);await open.onclick();assert.equal(writes,0);f.setEntry(entry('cover'));assert.equal(open.disabled,false);await open.onclick();assert.equal(writes,1);
});
test('busy requests are deduplicated and errors allow a later deliberate retry',async()=>{
 let finish,writes=0;const f=fixture('fan',{write:()=>{writes++;return new Promise((resolve,reject)=>{finish=reject;});}});const first=f.buttons()[0].onclick();await f.buttons()[0].onclick();assert.equal(writes,1);finish(Error('offline'));await first;assert.equal(f.buttons()[0].disabled,false);
 const retry=f.buttons()[0].onclick();assert.equal(writes,2);finish(Error('offline'));await retry;
});
test('unlock is explicit, confirmed and never opens a latch or sends a PIN',async()=>{
 let sent=[];const no=fixture('lock',{confirm:false,write:async(...a)=>sent.push(a)});await no.buttons()[1].onclick();assert.equal(sent.length,0);
 const yes=fixture('lock',{write:async(...a)=>sent.push(a)});await yes.buttons()[1].onclick();assert.deepEqual(sent,[['device-control',{entity_id:'lock.test',action:'unlock',confirmed:true}]]);
});
