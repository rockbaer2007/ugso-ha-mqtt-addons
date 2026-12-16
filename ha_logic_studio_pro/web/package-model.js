export const helperDomains=['input_datetime','input_number','input_boolean','input_text','timer','utility_meter','mqtt','input_select','input_button','counter','schedule','group'];
export const weekdays=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
export const fields={
 input_datetime:{name:'text',has_date:'boolean',has_time:'boolean',initial:'text',icon:'text'},
 input_select:{name:'text',options:'lines',initial:'text',icon:'text'},
 input_button:{name:'text',icon:'text'},
 counter:{name:'text',initial:'integer',step:'integer',minimum:'integer',maximum:'integer',restore:'boolean',icon:'text'},
 schedule:{name:'text',icon:'text',...Object.fromEntries(weekdays.map(day=>[day,'schedule']))},
 group:{name:'text',entities:'lines',all:'boolean',icon:'text'},
 input_number:{name:'text',min:'number',max:'number',step:'number',initial:'number',mode:['slider','box'],unit_of_measurement:'text',icon:'text'},
 input_boolean:{name:'text',initial:'boolean',icon:'text'},
 input_text:{name:'text',min:'number',max:'number',initial:'text',mode:['text','password'],pattern:'text',icon:'text'},
 timer:{name:'text',duration:'text',restore:'boolean',icon:'text'},
 utility_meter:{name:'text',source:'text',cycle:['hourly','daily','weekly','monthly','bimonthly','quarterly','yearly'],cron:'text',net_consumption:'boolean',delta_values:'boolean',periodically_resetting:'boolean',always_available:'boolean'},
 mqtt:{name:'text',unique_id:'text',state_topic:'text',command_topic:'text',value_template:'textarea',unit_of_measurement:'text',device_class:'text',state_class:'text',icon:'text',qos:['0','1','2'],retain:'boolean',payload_on:'text',payload_off:'text'}
};
export function defaults(domain,name,id){
 const values={input_datetime:{has_date:true,has_time:false},input_number:{min:0,max:100,step:1},input_boolean:{},input_text:{max:255},timer:{duration:'00:05:00',restore:true},utility_meter:{source:'sensor.replace_me',cycle:'daily'},mqtt:{unique_id:'ugso_mqtt_'+id,state_topic:'replace/me/state'},input_select:{options:['Option 1','Option 2']},input_button:{},counter:{step:1,restore:true},schedule:Object.fromEntries(weekdays.map(day=>[day,[]])),group:{entities:[]}};
 return {name,...values[domain]};
}
export const packageIcons={
 integration:'M17 3c-6-3-7 6-7 10s-1 10-6 7 M6 11h10 M14 16h7 M17 13v6',
 derivative:'M3 20V4 M3 20h18 M5 17l5-8 4 5 6-10 M12 6l8-2-1 8',
 statistics:'M3 20h18 M6 18v-6 M12 18V4 M18 18V8',
 filter:'M3 4h18l-7 8v7l-4 2v-9z',
 min_max:'M3 5h18 M3 19h18 M7 9l5-4 5 4 M7 15l5 4 5-4',
 history_stats:'M4 5v6h6 M4 11a8 8 0 1 1 1 6 M12 7v5l4 2',
 input_select:'M3 4h18v16H3z M6 8h7 M6 12h7 M16 9l2 3 2-3',
 input_button:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M9 8l7 4-7 4z',
 counter:'M3 5h18v14H3z M7 9v6 M11 9h3v6h-3z M18 9v6',
 schedule:'M3 4h18v17H3z M7 2v5 M17 2v5 M3 9h18 M8 9v12 M14 9v12 M3 15h18',
 group:'M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M12 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M6 10v2h12v-2 M12 12v2',
 input_datetime:'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M7 14h3 M14 14h3',
 input_number:'M9 3 6 21 M17 3 14 21 M3 9h18 M2 15h18',
 input_boolean:'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6z M8 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 input_text:'M3 5h18 M12 5v16 M8 21h8',
 timer:'M9 2h6 M12 2v3 M18 6l2-2 M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16 M12 8v5l3 2',
 utility_meter:'M3 3h18v18H3z M6 7h12 M6 11h3 M12 11h3 M6 15h3 M12 15h3',
 mqtt:'M3 17a4 4 0 0 1 4 4 M3 11a10 10 0 0 1 10 10 M3 5a16 16 0 0 1 16 16 M3 21h.1'
};
export function packageIcon(domain){const kind=Object.hasOwn(packageIcons,domain)?domain:'mqtt';return '<svg class="package-type-icon" data-domain="'+kind+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+packageIcons[kind]+'"/></svg>';}
