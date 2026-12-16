import {templateText} from './template-locales.js';
import {blockId} from './catalog.js';
import {helperDomains,defaults,packageIcon} from './package-model.js';
import {packageText} from './package-locales.js';
import {sensorPlatforms,sensorDefaults,packageKind} from './sensor-platforms.js';
let catalog={sources:[],packageDirectories:[]};
const make=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
const button=(text,action)=>{const node=make('button',text);node.type='button';node.onclick=action;return node;};
const folderIcon='<svg class="project-folder-icon" viewBox="0 0 24 24" aria-hidden="true"><path class="folder-closed" d="M3 5h7l2 2h9v12H3z"/><path class="folder-open" d="M3 19V5h7l2 2h7v3M3 19l3-9h16l-3 9z"/></svg>';
function treeFolder(caption,key,expanded){const group=make('details');group.dataset.templateFolder=key;group.open=expanded.get(key)??key!=='source:'+caption;const summary=make('summary');if(key.startsWith('source:')){group.dataset.templateSource='';const icon=make('span');icon.className='yaml-file-icon';icon.setAttribute('aria-hidden','true');summary.append(icon);}else summary.innerHTML=folderIcon;summary.append(make('span',caption));group.append(summary);return group;}
function iconButton(caption,path,action){const control=button('',event=>{event.preventDefault();event.stopPropagation();action();});control.title=caption;control.setAttribute('aria-label',caption);control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';return control;}
function treeRow(name,action,isActive,domain){const row=make('div');row.className='project-row';const control=button('',action);control.className='project-row-name';control.dataset.userText='';control.setAttribute('aria-current',String(isActive));control.title=name;const icon=make('span');if(domain){icon.innerHTML=packageIcon(domain);control.title=domain+' · '+name;}else{icon.className='project-type-icon template-type-icon';icon.setAttribute('aria-hidden','true');}control.append(icon,document.createTextNode(name));const actions=make('div');actions.className='project-row-actions';actions.append(iconButton(name,'M6 4h15v16H6v-4m0-8V4M2 12h13m-4-4 4 4-4 4',action));row.append(control,actions);return row;}
export async function refreshTemplateSources(){
 const response=await fetch('./api/ha-templates');const value=await response.json();if(!response.ok)throw Error(value.error||response.status);
 catalog=value;return catalog;
}
export function renderTemplateTree(root,projects,{locale,open,show,refresh,remove,query='',active}){
 const expanded=new Map([...root.querySelectorAll('details')].map(node=>[node.dataset.templateFolder,node.open]));
 const text=templateText(locale);root.replaceChildren();
 const group=treeFolder(packageText(locale).tree,'root',expanded);
 const actions=make('span');actions.className='project-row-actions';actions.append(iconButton(text.refresh,'M20 10a8 8 0 1 0 0 5M20 4v6h-6',refresh));group.firstElementChild.append(actions);
 const packages=treeFolder(text.packages,'packages',expanded);
 const drafts=treeFolder(text.drafts,'drafts',expanded);
 const used=new Set();
 for(const source of catalog.sources){
  const folder=treeFolder(source.path.split('/').at(-1),'source:'+source.path,expanded);if(!expanded.has('source:'+source.path))folder.open=false;
  for(const item of source.items){
   const existing=[...projects].find(([,p])=>p.type==='template'&&p.graph?.source?.path===source.path&&p.graph.source.key===item.key);
   const name=existing?.[1].name||item.name;if(query&&!name.toLowerCase().includes(query)&&!source.path.toLowerCase().includes(query))continue;
   if(existing)used.add(existing[0]);
   folder.append(treeRow(name,()=>existing?show(existing[0]):open(source,item),existing?.[0]===active,item.editor==='package'?packageKind(item.domain,item.config):undefined));
  }
  if(source.path.includes('/'))packages.append(folder);else group.append(folder);
 }
 for(const [id,p]of projects){if(p.type==='template'&&!used.has(id)){
  const row=treeRow(p.name,()=>show(id),id===active,p.graph?.editor==='package'?packageKind(p.graph.domain,p.graph.config):undefined);
  if(remove){const trash=iconButton(packageText(locale).deleteDraft+': '+p.name,'M9 3h6l1 2h5v2H3V5h5zm-4 6h14l-1 12H6z',()=>remove(id));trash.dataset.templateDraftDelete='';row.querySelector('.project-row-actions').prepend(trash);}
  drafts.append(row);
 }}
 if(packages.children.length>1)group.append(packages);
 if(drafts.children.length>1)group.append(drafts);
 if(!catalog.sources.length)group.append(make('p',text.noSources));
 root.append(group);
}
export async function chooseNewTemplate(locale){
 const text=templateText(locale),data=await refreshTemplateSources();
 return new Promise(resolve=>{
  const dialog=make('dialog');dialog.className='template-new-dialog';
  const form=make('form');form.method='dialog';form.append(make('h2',packageText(locale).new),make('p',text.configured));
  const name=make('input');name.required=true;name.value=text.newName;name.maxLength=100;
  const nameLabel=make('label',text.name);nameLabel.append(name);form.append(nameLabel);
  const select=make('select');select.required=true;select.setAttribute('aria-label',text.destination);
  for(const source of data.sources){if(source.kind==='helper'&&!source.sensorTarget)continue;const option=make('option',source.path);option.value=source.path;select.append(option);}
  for(const directory of data.packageDirectories){const option=make('option',text.newFile+' ('+directory+')');option.value='new:'+directory;select.append(option);}
  const label=make('label',text.destination);label.append(select);form.append(label);
  const file=make('input');file.value='templates.yaml';file.pattern='[A-Za-z0-9_-]+\\.yaml';file.required=true;file.setAttribute('aria-label',text.filename);
  const fileLabel=make('label',text.filename);fileLabel.append(file);form.append(fileLabel);
  const sync=()=>{fileLabel.hidden=!select.value.startsWith('new:');file.disabled=fileLabel.hidden;};select.onchange=sync;sync();
  const kind=make('select');for(const domain of ['sensor','binary_sensor',...helperDomains,...sensorPlatforms.map(p=>'sensor:'+p)]){const option=make('option',domain==='sensor'?text.sensor:domain==='binary_sensor'?text.binary:domain.startsWith('sensor:')?packageText(locale).platformNames[domain.slice(7)]:domain);option.value=domain;kind.append(option);}const kindLabel=make('label',text.kind);kindLabel.append(kind);form.append(kindLabel);
  const entry=make('input');entry.value='ugso_helper_'+blockId();entry.pattern='[a-z][a-z0-9_]*';entry.required=true;
  const entryLabel=make('label',packageText(locale).id);entryLabel.append(entry);form.append(entryLabel);
  const mqttType=make('select');for(const domain of ['sensor','binary_sensor','switch','button','number','select','text','light','cover','climate','fan','lock','event','image','siren','vacuum','water_heater','humidifier','date','datetime','time','notify','update','valve','alarm_control_panel','camera','device_tracker','lawn_mower','infrared']){const option=make('option',domain);option.value=domain;mqttType.append(option);}
  const mqttLabel=make('label',packageText(locale).mqttType);mqttLabel.append(mqttType);form.append(mqttLabel);
  const syncKind=()=>{const helper=helperDomains.includes(kind.value),platform=kind.value.startsWith('sensor:');entryLabel.hidden=!helper||kind.value==='mqtt';entry.disabled=entryLabel.hidden;mqttLabel.hidden=kind.value!=='mqtt';for(const option of select.options){const source=data.sources.find(s=>s.path===option.value);option.disabled=Boolean(source&&(platform?source.kind!=='package'&&!source.sensorTarget:helper?source.kind!=='package':source.kind==='helper'));}if(select.selectedOptions[0]?.disabled)select.value=[...select.options].find(o=>!o.disabled)?.value||'';sync();};kind.onchange=syncKind;syncKind();
  const actions=make('div');actions.className='project-details-actions';
  for(const [value,caption]of [['cancel',text.cancel],['create',text.create]]){const control=make('button',caption);control.value=value;control.formNoValidate=value==='cancel';if(value==='create')control.disabled=!select.options.length;actions.append(control);}form.append(actions);dialog.append(form);document.body.append(dialog);
  dialog.onclose=()=>{let result;
   if(dialog.returnValue==='create'){
    const source=data.sources.find(s=>s.path===select.value),path=source?.path||(select.value.slice(4)+'/'+file.value);
    result={name:name.value.trim(),type:'template',folder:'',graph:{source:{path,revision:source?.revision||'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'},domain:kind.value,config:{name:name.value.trim(),unique_id:'ugso_template_'+blockId(),state:'{{ 0 }}'},plan:{blocks:[],links:[]}}};
    if(helperDomains.includes(kind.value))Object.assign(result.graph,{editor:'package',entryId:entry.value,mqttDomain:kind.value==='mqtt'?mqttType.value:undefined,config:defaults(kind.value,name.value.trim(),blockId())});
    if(kind.value.startsWith('sensor:'))Object.assign(result.graph,{editor:'package',domain:'sensor',config:sensorDefaults(kind.value.slice(7),name.value.trim(),blockId())});
   }
   dialog.remove();resolve(result);
  };
  dialog.showModal();name.select();
 });
}
export function mountTemplateProject(panel,project,{locale,changed,saved,saveDraft}){
 const frame=make('iframe');frame.className='template-frame';frame.title=project.graph?.editor==='package'?packageText(locale).title:templateText(locale).title;frame.src=(project.graph?.editor==='package'?'./package-editor.html':'./template-editor.html')+'?lang='+encodeURIComponent(locale);
 let loaded=false;
 const load=async()=>{
  const doc=frame.contentDocument;
  if(loaded||!doc?.documentElement.hasAttribute('data-template-ready'))return;
  loaded=true;
  let permissions={writeEnabled:false,connected:false};
  try {permissions=await refreshTemplateSources();}catch {}
  doc.addEventListener('template-change',event=>{project.graph=structuredClone(event.detail);project.name=project.graph.config.name||project.name;changed();});
  doc.addEventListener('template-save-draft',()=>saveDraft());
  doc.addEventListener('template-saved',()=>{saveDraft();saved();});
  doc.dispatchEvent(new CustomEvent('template-load',{detail:{...structuredClone(project.graph),writeEnabled:permissions.writeEnabled===true,connected:permissions.connected===true}}));
 };
 frame.onload=load;frame.addEventListener('template-ready',load);
 panel.append(frame);
}
