import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {adapt,createBlock} from '../web/catalog.js';
import {emptyPlan} from '../web/core.js';
import {WebSocketServer} from 'ws';
import {createHAHub} from '../runtime/ha-hub.mjs';
import {connectHomeAssistant} from '../runtime/ha-connection.mjs';
import {waitForHomeAssistant} from '../runtime/ha-ready.mjs';

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

test('readiness survives a connection loss during its status request without replaying work',async()=>{
  let online=true, calls=0, clock=0;
  await waitForHomeAssistant({connected:()=>online,state:()=>({state:'off'}),status:async()=>{
    if(calls++===0){online=false;throw Error('Disconnected');}return 'RUNNING';
  }},['sensor.test'],1000,{now:()=>clock,sleep:async()=>{clock+=10;online=true;}});
  assert.equal(calls,2);
});
async function until(predicate) {
  const end = Date.now() + 5000;
  while (!predicate()) { if (Date.now() > end) throw Error('Test condition timed out'); await pause(10); }
}
async function fixture(t, state = 'RUNNING') {
  const upstream = new WebSocketServer({host:'127.0.0.1',port:0});
  await new Promise(resolve => upstream.once('listening',resolve));
  const commands = [], sockets = new Set(), projects = [];
  let core = state, value = 'off', race = false;
  upstream.on('connection', socket => {
    sockets.add(socket); socket.on('close',()=>sockets.delete(socket));
    socket.send(JSON.stringify({type:'auth_required'}));
    socket.on('message', raw => {
      const command = JSON.parse(raw); commands.push(command);
      const send = body => socket.readyState === 1 && socket.send(JSON.stringify(body));
      if (command.type === 'auth') { assert.equal(command.access_token,'upstream-test-only'); send({type:'auth_ok'}); return; }
      let result = null;
      if (command.type === 'get_config') result = {state:core,time_zone:'Europe/Berlin',version:'test'};
      if (command.type === 'get_states') {
        result = [{entity_id:'sensor.required',state:value,attributes:{}}, {entity_id:'sensor.private',state:'secret'},
          {entity_id:'input_number.test',state:'0',attributes:{min:0,max:100,step:0.01}}];
        if (race) send({type:'event',event:{event_type:'state_changed',data:{entity_id:'sensor.required',old_state:null,
          new_state:{entity_id:'sensor.required',state:'newer',attributes:{}}}}});
      }
      if (command.type === 'call_service') {
        if (command.service_data.value === 13) return;
        result = {value:command.service_data.value};
      }
      send({id:command.id,type:'result',success:true,result});
    });
  });
  const config = {token:'upstream-test-only',readable:['sensor.required'],writable:['input_number.test'],events:['logic_studio_probe']};
  const hub = await createHAHub(config,{secret:'s'.repeat(40),endpoint:`ws://127.0.0.1:${upstream.address().port}`,pollMs:25,retryMs:10});
  const shared = {port:hub.port,secret:'s'.repeat(40)};
  t.after(async()=>{
    for (const project of projects) project.close();
    await hub.close();
    for (const socket of sockets) socket.terminate();
    await new Promise(resolve=>upstream.close(resolve));
  });
  return {hub,commands,sockets,config,shared,
    setCore: next=>{core=next;}, setValue: next=>{value=next;}, race:()=>{race=true;},
    broadcast(event) { for(const socket of sockets) socket.send(JSON.stringify({type:'event',event})); },
    async project(dispatch = ()=>{}, extra = {}, connectionChanged = ()=>{}) {
      const project = await connectHomeAssistant({...config,...extra,shared},dispatch,()=>{},WebSocket,connectionChanged);
      projects.push(project); project.start(); return project;
    },
  };
}

test('one persistent upstream without projects, shared startup gate and cached readiness', async t=>{
  const f=await fixture(t,'STARTING');
  await until(()=>f.hub.status().connected);
  assert.equal(f.hub.status().upstreamConnections,1);
  assert.equal(f.hub.status().clients,0);
  let starts=0;
  const first=f.project().then(p=>{starts++;return p;}), second=f.project().then(p=>{starts++;return p;});
  await pause(70); assert.equal(starts,0);
  f.setCore('RUNNING');
  const [a,b]=await Promise.all([first,second]);
  assert.equal(starts,2); assert.equal(a.state('sensor.required').state,'off');
  assert.equal(b.state('sensor.required').state,'off');
  const before=f.commands.filter(c=>c.type==='get_config').length;
  await Promise.all(Array.from({length:20},()=>a.coreStatus()));
  assert.ok(f.commands.filter(c=>c.type==='get_config').length-before<=1);
  assert.equal(f.hub.status().upstreamConnections,1);
  a.close(); await until(()=>f.hub.status().clients===1);
  assert.equal(b.connected(),true); assert.equal(f.sockets.size,1);
});

test('fresh events win over startup snapshot, required unavailable state waits and zero is usable', async t=>{
  const f=await fixture(t,'STARTING'); f.setValue('unavailable');
  await until(()=>f.hub.status().connected); f.setCore('RUNNING');
  const a=await f.project(); let ready=false;
  const wait=a.waitForReady(['sensor.required']).then(()=>{ready=true;});
  await pause(30); assert.equal(ready,false);
  f.broadcast({event_type:'state_changed',data:{entity_id:'sensor.required',old_state:{state:'unavailable'},new_state:{entity_id:'sensor.required',state:'0'}}});
  await wait; assert.equal(a.state('sensor.required').state,'0');
});

