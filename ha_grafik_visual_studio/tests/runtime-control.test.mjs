import test from 'node:test';
import assert from 'node:assert/strict';
import {runtimeDecision,runtimeText,runtimeExample,runtimeEligible,runtimeBrowserId} from '../web/runtime-control.js';

const command={id:'own',command:'show_page',remaining_ms:9000};
test('HA Ingress runtime is eligible while editors and embedded previews are excluded',()=>{
 assert.equal(runtimeEligible(true,'?mode=runtime&project=main'),true);
 assert.equal(runtimeEligible(false,'?project=main'),false);
 assert.equal(runtimeEligible(true,'?mode=runtime&inlinePreview=1'),false);
 assert.equal(runtimeEligible(true,'?mode=runtime&embedded=1'),false);
 // A plain HTTP HA page has getRandomValues, but no secure-context randomUUID.
 assert.equal(runtimeBrowserId({getRandomValues:array=>array.fill(171)}),'ab'.repeat(16));
});
test('only visible idle runtime accepts short-lived commands',()=>{
 assert.equal(runtimeDecision(command),'applied');
 assert.equal(runtimeDecision(command,{runtime:false}),'denied');
 assert.equal(runtimeDecision(command,{visible:false}),'hidden');
 assert.equal(runtimeDecision(command,{busy:true}),'busy');
 assert.equal(runtimeDecision(command,{seen:new Set(['own'])}),'expired');
 for(const remaining_ms of [0,-1,10001,NaN,Infinity])assert.equal(runtimeDecision({...command,remaining_ms}),'expired');
 assert.equal(runtimeDecision({...command,command:'switch'}),'denied');
});
test('all supported commands use the same guard',()=>{
 for(const name of ['show_page','message','refresh','reload']){
  assert.equal(runtimeDecision({...command,command:name}),'applied');
  assert.equal(runtimeDecision({...command,command:name},{busy:true}),'busy');
 }
});
test('DE EN FR have complete nonempty UI strings and HA example preserves IDs',()=>{
 for(const locale of ['de','en','fr'])for(const key of ['title','enable','browser','name','hint','save','close','error','refresh','empty','state','active','off','example','saved']){
  assert.notEqual(runtimeText(key,locale),key);assert.ok(runtimeText(key,locale));
 }
 const example=runtimeExample('installation','main','browser','page-2');
 assert.match(example,/ha_grafik_visual_studio.runtime_command/);
 assert.match(example,/page_id: "page-2"/);
 assert.doesNotMatch(example,/token|https?:/);
});
