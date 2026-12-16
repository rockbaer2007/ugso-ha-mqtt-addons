import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {attachBlockCatalog} from '../web/block-catalog-entry.js';

const dom=new JSDOM('<body></body>',{url:'http://localhost:8097/'});
for(const name of ['window','document','HTMLElement','Element','DOMParser','XMLSerializer','location'])globalThis[name]=dom.window[name];
after(()=>dom.window.close());
const {getBlockCatalog}=await import('../web/vendor/pro-blocks.js');

for(const locale of ['de','en','fr'])for(const [mode,count]of [['js',236],['yaml',193]]){
 test(`complete shipped ${mode} catalog in ${locale}`,()=>{
  const rows=getBlockCatalog(locale,mode);
  assert.equal(rows.length,count);assert.equal(new Set(rows.map(r=>r.type)).size,count);
  for(const row of rows){
   assert.ok(row.category&&row.label&&row.description, row.type);
   assert.equal(typeof row.hasMutator,'boolean');
   assert.ok(['value','statement','root'].includes(row.shape));
   assert.equal(row.spec.type,row.type);
  }
  assert.ok(rows.some(r=>/project_start/.test(r.type)));
  if(mode==='js'){
   for(const type of ['ha_js_get_value','ha_js_state','ha_js_set_state','ha_js_exists','iob_selector','ha_js_json_path','ha_js_pause_dynamic','ha_js_duration_ms'])assert.ok(rows.some(r=>r.type===type));
   assert.ok(rows.some(r=>/calendar/.test(r.type)));
   assert.ok(rows.some(r=>/callmebot/.test(r.type)));
  }
 });
}
test('catalog rejects unsupported locales and modes instead of silently showing incomplete data',()=>{
 assert.throws(()=>getBlockCatalog('ru','js'),/Invalid/);
 assert.throws(()=>getBlockCatalog('en','typescript'),/Invalid/);
});
test('catalog distinguishes writing, existence and raw state from converted values',()=>{
 const rows=getBlockCatalog('en','js'),description=type=>rows.find(r=>r.type===type).description;
 assert.match(description('ha_js_set_state'),/Sets.*on or off/);
 assert.match(description('ha_js_get_value'),/booleans true and false/);
 assert.match(description('ha_js_state'),/unchanged/);
 assert.match(description('ha_js_exists'),/does not indicate whether it is on/);
 assert.match(description('ha_js_action_data'),/data object/);
 assert.match(description('ha_js_calendar_boundary'),/time boundary/);
 assert.doesNotMatch(description('ha_js_calendar_boundary'),/Queries.*calendar events/);
 assert.equal(rows.find(r=>r.type==='iob_selector').label,'ioBroker selector');
});
test('opening and closing the reference preserves an unsaved editor and validates message sender',()=>{
 document.body.innerHTML='<textarea id="draft">unsaved project 33.25</textarea><button id="open">Catalog</button><dialog><button data-catalog-close>Close</button><iframe></iframe></dialog>';
 const button=document.querySelector('#open'),dialog=document.querySelector('dialog'),frame=document.querySelector('iframe');
 dialog.showModal=()=>dialog.open=true;
 dialog.close=()=>{dialog.open=false;dialog.dispatchEvent(new window.Event('close'));};
 const dispose=attachBlockCatalog({button,dialog,frame,getLanguage:()=> 'fr'});
 button.click();assert.equal(dialog.open,true);assert.match(frame.src,/block-catalog.html\?lang=fr&embedded=1$/);
 const event=(source,origin)=>new window.MessageEvent('message',{source,origin,data:{type:'logic-studio-catalog-close'}});
 window.dispatchEvent(event(window,location.origin));assert.equal(dialog.open,true);
 window.dispatchEvent(event(frame.contentWindow,'https://other.invalid'));assert.equal(dialog.open,true);
 window.dispatchEvent(event(frame.contentWindow,location.origin));assert.equal(dialog.open,false);
 assert.equal(frame.src,'about:blank');assert.equal(document.querySelector('#draft').value,'unsaved project 33.25');
 assert.equal(document.activeElement,button);dispose();
});
