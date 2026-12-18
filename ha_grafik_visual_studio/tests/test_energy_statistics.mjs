import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {statisticBuckets,statisticTotal,tariffRows,tariffIds,tariffCosts,elapsedBillingDays,energyStatisticsGroups} from '../web/energy-statistics.js';
import {renderEnergy,clearEnergyCache,energyPeriod} from '../web/energy.js';
const hour=3600000,range={start:new Date(0),end:new Date(4*hour),edges:[0,2*hour,4*hour].map(x=>new Date(x))};
const rows=[2,0,3,1].map((y,i)=>({x:i*hour,end:(i+1)*hour,y}));
test('native change buckets sum directly, including zero and reset-aware HA deltas',()=>{
 assert.deepEqual(statisticBuckets(rows,range,4*hour).map(p=>p.y),[2,4]);
 assert.equal(statisticTotal({end:new Date(4*hour).toISOString(),series:{a:rows}},'a',range),6);
});
test('missing/null/duplicate hours never become zero or partial misleading totals',()=>{
 for(const points of [rows.slice(1),[rows[0],{...rows[1],y:null},...rows.slice(2)],[rows[0],rows[0],...rows.slice(1)]])assert.equal(statisticBuckets(points,range,4*hour)[0].y,null);
 assert.deepEqual(statisticBuckets(rows,range,3*hour).map(p=>p.y),[2,3]);
 assert.deepEqual(statisticBuckets([],range,4*hour).map(p=>p.y),[null,null]);
 assert.equal(statisticTotal({end:new Date(4*hour).toISOString(),series:{}},'missing',range),null);
});
test('two metered supplies have independent prices, exports and base fees',()=>{
 const tariffs=tariffRows({tariff1ImportStatisticId:'sensor.house',tariff1Price:.32,tariff2ImportStatisticId:'sensor.garden',tariff2Price:.29,tariff2ExportStatisticId:'sensor.export',tariff2FeedPrice:0});
 assert.deepEqual(tariffIds(tariffs),['sensor.house','sensor.garden','sensor.export']);
 assert.equal(tariffCosts(tariffs[0],10,0,1),3.2);
 assert.equal(tariffCosts(tariffs[1],10,5,1),2.9);
 assert.equal(tariffCosts({...tariffs[0],price:0,baseFee:2},10,0,.5),1);
 assert.equal(tariffCosts({...tariffs[0],price:-.1},10,0,1),-1);
});
test('duplicates, unknown sources/prices and invalid currencies fail closed',()=>{
 assert.throws(()=>tariffIds(tariffRows({tariff1ImportStatisticId:'sensor.a',tariff2ImportStatisticId:'sensor.a'})));
 assert.throws(()=>tariffIds(tariffRows({})));
 const row={price:.3,baseFee:0,currency:'EUR'};
 for(const bad of [{...row,price:''},{...row,baseFee:-1},{...row,currency:'eur'},{...row,exportId:'sensor.e'}])assert.equal(tariffCosts(bad,5,null,1),null);
 assert.equal(tariffCosts(row,null,0,1),null);
});
test('optional editor groups preserve old values and are complete in DE EN FR',()=>{
 for(const locale of ['de','en','fr']){
  const widget={energyKind:'costs',price:.5},before=structuredClone(widget),groups=energyStatisticsGroups(widget,locale,[{statistic_id:'external:energy'}]);
  assert.deepEqual(widget,before);assert.equal(groups.length,2);assert.ok(groups.every(g=>g.defaultEnabled===false));
  assert.deepEqual(groups[0].fields[0].suggestions,['external:energy']);assert.ok(groups[1].hint.length>80);
 }
 assert.deepEqual(energyStatisticsGroups({energyKind:'distribution'}),[]);
});
test('elapsed base fee uses local calendar days without charging the future',()=>{
 const start=new Date(2026,11,1),end=new Date(2026,11,2,12);
 assert.equal(elapsedBillingDays(start,end),1.5);
 assert.equal(elapsedBillingDays(start,start),0);
});
test('native hourly coverage and base fees handle 23/25-hour DST days',()=>{
 const child=spawnSync(process.execPath,['--input-type=module','-e',`
 import assert from 'node:assert/strict';
 import {energyPeriod} from './web/energy.js';
 import {statisticBuckets,elapsedBillingDays} from './web/energy-statistics.js';
 for(const [date,hours]of [['2026-03-29',23],['2026-10-25',25]]){
  const range=energyPeriod('day',date),rows=Array.from({length:hours},(_,i)=>({x:+range.start+i*3600000,end:+range.start+(i+1)*3600000,y:1}));
  assert.equal((range.end-range.start)/3600000,hours);
  assert.equal(statisticBuckets(rows,range,+range.end).reduce((sum,p)=>sum+p.y,0),hours);
  assert.equal(elapsedBillingDays(range.start,range.end),1);
 }
 `],{cwd:new URL('..',import.meta.url),env:{...process.env,TZ:'Europe/Berlin'},encoding:'utf8'});
 assert.equal(child.status,0,child.stderr);
});
const doc={createElement(){return {style:{},dataset:{},children:[],classList:{add(){}},append(...nodes){this.children.push(...nodes);}};}};
const flatten=node=>[node.textContent||'',...(node.children||[]).map(flatten)].join(' ');
test('rendered same-currency sum stays unknown when an earlier tariff is missing',async()=>{
 clearEnergyCache();const range=energyPeriod('day'),end=+range.start+hour;
 const data={end:new Date(end).toISOString(),series:{'sensor.a':[],'sensor.b':[{x:+range.start,end,y:2}]}};
 const w={type:'ugso.energy/costs',energyKind:'costs',separateTariffsEnabled:true,tariff1ImportStatisticId:'sensor.a',tariff2ImportStatisticId:'sensor.b'};
 const ctx={locale:'en',statistics:async()=>data,refresh(){}};
 renderEnergy(w,doc,ctx);await new Promise(setImmediate);const root=renderEnergy(w,doc,ctx);
 const sum=root.children.find(row=>row.children?.[0]?.textContent==='Total · EUR');
 assert.equal(sum.children[1].textContent,'—');assert.match(flatten(root),/0.6 EUR/);
});
test('native single costs use StatisticId and not the retained Recorder entity or factor',async()=>{
 clearEnergyCache();const range=energyPeriod('day'),end=+range.start+hour,requests=[];
 const w={type:'ugso.energy/costs',energyKind:'costs',nativeStatisticsEnabled:true,consumptionStatisticId:'external:energy',consumptionEntityId:'sensor.old',consumptionFactor:1000,price:.5,currency:'EUR'};
 const ctx={locale:'en',statistics:async request=>{requests.push(request);return {end:new Date(end).toISOString(),series:{'external:energy':[{x:+range.start,end,y:2}]}};},history(){throw Error('wrong source');},refresh(){}};
 renderEnergy(w,doc,ctx);await new Promise(setImmediate);const text=flatten(renderEnergy(w,doc,ctx));
 assert.deepEqual(requests[0].statistic_ids,['external:energy']);assert.match(text,/2 kWh/);assert.match(text,/1 EUR/);assert.doesNotMatch(text,/1000/);
});
