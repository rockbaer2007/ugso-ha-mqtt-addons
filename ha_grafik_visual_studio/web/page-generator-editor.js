import {catalogIndex,eligibleEntities,matchesSource,generatedType,planPages,buildGeneratedPages,SOURCE_KINDS} from './page-generator.js';
import {deviceLabel} from './device-locales.js';
const typeNames={'device-switch-tile':'Schalter','device-dimmer-tile':'Dimmer','device-color-tile':'Farbiges Licht','device-thermostat-tile':'Thermostat','device-value-tile':'Messwert','device-cover-tile':'Rollladen','device-fan-tile':'Ventilator','device-media-tile':'Mediaplayer','device-lock-tile':'Schloss','device-vacuum-tile':'Saugroboter','device-binary-tile':'Binärkontakt'};
const words={
 de:{launch:'Aus HA erzeugen',title:'Seiten aus Home Assistant',language:'Sprache',kind:'Quelle',areas:'Bereiche',floors:'Etagen',labels:'Labels',devices:'Geräte',sourceSearch:'Quellen suchen',entitySearch:'Entitäten suchen',domain:'Domäne',all:'Alle',diagnostic:'Diagnose und Konfiguration einschließen',hidden:'Versteckte Entitäten einschließen',prefix:'Namenspräfix (optional)',columns:'Editor-Spalten',reload:'Quellen neu lesen',add:'Seiten hinzufügen',cancel:'Abbrechen',include:'Suchtreffer auswählen',exclude:'Suchtreffer abwählen',preview:'Vorschau der neuen Seiten',entities:'Entitäten',pages:'Seiten',loading:'Quellen werden gelesen …',error:'Quellen konnten nicht gelesen werden. Bitte erneut versuchen.',limit:'Auswahl zu groß: höchstens 20 Quellen und 20 Seiten mit je 20 Kacheln. Bitte Auswahl oder Filter verkleinern.',empty:'Quelle und Entitäten auswählen. Leere Quellen erzeugen keine Seite.',truncated:'Liste begrenzt; Suche verfeinern.',hint:'Erzeugt neue Seiten als Entwurf. Bestehende Seiten bleiben erhalten. Kacheln starten mit Nur lesen. HA-Zuordnungen werden nicht verändert. Danach speichern oder Auto-Save verwenden.',rules:'Entitätsbereich hat Vorrang vor Gerätebereich. Labels von Entität, Gerät und wirksamem Bereich zählen gemeinsam. Deaktivierte Entitäten/Geräte bleiben ausgeschlossen. Fehlende Zustände werden ausgelassen; unknown/unavailable bleiben sichtbar. Mehrere Quellen können dieselbe Entität auf unterschiedlichen Seiten zeigen.',readonly:'Nur lesen',failure:'Seiten konnten nicht erstellt werden.'},
 en:{launch:'Generate from HA',title:'Pages from Home Assistant',language:'Language',kind:'Source',areas:'Areas',floors:'Floors',labels:'Labels',devices:'Devices',sourceSearch:'Search sources',entitySearch:'Search entities',domain:'Domain',all:'All',diagnostic:'Include diagnostics and configuration',hidden:'Include hidden entities',prefix:'Name prefix (optional)',columns:'Editor columns',reload:'Read sources again',add:'Add pages',cancel:'Cancel',include:'Select search results',exclude:'Deselect search results',preview:'New page preview',entities:'Entities',pages:'Pages',loading:'Reading sources …',error:'Could not read sources. Please retry.',limit:'Selection too large: at most 20 sources and 20 pages of 20 tiles each. Reduce the selection or filters.',empty:'Select a source and entities. Empty sources create no page.',truncated:'List limited; refine search.',hint:'Adds new pages as a draft. Existing pages are preserved. Tiles start read-only. HA assignments are unchanged. Save or use auto-save afterwards.',rules:'Entity area overrides device area. Labels from entity, device and effective area are combined. Disabled entities/devices are excluded. Missing states are skipped; unknown/unavailable remain visible. Different sources may show the same entity on separate pages.',readonly:'Read-only',failure:'Could not create pages.'},
 fr:{launch:'Générer depuis HA',title:'Pages depuis Home Assistant',language:'Langue',kind:'Source',areas:'Zones',floors:'Étages',labels:'Étiquettes',devices:'Appareils',sourceSearch:'Rechercher les sources',entitySearch:'Rechercher les entités',domain:'Domaine',all:'Tous',diagnostic:'Inclure diagnostic et configuration',hidden:'Inclure les entités masquées',prefix:'Préfixe de nom (facultatif)',columns:'Colonnes de l’éditeur',reload:'Relire les sources',add:'Ajouter les pages',cancel:'Annuler',include:'Sélectionner les résultats',exclude:'Désélectionner les résultats',preview:'Aperçu des nouvelles pages',entities:'Entités',pages:'Pages',loading:'Lecture des sources …',error:'Impossible de lire les sources. Réessayer.',limit:'Sélection trop grande : 20 sources et 20 pages de 20 tuiles maximum. Réduire la sélection ou les filtres.',empty:'Choisir une source et des entités. Une source vide ne crée aucune page.',truncated:'Liste limitée ; préciser la recherche.',hint:'Ajoute de nouvelles pages au brouillon. Pages existantes conservées. Tuiles initialement en lecture seule. Affectations HA inchangées. Enregistrer ensuite ou utiliser l’enregistrement automatique.',rules:'La zone de l’entité prime sur celle de l’appareil. Les étiquettes de l’entité, de l’appareil et de la zone effective sont combinées. Entités/appareils désactivés exclus. États absents ignorés ; unknown/unavailable restent visibles. Des sources différentes peuvent afficher la même entité sur plusieurs pages.',readonly:'Lecture seule',failure:'Impossible de créer les pages.'},
};
export const generatorText=(key,locale='de')=>(words[locale]||words.en)[key]||key;
words.de.searchHint='Die Suche filtert nur die Liste. Zum Ausschließen Checkbox oder Suchtreffer abwählen verwenden.';
words.en.searchHint='Search filters the list only. Use checkboxes or Deselect search results to exclude entities.';
words.fr.searchHint='La recherche filtre uniquement la liste. Utiliser les cases ou Désélectionner les résultats pour exclure des entités.';
export function openPageGenerator(api){
 const options={kind:'areas',sourceIds:[],excluded:[],diagnostic:false,hidden:false,domain:'',prefix:'',columns:3};
 let locale=Object.hasOwn(words,document.documentElement.lang)?document.documentElement.lang:'en',index=null,busy=false,error='',sourceSearch='',entitySearch='',controller=null;
 const dialog=document.createElement('dialog');dialog.className='page-generator-dialog';
 const node=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el;};
 const t=key=>generatorText(key,locale);
 const button=(parent,key,action)=>{const el=node('button',t(key));el.type='button';el.onclick=action;parent.append(el);return el;};
 const label=(parent,key,control)=>{const el=node('label',t(key));control.setAttribute('aria-label',t(key));el.append(control);parent.append(el);return control;};
 function input(parent,key,value,change,type='text'){
  const el=node('input');el.type=type;el.dataset.focusKey=key;
  if(type==='checkbox')el.checked=value;else el.value=value;
  if(type==='text'||type==='search')el.maxLength=key==='prefix'?100:255;
  if(type==='number'){el.min='1';el.max='6';el.step='1';}
  el.addEventListener(type==='checkbox'?'change':'input',()=>{change(type==='checkbox'?el.checked:el.value);render();});
  return label(parent,key,el);
 }
 function select(parent,key,value,values,change){
  const el=node('select');for(const [id,title] of values){const row=node('option',title);row.value=id;el.append(row);}el.value=value;
  el.onchange=()=>{change(el.value);render();};return label(parent,key,el);
 }
 async function reload(){
  if(busy)return;busy=true;index=null;error='';render();controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{const response=await fetch('api/page-sources',{cache:'no-store',signal:controller.signal});if(!response.ok)throw new Error();index=catalogIndex(await response.json());}
  catch{error='error';}finally{clearTimeout(timeout);busy=false;if(dialog.open)render();}
 }
 function render(){
  const active=document.activeElement,focus=dialog.contains(active)?active.dataset.focusKey:null,start=active?.selectionStart,end=active?.selectionEnd;
  dialog.replaceChildren();dialog.dataset.widgetLocale=locale;
  const header=node('header');header.append(node('h2',t('title')));select(header,'language',locale,Object.keys(words).map(id=>[id,id.toUpperCase()]),value=>locale=value);dialog.append(header);
  dialog.append(node('p',t('hint')));
  const controls=node('section');controls.className='generator-controls';
  select(controls,'kind',options.kind,SOURCE_KINDS.map(kind=>[kind,t(kind)]),value=>{options.kind=value;options.sourceIds=[];options.excluded=[];sourceSearch='';entitySearch='';});
  input(controls,'prefix',options.prefix,value=>options.prefix=value);
  input(controls,'columns',options.columns,value=>options.columns=Number(value),'number');
  input(controls,'diagnostic',options.diagnostic,value=>options.diagnostic=value,'checkbox');
  input(controls,'hidden',options.hidden,value=>options.hidden=value,'checkbox');
  const reloadButton=button(controls,'reload',reload);reloadButton.disabled=busy;dialog.append(controls);
  const body=node('section');body.className='generator-body';let plan=[];
  if(index){
   const sources=node('section');input(sources,'sourceSearch',sourceSearch,value=>sourceSearch=value,'search');
   const eligible=eligibleEntities(index,options),sourceRows=index.sources[options.kind].filter(s=>(s.name+' '+s.id).toLowerCase().includes(sourceSearch.toLowerCase()));
   const list=node('div');list.className='generator-list';
   for(const source of sourceRows.slice(0,200)){
    const count=eligible.filter(e=>matchesSource(e,options.kind,source.id)).length,check=node('input');check.type='checkbox';check.checked=options.sourceIds.includes(source.id);
    check.onchange=()=>{options.sourceIds=check.checked?[...options.sourceIds,source.id]:options.sourceIds.filter(id=>id!==source.id);render();};
    label(list,source.name+' ('+count+')',check);
   }
   if(sourceRows.length>200)list.append(node('p',t('truncated')));sources.append(list);body.append(sources);
   const entities=node('section');input(entities,'entitySearch',entitySearch,value=>entitySearch=value,'search');entities.append(node('p',t('searchHint')));
   const domains=[...new Set(index.entities.map(e=>e.id.split('.')[0]))].sort();
   select(entities,'domain',options.domain,[['',t('all')],...domains.map(d=>[d,d])],value=>options.domain=value);
   const matches=eligible.filter(e=>options.sourceIds.some(id=>matchesSource(e,options.kind,id))&&(e.name+' '+e.id).toLowerCase().includes(entitySearch.toLowerCase()));
   const actions=node('div');actions.className='generator-actions';
   button(actions,'include',()=>{const ids=new Set(matches.map(e=>e.id));options.excluded=options.excluded.filter(id=>!ids.has(id));render();});
   button(actions,'exclude',()=>{options.excluded=[...new Set([...options.excluded,...matches.map(e=>e.id)])];render();});entities.append(actions);
   const items=node('div');items.className='generator-list';
   for(const entity of matches.slice(0,1000)){
    const row=node('label'),check=node('input');check.type='checkbox';check.checked=!options.excluded.includes(entity.id);check.setAttribute('aria-label',entity.id);
    check.onchange=()=>{options.excluded=check.checked?options.excluded.filter(id=>id!==entity.id):[...options.excluded,entity.id];render();};
    const title=node('span',entity.name),id=node('code',entity.id),type=node('small',deviceLabel(typeNames[generatedType(entity)],locale)+' · '+t('readonly'));title.append(id,type);row.append(check,title);items.append(row);
   }
   if(matches.length>1000)items.append(node('p',t('truncated')));entities.append(items);body.append(entities);
   try{plan=options.sourceIds.length?planPages(index,options,api.pages()):[];}catch{error='limit';}
  }
  dialog.append(body);
  const preview=node('section');preview.className='generator-preview';preview.append(node('h3',t('preview')));
  if(busy)preview.append(node('p',t('loading')));
  else if(plan.length){preview.append(node('p',plan.length+' '+t('pages')+' · '+plan.reduce((sum,p)=>sum+p.entities.length,0)+' '+t('entities')));for(const page of plan)preview.append(node('p',page.name+' — '+page.entities.length+' '+t('entities')));}
  else preview.append(node('p',t('empty')));
  dialog.append(preview,node('p',t('rules')));
  const status=node('p',error?t(error):'');status.setAttribute('role','alert');dialog.append(status);
  const footer=node('footer');button(footer,'cancel',()=>dialog.close());
  const add=button(footer,'add',()=>{try{const current=planPages(index,options,api.pages());const pages=buildGeneratedPages(current,{...api,columns:options.columns});api.apply(pages);dialog.close();}catch{error='failure';render();}});
  add.disabled=busy||!plan.length||Boolean(error)||!Number.isInteger(options.columns)||options.columns<1||options.columns>6;
  dialog.append(footer);
  if(focus){const target=dialog.querySelector('[data-focus-key="'+focus+'"]');if(target){target.focus();try{target.setSelectionRange(start,end);}catch{/* Numeric controls have no selection range. */}}}
  // Limit errors are recomputed from the current selection on the next render.
  if(index&&!busy)error='';
 }
 render();document.body.append(dialog);dialog.addEventListener('close',()=>{controller?.abort();dialog.remove();},{once:true});dialog.showModal();void reload();return dialog;
}
