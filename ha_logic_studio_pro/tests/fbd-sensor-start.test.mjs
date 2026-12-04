import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {adapt,createBlock,pins} from '../web/catalog.js';
import {emptyPlan,loadPlan,compile,scan,analyze} from '../web/core.js';
import {validateOutput,outputAction} from '../web/output.js';
import {waitForHomeAssistant} from '../runtime/ha-ready.mjs';
const defs=new Map(adapt(JSON.parse(readFileSync(new URL('../web/reference-blocks.json',import.meta.url)))).map(d=>[d.type,d]));
function plan() {
 const p={...emptyPlan(),target:'javascript'};
 const constant={...createBlock(defs.get('CONST')),id:'bc',params:{type:'REAL',value:33.25}};
 const output={...createBlock(defs.get('STATE_OUT')),id:'bo',params:{oid:'sensor.fake_test',mode:'SENSOR_STATE'}};
 p.blocks=[constant,output];p.links=[{from:['bc','Q'],to:['bo','IN']}];return p;
}
test('STATE_OUT decimals round-trip, reject non-finite data and retain legacy defaults',()=>{
 const p=plan();assert.deepEqual(analyze(p,defs).errors,[]);
 const restored=loadPlan(p,defs);assert.equal(restored.blocks[1].params.mode,'SENSOR_STATE');
 assert.deepEqual(pins(defs.get('STATE_OUT'),p.blocks[1],'inputs').map(p=>[p.id,p.type,p.default]),[['IN','REAL',false],['EN','BOOL',true]]);
 assert.equal(scan(p,defs).values.get('bo'),33.25);
 for(const value of [0.5,33.25,0,-12.75])assert.equal(validateOutput('SENSOR_STATE',value),value);
 for(const value of [NaN,Infinity,-Infinity,true,'0.5'])assert.throws(()=>validateOutput('SENSOR_STATE',value));
 assert.throws(()=>outputAction('switch.test','SENSOR_STATE',1));
 const old=loadPlan({...p,blocks:[p.blocks[0],{...p.blocks[1],params:{oid:'input_number.test',mode:'NUMBER'}}]},defs);
 assert.equal(scan(old,defs).outputEnabled.get('bo'),true);
});
test('generated JS awaits confirmed sensor state and gates writes with the start pulse',async()=>{
 const p=plan(),start={...createBlock(defs.get('PROJECT_START')),id:'bs'};
 p.blocks.push(start);p.links.push({from:['bs','Q'],to:['bo','EN']});
 const module=await import('data:text/javascript,'+encodeURIComponent(compile(p,defs)));
 const writes=[];const host={setSensorState:async(id,value)=>{await new Promise(r=>setTimeout(r,5));writes.push([id,value]);}};
 await module.run({...host,boot:false});assert.deepEqual(writes,[]);
 await module.run({...host,boot:true});assert.deepEqual(writes,[['sensor.fake_test',33.25]]);
 await assert.rejects(module.run({boot:true}),/writer host/);
 assert.equal(scan(p,defs,{boot:true,haReady:false}).outputEnabled.get('bo'),false);
 assert.equal(scan(p,defs,{boot:true,haReady:true}).outputEnabled.get('bo'),true);
 assert.equal(scan(p,defs,{boot:false,haReady:true}).outputEnabled.get('bo'),false);
});
test('native export uses existing sensor bridge, no fabricated sensor.set_value action',()=>{
 const p=plan();p.target='script';const code=compile(p,defs);
 assert.match(code,/logic_studio_set_sensor_state/);assert.doesNotMatch(code,/sensor\.set_value/);
 assert.match(code,/33.25/);assert.match(code,/Sensorzustand prüfen/);
});
test('HA_READY reflects core status in runtime simulation and requires the explicit JS host',async()=>{
 const p=plan();p.blocks[0]={...createBlock(defs.get('HA_READY')),id:'bc'};
 p.blocks[1].params={oid:'input_boolean.test',mode:'BOOL'};p.links[0].from[1]='Q';
 assert.equal(scan(p,defs,{haReady:false}).values.get('bo'),false);
 assert.equal(scan(p,defs,{haReady:true}).values.get('bo'),true);
 const module=await import('data:text/javascript,'+encodeURIComponent(compile(p,defs)));
 const calls=[];await module.run({isHAReady:async()=>true,callAction:async(...a)=>calls.push(a)});
 assert.equal(calls[0][0],'input_boolean.turn_on');
 p.target='script';assert.throws(()=>compile(p,defs),/HA_READY/);
});
test('readiness waits for RUNNING and usable required entities; false and zero are ready',async()=>{
 let time=0,checks=0;const api={connected:()=>true,status:async()=>++checks<2?'STARTING':'RUNNING',state:()=>({state:time<2000?'unavailable':'off'})};
 await waitForHomeAssistant(api,['switch.test'],5000,{now:()=>time,sleep:async ms=>{time+=ms;}});
 assert.equal(time,2000);
 await waitForHomeAssistant({...api,state:()=>({state:'0'})},['sensor.test']);
 await assert.rejects(waitForHomeAssistant({...api,status:async()=> 'STARTING'},[],1000,{now:()=>time,sleep:async ms=>{time+=ms;}}),/Zeitlimit/);
 await assert.rejects(waitForHomeAssistant(api,['sensor.test/invalid']),/Invalid/);
});
test('real FBD runtime retries failed startup output without losing its pulse, then writes once',async()=>{
 const p=plan();p.blocks.push({...createBlock(defs.get('PROJECT_START')),id:'bs'});
 p.links.push({from:['bs','Q'],to:['bo','EN']});
 const result=await new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['--import',new URL('./fixtures/fbd-sensor-preload.mjs',import.meta.url).href,
   fileURLToPath(new URL('../runtime/fbd-run.mjs',import.meta.url))],{stdio:['pipe','pipe','pipe']});
  const rows=[];let pending='',errors='',finish;
  const deadline=setTimeout(()=>{child.kill();reject(Error(JSON.stringify(rows)+errors));},6500);
  child.stdin.end(JSON.stringify({source:JSON.stringify({plan:p}),homeAssistant:{token:'test-only',writable:['sensor.fake_test']}}));
  child.stderr.on('data',data=>errors+=data);
  child.stdout.on('data',data=>{
   pending+=data;let end;
   while((end=pending.indexOf('\n'))>=0){const line=pending.slice(0,end);pending=pending.slice(end+1);if(line)rows.push(JSON.parse(line));}
   if(!finish&&rows.some(r=>r.type==='test-write'&&r.attempts===2))finish=setTimeout(()=>child.kill(),1300);
  });
  child.on('error',reject);child.on('close',()=>{clearTimeout(deadline);clearTimeout(finish);resolve({rows,errors});});
 });
 assert.equal(result.errors,'');assert.deepEqual(result.rows.filter(r=>r.type==='error'),[]);
 const writes=result.rows.filter(r=>r.type==='test-write');assert.equal(writes.length,2);
 assert.deepEqual(writes.map(r=>r.state),['33.25','33.25']);
 assert.deepEqual(writes[1].attributes,{unit_of_measurement:'W',friendly_name:'Kept'});
 assert.ok(result.rows.some(r=>r.type==='log'&&r.text.includes('503')));
});
