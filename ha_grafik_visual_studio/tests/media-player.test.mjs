import test from 'node:test';
import assert from 'node:assert/strict';
import {mediaOptions,mediaSize,mediaGroups,createMediaInfo,styleMediaControls} from '../web/media-player.js';
import {renderDevice} from '../web/devices.js';
import {deviceText,localizeDeviceGroups} from '../web/device-locales.js';
import {domainText} from '../web/device-domains.js';
class Element {
 constructor(tag,doc){Object.assign(this,{tag,doc,children:[],style:{setProperty(key,value){this[key]=value;}},dataset:{},attrs:{},hidden:false,className:''});}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(key,value){this.attrs[key]=String(value);}
 addEventListener(){}
 querySelectorAll(selector){const nodes=this.children.flatMap(n=>[n,...n.querySelectorAll('*')]);return selector==='*'?nodes:nodes.filter(node=>selector.split(',').includes(node.tag));}
 querySelector(){return null;}
}
const document=()=>{const doc={activeElement:null,defaultView:{setTimeout:fn=>fn()}};doc.createElement=tag=>new Element(tag,doc);return doc;};
const entry=(attrs={},state='playing')=>({state,attributes:{supported_features:32768|262144,shuffle:false,repeat:'off',media_title:'Own title',media_artist:'Own artist',media_album_name:'Own album',...attrs}});
function fixture(extra={},write=async()=>{}){const doc=document(),widget={deviceKind:'media',entityId:'media_player.own_test',presentation:'tile',mediaExtrasEnabled:true,...extra};let current=entry();const root=renderDevice(widget,doc,{runtime:true,getEntry:()=>current,write});return{doc,widget,root,nodes:()=>root.querySelectorAll('*'),update:value=>{current=value;root.updateDevice();}};}

