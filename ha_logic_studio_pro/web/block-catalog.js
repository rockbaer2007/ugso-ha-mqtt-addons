import {getBlockCatalog,renderCatalogImage,disposeCatalogRenderer} from './vendor/pro-blocks.js?v=0.1.148';

const messages={
 de:{title:'Bausteinübersicht',intro:'Alle verfügbaren Blocks A und Blocks JS nach Kategorien – mit aktuellem Bausteinbild und Funktionsbeschreibung.',mode:'Editor',category:'Kategorie',all:'Alle Kategorien',search:'Baustein suchen',placeholder:'Name, Funktion oder Baustein-ID …',reset:'Zurücksetzen',prev:'Zurück',next:'Weiter',languages:'Sprache',note:'Nachschlagewerk mit sicheren Beispieldaten. Es werden keine Projekte geändert, keine HA-Entitäten gelesen und keine Aktionen ausgeführt. Import-/Kompatibilitätsblöcke sind gesondert gruppiert. CallMeBot benötigt die passende Einrichtung.',empty:'Keine passenden Bausteine gefunden.',zoom:'Bild vergrößern',close:'Schließen',gear:'Zahnrad: Eingänge oder Zweige am Baustein anpassen.',value:'Liefert einen Wert.',statement:'Anweisung im Ablauf.',root:'Oberster Baustein / Auslöser.',imageError:'Das Bausteinbild konnte nicht erstellt werden.',error:'Die Übersicht konnte nicht geladen werden.',count:(from,to,total,all)=>`${from}–${to} von ${total} Treffern · ${all} Bausteine in diesem Editor`},
 en:{title:'Block catalog',intro:'All available Blocks A and Blocks JS by category, with current block images and function descriptions.',mode:'Editor',category:'Category',all:'All categories',search:'Find a block',placeholder:'Name, function or block ID …',reset:'Reset',prev:'Previous',next:'Next',languages:'Language',note:'Reference with safe example data. No projects are changed, HA entities read or actions executed. Import/compatibility blocks are grouped separately. CallMeBot requires its corresponding setup.',empty:'No matching blocks found.',zoom:'Enlarge image',close:'Close',gear:'Gear: configure the block’s inputs or branches.',value:'Provides a value.',statement:'Statement in a sequence.',root:'Top-level block / trigger.',imageError:'The block image could not be created.',error:'The catalog could not be loaded.',count:(from,to,total,all)=>`${from}–${to} of ${total} matches · ${all} blocks in this editor`},
 fr:{title:'Catalogue des blocs',intro:'Tous les blocs disponibles de Blocks A et Blocks JS par catégorie, avec leur image actuelle et une description de leur fonction.',mode:'Éditeur',category:'Catégorie',all:'Toutes les catégories',search:'Rechercher un bloc',placeholder:'Nom, fonction ou identifiant du bloc …',reset:'Réinitialiser',prev:'Précédent',next:'Suivant',languages:'Langue',note:'Référence avec exemples sans données privées. Aucun projet modifié, aucune entité HA lue ni action exécutée. Les blocs d’import/compatibilité sont regroupés séparément. CallMeBot nécessite sa configuration.',empty:'Aucun bloc correspondant.',zoom:'Agrandir l’image',close:'Fermer',gear:'Engrenage : configurer les entrées ou les branches du bloc.',value:'Fournit une valeur.',statement:'Instruction dans une séquence.',root:'Bloc principal / déclencheur.',imageError:'Impossible de créer l’image du bloc.',error:'Impossible de charger le catalogue.',count:(from,to,total,all)=>`${from}–${to} sur ${total} résultats · ${all} blocs dans cet éditeur`},
};
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
let locale=Object.hasOwn(messages,params.get('lang'))?params.get('lang'):'de',rows=[],page=0,revision=0;
const pageSize=24,urls=new Set();
const create=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
if(params.get('embedded')==='1')document.body.dataset.embedded='true';
function clearImages(){for(const url of urls)URL.revokeObjectURL(url);urls.clear();}
function labels(){
 const t=messages[locale];document.documentElement.lang=locale;document.title=t.title+' · Logic Studio Pro';
 for(const [id,key]of [['catalog-title','title'],['catalog-intro','intro'],['catalog-mode-label','mode'],['catalog-category-label','category'],['catalog-search-label','search'],['catalog-reset','reset'],['catalog-note','note'],['catalog-prev','prev'],['catalog-next','next'],['catalog-image-close','close']])$(id).textContent=t[key];
 $('catalog-search').placeholder=t.placeholder;$('catalog-languages').setAttribute('aria-label',t.languages);
 $('catalog-languages').replaceChildren(...['de','en','fr'].map(language=>{
  const control=create('button',language.toUpperCase());control.type='button';control.setAttribute('aria-pressed',String(locale===language));
  control.onclick=()=>{locale=language;params.set('lang',locale);history.replaceState(null,'','?'+params);labels();load();};return control;
 }));
}
function load(){
 try{
  $('catalog-error').hidden=true;rows=getBlockCatalog(locale,$('catalog-mode').value);page=0;
  $('catalog-category').replaceChildren(...['*',...new Set(rows.map(row=>row.category))].map(category=>{
   const option=create('option',category==='*'?messages[locale].all:category);option.value=category;return option;
  }));render();
 }catch(error){$('catalog-error').textContent=messages[locale].error+' '+error.message;$('catalog-error').hidden=false;$('block-catalog').dataset.rendering='false';}
}
async function render(){
 const token=++revision,t=messages[locale],mode=$('catalog-mode').value,query=$('catalog-search').value.trim().toLocaleLowerCase(),category=$('catalog-category').value;
 $('catalog-image-dialog').close();$('catalog-full-image').removeAttribute('src');clearImages();
 const filtered=rows.filter(row=>(category==='*'||row.category===category)&&`${row.label} ${row.type} ${row.description}`.toLocaleLowerCase().includes(query));
 page=Math.min(page,Math.max(0,Math.ceil(filtered.length/pageSize)-1));const from=page*pageSize,visible=filtered.slice(from,from+pageSize);
 $('catalog-count').textContent=t.count(filtered.length?from+1:0,from+visible.length,filtered.length,rows.length);
 $('catalog-prev').disabled=page===0;$('catalog-next').disabled=from+pageSize>=filtered.length;
 const results=$('catalog-results');results.replaceChildren();results.setAttribute('aria-busy','true');$('block-catalog').dataset.rendering='true';
 if(!visible.length)results.append(create('p',t.empty));
 const jobs=[];
 for(const [name,entries]of Object.entries(Object.groupBy(visible,row=>row.category))){
  const section=create('section');section.className='catalog-section';section.append(create('h2',name));
  const grid=create('div');grid.className='catalog-grid';section.append(grid);results.append(section);
  for(const entry of entries){
   const card=create('article');card.className='catalog-card';card.dataset.blockType=entry.type;
   card.append(create('h3',entry.label),create('code',entry.type));
   const zoom=create('button');zoom.type='button';zoom.className='catalog-image-button';zoom.setAttribute('aria-label',t.zoom+': '+entry.label);zoom.disabled=true;
   const image=create('img');image.alt=entry.label;image.hidden=true;zoom.append(image);card.append(zoom,create('p',entry.description));card.lastElementChild.className='catalog-description';
   const hint=create('p',t[entry.shape]+(entry.hasMutator?' '+t.gear:''));hint.className='catalog-hint';card.append(hint);grid.append(card);
   jobs.push(async()=>{
    try{
     const preview=renderCatalogImage($('catalog-render-host'),entry,locale,mode);
     const url=URL.createObjectURL(new Blob([preview.svg],{type:'image/svg+xml'}));urls.add(url);image.src=url;
     await image.decode();if(token!==revision)return;image.hidden=false;zoom.disabled=false;
     zoom.onclick=()=>{$('catalog-image-title').textContent=entry.label;const full=$('catalog-full-image');full.alt=entry.label;full.src=url;full.width=preview.width;full.height=preview.height;$('catalog-image-dialog').showModal();};
    }catch{const message=create('p',t.imageError);message.className='catalog-image-error';card.append(message);}
   });
  }
 }
 // Do not depend on animation frames: an embedded/background reference must finish too.
 for(const job of jobs){await new Promise(resolve=>setTimeout(resolve,0));if(token!==revision)return;await job();}
 if(token===revision){results.setAttribute('aria-busy','false');$('block-catalog').dataset.rendering='false';}
}
$('catalog-mode').onchange=load;
$('catalog-category').onchange=()=>{page=0;render();};
$('catalog-search').oninput=()=>{page=0;render();};
$('catalog-reset').onclick=()=>{$('catalog-search').value='';$('catalog-category').value='*';page=0;render();};
$('catalog-prev').onclick=()=>{page--;render();window.scrollTo(0,0);};
$('catalog-next').onclick=()=>{page++;render();window.scrollTo(0,0);};
$('catalog-image-close').onclick=()=>$('catalog-image-dialog').close();
window.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('catalog-image-dialog').open&&params.get('embedded')==='1')parent.postMessage({type:'logic-studio-catalog-close'},location.origin);});
window.addEventListener('pagehide',()=>{revision++;clearImages();disposeCatalogRenderer();});
labels();load();
