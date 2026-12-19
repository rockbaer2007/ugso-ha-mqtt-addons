import test from 'node:test';
import assert from 'node:assert/strict';
import {createWidgetBoundary,createProjectServices,healthText} from '../web/runtime-health.js';

test('one crashing widget is quarantined without stopping the following widget',()=>{
 const host=createWidgetBoundary();let calls=0;
 assert.equal(host.run('p/one/bad','v1','render',()=>{calls++;throw Error('private data');},'fallback'),'fallback');
 assert.equal(host.run('p/one/good','v1','render',()=>42),42);
 assert.equal(host.run('p/one/bad','v1','render',()=>{calls++;return 1;},'fallback'),'fallback');
 assert.equal(calls,1);assert.deepEqual(host.entries(),[{key:'p/one/bad',phase:'render'}]);
 assert.doesNotMatch(JSON.stringify(host.entries()),/private data|stack|v1/);
});
test('manual retry and actual configuration changes release only the affected boundary',()=>{
 const host=createWidgetBoundary();host.fail('a','1','render');host.fail('b','1','sources');
 host.retry('a');assert.equal(host.blocked('a','1'),false);assert.equal(host.blocked('b','1'),true);
 assert.equal(host.blocked('b','2'),false);assert.equal(host.run('b','2','render',()=>8),8);
});
test('error memory is bounded across many removed widgets',()=>{
 const host=createWidgetBoundary({limit:3});for(let i=0;i<100;i++)host.fail(String(i),'x','render');
 assert.equal(host.entries().length,3);assert.equal(host.entries()[0].key,'97');host.clear();assert.deepEqual(host.entries(),[]);
});
test('project-wide service starts once across page redraws and cleans up on project switch',()=>{
 const host=createProjectServices();let starts=0,stops=0,signal;
 host.register('ha',context=>{starts++;signal=context.signal;return()=>stops++;});
 assert.deepEqual(host.entries(),[]);host.project('one');host.project('one');host.project('one');assert.equal(starts,1);
 const first=signal;host.project('two');assert.equal(first.aborted,true);assert.equal(starts,2);assert.equal(stops,1);
 host.stop();host.stop();assert.equal(signal.aborted,true);assert.equal(stops,2);
});
test('a failed service is stopped, healthy peer continues and retries are explicit',()=>{
 const host=createProjectServices();let callback,good=0,cleanup=0;
 host.register('bad',({guard})=>{callback=guard(()=>{throw Error('credentials');});return()=>cleanup++;});
 host.register('good',()=>{good++;});host.project('one');const first=callback;
 callback();assert.equal(cleanup,1);assert.equal(host.entries()[0].state,'failed');assert.equal(host.entries()[1].state,'running');
 first();host.project('one');assert.equal(cleanup,1);assert.equal(good,1);
 host.retry('bad');assert.equal(host.entries()[0].state,'running');assert.equal(good,1);first();assert.equal(host.entries()[0].state,'running');
 assert.doesNotMatch(JSON.stringify(host.entries()),/credentials/);host.stop();assert.equal(cleanup,2);
});
test('async service rejection cannot become unhandled or stop other services',async()=>{
 const host=createProjectServices();let pending,stopped=0;
 host.register('async',({guard})=>{pending=guard(async()=>{throw Error('failed');});return()=>stopped++;});host.register('good',()=>{});
 host.project('one');await pending();assert.equal(stopped,1);assert.deepEqual(host.entries().map(x=>x.state),['failed','running']);
});
test('late async rejection after a project switch cannot stop the replacement service',async()=>{
 const host=createProjectServices();let run,reject;
 host.register('task',({guard})=>{run=guard(()=>new Promise((_,no)=>reject=no));});host.project('one');const old=run();host.project('two');reject(Error('late'));await old;
 assert.equal(host.entries()[0].state,'running');host.stop();
});
test('throwing cleanup and throwing diagnostics still dispose every peer',()=>{
 const host=createProjectServices({changed:()=>{throw Error('UI');}});let stopped=false;
 host.register('first',()=>()=>{throw Error('dispose');});host.register('second',()=>()=>{stopped=true;});host.project('one');host.stop();assert.equal(stopped,true);
});
test('start failure and duplicate registrations are bounded and observable',()=>{
 const host=createProjectServices();host.register('start',()=>{throw Error('start');});assert.throws(()=>host.register('start',()=>{}));host.project('one');assert.equal(host.entries()[0].state,'failed');
 for(let i=0;i<31;i++)host.register(String(i),()=>{});assert.throws(()=>host.register('overflow',()=>{}));host.stop();
});
test('DE EN FR cover diagnostics, recovery and browser-only service scope',()=>{
 for(const locale of ['de','en','fr'])for(const key of ['title','widget','hint','retry','close','empty','services','running','failed','stopped','note']){
  assert.notEqual(healthText(key,locale),key);assert.ok(healthText(key,locale));
 }
});
