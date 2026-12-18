import test from 'node:test';
import assert from 'node:assert/strict';
import {actionEntityIds,validateActions,actionReady,bindWidgetActions,supportsActions} from '../web/widget-actions.js';
import {actionText} from '../web/widget-actions-editor.js';
const action=(kind='button')=>({kind,entityId:(kind==='script_stop'?'script':kind)+'.own'});
function fixture(widget={}){
 const handlers={},timers=new Map();let sequence=0,states={'button.own':{state:'unknown'},'script.own':{state:'off'},'scene.own':{state:'unknown'}},messages=[],sent=[],accept=true,write=async a=>sent.push(a);
 const node={ownerDocument:{defaultView:{setTimeout(fn,delay){timers.set(++sequence,{fn,delay});return sequence;},clearTimeout(id){timers.delete(id);}}},isConnected:true,classList:{add(){}},setAttribute(){},removeAttribute(){},addEventListener(key,fn){handlers[key]=fn;}};
 const model={id:'own',type:'button',haActionEnabled:true,haActions:{tap:action()},...widget};
 const controller=bindWidgetActions(node,model,{runtime:true,states:()=>states,confirm:()=>accept,send:a=>write(a),status:m=>messages.push(m)});
 const event=(values={})=>({stopPropagation(){},preventDefault(){},button:0,...values});
 return{node,model,controller,sent,messages,event,handlers,timers,setStates:s=>states=s,setConfirm:b=>accept=b,setWrite:f=>write=f,fire:key=>handlers[key]?.(event()),flush:delay=>{for(const [id,t]of [...timers])if(t.delay===delay){timers.delete(id);t.fn();}}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('editor is additive and native action IDs participate in shared subscriptions',()=>{
 assert(supportsActions({type:'button'}));assert(supportsActions({type:'universal-button'}));assert(!supportsActions({type:'sensor'}));
 assert.deepEqual(actionEntityIds({haActions:{tap:action()}}),[]);
 assert.deepEqual(actionEntityIds({haActionEnabled:true,haActions:{tap:action(),hold:action(),double:action('script')}}),['button.own','script.own']);
});
test('all native kinds and optional data validate with strict limits',()=>{
 for(const kind of ['scene','script','script_stop','button','input_button'])assert.doesNotThrow(()=>validateActions({tap:action(kind)}));
 for(const value of [{x:action()},{tap:{...action(),service:'restart'}},{tap:{...action('scene'),transition:-1}},{tap:{...action('script'),variables:[]}},{tap:{...action('script'),variables:{'bad-key':1}}}])assert.throws(()=>validateActions(value));
 assert.doesNotThrow(()=>validateActions({tap:{...action('script'),variables:{amount:1.5}},hold:{...action('scene'),transition:2.5}}));
});
test('stateless targets can be unknown; missing and unavailable targets never run',async()=>{
 const f=fixture();assert(actionReady(action(),{'button.own':{state:'unknown'}}));assert(!actionReady(action('script'),{'script.own':{state:'unknown'}}));
 f.setStates({});await f.controller.run('tap');f.setStates({'button.own':{state:'unavailable'}});await f.controller.run('tap');assert.equal(f.sent.length,0);
});
test('single click and keyboard each send exactly one native request',async()=>{
 const f=fixture();f.fire('click');await settle();assert.equal(f.sent.length,1);
 f.handlers.keydown(f.event({key:'Enter'}));await settle();assert.equal(f.sent.length,2);
 f.handlers.keydown(f.event({key:'Enter',repeat:true}));await settle();assert.equal(f.sent.length,2);
});
test('double click suppresses both single clicks; single click waits only with double configured',async()=>{
 const f=fixture({haActions:{tap:action(),double:action('script')}});
 f.fire('click');f.fire('click');f.fire('dblclick');f.flush(300);await settle();assert.equal(f.sent.length,1);assert.equal(f.sent[0].kind,'script');
 f.fire('click');f.flush(300);await settle();assert.equal(f.sent[1].kind,'button');
});
test('hold emits once and suppresses release click; cancellation and removed nodes do nothing',async()=>{
 const f=fixture({haActions:{tap:action(),hold:action('script')}});f.fire('pointerdown');f.flush(800);f.fire('pointerup');f.fire('click');await settle();assert.equal(f.sent.length,1);assert.equal(f.sent[0].kind,'script');
 f.fire('pointerdown');f.fire('pointercancel');f.flush(800);await settle();assert.equal(f.sent.length,1);
 f.fire('pointerdown');f.node.isConnected=false;f.flush(800);await settle();assert.equal(f.sent.length,1);
});
test('read-only, cancelled confirmation, concurrent duplicates and failures do not dispatch or retry',async()=>{
 const blocked=fixture({readOnly:true});await blocked.controller.run('tap');assert.equal(blocked.sent.length,0);
 const f=fixture({haActions:{tap:{...action(),confirm:true}}});f.setConfirm(false);await f.controller.run('tap');assert.equal(f.sent.length,0);
 let finish;f.setConfirm(true);f.setWrite(async a=>{f.sent.push(a);await new Promise(r=>finish=r);});const pending=f.controller.run('tap');await f.controller.run('tap');assert.equal(f.sent.length,1);assert.equal(f.sent[0].confirmed,true);finish();await pending;
 f.setWrite(async()=>{throw Error('offline');});await f.controller.run('tap');assert.equal(f.messages.at(-1),'failed');assert.equal(f.sent.length,1);
});
test('all editor and runtime action labels exist in DE EN FR',()=>{
 for(const locale of ['de','en','fr'])for(const key of ['title','enabled','tap','double','hold','none','scene','script','script_stop','button','input_button','target','transition','variables','confirm','apply','cancel','preview','hint','loading','error','offline','sending','done','failed','confirmation'])assert.notEqual(actionText(key,locale),key);
});
test('editor mode, inherited inert conditions, read-only interactions and click-through block all gestures',async()=>{
 for(const changes of [{readOnly:true},{interaction:'read-only'},{clickThrough:true}]){const f=fixture(changes);await f.controller.run('tap');assert.equal(f.sent.length,0);}
 const f=fixture();f.node.closest=()=>({inert:true});await f.controller.run('tap');assert.equal(f.sent.length,0);
 const node=f.node;const edit=bindWidgetActions(node,f.model,{runtime:false,states:()=>({'button.own':{state:'unknown'}}),send:async()=>f.sent.push(1)});await edit.run('tap');assert.equal(f.sent.length,0);
});
