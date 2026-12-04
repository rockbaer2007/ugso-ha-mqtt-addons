// Offline runtime integration fixture; never opens a real socket or HTTP URL.
let attempts=0;
const sensor={entity_id:'sensor.fake_test',state:'0',attributes:{unit_of_measurement:'W',friendly_name:'Kept'}};
globalThis.WebSocket=class extends EventTarget {
 constructor(){super();queueMicrotask(()=>this.reply({type:'auth_required'}));}
 reply(data){this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(data)}));}
 send(text){
  const command=JSON.parse(text);
  const result=command.type==='get_config'?{state:'RUNNING',time_zone:'UTC'}:command.type==='get_states'?[sensor]:null;
  if(command.type==='call_service')throw Error('Sensor must not use a fabricated HA service');
  queueMicrotask(()=>this.reply(command.type==='auth'?{type:'auth_ok'}:{type:'result',id:command.id,success:true,result}));
 }
};
globalThis.fetch=async(url,options)=>{
 if(url!=='http://supervisor/core/api/states/sensor.fake_test')throw Error('Unexpected request');
 if(!options.method)return {ok:true,json:async()=>structuredClone(sensor)};
 const body=JSON.parse(options.body);attempts++;
 console.log(JSON.stringify({type:'test-write',attempts,...body}));
 await new Promise(resolve=>setTimeout(resolve,30));
 if(attempts===1)return {ok:false,status:503};
 Object.assign(sensor,body);
 return {ok:true,json:async()=>structuredClone(sensor)};
};
