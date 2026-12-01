import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createProjectData,dataPointSpec} from '../runtime/project-data.mjs';
import {calendarQuery,readCalendar,notificationOptions,createNotificationRequests} from '../runtime/ha-project-services.mjs';
import {generateBlocks} from '../web/vendor/pro-blocks.js';
import {testRun} from '../runtime/test-run.mjs';
import {checkTypeScript} from '../runtime/typescript-check.mjs';
import {registerProjectServices,addProjectServicesToolbox,projectServiceTypes} from '../web/project-services-blocks.js';
import * as BlocklyModule from 'blockly/core';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const config={token:'offline-test',readAll:true,writeAll:true,eventsAll:true};
const owner='a'.repeat(64),spec={name:'Solar',type:'number',unit:'W',initial:33.25,persist:true};
async function dataFixture(run) {
  const dir=await mkdtemp(join(tmpdir(),'studio-data-')),file=join(dir,'points.json'),states=new Map();let writes=0;
  const request=async(url,options)=>{
    const id=url.split('/').at(-1);
    if(options.method==='POST'){writes++;states.set(id,{entity_id:id,...JSON.parse(options.body)});}
    return {ok:states.has(id),status:states.has(id)?200:404,json:async()=>states.get(id)};
  };
  const create=(c=config)=>createProjectData({file,owner,config:c,request});
  try {await run({create,file,states,writes:()=>writes});}finally{await rm(dir,{recursive:true,force:true});}
}
test('persistent data points retain decimals and metadata across a new runtime',()=>dataFixture(async f=>{
  let data=await f.create();const first=await data.define('solar',spec);
  assert.equal(first.value,33.25);assert.match(first.entity_id,/^sensor\.logic_studio_aaaaaaaaaaaa_solar$/);
  await data.set('solar',0.5);assert.equal(data.get('solar').value,0.5);
  data=await f.create();assert.equal((await data.define('solar',spec)).value,0.5);
  assert.equal(f.states.get(first.entity_id).attributes.unit_of_measurement,'W');
  assert.equal(JSON.parse(await readFile(f.file,'utf8')).points[0][1].value,0.5);
}));
test('text and boolean data points are strictly typed and transient values reset only on a fresh runtime',()=>dataFixture(async f=>{
  let data=await f.create();const options={name:'Status',type:'boolean',initial:false,persist:false};
  const state=await data.define('flag',options);assert.equal(state.state.state,'off');
  assert.equal((await data.set('flag',true)).state.state,'on');
  await assert.rejects(data.set('flag','true'),/type/);
  await data.define('text',{name:'Text',type:'string',initial:'halb',persist:true});
  assert.equal(data.get('text').value,'halb');
  await assert.rejects(data.set('text','x'.repeat(256)));
  data=await f.create();assert.equal((await data.define('flag',options)).value,false);
}));
test('data points cannot overwrite an existing HA sensor with another owner',()=>dataFixture(async f=>{
  const id='sensor.logic_studio_aaaaaaaaaaaa_solar';f.states.set(id,{entity_id:id,state:'999',attributes:{friendly_name:'Existing'}});
  const data=await f.create();await assert.rejects(data.define('solar',spec),/another owner/);assert.equal(f.writes(),0);
}));
test('data point WRITE permission is checked before any creation',()=>dataFixture(async f=>{
  const data=await f.create({...config,writeAll:false,writable:[]});await assert.rejects(data.define('solar',spec),/WRITE/);assert.equal(f.writes(),0);
}));
test('saved types and persistence modes are never silently reset',()=>dataFixture(async f=>{
  const first=await f.create();await first.define('solar',spec);const data=await f.create();
  await assert.rejects(data.define('solar',{name:'Text',type:'string',initial:'x'}),/type differs/);
  assert.throws(()=>data.define('solar',{...spec,persist:false}),/mode differs/);
  assert.equal(JSON.parse(await readFile(f.file,'utf8')).points[0][1].value,33.25);
}));
test('corrupt data storage is rejected without replacing the file',()=>dataFixture(async f=>{
  await writeFile(f.file,'broken');await assert.rejects(f.create());assert.equal(await readFile(f.file,'utf8'),'broken');
}));
test('parallel distinct point writes are serialized into one durable document',()=>dataFixture(async f=>{
  const data=await f.create();await Promise.all([data.define('a',spec),data.define('b',spec)]);
  assert.equal(JSON.parse(await readFile(f.file,'utf8')).points.length,2);
  const pending=data.set('a',1);await assert.rejects(data.set('a',2),/pending/);await pending;
}));
test('data point keys and nonfinite values are rejected',()=>{
  for(const key of ['../test','Test','x/y',''])assert.throws(()=>dataPointSpec(key,spec));
  assert.throws(()=>dataPointSpec('valid',{...spec,initial:Infinity}));
  assert.throws(()=>dataPointSpec('valid',{...spec,type:'string',initial:'x',unit:'W'}));
});
const options={message:'Studio test',buttons:[{key:'yes',title:'Ja'},{key:'no',title:'Nein'}],timeoutMs:1000};
test('notification subscribes before sending and correlates only its unique response',async()=>{
  const trace=[],sent=[];let requests;
  requests=createNotificationRequests(config,{uuid:()=> 'one',subscribe:async()=>trace.push('subscribed'),send:async(service,data)=>{
    trace.push('sent');sent.push(data);
    requests.dispatch({type:'event',name:'mobile_app_notification_action',data:{action:'wrong'}});
    requests.dispatch({type:'event',name:'mobile_app_notification_action',data:{action:data.data.actions[1].action}});
  }});
  assert.deepEqual(await requests.notify('notify.mobile_app_demo',options),{reason:'response',action:'no'});
  assert.deepEqual(trace,['subscribed','sent']);assert.equal(sent[0].data.actions[0].title,'Ja');
});
test('simultaneous notifications cannot consume each other’s reply',async()=>{
  const sent=[];let serial=0;
  const requests=createNotificationRequests(config,{uuid:()=>String(++serial),subscribe:async()=>{},send:async(service,data)=>{sent.push(data);}});
  const a=requests.notify('notify.mobile_app_demo',options),b=requests.notify('notify.mobile_app_demo',options);
  for(let i=0;i<8;i++)await Promise.resolve();
  for(const index of [1,0])requests.dispatch({type:'event',name:'mobile_app_notification_action',data:{action:sent[index].data.actions[index].action}});
  assert.deepEqual(await a,{reason:'response',action:'yes'});assert.deepEqual(await b,{reason:'response',action:'no'});
});
test('notification timeout and disconnect resolve once; failures remain recoverable',async()=>{
  const requests=createNotificationRequests(config,{subscribe:async()=>{},send:async()=>{}});
  assert.deepEqual(await requests.notify('notify.mobile_app_demo',{...options,timeoutMs:50}),{reason:'timeout'});
  const pending=requests.notify('notify.mobile_app_demo',options);requests.disconnect();assert.deepEqual(await pending,{reason:'disconnected'});
  const failed=createNotificationRequests(config,{subscribe:async()=>{},send:async()=>{throw Error('Rejected');}});
  assert.deepEqual(await failed.notify('notify.mobile_app_demo',options),{reason:'error',error:'Rejected'});
});
test('notification permissions and duplicate/more than three buttons are rejected before sending',async()=>{
  let sent=0;const api=createNotificationRequests({...config,eventsAll:false,events:[]},{subscribe:async()=>{},send:async()=>{sent++;}});
  await assert.rejects(api.notify('notify.mobile_app_demo',options),/EVENT/);assert.equal(sent,0);
  for(const buttons of [[],[...options.buttons,...options.buttons],[options.buttons[0],options.buttons[0]]])assert.throws(()=>notificationOptions('notify.mobile_app_demo',{...options,buttons}));
  assert.throws(()=>notificationOptions('notify.send_message',options));
});
const start='2026-12-01T00:00:00+01:00',end='2026-12-02T00:00:00+01:00';
test('calendar reads only its permitted endpoint, filters Unicode titles and preserves all-day dates',async()=>{
  let observed;
  const rows=[{summary:'Müllabfuhr',start:{date:'2026-12-01'},end:{date:'2026-12-02'}},{summary:'Other',start:{dateTime:start},end:{dateTime:end}}];
  const result=await readCalendar(config,'calendar.demo',start,end,'MÜLL',async(url,opts)=>{observed={url,opts};return {ok:true,text:async()=>JSON.stringify(rows)};});
  assert.equal(result.length,1);assert.equal(result[0].allDay,true);assert.equal(result[0].end,'2026-12-02');
  assert.match(observed.url,/^http:\/\/supervisor\/core\/api\/calendars\/calendar.demo\?/);assert.equal(observed.opts.method,undefined);
  assert.equal(new URL(observed.url).searchParams.get('start'),'2026-11-30T23:00:00.000Z');
});
test('calendar rejects denied access, unzoned times, reversed/large ranges and malformed responses',async()=>{
  let called=false;await assert.rejects(readCalendar({...config,readAll:false},'calendar.demo',start,end,'',async()=>{called=true;}),/READ/);assert.equal(called,false);
  for(const [a,b] of [['2026-12-01T00:00:00',end],[end,start],[0,367*86400000]])assert.throws(()=>calendarQuery('calendar.demo',a,b));
  assert.throws(()=>calendarQuery('sensor.demo',start,end));
  await assert.rejects(readCalendar(config,'calendar.demo',start,end,'',async()=>({ok:true,text:async()=>'{}'})),/1000/);
  assert.deepEqual(await readCalendar(config,'calendar.demo',start,end,'',async()=>({ok:true,text:async()=>'[]'})),[]);
});
const b=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,{block:v}]))});
const text=value=>b('text',{TEXT:value}),num=value=>b('math_number',{NUM:value}),log=value=>b('ha_js_log',{}, {VALUE:value});
const chain=(a,next)=>({...a,next:{block:next}}),snapshot=(...blocks)=>({blocks:{languageVersion:0,blocks}});
test('shipped data point blocks preserve decimals, await writes and run in the simulator',async()=>{
  const root=chain(b('ha_js_data_define',{KEY:'solar',NAME:'Solar',TYPE:'number',UNIT:'W',PERSIST:'TRUE'},{INITIAL:num(33.25)}),
    chain(b('ha_js_data_set',{KEY:'solar'},{VALUE:num(0.5)}),log(b('ha_js_data_value',{KEY:'solar'}))));
  const source=generateBlocks(snapshot(root),'Data');assert.match(source,/await ha.defineDataPoint/);assert.match(source,/await ha.setDataPoint/);
  const r=await testRun(source);assert.deepEqual(r.trace.filter(x=>x.type==='log').map(x=>x.message),['0.5']);assert.ok(r.trace.some(x=>x.type==='simulated-project-service'));
});
test('shipped notification and calendar branches generate and simulate actual result shapes',async()=>{
  const notification=b('ha_js_notify_actions',{SERVICE:'notify.mobile_app_demo',SECONDS:1,KEY0:'yes',TITLE0:'Yes',KEY1:'no',TITLE1:'No'},
    {MESSAGE:text('Test'),TITLE:text('Studio'),DO0:log(text('yes')),DO1:log(text('no')),ERROR:log(text('error'))});
  const calendar=b('ha_js_calendar_query',{ENTITY:'calendar.demo',FILTER:'Studio'},{START:text(start),END:text(end),DO:log(b('ha_js_calendar_events',{FIELD:'events'})),ERROR:log(text('error'))});
  const r=await testRun(generateBlocks(snapshot(notification,calendar),'Services'));const logs=r.trace.filter(x=>x.type==='log').map(x=>x.message);
  assert.equal(logs[0],'yes');assert.match(logs[1],/object Object/);assert.ok(!logs.includes('no')&&!logs.includes('error'));
});
test('all eight new blocks round-trip in DE EN FR; native Blocks A remains unchanged',()=>{
  const B=Reflect.get(BlocklyModule,'default')??BlocklyModule;let locale='de';
  registerProjectServices(B,{forBlock:{}},()=>locale,text=>({type:'field_input',name:'ENTITY',text}),[]);
  for(locale of ['de','en','fr']){const w=new B.Workspace(),copy=new B.Workspace();try{
    for(const type of projectServiceTypes)w.newBlock(type);
    const saved=B.serialization.workspaces.save(w);B.serialization.workspaces.load(saved,copy);assert.deepEqual(B.serialization.workspaces.save(copy),saved);
    const n=copy.getTopBlocks().find(x=>x.type==='ha_js_notify_actions');
    assert.ok(n.toString().includes({de:'Benachrichtigung mit Antworten',en:'Notification with responses',fr:'Notification avec réponses'}[locale]));
    n.setFieldValue('custom','KEY0');n.setFieldValue('Test','TITLE0');
    n.loadExtraState({count:3});assert.equal(n.getFieldValue('KEY0'),'custom');assert.throws(()=>n.loadExtraState({count:4}));
  }finally{w.dispose();copy.dispose();}}
  const native={contents:[]};addProjectServicesToolbox(native,'yaml');assert.deepEqual(native,{contents:[]});
});
test('TypeScript describes typed definitions, notification results and calendar events',()=>{
  assert.deepEqual(checkTypeScript('await ha.defineDataPoint("solar",{name:"Solar",type:"number",initial:0.5,unit:"W",persist:true}); await ha.setDataPoint("solar",33.25); const id:string=ha.dataPointEntity("solar"); const rows=await ha.calendarEvents("calendar.demo",0,86400000,"test"); ha.log(rows[0]?.summary ?? ""); const reply=await ha.notifyWithActions("notify.mobile_app_demo",{message:"Test",buttons:[{key:"yes",title:"Yes"}]}); ha.log(reply.reason);'),[]);
  assert.ok(checkTypeScript('ha.defineDataPoint("bad",{name:"Bad",type:"number",initial:"text"});').length);
});
test('notification gear reordering keeps response keys, labels and connected actions together',()=>{
  const B=Reflect.get(BlocklyModule,'default')??BlocklyModule,w=new B.Workspace();
  try {
    const block=w.newBlock('ha_js_notify_actions'),a=w.newBlock('ha_js_data_set'),b=w.newBlock('ha_js_data_set');
    block.setFieldValue('Yes','TITLE0');block.setFieldValue('No','TITLE1');
    block.getInput('DO0').connection.connect(a.previousConnection);block.getInput('DO1').connection.connect(b.previousConnection);
    const last={savedButton_:{key:'no',title:'No',connection:b.previousConnection},isInsertionMarker:()=>false,getNextBlock:()=>null};
    const first={savedButton_:{key:'yes',title:'Yes',connection:a.previousConnection},isInsertionMarker:()=>false,getNextBlock:()=>last};
    const root={getInputTargetBlock:()=>first};block.saveConnections(root);
    last.getNextBlock=()=>first;first.getNextBlock=()=>null;block.compose({getInputTargetBlock:()=>last});
    assert.equal(block.getFieldValue('KEY0'),'no');assert.equal(block.getFieldValue('TITLE0'),'No');
    assert.equal(block.getInputTargetBlock('DO0'),b);assert.equal(block.getInputTargetBlock('DO1'),a);
  }finally{w.dispose();}
});

