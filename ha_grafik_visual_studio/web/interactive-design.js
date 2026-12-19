// Original UGSo presentation helpers. No executable package content or HA actions.
export const EFFECTS=['snow','rain','confetti','bubbles','stars','matrix','aurora','gradient'];
export const EFFECT_OPTIONS=EFFECTS.map((value,i)=>({value,label:['Schnee','Regen','Konfetti','Blasen','Sterne','Matrix','Polarlicht','Farbverlauf'][i]}));
export const INTERACTIVE_THEMES={graphite:{textColor:'#e7edf2',backgroundColor:'#17242d',borderColor:'#52616b',radius:10,borderWidth:1},light:{textColor:'#18242d',backgroundColor:'#f6f7fa',borderColor:'#b9c3cf',radius:10,borderWidth:1},ocean:{textColor:'#dcf5ff',backgroundColor:'#102c42',borderColor:'#24bbd1',radius:14,borderWidth:1},forest:{textColor:'#f0f3db',backgroundColor:'#25372d',borderColor:'#d2ad54',radius:8,borderWidth:1},contrast:{textColor:'#ffffff',backgroundColor:'#000000',borderColor:'#ffff00',radius:0,borderWidth:3}};
const bounded=(v,d,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Number(v):d));
const colour=(v,d)=>typeof v==='string'&&/^#(?:[a-f\d]{3}|[a-f\d]{4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(v)?v:d;
export const interactiveDesignGroups=[
 {id:'interactive-effects',label:'Effekte',defaultEnabled:false,fields:[{label:'Effekt',key:'effectPreset',type:'select',options:[{value:'none',label:'Kein Effekt'},...EFFECT_OPTIONS]},{label:'Effekt-Entität',key:'effectEntityId'},{label:'Effektfarbe',key:'effectColor',type:'color',optionalColor:true},{label:'Effektanzahl',key:'effectCount',type:'number',min:1,max:48,default:16},{label:'Effektdauer (s)',key:'effectDuration',type:'number',min:1,max:60,default:8}]},
 {id:'interactive-border',label:'Animierter Rahmen',defaultEnabled:false,fields:[{label:'Rahmenanimation',key:'animatedBorder',type:'select',options:['none','pulse','cycle','dash']},{label:'Animationsfarbe',key:'animationColor',type:'color',optionalColor:true},{label:'Animationsdauer (s)',key:'animationDuration',type:'number',min:1,max:60,default:4},{label:'Animationsbreite (px)',key:'animationWidth',type:'number',min:1,max:12,default:2}]},
];
export function withInteractiveDesign(definition){return {...definition,interactiveWidget:true,propertyGroups:[...definition.propertyGroups,...interactiveDesignGroups]};}
export function effectEnabled(widget,states={}){
 if(!widget.effectEntityId)return true;
 const value=states[widget.effectEntityId]?.state;
 return value===true||value===1||typeof value==='string'&&['on','true','1'].includes(value.trim().toLowerCase());
}
export function renderEffect(widget,doc,{states={},runtime=false,standalone=false}={}){
 const root=doc.createElement('div');root.className='interactive-fx';root.setAttribute('aria-hidden','true');root.style.pointerEvents='none';
 if(!standalone&&widget.enabledPropertyGroups?.['interactive-effects']!==true)return root;
 const preset=widget.effectPreset;
 if(!EFFECTS.includes(preset)||!effectEnabled(widget,states))return root;
 root.dataset.effect=preset;root.dataset.paused=String(!runtime);
 root.style.setProperty('--fx-colour',colour(widget.effectColor,'#29c8b5'));
 const count=Math.trunc(bounded(widget.effectCount,16,1,48)),duration=bounded(widget.effectDuration,8,1,60);
 for(let i=0;i<(['aurora','gradient'].includes(preset)?3:count);i++){
  const particle=doc.createElement('span');particle.className='interactive-fx-particle';
  particle.textContent=({snow:'❄',rain:'│',confetti:'▪',bubbles:'○',stars:'✦',matrix:String(i%10)})[preset]||'';
  particle.style.left=`${(i*37+7)%100}%`;particle.style.top=`${(i*23+11)%100}%`;
  particle.style.animationDuration=`${duration+(i%5)*duration/10}s`;particle.style.animationDelay=`${-i*duration/count}s`;
  particle.style.setProperty('--fx-turn',`${i*41}deg`);root.append(particle);
 }return root;
}
export function applyInteractiveDesign(element,widget,doc,context={}){
 element.querySelectorAll(':scope > .interactive-fx, :scope > .interactive-animated-border').forEach(n=>n.remove());
 if(widget.enabledPropertyGroups?.['interactive-effects']===true)element.append(renderEffect(widget,doc,context));
 if(widget.enabledPropertyGroups?.['interactive-border']!==true||!['pulse','cycle','dash'].includes(widget.animatedBorder))return;
 const ns='http://www.w3.org/2000/svg',frame=doc.createElementNS(ns,'svg'),rect=doc.createElementNS(ns,'rect');
 frame.classList.add('interactive-animated-border');frame.dataset.animation=widget.animatedBorder;frame.dataset.paused=String(!context.runtime);
 frame.setAttribute('viewBox','0 0 100 100');frame.setAttribute('preserveAspectRatio','none');frame.setAttribute('aria-hidden','true');frame.style.pointerEvents='none';
 frame.style.setProperty('--fx-colour',colour(widget.animationColor,'#29c8b5'));frame.style.animationDuration=`${bounded(widget.animationDuration,4,1,60)}s`;
 for(const [key,value]of Object.entries({x:1,y:1,width:98,height:98,rx:Math.min(25,bounded(widget.radius,0,0,200)),fill:'none',stroke:'var(--fx-colour)','stroke-width':bounded(widget.animationWidth,2,1,12),'vector-effect':'non-scaling-stroke'}))rect.setAttribute(key,value);
 frame.append(rect);element.append(frame);
}
const clocks=new WeakMap();
export function digitalTime(model,date=new Date()){
 const zone=model.clockTimeZone||undefined;
 try{return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',...(model.clockSeconds===false?{}:{second:'2-digit'}),hourCycle:model.clock12h?'h12':'h23'}).format(date);}catch{return '—';}
}
export function renderDigitalClock(model,doc,{flip=false,runtime=false,now=()=>new Date()}={}){
 const root=doc.createElement('div');root.className=`interactive-digital-clock${flip?' interactive-flip-clock':''}`;root.dataset.paused=String(!runtime);root.setAttribute('role','timer');root.setAttribute('aria-live','off');
 root.style.color=colour(model.clockTextColor,'#e7edf2');root.style.setProperty('--clock-panel',colour(model.clockPanelColor,'#17242d'));
 root.style.fontSize=`${Math.max(8,Math.min(96,(Number(model.width)||320)/(model.clockSeconds===false?6:9)/(flip?1.05:.75),(Number(model.height)||100)/1.6))}px`;
 let previous='';
 const tick=()=>{const value=digitalTime(model,now());if(value===previous)return;const old=previous;previous=value;root.setAttribute('aria-label',value);
  if(root.children.length!==value.length){root.replaceChildren(...Array.from(value,()=>doc.createElement('span')));}
  Array.from(root.children).forEach((cell,i)=>{cell.textContent=value[i];cell.className=/\d/.test(value[i])?'clock-digit':'clock-separator';if(flip&&runtime&&old&&old[i]!==value[i]){cell.classList.remove('clock-flipping');void cell.offsetWidth;cell.classList.add('clock-flipping');}});
 };tick();clocks.set(root,tick);return root;
}
export function updateDigitalClocks(doc){for(const node of doc.querySelectorAll('.interactive-digital-clock'))clocks.get(node)?.();}
export function installInteractiveVisibility(doc){const update=()=>doc.documentElement.classList.toggle('interactive-document-hidden',doc.hidden);doc.addEventListener('visibilitychange',update);update();return()=>{doc.removeEventListener('visibilitychange',update);doc.documentElement.classList.remove('interactive-document-hidden');};}