test('old media widgets retain legacy options; new groups require explicit opt-in',()=>{
 const original={deviceKind:'media',entityId:'media_player.own_test',x:10,width:180};const copy=structuredClone(original);
 assert.deepEqual(mediaOptions(original),{enabled:false,stop:true,shuffle:false,repeat:false});assert.deepEqual(original,copy);
 assert.ok(mediaGroups.every(group=>group.defaultEnabled===false&&group.masterKey));
 const f=fixture({mediaExtrasEnabled:false});assert.equal(f.nodes().filter(n=>n.tag==='button').length,5);assert.equal(f.nodes().filter(n=>n.tag==='select').length,0);assert.equal(f.nodes().some(n=>n.className==='device-media-info'),false);
});
test('optional sizes are bounded, blank inherits and disabled groups do not apply',()=>{
 for(const raw of ['', ' ',undefined,null,true,false,{},NaN,Infinity,'bad'])assert.equal(mediaSize({deviceKind:'media',mediaSizesEnabled:true,x:raw},'x',8,64),null);
 assert.equal(mediaSize({deviceKind:'media',mediaSizesEnabled:true,x:1000},'x',8,64),64);
 assert.equal(mediaSize({deviceKind:'media',mediaSizesEnabled:true,x:-2},'x',8,64),8);
 assert.equal(mediaSize({deviceKind:'media',x:24},'x',8,64),null);
 const doc=document(),node=doc.createElement('div');styleMediaControls({deviceKind:'media',mediaButtonSize:55},node);assert.equal(node.style['--media-button-height'],undefined);
 styleMediaControls({deviceKind:'media',mediaSizesEnabled:true,mediaButtonSize:55},node);assert.equal(node.style['--media-button-height'],'55px');
});
test('metadata stays literal, follows attribute-only changes and clears stale unavailable data',()=>{
 const doc=document();let state=entry({media_title:'<img src=x onerror=alert(1)>',media_artist:'',media_album_artist:'Album artist'});
 const info=createMediaInfo({deviceKind:'media',mediaExtrasEnabled:true},doc,()=>state,'fr');assert.equal(info.node.children[0].textContent,state.attributes.media_title);assert.equal(info.node.children[0].children.length,0);assert.equal(info.node.children[1].textContent,'Album artist');
 state=entry({media_title:'Next title',media_album_name:'Next album'});info.update();assert.equal(info.node.children[2].textContent,'Next album');
 state=entry({},'unavailable');info.update();assert.equal(info.node.hidden,true);assert.ok(info.node.children.every(n=>n.textContent===''));
 state=entry();info.update();assert.equal(info.node.hidden,false);
});
test('new labels and stable technical group IDs are complete in DE EN FR',()=>{
 for(const locale of ['en','fr'])for(const group of mediaGroups){assert.notEqual(deviceText(group.label,locale),group.label);for(const field of group.fields)assert.notEqual(deviceText(field.label,locale),field.label);}
 assert.deepEqual(localizeDeviceGroups(mediaGroups,'en').map(g=>g.id),localizeDeviceGroups(mediaGroups,'fr').map(g=>g.id));
 for(const locale of ['en','fr'])for(const word of ['Zufallswiedergabe','Wiederholung','Ein Titel','Alle Titel','Unbekannt'])assert.notEqual(domainText(word,locale),word);
});
test('shuffle and repeat dispatch strict explicit values and reflect live HA attributes',async()=>{
 const writes=[],f=fixture({},async(path,body)=>writes.push({path,body}));const shuffle=f.nodes().find(n=>n.attrs['aria-pressed']!==undefined),repeat=f.nodes().find(n=>n.tag==='select');
 assert.equal(shuffle.attrs['aria-pressed'],'false');await shuffle.onclick();assert.deepEqual(writes.at(-1),{path:'device-control',body:{entity_id:'media_player.own_test',action:'shuffle',value:true}});assert.equal(shuffle.attrs['aria-pressed'],'false');
 f.update(entry({shuffle:true,repeat:'all'}));assert.equal(shuffle.attrs['aria-pressed'],'true');assert.equal(repeat.value,'all');repeat.value='one';await repeat.onchange();assert.equal(writes.at(-1).body.value,'one');
 f.update(entry({shuffle:undefined,repeat:undefined}));assert.equal(shuffle.disabled,true);assert.equal(shuffle.attrs['aria-pressed'],'mixed');assert.equal(repeat.value,'');const count=writes.length;await shuffle.onclick();repeat.value='group';await repeat.onchange();assert.equal(writes.length,count);
});
test('stale handlers cannot write after feature loss, unavailability, read-only or editor mode',async()=>{
 let writes=0;const f=fixture({},async()=>writes++),shuffle=f.nodes().find(n=>n.attrs['aria-pressed']!==undefined),repeat=f.nodes().find(n=>n.tag==='select');
 for(const current of [entry({supported_features:0}),entry({},'unavailable')]){f.update(current);await shuffle.onclick();repeat.value='one';await repeat.onchange();}assert.equal(writes,0);
 f.update(entry());f.widget.readOnly=true;await shuffle.onclick();assert.equal(writes,0);
 const doc=document(),root=renderDevice({deviceKind:'media',entityId:'media_player.own_test',mediaExtrasEnabled:true},doc,{runtime:false,states:{'media_player.own_test':entry()},write:async()=>writes++});await root.querySelectorAll('button').at(-1).onclick();assert.equal(writes,0);
});
test('optional stop can be hidden and a shuffle-only capability keeps its row visible',()=>{
 const f=fixture({mediaShowStop:false});assert.equal(f.nodes().some(n=>n.tag==='button'&&n.textContent==='Stopp'),false);
 f.update(entry({supported_features:32768}));const row=f.nodes().find(n=>n.className==='device-command-buttons');assert.equal(row.hidden,false);assert.equal(row.children.at(-1).hidden,false);
});
test('busy requests suppress duplicates and a failed provider permits one deliberate retry',async()=>{
 let reject,writes=0;const f=fixture({},()=>{writes++;return new Promise((resolve,failure)=>{reject=failure;});}),shuffle=f.nodes().find(n=>n.attrs['aria-pressed']!==undefined),repeat=f.nodes().find(n=>n.tag==='select');
 const first=shuffle.onclick();assert.equal(repeat.disabled,true);await shuffle.onclick();assert.equal(writes,1);reject(Error('provider'));await first;assert.equal(shuffle.disabled,false);assert.equal(repeat.disabled,false);
 const second=shuffle.onclick();assert.equal(writes,2);reject(Error('provider'));await second;
});