test('logical request IDs and event subscriptions remain isolated and deduplicated', async t=>{
  const f=await fixture(t), events=[];
  const [a,b]=await Promise.all([f.project(e=>events.push(e)),f.project()]);
  a.subscribe('logic_studio_probe');b.subscribe('logic_studio_probe');
  await until(()=>f.commands.filter(c=>c.type==='subscribe_events'&&c.event_type==='logic_studio_probe').length===1);
  const result=await Promise.all([a.callRecoverable('input_number.set_value','input_number.test',{value:17}),b.callRecoverable('input_number.set_value','input_number.test',{value:18})]);
  assert.deepEqual(result,[{value:17},{value:18}]);
  f.broadcast({event_type:'logic_studio_probe',data:{ok:true}});
  await until(()=>events.some(e=>e.type==='event'&&e.data.ok));
  assert.equal(f.commands.filter(c=>c.type==='subscribe_events'&&c.event_type==='state_changed').length,1);
});

test('a change received during the initial snapshot is never replaced by stale data',async t=>{
  const f=await fixture(t); f.race();
  const a=await f.project();
  assert.equal(a.state('sensor.required').state,'newer');
});

test('hub enforces permissions even if a local client asks for broader access',async t=>{
  const f=await fixture(t);
  const a=await f.project(()=>{},{readable:['sensor.private'],writable:['input_number.forbidden']});
  assert.equal(a.state('sensor.private'),null);
  await assert.rejects(a.callRecoverable('input_number.set_value','input_number.forbidden',{value:1}),/freigegeben/);
  assert.equal(f.commands.filter(c=>c.type==='call_service').length,0);
});

test('reconnect refreshes all projects and never replays an unconfirmed service call',async t=>{
  const f=await fixture(t), changes=[];
  const a=await f.project(e=>changes.push(e));
  const call=a.callRecoverable('input_number.set_value','input_number.test',{value:13});
  const rejected=assert.rejects(call);
  await until(()=>f.commands.some(c=>c.type==='call_service'));
  f.setValue('on'); for(const socket of f.sockets) socket.close();
  await rejected;
  await until(()=>f.hub.status().upstreamConnections===2&&a.connected());
  assert.equal(a.state('sensor.required').state,'on');
  assert.equal(f.commands.filter(c=>c.type==='call_service').length,1);
  assert.ok(changes.some(e=>e.type==='state'&&e.current.state==='on'));
});

test('invalid local capability cannot read cached states',async t=>{
  const f=await fixture(t), socket=new WebSocket(`ws://127.0.0.1:${f.hub.port}`);
  t.after(()=>socket.close());
  const result=await new Promise(resolve=>socket.addEventListener('message',message=>{
    const body=JSON.parse(message.data);
    if(body.type==='auth_required')socket.send(JSON.stringify({type:'auth',access_token:'wrong'}));
    else resolve(body);
  }));
  assert.equal(result.type,'auth_invalid');
});

test('real JavaScript, TypeScript and FBD processes share the readiness gate and upstream',async t=>{
  const f=await fixture(t,'STARTING'), processes=[];
  t.after(async()=>{for(const child of processes)if(child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve));}});
  const defs=new Map(adapt(JSON.parse(readFileSync(new URL('../web/reference-blocks.json',import.meta.url)))).map(d=>[d.type,d]));
  const constant={...createBlock(defs.get('CONST')),id:'bc',params:{type:'REAL',value:33.25}};
  const output={...createBlock(defs.get('STATE_OUT')),id:'bo',params:{oid:'input_number.test',mode:'NUMBER'}};
  const plan={...emptyPlan(),target:'javascript',blocks:[constant,output],links:[{from:['bc','Q'],to:['bo','IN']}]};
  const messages=[];
  for(const [language,source] of [
    ['javascript','ha.log("JS-"+ha.readState("sensor.required"));'],
    ['typescript','const value: string = ha.readState("sensor.required"); ha.log("TS-"+value);'],
    ['flow',JSON.stringify({plan,mode:'auto',interval:1000})],
  ]) {
    const runner=language==='flow'?'fbd-run.mjs':'live-run.mjs';
    const child=spawn(process.execPath,[fileURLToPath(new URL('../runtime/'+runner,import.meta.url))],{stdio:['pipe','pipe','pipe']});
    processes.push(child);let buffer='';
    child.stderr.on('data',data=>messages.push({language,type:'stderr',text:String(data)}));
    child.stdout.on('data',data=>{buffer+=data;let end;while((end=buffer.indexOf('\n'))>=0){messages.push({language,...JSON.parse(buffer.slice(0,end))});buffer=buffer.slice(end+1);}});
    child.stdin.end(JSON.stringify({language,source,homeAssistant:{...f.config,shared:f.shared}}));
  }
  await pause(250);assert.equal(messages.filter(m=>m.type==='running').length,0);
  assert.equal(f.commands.filter(c=>c.type==='call_service').length,0);
  f.setCore('RUNNING');
  await until(()=>messages.filter(m=>m.type==='running').length===3).catch(error=>{throw Error(error.message+': '+JSON.stringify(messages));});
  await until(()=>f.commands.some(c=>c.type==='call_service'&&c.service_data.value===33.25)).catch(error=>{throw Error(error.message+': '+JSON.stringify(messages));});
  assert.equal(messages.filter(m=>m.type==='error').length,0,JSON.stringify(messages));
  assert.ok(messages.some(m=>m.text==='JS-off'));
  assert.ok(messages.some(m=>m.text==='TS-off'));
  assert.equal(f.hub.status().upstreamConnections,1);
});
