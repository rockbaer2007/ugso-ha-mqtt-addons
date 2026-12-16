export const sensorPlatforms=['integration','derivative','statistics','filter','min_max','history_stats'];
export const sensorFields={
 integration:{name:'text',unique_id:'text',source:'entity',unit_prefix:['k','M','G','T'],unit_time:['s','min','h','d'],round:'integer',method:['trapezoidal','left','right'],max_sub_interval:'duration',device_class:'text'},
 derivative:{name:'text',unique_id:'text',source:'entity',unit_prefix:['n','µ','m','k','M','G','T'],unit_time:['s','min','h','d'],unit:'text',round:'integer',time_window:'duration',max_sub_interval:'duration'},
 statistics:{name:'text',unique_id:'text',entity_id:'entity',state_characteristic:'text',sampling_size:'integer',max_age:'duration',precision:'integer',percentile:'integer',keep_last_sample:'boolean'},
 filter:{name:'text',unique_id:'text',entity_id:'entity',precision:'integer',filters:'filters'},
 min_max:{name:'text',unique_id:'text',entity_ids:'entity-list',type:['min','max','last','mean','median','range','sum'],round_digits:'integer'},
 history_stats:{name:'text',unique_id:'text',entity_id:'entity',state:'state-value',type:['time','ratio','count'],start:'textarea',end:'textarea',duration:'duration',min_state_duration:'duration',state_class:['measurement','total_increasing']}
};
export const filterFields={lowpass:{time_constant:'number',precision:'integer'},outlier:{window_size:'integer',radius:'number'},throttle:{window_size:'integer'},time_throttle:{window_size:'duration'},time_simple_moving_average:{window_size:'duration',precision:'integer',type:['first','last']},range:{lower_bound:'number',upper_bound:'number'}};
export function sensorDefaults(platform,name,id){
 const values={integration:{source:'sensor.replace_me',unit_prefix:'k',round:3,method:'left'},derivative:{source:'sensor.replace_me',round:3,unit_time:'h'},statistics:{entity_id:'sensor.replace_me',state_characteristic:'mean',sampling_size:20},filter:{entity_id:'sensor.replace_me',filters:[{filter:'lowpass',time_constant:10,precision:2}]},min_max:{entity_ids:['sensor.replace_me','sensor.replace_me_too'],type:'sum'},history_stats:{entity_id:'binary_sensor.replace_me',state:'on',type:'time',start:'{{ today_at() }}',end:'{{ now() }}'}};
 return {platform,name,unique_id:'ugso_'+platform+'_'+id,...values[platform]};
}
export function packageKind(domain,config={}){return domain==='sensor'&&sensorPlatforms.includes(config.platform)?config.platform:domain;}
