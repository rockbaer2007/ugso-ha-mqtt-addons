import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aggregateValues,aggregateTemplate} from '../web/aggregate.js';
import {findEntityUsage,usageMessages} from '../web/entity-usage.js';
import {adapt,createBlock,pins,supported} from '../web/catalog.js';
import {emptyPlan,scan,compile,loadPlan,analyze} from '../web/core.js';
const defs=new Map(adapt(JSON.parse(readFileSync(new URL('../web/reference-blocks.json',import.meta.url)))).map(d=>[d.type,d]));
function make(type='PLAUS',port='AVG',values=[-1.4,2.8,2.2],delta=3){
 const b={...createBlock(defs.get(type)),id:'ba',params:{inputCount:values.length,...Object.fromEntries(values.map((v,i)=>['IN'+(i+1),v])),DELTA:delta}};
 const out={...createBlock(defs.get('STATE_OUT')),id:'bo',params:{oid:port==='ERR'?'input_boolean.usage_math_test':'input_number.usage_math_test',mode:port==='ERR'?'BOOL':'NUMBER'}};
 return {...emptyPlan(),target:'javascript',blocks:[b,out],links:[{from:['ba',port],to:['bo','IN']}]};
}
test('PLAUS keeps neighbors, handles strict boundary and fallback',()=>{
 assert.deepEqual(aggregateValues('PLAUS',[-1.4,2.8,2.2],3),{MIN:2.2,MAX:2.8,AVG:2.5,ERR:false});
 assert.deepEqual(aggregateValues('PLAUS',[1,4],3),{MIN:1,MAX:4,AVG:2.5,ERR:true});
 assert.equal(aggregateValues('PLAUS',[1,4],0).ERR,false);
 assert.equal(aggregateValues('PLAUS',[5,5,50],0.1).AVG,5);
});
test('AVG/PLAUS validate inputs and avoid overflow in means',()=>{
 for(const values of [[1],[1,NaN],[1,Infinity],[true,2]])assert.throws(()=>aggregateValues('AVG',values));
 assert.throws(()=>aggregateValues('PLAUS',[1,2],-1));
 assert.equal(aggregateValues('AVG',[Number.MAX_VALUE,Number.MAX_VALUE]).OUT,Number.MAX_VALUE);
 assert.equal(aggregateValues('AVG',[-Number.MAX_VALUE,Number.MAX_VALUE]).OUT,0);
});
test('catalog, pin count, round trip and every output agree in simulation',()=>{
 for(const type of ['AVG','PLAUS']){assert.ok(supported.has(type));for(const count of [2,3,16]){
 const p=make(type,type==='AVG'?'OUT':'AVG',Array(count).fill(5));assert.equal(pins(defs.get(type),p.blocks[0],'inputs').filter(p=>p.id.startsWith('IN')).length,count);
 assert.deepEqual(analyze(p,defs).errors,[]);assert.equal(scan(loadPlan(p,defs),defs).values.get('bo'),5);
 }}
 for(const [port,value]of [['MIN',2.2],['MAX',2.8],['AVG',2.5],['ERR',false]])assert.equal(scan(make('PLAUS',port),defs).values.get('bo'),value);
});
test('generated JavaScript writes individual outputs with correct types',async()=>{
 for(const [type,port,wanted]of [['AVG','OUT',1.2],['PLAUS','AVG',2.5],['PLAUS','ERR',false]]){
  const generated=compile(make(type,port),defs),module=await import('data:text/javascript,'+encodeURIComponent(generated)),calls=[];
  await module.run({readAttribute:async(id,key)=>key==='min'?-100:100,callAction:async(...a)=>calls.push(a)});
  if(port==='ERR')assert.equal(calls[0][0],'input_boolean.turn_off');else assert.ok(Math.abs(calls[0][1].value-wanted)<1e-12);
 }
});
test('native HA export includes typed multi-output templates and DELTA guard',()=>{
 const p=make();p.target='script';const code=compile(p,defs);assert.match(code,/DELTA/);assert.match(code,/ns.used/);assert.match(code,/value.AVG/);assert.doesNotMatch(code,/undefined/);
 assert.match(aggregateTemplate('AVG',{IN1:'1',IN2:'2'}),/'OUT':average/);
});
test('usage search covers source, Blockly, rules, graph and template without mutation',()=>{
 const projects=new Map([
 ['js',{name:'Unsaved',type:'javascript',source:'// sensor.test\nha.readState("sensor.test"); sensor.test_2; sensor.test.foo;'}],
 ['b',{name:'Blocks',type:'blocks-js',source:'sensor.test',workspace:{blocks:{blocks:[{id:'blockA',type:'read',fields:{ENTITY:'sensor.test'}}]}}}],
 ['f',{name:'Plan',type:'flow',graph:{plan:{blocks:[{id:'b1',type:'STATE_IN',params:{oid:'sensor.test'}}]}}}],
 ['r',{name:'Rules',type:'rules',fields:{entity:'sensor.test'}}],
 ['t',{name:'Template',type:'template',graph:{config:{state:"{{ states('sensor.test') }}"}}}],
 ]),before=JSON.stringify([...projects]);
 const result=findEntityUsage(projects,'sensor.test');assert.equal(result.hits.length,6);assert.equal(result.hits.find(h=>h.projectId==='b').blockId,'blockA');assert.equal(result.hits.find(h=>h.projectId==='f').blockId,'b1');assert.equal(result.hits[1].line,2);assert.equal(JSON.stringify([...projects]),before);
});
test('usage results are bounded and IDs are literal; locale keys agree',()=>{
 assert.throws(()=>findEntityUsage(new Map(),'sensor.*'));
 const result=findEntityUsage(new Map([['p',{type:'javascript',source:'sensor.a\nsensor.a\nsensor.a'}]]),'sensor.a',2);assert.equal(result.hits.length,2);assert.equal(result.truncated,true);
 for(const locale of ['en','fr'])assert.deepEqual(Object.keys(usageMessages[locale]),Object.keys(usageMessages.de));
});
