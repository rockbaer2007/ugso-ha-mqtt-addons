export const helperDomains=['input_datetime','input_number','input_boolean','input_text','timer','utility_meter','mqtt'];
export const fields={
 input_datetime:{name:'text',has_date:'boolean',has_time:'boolean',initial:'text',icon:'text'},
 input_number:{name:'text',min:'number',max:'number',step:'number',initial:'number',mode:['slider','box'],unit_of_measurement:'text',icon:'text'},
 input_boolean:{name:'text',initial:'boolean',icon:'text'},
 input_text:{name:'text',min:'number',max:'number',initial:'text',mode:['text','password'],pattern:'text',icon:'text'},
 timer:{name:'text',duration:'text',restore:'boolean',icon:'text'},
 utility_meter:{name:'text',source:'text',cycle:['hourly','daily','weekly','monthly','bimonthly','quarterly','yearly'],cron:'text',net_consumption:'boolean',delta_values:'boolean',periodically_resetting:'boolean',always_available:'boolean'},
 mqtt:{name:'text',unique_id:'text',state_topic:'text',command_topic:'text',value_template:'textarea',unit_of_measurement:'text',device_class:'text',state_class:'text',icon:'text',qos:['0','1','2'],retain:'boolean',payload_on:'text',payload_off:'text'}
};
export function defaults(domain,name,id){
 const values={input_datetime:{has_date:true,has_time:false},input_number:{min:0,max:100,step:1},input_boolean:{},input_text:{max:255},timer:{duration:'00:05:00',restore:true},utility_meter:{source:'sensor.replace_me',cycle:'daily'},mqtt:{unique_id:'ugso_mqtt_'+id,state_topic:'replace/me/state'}};
 return {name,...values[domain]};
}
export const packageIcons={
 input_datetime:'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M7 14h3 M14 14h3',
 input_number:'M9 3 6 21 M17 3 14 21 M3 9h18 M2 15h18',
 input_boolean:'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6z M8 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 input_text:'M3 5h18 M12 5v16 M8 21h8',
 timer:'M9 2h6 M12 2v3 M18 6l2-2 M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16 M12 8v5l3 2',
 utility_meter:'M3 3h18v18H3z M6 7h12 M6 11h3 M12 11h3 M6 15h3 M12 15h3',
 mqtt:'M3 17a4 4 0 0 1 4 4 M3 11a10 10 0 0 1 10 10 M3 5a16 16 0 0 1 16 16 M3 21h.1'
};
export function packageIcon(domain){const kind=Object.hasOwn(packageIcons,domain)?domain:'mqtt';return '<svg class="package-type-icon" data-domain="'+kind+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+packageIcons[kind]+'"/></svg>';}
