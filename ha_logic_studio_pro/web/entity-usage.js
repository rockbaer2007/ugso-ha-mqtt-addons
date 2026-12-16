export const usageMessages={
 de:{title:'Entitätsverwendung',entity:'Entitäts-ID',search:'Suchen',close:'Schließen',empty:'Keine Fundstellen.',invalid:'Eine vollständige Entitäts-ID eingeben.',scope:'Durchsucht Studio-Projekte einschließlich ungespeicherter Änderungen. Textfundstellen können Kommentare enthalten. Dynamisch zusammengesetzte IDs und externe HA-Automationen/Dashboards werden nicht vollständig erfasst.',limit:'Maximal 500 Fundstellen. Suche eingrenzen.',open:'Fundstelle öffnen',count:'Fundstellen',line:'Zeile'},
 en:{title:'Entity usage',entity:'Entity ID',search:'Search',close:'Close',empty:'No matches.',invalid:'Enter a complete entity ID.',scope:'Searches Studio projects including unsaved edits. Text matches may include comments. Dynamically assembled IDs and external HA automations/dashboards are not fully covered.',limit:'Maximum 500 matches. Narrow the search.',open:'Open match',count:'matches',line:'Line'},
 fr:{title:'Utilisation des entités',entity:'Identifiant d’entité',search:'Rechercher',close:'Fermer',empty:'Aucun résultat.',invalid:'Saisir un identifiant d’entité complet.',scope:'Recherche dans les projets Studio, modifications non enregistrées comprises. Les occurrences textuelles peuvent être des commentaires. Les identifiants construits dynamiquement et les automatisations/tableaux de bord HA externes ne sont pas entièrement couverts.',limit:'500 résultats maximum. Affiner la recherche.',open:'Ouvrir le résultat',count:'résultats',line:'Ligne'},
};
export function findEntityUsage(projects,entity,limit=500){
 if(!Number.isInteger(limit)||limit<1||limit>500)throw Error('Invalid result limit');
 if(typeof entity!=='string'||!/^[a-z_]+\.[a-z0-9_]+$/.test(entity))throw Error('Invalid entity ID');
 const match=new RegExp('(?<![a-zA-Z0-9_.])'+entity.replace('.','\\.')+'(?![a-zA-Z0-9_.])','g');
 const hits=[];let truncated=false;
 const add=hit=>{if(hits.length<limit)hits.push(hit);else truncated=true;};
 for(const [projectId,p]of projects){
  const seen=new WeakSet();
  function walk(value,path,blockId,depth=0){
   if(depth>70||value==null)return;
   if(typeof value==='string'){
    value.split('\n').forEach((text,index)=>{match.lastIndex=0;if(match.test(text))add({projectId,projectName:p.name,type:p.type,path,line:index+1,blockId,preview:text.slice(0,320)});});return;
   }
   if(typeof value!=='object'||seen.has(value))return;seen.add(value);
   const nextBlock=typeof value.id==='string'&&typeof value.type==='string'?value.id:blockId;
   for(const [key,child]of Object.entries(value)){
    if(['x','y','width','height'].includes(key))continue;
    walk(child,path?path+'.'+key:key,nextBlock,depth+1);
   }
  }
  // Blockly's saved workspace is authoritative; generated source duplicates hits.
  if(p.workspace)walk(p.workspace,'workspace');
  else if(['javascript','typescript','yaml'].includes(p.type))walk(p.source??'','source');
  if(p.graph)walk(p.graph,'graph');
  if(p.fields)walk(p.fields,'fields');
 }
 return {hits,truncated};
}
const make=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
export function openEntityUsage({projects,locale='de',open,entities=[]}){
 const t=usageMessages[locale]??usageMessages.en,dialog=make('dialog');dialog.className='entity-usage-dialog';dialog.setAttribute('aria-label',t.title);
 const title=make('h2',t.title),scope=make('p',t.scope),form=make('form'),input=make('input'),label=make('label',t.entity),search=make('button',t.search),status=make('p'),results=make('div'),close=make('button',t.close);
 input.setAttribute('aria-label',t.entity);input.required=true;input.placeholder='sensor.example';input.autocomplete='off';label.append(input);search.type='submit';close.type='button';close.onclick=()=>dialog.close();status.setAttribute('role','status');results.className='entity-usage-results';form.append(label,search);
 form.onsubmit=event=>{event.preventDefault();results.replaceChildren();let found;try{found=findEntityUsage(projects(),input.value.trim());}catch{status.textContent=t.invalid;return;}
  status.textContent=found.hits.length?`${found.hits.length} ${t.count}${found.truncated?' · '+t.limit:''}`:t.empty;
  for(const hit of found.hits){const row=make('article'),button=make('button',`${hit.projectName} · ${hit.path==='source'?t.line+' '+hit.line:hit.path}`),preview=make('pre',hit.preview);button.type='button';button.title=t.open;button.onclick=()=>{dialog.close();open(hit);};row.append(button,preview);results.append(row);}
 };
 if(entities.length){const list=make('datalist');list.id='usage-entities';input.setAttribute('list',list.id);for(const id of entities.slice(0,10000)){const option=make('option');option.value=id;list.append(option);}dialog.append(list);}
 dialog.append(title,scope,form,status,results,close);document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();input.focus();return dialog;
}
