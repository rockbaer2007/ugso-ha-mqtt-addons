import test from 'node:test';
import assert from 'node:assert/strict';
import {createMathTools} from '../runtime/math-tools.mjs';
import {registerMathTools} from '../web/math-tools-blocks.js';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import * as Blockly from 'blockly/core';
const fresh=()=>createMathTools({now:()=>0});
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*1e-12,`${actual} != ${expected}`);
test('moving average uses last N valid samples and independent project/name windows',()=>{
 const t=fresh();near(t.movingAverage('a',10,3),10);near(t.movingAverage('a','20',3),15);near(t.movingAverage('a',30,3),20);near(t.movingAverage('a',40,3),30);
 near(t.movingAverage('b',99,3),99);near(fresh().movingAverage('a',5,3),5);
 assert.throws(()=>t.movingAverage('a',50,2),/reset/);near(t.movingAverage('a',50,3),40);
});
test('mean retains finite extremes, signs and zero without a sum overflow',()=>{
 const t=fresh(),max=Number.MAX_VALUE;
 near(t.movingAverage('large',max,2),max);near(t.movingAverage('large',max,2),max);near(t.movingAverage('large',-max,2),0);
 near(t.movingAverage('zero',0),0);near(t.movingAverage('signed',-5,2),-5);near(t.movingAverage('signed',5,2),0);
});
test('invalid measurement values never turn into zero or add average/counter samples',()=>{
 const t=fresh();t.movingAverage('a',10,2);t.counterDelta('c',100);
 for(const value of [null,undefined,true,false,{},[],NaN,Infinity,-Infinity,'',' ','unknown','unavailable','1,5','0x10','1 W']){
  assert.equal(t.movingAverage('a',value,2),null);assert.equal(t.counterDelta('c',value),null);
 }
 near(t.movingAverage('a',' 2.5e1 ',2),17.5);near(t.counterDelta('c','100.5'),0.5);
});
test('counter reset modes and first baseline are explicit; invalid negative readings retain baseline',()=>{
 for(const [mode,expected]of [['zero',0],['current',2],['signed',-103]]){
  const t=fresh();assert.equal(t.counterDelta('c',100,mode),0);near(t.counterDelta('c',105,mode),5);
  assert.equal(t.counterDelta('c',-1,mode),null);near(t.counterDelta('c',2,mode),expected);near(t.counterDelta('c',3,mode),1);
 }
});
test('W to kWh integrates elapsed milliseconds using left and trapezoidal methods',()=>{
 for(const [method,expected]of [['left',1],['trapezoid',1.5]]){
  const t=fresh(),o={method,maxGapMs:3600000};assert.equal(t.energyFromPower('e',1000,o,0),0);near(t.energyFromPower('e',2000,o,3600000),expected);
  near(t.energyFromPower('e',2000,o,5400000),expected+1);
 }
});
test('default energy clock is injectable and no first-sample energy is invented',()=>{
 let now=100;const t=createMathTools({now:()=>now});assert.equal(t.energyFromPower('e',3600),0);now+=1000;near(t.energyFromPower('e',3600),0.001);
});
test('energy default positive mode clips negative samples; signed mode allows export',()=>{
 const t=fresh(),o={positiveOnly:false,maxGapMs:3600000};t.energyFromPower('signed',-1000,o,0);near(t.energyFromPower('signed',-1000,o,3600000),-1);
 t.energyFromPower('positive',-1000,{maxGapMs:3600000},0);assert.equal(t.energyFromPower('positive',1000,{maxGapMs:3600000},3600000),0);
});
test('invalid power breaks the interval but retains accumulated kWh',()=>{
 const t=fresh(),o={maxGapMs:3600000};t.energyFromPower('e',1000,o,0);near(t.energyFromPower('e',1000,o,3600000),1);
 assert.equal(t.energyFromPower('e','unavailable',o,4000000),null);near(t.energyFromPower('e',2000,o,5000000),1);near(t.energyFromPower('e',2000,o,6800000),2);
});
test('long gaps and backwards clocks establish a new baseline; duplicate timestamps do not count twice',()=>{
 const t=fresh(),o={maxGapMs:1000};t.energyFromPower('e',3600,o,1000);near(t.energyFromPower('e',3600,o,2000),0.001);
 near(t.energyFromPower('e',99999,o,2000),0.001);near(t.energyFromPower('e',3600,o,3000),0.002);
 near(t.energyFromPower('e',3600,o,10000),0.002);near(t.energyFromPower('e',3600,o,9000),0.002);near(t.energyFromPower('e',3600,o,10000),0.003);
});
test('HA disconnect breaks energy baseline without losing total; offline calls cannot rearm it',()=>{
 const t=fresh(),o={maxGapMs:3600000};t.energyFromPower('e',1000,o,0);near(t.energyFromPower('e',1000,o,3600000),1);t.connection(false);
 near(t.energyFromPower('e',1000,o,4000000),1);t.connection(true);near(t.energyFromPower('e',1000,o,5000000),1);near(t.energyFromPower('e',1000,o,6800000),1.5);
});
test('reset clears only the named series of all calculation kinds',()=>{
 const t=fresh();t.movingAverage('same',10,2);t.counterDelta('same',100);t.energyFromPower('same',1000,{},0);t.movingAverage('other',20,2);
 assert.equal(t.resetCalculation(' same '),true);assert.equal(t.resetCalculation('same'),false);near(t.movingAverage('same',30,3),30);near(t.counterDelta('same',105,'current'),0);near(t.movingAverage('other',30,2),25);
});
test('names, windows, reset modes, options, timestamps and 32-series limits are bounded',()=>{
 const t=fresh();for(const name of ['', ' ',1,'x'.repeat(129)])assert.throws(()=>t.movingAverage(name,1));
 for(const size of [0,1001,1.2,NaN,true])assert.throws(()=>t.movingAverage('a',1,size));assert.throws(()=>t.counterDelta('c',1,'retry'));
 for(const options of [null,[],{method:'right'},{maxGapMs:0},{maxGapMs:86400001},{maxGapMs:0.1},{positiveOnly:1}])assert.throws(()=>t.energyFromPower('e',1,options,0));
 for(const timestamp of [-1,0.5,NaN,Infinity,8640000000000001])assert.throws(()=>t.energyFromPower('e',1,{},timestamp));
 for(let i=0;i<32;i++)t.movingAverage('s'+i,0);assert.throws(()=>t.counterDelta('extra',1),/32/);t.resetCalculation('s0');assert.equal(t.counterDelta('extra',1),0);
});
test('energy options cannot silently mix algorithms and arithmetic overflow preserves prior total',()=>{
 const t=fresh();t.energyFromPower('e',1);assert.throws(()=>t.energyFromPower('e',1,{method:'trapezoid'}),/reset/);
 const big=fresh(),o={maxGapMs:86400000};let last=0;
 for(let day=0;day<100;day++){
  try{last=big.energyFromPower('big',Number.MAX_VALUE,o,day*86400000);}catch(error){assert.match(error.message,/overflow/);assert.equal(big.energyFromPower('big',0,o,(day-1)*86400000),last);return;}
 }
 assert.fail('overflow expected');
});
const b=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
const number=n=>b('math_number',{NUM:n});
const log=value=>b('ha_js_log',{}, {VALUE:value});
const snapshot=(...blocks)=>({blocks:{languageVersion:0,blocks}});
test('shipped Blockly generator and QuickJS execute all math blocks and reset in sequence',async()=>{
 const blocks=[log(b('ha_js_moving_average',{NAME:'a',SAMPLES:2},{VALUE:number(10)})),log(b('ha_js_moving_average',{NAME:'a',SAMPLES:2},{VALUE:number(20)})),log(b('ha_js_counter_delta',{NAME:'c',MODE:'zero'},{VALUE:number(100)})),log(b('ha_js_counter_delta',{NAME:'c',MODE:'zero'},{VALUE:number(101.5)})),log(b('ha_js_energy_power',{NAME:'e',METHOD:'left',GAP:300,SIGN:'positive'},{VALUE:number(1000)})),b('ha_js_math_reset',{NAME:'a'}),log(b('ha_js_moving_average',{NAME:'a',SAMPLES:3},{VALUE:number(33.25)}))];
 for(let i=0;i<blocks.length-1;i++)blocks[i].next={block:blocks[i+1]};
 const source=generateBlocks(snapshot(blocks[0]),'Math');const r=await testRun(source);assert.deepEqual(r.trace.filter(x=>x.type==='log').map(x=>x.message),['10','15','0','1.5','0','33.25']);
 assert.ok(r.trace.every(x=>x.type==='log'));
});
test('JS and typed TS expose numeric results and integrate simulated clock time',async()=>{
 const source=`log(ha.movingAverage('a',10,2));log(ha.movingAverage('a',20,2));log(ha.counterDelta('c',100));log(ha.counterDelta('c',101.5));log(ha.energyFromPower('e',1000,{maxGapMs:3600000}));await ha.pause(3600000);log(ha.energyFromPower('e',1000,{maxGapMs:3600000}));log(ha.resetCalculation('a'));`;
 assert.deepEqual(checkTypeScript(source),[]);
 for(const lang of ['javascript','typescript']){const r=await testRun(source,lang);assert.deepEqual(r.trace.filter(x=>x.type==='log').map(x=>x.message),['10','15','0','1.5','0','1','true']);}
});
test('math blocks preserve DE EN FR names, decimal gaps and modes through save/load',()=>{
 const B=Blockly.default??Blockly;let locale='de';registerMathTools(B,{forBlock:{}},()=>locale,null,[]);
 for(locale of ['de','en','fr']){
  const w=new B.Workspace();try{
   const block=w.newBlock('ha_js_energy_power');block.setFieldValue('solar','NAME');block.setFieldValue(12.125,'GAP');block.setFieldValue('trapezoid','METHOD');block.setFieldValue('signed','SIGN');
   const state=B.serialization.workspaces.save(w);w.clear();B.serialization.workspaces.load(state,w);const restored=w.getTopBlocks()[0];
   assert.equal(restored.getFieldValue('NAME'),'solar');assert.equal(restored.getFieldValue('GAP'),12.125);assert.equal(restored.getFieldValue('METHOD'),'trapezoid');assert.equal(restored.getFieldValue('SIGN'),'signed');assert.match(restored.getTooltip(),/kWh/);
  }finally{w.dispose();}
 }
});
