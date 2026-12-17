import {recipes,recipeText,recipeProject,recipeComparison,projectDiff} from './recipes.js';
import {createEntityPicker,loadEntityPage} from './entity-picker.js';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const button=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b;};
const field=(label,control)=>{const n=el('label',label);n.append(control);return n;};
const option=(select,value,text)=>{const n=el('option',text);n.value=value;select.append(n);};
const code=(title,value)=>{const area=el('textarea');area.readOnly=true;area.value=value;area.setAttribute('aria-label',title);return field(title,area);};
const definition=p=>p&&Object.fromEntries(Object.entries(p).filter(([key])=>!['protocol','running','problem'].includes(key)));
const slotText={de:{motion:'Bewegung',light:'Licht',power:'Leistung',helper:'Umschalter',input:'Eingang',output:'Ausgang',sensor:'Sensor'},en:{motion:'Motion',light:'Light',power:'Power',helper:'Toggle',input:'Input',output:'Output',sensor:'Sensor'},fr:{motion:'Mouvement',light:'Éclairage',power:'Puissance',helper:'Interrupteur',input:'Entrée',output:'Sortie',sensor:'Capteur'}};
function dialog(title,t){const d=el('dialog');d.className='project-library';d.dataset.userText='';d.setAttribute('aria-label',title);const header=el('header');header.append(el('h2',title),button(t.close,()=>d.close()));d.append(header);document.body.append(d);d.showModal();return d;}
async function json(url){const r=await fetch(url);if(!r.ok)throw Error('Request failed');return r.json();}

export function openRecipes({locale='de',projects,create,replace}) {
 const t=recipeText[locale]??recipeText.en,d=dialog(t.title,t),select=el('select'),name=el('input'),target=el('select'),mappingBox=el('div'),comparison=el('div'),message=el('p'),overwrite=el('input');
 const preview=code(t.preview,''),createButton=button(t.create,()=>{try{create(build());d.close();}catch{message.textContent=t.invalid;}});
 const updateButton=button(t.update,async()=>{updateButton.disabled=true;try{const p=projects().get(target.value);if(!p)throw Error();const draft=build();if(recipeComparison(p,draft).modified&&!overwrite.checked)throw Error();await replace(target.value,{...p,name:draft.name,source:draft.source,recipe:draft.recipe,autostart:false});d.close();}catch{refresh();message.textContent=t.conflict;}});
 overwrite.type='checkbox';name.maxLength=100;select.setAttribute('aria-label',t.choose);name.setAttribute('aria-label',t.name);target.setAttribute('aria-label',t.existing);
 for(const r of recipes)option(select,r.id,t[r.key]);
 let mapping={},pickers=[],devices=[];
 const current=()=>recipes.find(r=>r.id===select.value);
 const build=()=>recipeProject(current(),mapping,name.value,locale);
 const refresh=()=>{message.textContent='';let draft;try{draft=build();preview.lastChild.value=draft.source;createButton.disabled=false;}catch{preview.lastChild.value='';createButton.disabled=true;message.textContent=t.invalid;}
  comparison.replaceChildren();updateButton.disabled=!draft||!target.value;
  const project=projects().get(target.value);if(draft&&project){const c=recipeComparison(project,draft);comparison.append(code(t.base,c.base),code(t.local,c.local),code(t.next,c.next));if(c.modified){message.textContent=t.modified;updateButton.disabled=!overwrite.checked;}}
 };
 function draw(){pickers.forEach(p=>p.destroy());pickers=[];mapping={};overwrite.checked=false;const r=current();name.value=t[r.key];mappingBox.replaceChildren(el('p',t[r.key+'Info']));target.replaceChildren();option(target,'',t.copy);
  for(const [id,p] of projects())if(p.recipe?.id===r.id)option(target,id,p.name+' · v'+p.recipe.version);
  for(const [key,domains] of r.slots){const device=el('select');option(device,'',t.all);for(const v of devices)option(device,v.id,v.name);
   const picker=createEntityPicker({locale,expanded:false,load:async(search,opts)=>{
    const allowed=devices.find(v=>v.id===device.value)?.entities;
    if(!allowed)return loadEntityPage(search,{...opts,domains});
    const matches=[];let offset=0,result;
    do{result=await loadEntityPage(search,{signal:opts.signal,offset,domains});matches.push(...result.items.filter(v=>allowed.includes(v.entity_id)));offset+=result.items.length;}while(result.items.length&&offset<result.total);
    return {items:matches.slice(opts.offset,opts.offset+100),total:matches.length};
   },onSelect:item=>{mapping[key]=item.entity_id;refresh();},onClear:()=>{delete mapping[key];refresh();}});
   device.onchange=()=>{delete mapping[key];picker.setCurrent('');picker.refresh();refresh();};pickers.push(picker);void picker.refresh();const row=el('section'),label=(slotText[locale]??slotText.en)[key];row.append(field(label+' · '+t.device,device),field(label+' · '+t.entity,picker.root));mappingBox.append(row);
  }refresh();
 }
 target.onchange=()=>{const p=projects().get(target.value);overwrite.checked=false;if(p){mapping=structuredClone(p.recipe.mapping);name.value=p.name;current().slots.forEach(([key],i)=>pickers[i].setCurrent(mapping[key]??''));}refresh();};
 name.oninput=refresh;overwrite.onchange=refresh;select.onchange=draw;message.setAttribute('role','status');comparison.className='project-comparison';mappingBox.className='recipe-mapping';const actions=el('footer');actions.append(createButton,updateButton);
 d.append(el('p',t.safe),field(t.choose,select),field(t.existing,target),field(t.name,name),mappingBox,preview,el('p',t.check),field(t.overwrite,overwrite),message,comparison,actions);
 d.onclose=()=>{pickers.forEach(p=>p.destroy());d.remove();};draw();
 // Device selection narrows entity choices; recipes keep stable entity IDs.
 json('./api/rules-targets?kind=device').then(result=>{if(!d.isConnected)return;devices=result.items??[];for(const device of mappingBox.querySelectorAll('select'))for(const v of devices)option(device,v.id,v.name);}).catch(()=>{});
 return d;
}

