import test from 'node:test';
import assert from 'node:assert/strict';
import {createHALive,haStatusText} from '../web/ha-live.js';

test('one live observer reuses cursor and refreshes on selected changes',async()=>{
 const requests=[],statuses=[];let refreshes=0,live;
 live=createHALive({entities:()=>['sensor.a','sensor.a'],hidden:()=>false,delay:async()=>{},fetch:async(url,options)=>{
  requests.push(JSON.parse(options.body));return {ok:true,json:async()=>({cursor:requests.length,ready:true,status:'ready',reset:requests.length===1,changed:requests.length===2?['sensor.a']:[]})};
 },refresh:async()=>refreshes++,status:data=>{statuses.push(data);if(statuses.length===3)live.stop();}});
 await live.start();assert.equal(requests.length,3);assert.equal(refreshes,2);assert.deepEqual(requests[0],{cursor:0,entities:['sensor.a']});assert.equal(requests[2].cursor,2);
});

test('connection failure clears readiness without triggering any write request',async()=>{
 const states=[];let live,refreshes=0;
 live=createHALive({entities:()=>[],hidden:()=>false,fetch:async()=>{throw new Error('offline');},status:value=>states.push(value),refresh:async()=>refreshes++,delay:async()=>live.stop()});
 await live.start();assert.equal(states[0].ready,false);assert.equal(refreshes,1);
});

test('hidden browser pauses notifications until visible',async()=>{
 let hidden=true,requests=0,live;
 live=createHALive({entities:()=>[],hidden:()=>hidden,delay:async ms=>{if(ms===1000)hidden=false;},fetch:async()=>{requests++;return {ok:true,json:async()=>({cursor:1,ready:true,status:'ready',changed:[]})};},status:()=>live.stop(),refresh:async()=>{}});
 await live.start();assert.equal(requests,1);
});

test('connection labels are complete in DE EN FR',()=>{
 for(const locale of ['de','en','fr'])for(const status of ['ready','connecting','starting','unconfigured','authentication_failed','dependency_missing','disconnected'])assert.ok(haStatusText(status,locale).length>3);
 assert.equal(haStatusText('ready','de'),'HA bereit');assert.equal(haStatusText('ready','fr'),'HA prêt');
});

test('more than 1000 sources retain bounded push and report watchdog remainder',async()=>{
 let live,body,limited=false;
 live=createHALive({entities:()=>Array.from({length:1005},(_,i)=>`sensor.test_${i}`),hidden:()=>false,delay:async()=>{},fetch:async(url,options)=>{body=JSON.parse(options.body);return {ok:true,json:async()=>({cursor:1,ready:true,status:'ready',changed:[]})};},status:value=>{limited=value.limited;live.stop();},refresh:async()=>{}});
 await live.start();assert.equal(body.entities.length,1000);assert.equal(limited,true);
});

test('intentional source rebind never reports an HA failure',async()=>{
 let live,requests=0;const statuses=[];
 live=createHALive({entities:()=>['sensor.a'],hidden:()=>false,delay:async()=>{},fetch:async(url,options)=>{
  if(++requests===1)return await new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('abort'))));
  return {ok:true,json:async()=>({cursor:1,ready:true,status:'ready',changed:[]})};
 },status:value=>{statuses.push(value.status);live.stop();},refresh:async()=>{}});
 const running=live.start();live.rebind(true);await running;
 assert.deepEqual(statuses,['ready']);assert.equal(requests,2);
});
