// Runtime-only geometry. Stored widget coordinates and page data are never changed.
export const DEFAULT_PROFILES = [
  {id:'phone', maxWidth:767, width:390, height:844, columns:1},
  {id:'tablet', maxWidth:1199, width:1280, height:800, columns:2},
  {id:'desktop', maxWidth:Infinity, width:1920, height:1080, columns:3},
];
const number=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
export function layoutOptions(page={}) {
  const raw=page.layout && typeof page.layout==='object'?page.layout:{};
  return {...raw,mode:raw.mode==='sections'?'sections':'absolute',fit:['shrink','contain'].includes(raw.fit)?raw.fit:'none',align:raw.align==='start'?'start':'center',profilesEnabled:raw.profilesEnabled===true,
    padding:number(raw.padding,16,0,200),columnGap:number(page.columnGap,16,0,200),rowGap:number(page.rowGap,16,0,200),columnWidth:number(page.columnWidth,480,160,1200),
    profiles:DEFAULT_PROFILES.map(p=>{const saved=Array.isArray(raw.profiles)?raw.profiles.find(row=>row?.id===p.id)||{}:{};return {...p,width:number(saved.width,p.width,240,7680),height:number(saved.height,p.height,240,4320),columns:Math.round(number(saved.columns,p.columns,1,12)),maxWidth:p.id==='desktop'?Infinity:number(saved.maxWidth,p.maxWidth,240,7679)};}),
    sections:(Array.isArray(raw.sections)?raw.sections:[]).filter(s=>s && typeof s.id==='string' && Array.isArray(s.widgetIds)).slice(0,32).map(s=>({...s,name:String(s.name||s.id).slice(0,100),widgetIds:s.widgetIds.filter(id=>typeof id==='string')})),
  };
}
export function validateLayout(options) {
  const valid=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
  if(!valid(options.padding,0,200)||options.profiles.some(p=>!valid(p.width,240,7680)||!valid(p.height,240,4320)||!valid(p.columns,1,12)||p.id!=='desktop'&&!valid(p.maxWidth,240,7679)))throw new Error('dimensions');
  if(options.profiles[0].maxWidth>=options.profiles[1].maxWidth)throw new Error('breakpoints');
  if(new Set(options.sections.map(s=>s.id)).size!==options.sections.length)throw new Error('sections');
  return options;
}
export function selectLayoutProfile(options,width,forced='') {
  return options.profiles.find(p=>p.id===forced)||options.profiles.find(p=>width<=p.maxWidth)||options.profiles[2];
}
export function connectedWidgetIds(widgets,ids) {
  const graph=new Map(widgets.map(w=>[w.id,new Set()])),groups=new Map();
  const link=(a,b)=>{if(graph.has(a)&&graph.has(b)){graph.get(a).add(b);graph.get(b).add(a);}};
  for(const w of widgets){
    for(const id of [w.startWidgetId,w.endWidgetId,...[w.startCollector,w.endCollector].filter(r=>typeof r==='string').map(r=>r.split(':')[0])])link(w.id,id);
    for(const key of ['groupId','editorGroupId'])if(w[key]){const group=`${key}:${w[key]}`;if(groups.has(group))link(w.id,groups.get(group));else groups.set(group,w.id);}
  }
  const selected=new Set(ids.filter(id=>graph.has(id))),queue=[...selected];
  for(let i=0;i<queue.length;i++)for(const id of graph.get(queue[i]))if(!selected.has(id)){selected.add(id);queue.push(id);}
  return selected;
}
function px(value,fallback) {
  if(value==null||value==='')return fallback;
  return /^-?\d+(?:\.\d+)?(?:px)?$/.test(String(value).trim())?Number(String(value).replace('px','')):fallback;
}
function bounds(widgets,route) {
  const points=[];
  for(const w of widgets) {
    if(w.type==='svg-connection') {
      const path=route?route(w):[{x:w.startX,y:w.startY},{x:w.endX,y:w.endY},...(w.connectionPoints||[])];
      for(const p of path)points.push({x:number(p.x,0,-100000,100000),y:number(p.y,0,-100000,100000)});
    }else{
      const x=px(w.cssLeft,number(w.x,0,-100000,100000)),y=px(w.cssTop,number(w.y,0,-100000,100000)),width=Math.max(1,px(w.cssWidth,number(w.width,1,1,100000))),height=Math.max(1,px(w.cssHeight,number(w.height,1,1,100000)));
      points.push({x,y},{x:x+width,y:y+height});
    }
  }
  const x=Math.min(...points.map(p=>p.x)),y=Math.min(...points.map(p=>p.y));
  return {x,y,width:Math.max(1,Math.max(...points.map(p=>p.x))-x),height:Math.max(1,Math.max(...points.map(p=>p.y))-y)};
}
export function pageLayout(surface,viewportWidth,forced='',route=null) {
  const page=surface.page||{},options=layoutOptions(page),available=number(viewportWidth,Number(page.width)||1920,1,7680),profile=selectLayoutProfile(options,available,forced);
  const width=number(page.width,1920,1,7680),height=number(page.height,1080,1,4320);
  const result={width:options.profilesEnabled||forced?profile.width:width,height:options.profilesEnabled||forced?profile.height:height,placements:new Map(),sections:[],profile:profile.id,fit:options.fit,align:options.align,active:options.mode==='sections'||options.fit!=='none'||options.profilesEnabled||Boolean(forced)};
  if(options.mode!=='sections')return result;
  result.fit='none';result.width=forced?profile.width:available;
  const padding=Math.min(options.padding,Math.max(0,(result.width-1)/2)),gap=Math.min(options.columnGap,Math.max(0,result.width-2*padding-1));
  const columns=Math.max(1,Math.min(options.profilesEnabled||forced?profile.columns:Math.floor((result.width-2*padding+gap)/(options.columnWidth+gap))||1,Math.floor((result.width-2*padding+gap)/(160+gap))||1));
  const cell=Math.max(1,(result.width-2*padding-gap*(columns-1))/columns),claimed=new Set(),groups=[];
  const widgets=Array.isArray(surface.widgets)?surface.widgets:[];
  for(const section of options.sections) {
    const members=connectedWidgetIds(widgets,section.widgetIds.filter(id=>!claimed.has(id)));
    const rows=widgets.filter(w=>members.has(w.id)&&!claimed.has(w.id));
    if(!rows.length)continue;
    for(const w of rows)claimed.add(w.id);
    groups.push({id:section.id,name:section.name,widgets:rows});
  }
  const remaining=widgets.filter(w=>!claimed.has(w.id));
  if(remaining.length)groups.push({id:'unassigned',name:'',widgets:remaining});
  let y=padding,rowHeight=0;
  groups.forEach((group,index)=>{
    if(index && index%columns===0){y+=rowHeight+options.rowGap;rowHeight=0;}
    const box=bounds(group.widgets,route),scale=Math.min(1,cell/box.width),x=padding+(index%columns)*(cell+gap);
    const section={id:group.id,name:group.name,x,y,width:cell,height:box.height*scale};result.sections.push(section);rowHeight=Math.max(rowHeight,section.height);
    for(const widget of group.widgets){const connection=widget.type==='svg-connection';result.placements.set(widget.id,{left:x+((connection?0:px(widget.cssLeft,Number(widget.x)||0))-box.x)*scale,top:y+((connection?0:px(widget.cssTop,Number(widget.y)||0))-box.y)*scale,scale,section:group.id});}
  });
  result.height=Math.max(1,y+rowHeight+padding);return result;
}
export function fitScale(layout,width,height) {
  if(layout.fit==='none')return 1;
  return Math.min(1,Math.max(1,width)/layout.width,...(layout.fit==='contain'?[Math.max(1,height)/layout.height]:[]));
}
export function placeLayoutWidget(element,placement,widget) {
  element.style.transformOrigin=placement?'0 0':'';
  if(!placement){element.style.left=widget.type==='svg-connection'?'0':widget.cssLeft||`${widget.x}px`;element.style.top=widget.type==='svg-connection'?'0':widget.cssTop||`${widget.y}px`;element.style.transform=widget.cssTransform||'';return;}
  Object.assign(element.style,{position:'absolute',left:`${placement.left}px`,top:`${placement.top}px`,transform:`scale(${placement.scale}) ${widget.cssTransform||''}`.trim()});
}
