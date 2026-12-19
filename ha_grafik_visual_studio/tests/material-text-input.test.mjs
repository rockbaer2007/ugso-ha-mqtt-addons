import test from 'node:test';
import assert from 'node:assert/strict';
import {renderMaterialWidget} from '../web/material-widgets.js';

class Element {
  constructor(tag, ownerDocument) { Object.assign(this,{tag,ownerDocument,children:[],dataset:{},attributes:{},listeners:{},style:{setProperty(){}},classList:{add(){},toggle(){}}}); }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(k,v) { this.attributes[k]=String(v); }
  addEventListener(k,fn) { (this.listeners[k]??=[]).push(fn); }
  checkValidity() { return this.valid!==false; }
  reportValidity() { this.reported=true; }
  fire(k,event={}) { this.listeners[k]?.forEach(fn=>fn(event)); }
}
const nodes = n => [n,...n.children.flatMap(nodes)];
function fixture(entityId, extra={}, attributes={}) {
  const doc={createElement(tag){return new Element(tag,doc);}};
  const writes=[], w={id:'test',materialKind:'input',labelText:'Text',inputType:'number',maxLength:255,entityId,...extra};
  const states=entityId?{[entityId]:{state:'12',attributes}}:{};
  const root=renderMaterialWidget(w,doc,{runtime:true,states,write:async(id,value)=>{writes.push({id,value});return true;}});
  return {root,writes,input:nodes(root).find(n=>n.tag==='input')};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));

test('numeric keyboard on text targets preserves exact strings on change and Enter',async()=>{
  for(const id of ['input_text.own_test','text.own_test']) for(const value of ['00123','1e3','1.20','', 'Étage <b>Nord</b>']) {
    const {input,writes}=fixture(id);
    assert.equal(input.type,'text');assert.equal(input.inputMode,'decimal');
    input.value=value;input.fire('change');await settle();input.fire('keydown',{key:'Enter'});await settle();
    assert.deepEqual(writes,[{id,value},{id,value}]);
  }
});
test('number targets are converted at commit; blank or invalid values never become zero',async()=>{
  const {input,writes}=fixture('input_number.own_test');
  for(const value of ['', ' ', 'bad', 'Infinity']) {input.value=value;input.fire('change');await settle();}
  assert.deepEqual(writes,[]);
  input.value='0';input.fire('change');await settle();
  input.value='1.25';input.fire('keydown',{key:'Enter'});await settle();
  assert.deepEqual(writes.map(r=>r.value),[0,1.25]);
});
test('entity limits, read-only and browser validity prevent text writes',async()=>{
  for(const [extra,attrs,value,invalid] of [[{}, {min:2,max:4},'1',false],[{}, {max:2},'123',false],[{readOnly:true},{},'12',false],[{entityAttribute:'friendly_name'},{},'12',false],[{}, {},'12',true]]) {
    const {input,writes}=fixture('input_text.own_test',extra,attrs);
    input.value=value;input.valid=!invalid;input.fire('change');await settle();
    assert.deepEqual(writes,[]);if(invalid)assert.equal(input.reported,true);
  }
});
