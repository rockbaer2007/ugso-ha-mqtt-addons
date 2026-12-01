// Isolated HA socket/HTTP fixture. No network or real device access.
const states = new Map([
  ['switch.demo', {entity_id:'switch.demo',state:'off',attributes:{}}],
  ['sensor.power', {entity_id:'sensor.power',state:'90',attributes:{unit_of_measurement:'W'}}],
]);
const sockets = new Set();
let dropped = false;
function update(id, state) {
  const old_state = states.get(id), new_state = {...old_state, entity_id:id, state:String(state)};
  states.set(id,new_state);
  for(const socket of sockets)socket.receive({type:'event',event:{event_type:'state_changed',data:{entity_id:id,old_state,new_state}}});
}
globalThis.WebSocket = class extends EventTarget {
  constructor(){super();sockets.add(this);queueMicrotask(()=>this.receive({type:'auth_required'}));}
  receive(data){this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(data)}));}
  send(text){
    const command=JSON.parse(text);
    if(command.type==='call_service'){
      setTimeout(()=>{
        if(process.env.UGSO_TEST_ACTION_FAILURE==='1')this.receive({type:'result',id:command.id,success:false,error:{message:'Simulated action rejection'}});
        else {
          update(command.target.entity_id,command.service==='turn_on'?'on':'off');
          this.receive({type:'result',id:command.id,success:true,result:null});
        }
      },30);return;
    }
    let result=null;
    if(command.type==='get_config')result={time_zone:'Europe/Berlin'};
    if(command.type==='get_states')result=[...states.values()];
    queueMicrotask(()=>this.receive(command.type==='auth'?{type:'auth_ok'}:{type:'result',id:command.id,success:true,result}));
    if(command.type==='subscribe_events' && process.env.UGSO_TEST_DISCONNECT==='1' && !dropped) {
      dropped=true;
      setTimeout(()=>{sockets.delete(this);this.dispatchEvent(new Event('close'));},100);
    }
  }
  close(){sockets.delete(this);}
};
globalThis.fetch=async(url,options)=>{
  const id=url.slice(url.lastIndexOf('/')+1);
  if(!states.has(id))throw Error('Unexpected mocked sensor');
  if(options.method==='POST'){
    await new Promise(resolve=>setTimeout(resolve,10));
    const body=JSON.parse(options.body);update(id,body.state);
  }
  return {ok:true,json:async()=>states.get(id)};
};
