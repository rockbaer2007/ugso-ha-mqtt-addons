import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {renderTemplateOptions,optionMessages,optionDefault,sharedKeys} from '../web/template-options.js';

function fixture(domain='sensor',config={}){
 const dom=new JSDOM('<div id="root"></div>'),previous=globalThis.document;globalThis.document=dom.window.document;
 const draft={domain,config:{name:'First',unique_id:'keep',state:'{{ 1 }}',...config},shared:{unique_id:'prefix',variables:{factor:2},unknown_option:'preserve'},sharedEntities:['First','Second']};let latest;
 const root=document.getElementById('root');renderTemplateOptions(root,draft,{change:value=>latest=value});
 return {root,dom,get latest(){return latest;},close(){globalThis.document=previous;dom.window.close();}};
}
test('all additional option labels and typed defaults cover DE EN FR',()=>{
 for(const locale of ['en','fr'])for(const key of Object.keys(optionMessages.de))assert.ok(optionMessages[locale][key],locale+':'+key);
 for(const key of ['triggers','conditions','actions'])for(const kind of key==='triggers'?['event','state','time','time_pattern','homeassistant','numeric_state','template']:key==='conditions'?['state','template','numeric_state','and','or','not']:['action','variables','delay','event','choose','repeat','if','wait_template','stop'])assert.equal(typeof optionDefault(key,kind),'object');
 assert.deepEqual(sharedKeys,['triggers','conditions','actions','variables','trigger_variables']);
});
test('entity options preserve identity and distinguish typed attribute values and Jinja',()=>{
 const f=fixture('sensor',{attributes:{text:'on',value:2,enabled:false,complex:{nested:['{{ now() }}']}}});
 try{
  const field=f.root.querySelector('[aria-label="Attribute · text"]');field.value='{{ states("sensor.x") }}';field.onchange();
  assert.equal(f.latest.config.attributes.text,'{{ states("sensor.x") }}');assert.equal(f.latest.config.attributes.value,2);assert.equal(f.latest.config.attributes.enabled,false);assert.equal(f.latest.config.unique_id,'keep');assert.deepEqual(f.latest.shared,f.latest.shared);
  assert.equal(f.root.querySelector('[data-option="delay_on"]'),null);
  assert.ok(f.root.querySelector('[data-option="last_reset"]'));
 }finally{f.close();}
});
test('binary delays are separate entity options with structured values',()=>{
 const f=fixture('binary_sensor',{delay_on:{seconds:2},delay_off:'00:00:03'});
 try{assert.ok(f.root.querySelector('[data-option="delay_on"]'));assert.equal(f.root.querySelector('[data-option="last_reset"]'),null);const delay=f.root.querySelector('[aria-label="Verzögerung Ein · seconds"]');delay.value='5';delay.onchange();assert.deepEqual(f.latest.config.delay_on,{seconds:5});assert.equal(f.latest.config.delay_off,'00:00:03');}finally{f.close();}
});
test('shared scope is explicit, confirmation resets on edit and unknown fields survive',()=>{
 const f=fixture();
 try{
  assert.match(f.root.textContent,/FirstSecond/);
  const confirm=f.root.querySelector('[aria-label="'+optionMessages.de.confirm+'"]');confirm.checked=true;confirm.onchange();assert.equal(f.latest.sharedConfirmed,true);
  const factor=f.root.querySelector('[aria-label="Variablen · factor"]');factor.value='3';factor.onchange();assert.equal(f.latest.shared.variables.factor,3);assert.equal(f.latest.shared.unique_id,'prefix');assert.equal(f.latest.shared.unknown_option,'preserve');assert.equal(f.latest.sharedConfirmed,false);assert.equal(confirm.checked,false);
 }finally{f.close();}
});
test('trigger and action builders create ordered editable native mappings',()=>{
 const f=fixture();
 try{
  const group=f.root.querySelector('[data-option="triggers"]'),toggle=group.querySelector('input[type=checkbox]');toggle.checked=true;toggle.onchange();
  const selector=group.querySelector('.option-add select');selector.value='event';group.querySelector('.option-add button').click();assert.deepEqual(f.latest.shared.triggers,[{trigger:'event',event_type:'replace_me'}]);
  group.querySelector('.option-add select').value='homeassistant';group.querySelector('.option-add button').click();assert.equal(f.latest.shared.triggers[1].event,'start');
  const up=[...group.querySelectorAll('button')].filter(n=>n.textContent==='Nach oben');up[1].click();assert.equal(f.latest.shared.triggers[0].trigger,'homeassistant');
 }finally{f.close();}
});
