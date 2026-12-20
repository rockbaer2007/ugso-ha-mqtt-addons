import {catalogIndex,eligibleEntities} from './page-generator.js';
export const areaWidget=(w,kind)=>w.deviceKind==='thermostat'||['technic-temperature','heating-params','room-table','industrial-heating','industrial-weather'].includes(kind)||kind==='chart'&&w.chartMode==='weather';
export function areaEntities(data,{area='',query='',domains=[]}={}){
 const index=catalogIndex(data),areas=new Set(index.sources.areas.map(a=>a.id));
 const matches=e=>!area||(area==='__unassigned__'?!e.areaId:areas.has(area)&&e.areaId===area);
 return eligibleEntities(index).filter(e=>matches(e)&&(!domains.length||domains.includes(e.id.split('.')[0]))&&(e.name+' '+e.id).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
}
const words={
 de:{launch:'HA-Bereich auswählen',title:'Bereich und Entität auswählen',area:'HA-Bereich',all:'Alle Bereiche',none:'Ohne Bereich',search:'Entitäten suchen',apply:'Übernehmen',cancel:'Abbrechen',reload:'Neu lesen',loading:'Bereiche werden gelesen …',error:'Bereiche konnten nicht gelesen werden. Erneut versuchen.',empty:'Keine passenden Entitäten.',missing:'Bereich nicht mehr vorhanden',hint:'Entitätsbereich vor Gerätebereich. Deaktivierte, versteckte und Diagnose-Entitäten werden ausgelassen. Nur dieses Entitätsfeld wird geändert; bestehende Bindungen bleiben bis zur Übernahme erhalten. Die Bereichs-ID merkt nur den Auswahlfilter, keine automatische Runtime-Umschaltung.',limit:'Höchstens 200 Treffer; Suche verfeinern.'},
 en:{launch:'Select HA area',title:'Select area and entity',area:'HA area',all:'All areas',none:'Without area',search:'Search entities',apply:'Apply',cancel:'Cancel',reload:'Read again',loading:'Reading areas …',error:'Could not read areas. Retry.',empty:'No matching entities.',missing:'Area no longer exists',hint:'Entity area overrides device area. Disabled, hidden and diagnostic entities are omitted. Only this entity field changes; existing bindings remain until Apply. The area ID remembers the selection filter, not an automatic runtime switch.',limit:'At most 200 results; refine search.'},
 fr:{launch:'Choisir la zone HA',title:'Choisir la zone et l’entité',area:'Zone HA',all:'Toutes les zones',none:'Sans zone',search:'Rechercher les entités',apply:'Appliquer',cancel:'Annuler',reload:'Relire',loading:'Lecture des zones …',error:'Impossible de lire les zones. Réessayer.',empty:'Aucune entité correspondante.',missing:'Zone disparue',hint:'La zone de l’entité prime sur celle de l’appareil. Entités désactivées, masquées et de diagnostic exclues. Seul ce champ change ; les associations restent jusqu’à Appliquer. L’identifiant mémorise le filtre de sélection, sans basculement automatique dans le runtime.',limit:'200 résultats au maximum ; préciser la recherche.'}
};
export const areaText=(key,locale='de')=>(words[locale]||words.en)[key];
export function openAreaPicker({locale='de',area='',entity='',domains=[],apply}){
 const t=k=>areaText(k,locale),dialog=document.createElement('dialog');dialog.className='area-picker-dialog';dialog.dataset.widgetLocale=locale;
 const node=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el;};
 const title=node('h2',t('title'));dialog.setAttribute('aria-label',t('title'));dialog.append(title,node('p',t('hint')));
 const label=(text,el)=>{const l=node('label',text);el.setAttribute('aria-label',text);l.append(el);dialog.append(l);return el;};
 const select=label(t('area'),node('select')),search=label(t('search'),node('input'));search.type='search';search.maxLength=255;
 const status=node('p'),list=node('div');status.setAttribute('role','status');list.className='area-picker-results';dialog.append(status,list);
 const footer=node('footer');dialog.append(footer);let data=null,selected=entity,busy=false,controller;
 const button=(key,fn)=>{const b=node('button',t(key));b.type='button';b.onclick=fn;footer.append(b);return b;};
 const reload=button('reload',()=>void load()),cancel=button('cancel',()=>dialog.close()),save=button('apply',()=>{if(!busy&&data&&rows().some(e=>e.id===selected)){apply({area,entity:selected});dialog.close();}});
 const rows=()=>areaEntities(data||{}, {area,query:search.value,domains});
 function render(){
  list.replaceChildren();const entries=rows();save.disabled=busy||!data||!entries.slice(0,200).some(e=>e.id===selected);reload.disabled=busy;select.disabled=busy||!data;search.disabled=busy||!data;
  if(!data)return;
  status.textContent=entries.length>200?t('limit'):entries.length?String(entries.length):t('empty');
  for(const entry of entries.slice(0,200)){
   const row=node('button');row.type='button';row.className='area-picker-result';row.setAttribute('aria-pressed',String(selected===entry.id));row.append(node('strong',entry.name),node('small',entry.id),node('span',entry.state.state));
   row.onclick=()=>{selected=entry.id;render();};list.append(row);
  }
 }
 select.onchange=()=>{area=select.value;selected='';render();};search.oninput=render;
 async function load(){
  if(busy)return;busy=true;data=null;selected='';status.textContent=t('loading');render();controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch('api/page-sources',{cache:'no-store',signal:controller.signal});if(!response.ok)throw new Error();const result=await response.json();
   if(!Array.isArray(result.entities)||!Array.isArray(result.devices)||!Array.isArray(result.areas)||!Array.isArray(result.states))throw new Error();
   if(!dialog.open)return;data=result;select.replaceChildren();
   const options=[['',t('all')],['__unassigned__',t('none')],...catalogIndex(data).sources.areas.map(a=>[a.id,a.name])];
   if(area&&!options.some(([id])=>id===area))options.push([area,t('missing')+' ('+area+')']);
   for(const [id,text]of options){const option=node('option',text);option.value=id;select.append(option);}select.value=area;selected=entity;
  }catch{if(dialog.open)status.textContent=t('error');}finally{clearTimeout(timeout);busy=false;if(dialog.open)render();}
 }
 dialog.addEventListener('close',()=>{controller?.abort();dialog.remove();},{once:true});document.body.append(dialog);dialog.showModal();void load();return dialog;
}
