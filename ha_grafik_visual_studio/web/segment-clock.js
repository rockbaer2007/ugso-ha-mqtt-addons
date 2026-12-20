import {sevenSegmentGeometry} from './industrial-segment.js';
const ticks=new WeakMap();
const bound=(v,d,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))&&String(v).trim()!==''?Number(v):d));
const color=(v,d)=>/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(v||'')?v:d;
export function segmentClockTime(w,date=new Date(),locale='de'){
 try{
  const zone=w.clockTimeZone||undefined,parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',...(w.clockSeconds===false?{}:{second:'2-digit'}),hourCycle:w.clock12h?'h12':'h23'}).formatToParts(date);
  let time=parts.filter(p=>['hour','minute','second','literal'].includes(p.type)).map(p=>p.value).join('').trim();
  if(w.clockLeadingZero===false)time=time.replace(/^0(\d)/,'$1');
  const period=w.clock12h&&w.clockShowAmPm!==false?(parts.find(p=>p.type==='dayPeriod')?.value||'').toUpperCase():'';
  const style={numeric:{dateStyle:'short'},short:{dateStyle:'medium'},long:{dateStyle:'long'},weekday:{weekday:'short',year:'numeric',month:'2-digit',day:'2-digit'}}[w.clockDateFormat];
  return {time,period,date:style?new Intl.DateTimeFormat(['de','en','fr'].includes(locale)?locale:'en',{timeZone:zone,...style}).format(date):'',error:false};
 }catch{return {time:'--:--',period:'',date:'',error:true};}
}
const lines={a:[3,3,23,3],b:[26,6,26,26],c:[26,32,26,52],d:[3,55,23,55],e:[0,32,0,52],f:[0,6,0,26],g:[3,29,23,29]};
export function renderSegmentClock(w,doc,{runtime=false,locale='de',now=()=>new Date()}={}){
 const root=doc.createElement('div');root.className='interactive-segment-clock';root.setAttribute('role','timer');root.setAttribute('aria-live','off');root.dataset.paused=String(!runtime);
 const dateLine=doc.createElement('div'),ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),period=doc.createElement('span');dateLine.className='segment-clock-date';period.className='segment-clock-period';
 if(w.clockDatePosition==='above')root.append(dateLine);root.append(svg,period);if(w.clockDatePosition!=='above')root.append(dateLine);
 root.style.setProperty('--segment-clock-on',color(w.clockTextColor,'#29c8b5'));root.style.setProperty('--segment-clock-off',color(w.clockSegmentOffColor,'#45535c55'));
 root.style.setProperty('--segment-clock-scale',String(bound(w.clockScale,100,20,100)/100));dateLine.style.fontSize=`${bound(w.clockDateSize,14,8,36)}px`;
 const captured=now();let previous='';
 const tick=()=>{
  if(runtime&&doc.hidden)return;const date=runtime?now():captured,model=segmentClockTime(w,date,locale),blink=runtime&&w.clockBlinkColon===true&&date.getSeconds()%2===1,signature=JSON.stringify([model,blink]);if(signature===previous)return;previous=signature;
  root.dataset.error=String(model.error);root.dataset.time=model.time;root.setAttribute('aria-label',[model.time,model.period,model.date].filter(Boolean).join(' '));svg.replaceChildren();dateLine.textContent=model.date;dateLine.hidden=!model.date;period.textContent=model.period;period.hidden=!model.period;
  const element=(tag,attrs)=>{const el=doc.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,String(value));return el;};
  let x=0,colons=0;const thickness=bound(w.clockSegmentThickness,4,1,8),gap=bound(w.clockSegmentGap,1,0,4),rounding=bound(w.clockSegmentRounding,0,0,100),slant=bound(w.clockSegmentSlant,0,-15,15);
  for(const char of model.time){
   if(char===':'){colons++;for(const y of [20,40])svg.append(element('circle',{cx:x+4,cy:y,r:2.5,class:`interactive-clock-segment-part${blink?'':' lit'}`}));x+=12;continue;}
   const group=element('g',{transform:`translate(${x+7} 0) skewX(${-slant})`});const small=w.clockSmallSeconds===true&&colons>=2;if(small)group.setAttribute('transform',`translate(${x+7} 16) scale(.72) skewX(${-slant})`);
   const pattern=sevenSegmentGeometry.patterns[char]||'g';
   for(const [key,line]of Object.entries(lines)){
    let [x1,y1,x2,y2]=line;const length=Math.hypot(x2-x1,y2-y1),vx=(x2-x1)/length,vy=(y2-y1)/length;x1+=vx*gap;y1+=vy*gap;x2-=vx*gap;y2-=vy*gap;
    const attrs={class:`interactive-clock-segment-part${pattern.includes(key)?' lit':''}`};
    if(w.clockSegmentShape==='rect')group.append(element('line',{...attrs,x1,y1,x2,y2,'stroke-width':thickness,'stroke-linecap':rounding>=50?'round':'butt'}));
    else{const nx=-vy*thickness/2,ny=vx*thickness/2,cap=thickness/2,points=[[x1,y1],[x1+vx*cap+nx,y1+vy*cap+ny],[x2-vx*cap+nx,y2-vy*cap+ny],[x2,y2],[x2-vx*cap-nx,y2-vy*cap-ny],[x1+vx*cap-nx,y1+vy*cap-ny]];group.append(element('polygon',{...attrs,points:points.map(p=>p.join(',')).join(' '),'stroke-linejoin':rounding>=50?'round':'miter','stroke-width':rounding/100}));}
   }svg.append(group);x+=small?28:40;
  }svg.setAttribute('viewBox',`-8 -3 ${x+20} 66`);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
 };tick();ticks.set(root,tick);return root;
}
export function updateSegmentClocks(doc){for(const node of doc.querySelectorAll('.interactive-segment-clock'))ticks.get(node)?.();}