export async function openProjectVersions({locale='de',projects,replace}) {
 const t=recipeText[locale]??recipeText.en,d=dialog(t.history,t),projectSelect=el('select'),versions=el('select'),body=el('div'),status=el('p'),restore=button(t.restore,async()=>{
  if(!selected||!window.confirm(t.confirm))return;restore.disabled=true;
  try{await replace(projectSelect.value,{...selected.project,autostart:false});d.close();}catch{status.textContent=t.conflict;restore.disabled=false;}
 });let selected,sequence=0;
 d.onclose=()=>{sequence++;d.remove();};
 projectSelect.setAttribute('aria-label',t.project);versions.setAttribute('aria-label',t.version);restore.disabled=true;status.setAttribute('role','status');body.className='project-comparison';
 d.append(el('p',t.scope),field(t.project,projectSelect),field(t.version,versions),status,body,restore);
 const show=async()=>{const request=++sequence;selected=undefined;restore.disabled=true;body.replaceChildren();try{const value=await json('./api/project-versions?'+new URLSearchParams({id:projectSelect.value,revision:versions.value}));if(request!==sequence||!d.isConnected)return;selected=value;const current=definition(projects().get(projectSelect.value));body.append(code(t.local,JSON.stringify(current??{},null,2)),code(t.preview,JSON.stringify(value.project,null,2)));status.textContent=projectDiff(current,value.project).join(', ');restore.disabled=false;}catch{if(request===sequence)status.textContent=t.failed;}};
 try{const result=await json('./api/project-versions');if(!d.isConnected)return d;const ids=new Map();for(const item of result.items)if(!ids.has(item.id))ids.set(item.id,item.name);
  for(const [id,name]of ids)option(projectSelect,id,name+(projects().has(id)?'':' · '+t.deleted));
  const list=()=>{versions.replaceChildren();for(const v of result.items.filter(v=>v.id===projectSelect.value))option(versions,String(v.revision),`${v.saved_at??''} · #${v.revision} · ${t[v.reason]??v.reason}`);void show();};
  projectSelect.onchange=list;versions.onchange=show;if(ids.size)list();else status.textContent=t.empty;
 }catch{status.textContent=t.failed;}
 return d;
}