function realProject(source,projectData,expected) {
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['--import',new URL('./fixtures/project-services-preload.mjs',import.meta.url).href,fileURLToPath(new URL('../runtime/live-run.mjs',import.meta.url))],{stdio:['pipe','pipe','pipe']});
    child.stdin.end(JSON.stringify({source,language:'javascript',homeAssistant:config,projectData}));
    const messages=[];let buffer='',stderr='';const timeout=setTimeout(()=>{child.kill();reject(Error(JSON.stringify(messages)+stderr));},7000);
    child.stderr.on('data',x=>{stderr+=x;});
    child.stdout.on('data',x=>{buffer+=x;let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);if(line)messages.push(JSON.parse(line));}if(messages.filter(x=>x.type==='log').length>=expected||messages.some(x=>x.type==='error'))child.kill();});
    child.on('error',reject);child.on('close',()=>{clearTimeout(timeout);resolve({messages,stderr});});
  });
}
test('real QuickJS data writes precede reads, restore in a fresh worker and support calendar/notification results',()=>dataFixture(async f=>{
  const source=`const id=await ha.defineDataPoint('solar',${JSON.stringify(spec)});await ha.setDataPoint('solar',0.5);ha.log(String(ha.getDataPoint('solar')));ha.log(ha.readState(id));const rows=await ha.calendarEvents('calendar.demo',${JSON.stringify(start)},${JSON.stringify(end)},'Müll');ha.log(rows[0].summary);const response=await ha.notifyWithActions('notify.mobile_app_demo',${JSON.stringify(options)});ha.log(response.reason+':'+response.action);`;
  const result=await realProject(source,{file:f.file,owner},4);
  assert.equal(result.stderr,'');assert.deepEqual(result.messages.filter(x=>x.type==='error'),[]);
  assert.deepEqual(result.messages.filter(x=>x.type==='log').map(x=>x.text),['0.5','0.5','Müllabfuhr','response:no']);
  const restarted=await realProject(`await ha.defineDataPoint('solar',${JSON.stringify(spec)});ha.log(String(ha.getDataPoint('solar')));`,{file:f.file,owner},1);
  assert.deepEqual(restarted.messages.filter(x=>x.type==='error'),[]);
  assert.deepEqual(restarted.messages.filter(x=>x.type==='log').map(x=>x.text),['0.5']);
}));
