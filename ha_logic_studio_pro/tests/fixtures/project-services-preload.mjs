// Isolated HA transport for the actual QuickJS runner. No real network.
const states=new Map();
globalThis.WebSocket=class extends EventTarget {
  constructor(){super();queueMicrotask(()=>this.receive({type:'auth_required'}));}
  receive(value){this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(value)}));}
  send(text){
    const command=JSON.parse(text);
    if(command.type==='call_service'&&command.domain==='notify') {
      queueMicrotask(()=>{
        this.receive({type:'event',event:{event_type:'mobile_app_notification_action',data:{action:command.service_data.data.actions[1].action}}});
        this.receive({type:'result',id:command.id,success:true,result:null});
      });return;
    }
    let result=null;
    if(command.type==='get_config')result={time_zone:'Europe/Berlin'};
    if(command.type==='get_states')result=[...states.values()];
    queueMicrotask(()=>this.receive(command.type==='auth'?{type:'auth_ok'}:{type:'result',id:command.id,success:true,result}));
  }
  close(){}
};
globalThis.fetch=async(url,options)=>{
  if(url.startsWith('http://supervisor/core/api/calendars/'))return {ok:true,text:async()=>JSON.stringify([
    {summary:'Müllabfuhr',start:{date:'2026-12-01'},end:{date:'2026-12-02'}},
  ])};
  const entity=url.split('/').at(-1);
  if(options.method==='POST')states.set(entity,{entity_id:entity,...JSON.parse(options.body)});
  return {ok:states.has(entity),status:states.has(entity)?200:404,json:async()=>states.get(entity)};
};
