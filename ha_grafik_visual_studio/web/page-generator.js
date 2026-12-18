// Registry selection and page creation are pure; never modify HA or existing pages.
import {freePageName} from './page-transfer.js';
const ENTITY=/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;
export const SOURCE_KINDS=['areas','floors','labels','devices'];
export const PAGE_SIZE=20,MAX_PAGES=20;
const array=value=>Array.isArray(value)?value:[];
const name=(row,fallback)=>String(row?.name_by_user||row?.name||fallback||'').slice(0,255);
const compare=(a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id);
export function catalogIndex(data){
 const devices=new Map(array(data.devices).filter(r=>r?.id).map(r=>[r.id,r]));
 const areas=new Map(array(data.areas).filter(r=>r?.area_id).map(r=>[r.area_id,r]));
 const states=new Map(array(data.states).filter(r=>ENTITY.test(r?.entity_id||'')).map(r=>[r.entity_id,r]));
 const entities=new Map();
 for(const row of array(data.entities)){
  if(!ENTITY.test(row?.entity_id||''))continue;
  const device=devices.get(row.device_id),areaId=row.area_id||device?.area_id||'',area=areas.get(areaId),state=states.get(row.entity_id);
  const labels=new Set([...array(row.labels),...array(device?.labels),...array(area?.labels)]);
  entities.set(row.entity_id,{...row,id:row.entity_id,name:name(row,state?.attributes?.friendly_name||row.original_name||row.entity_id),areaId,floorId:area?.floor_id||'',labels,state,deviceDisabled:Boolean(device?.disabled_by)});
 }
 return {entities:[...entities.values()].sort(compare),sources:Object.fromEntries(SOURCE_KINDS.map(kind=>[kind,array(data[kind]).filter(r=>r&&typeof r==='object').map(r=>({id:r[kind==='devices'?'id':kind==='areas'?'area_id':kind==='floors'?'floor_id':'label_id'],name:name(r,r.id||r.area_id||r.floor_id||r.label_id)})).filter(r=>typeof r.id==='string'&&r.id).sort(compare)]))};
}
export function matchesSource(entity,kind,id){
 return kind==='areas'?entity.areaId===id:kind==='floors'?entity.floorId===id:kind==='devices'?entity.device_id===id:kind==='labels'?entity.labels.has(id):false;
}
export function eligibleEntities(index,{diagnostic=false,hidden=false,domain=''}={}){
 return index.entities.filter(e=>!e.disabled_by&&!e.deviceDisabled&&e.state&&(hidden||!e.hidden_by)&&(diagnostic||!e.entity_category)&&(!domain||e.id.split('.')[0]===domain));
}
export function generatedType(entity){
 const domain=entity.id.split('.')[0],modes=array(entity.state?.attributes?.supported_color_modes);
 if(['switch','input_boolean'].includes(domain))return 'device-switch-tile';
 if(domain==='light')return modes.some(m=>['hs','xy','rgb','rgbw','rgbww'].includes(m))?'device-color-tile':modes.some(m=>['brightness','color_temp','white'].includes(m))?'device-dimmer-tile':'device-switch-tile';
 return ({climate:'device-thermostat-tile',cover:'device-cover-tile',fan:'device-fan-tile',media_player:'device-media-tile',lock:'device-lock-tile',vacuum:'device-vacuum-tile',binary_sensor:'device-binary-tile'})[domain]||'device-value-tile';
}
export function planPages(index,options,existing=[]){
 const {kind,sourceIds,excluded=[],prefix=''}=options;
 if(!SOURCE_KINDS.includes(kind)||!Array.isArray(sourceIds)||!sourceIds.length||sourceIds.length>MAX_PAGES)throw new Error('selection');
 const available=eligibleEntities(index,options),exclude=new Set(excluded),sources=new Map(index.sources[kind].map(r=>[r.id,r])),pages=[];
 const used=[...existing],seen=new Set();
 for(const id of sourceIds){
  if(seen.has(id))continue;seen.add(id);
  const source=sources.get(id);if(!source)throw new Error('selection');
  const entities=available.filter(e=>matchesSource(e,kind,id)&&!exclude.has(e.id));
  for(let start=0;start<entities.length;start+=PAGE_SIZE){
   if(pages.length>=MAX_PAGES)throw new Error('limit');
   const base=String(prefix).slice(0,100)+source.name;
   const page={name:freePageName(base,used),source:source.id,entities:entities.slice(start,start+PAGE_SIZE)};
   pages.push(page);used.push(page);
  }
 }
 return pages;
}
export function buildGeneratedPages(plan,{pageId,widgetId,definition,prepare=()=>{},columns=3}){
 if(!Number.isInteger(columns)||columns<1||columns>6||!Array.isArray(plan)||!plan.length||plan.length>MAX_PAGES)throw new Error('limit');
 return plan.map(group=>{
  if(!group.entities.length||group.entities.length>PAGE_SIZE)throw new Error('limit');
  const widgets=group.entities.map((entity,index)=>{
   const type=generatedType(entity),spec=definition(type),id=widgetId();
   const widget={...structuredClone(spec.defaults),id,type,name:entity.name,title:entity.name,entityId:entity.id,readOnly:true,
    x:24+index%columns*256,y:24+Math.floor(index/columns)*186,width:240,height:170,visible:true,layer:0,captionInitialized:true,
    generalEnabled:false,visibilityEnabled:false,dockPointsEnabled:false,extraControlEnabled:false,signalImagesEnabled:false,locked:false,
    fontSize:13,fontWeight:'400',textAlign:'left',textColor:'#e7ecee',borderWidth:0,borderStyle:'none',opacity:1,shadow:false};
   const icon=entity.state?.attributes?.icon;
   if(typeof icon==='string'&&/^mdi:[a-z0-9-]+$/.test(icon))widget.icon=icon;
   prepare(widget);return widget;
  });
  return {id:pageId(),name:group.name,visible:true,widgets,page:{preset:'custom',width:48+columns*240+(columns-1)*16,height:48+Math.ceil(widgets.length/columns)*170+(Math.ceil(widgets.length/columns)-1)*16,background:'#202124',
   layout:{mode:'sections',profilesEnabled:false,padding:24,sections:widgets.map(w=>({id:'section-'+w.id,name:w.name,widgetIds:[w.id]}))},columnWidth:240,columnGap:16,rowGap:16}};
 });
}
