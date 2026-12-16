import {yaml} from './core.js';
import {parseDocument} from './vendor/pro-yaml.js';
import {fields,packageIcon} from './package-model.js';
import {packageText} from './package-locales.js';
import {templateText} from './template-locales.js';
import {sensorFields,filterFields,packageKind} from './sensor-platforms.js';
import {createEntityPicker,loadEntityPage} from './entity-picker.js';
const locale=new URLSearchParams(location.search).get('lang')||'de',t=packageText(locale),common=templateText(locale),$=id=>document.getElementById(id);
document.documentElement.lang=locale;
let draft,reviewed,valid=true,pickers=[];
const make=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
const report=(message,error=false)=>{$('status').textContent=message;$('status').dataset.error=String(error);};
const guard=action=>async()=>{try{await action();}catch(e){report(common.error+': '+e.message,true);}};
const button=(caption,action)=>{const node=make('button',caption);node.type='button';node.onclick=guard(action);return node;};
const emit=()=>{reviewed=undefined;document.dispatchEvent(new CustomEvent('template-change',{detail:structuredClone(draft)}));};
function parse(){const doc=parseDocument($('code').value);if(doc.errors.length)throw Error(doc.errors[0].message);const value=doc.toJS();if(!value||typeof value!=='object'||Array.isArray(value))throw Error(t.invalid);return value;}
function sync(){try{const config=parse();valid=true;if(JSON.stringify(config)!==JSON.stringify(draft.config)){draft.config=config;emit();}return true;}catch(error){valid=false;report(t.invalid+' '+error.message,true);return false;}}
function requireValid(){if(!sync())throw Error(t.invalid);}
function payload(){requireValid();return {...draft.source,editor:'package',domain:draft.domain,entryId:draft.entryId,mqttDomain:draft.mqttDomain,config:draft.config};}
async function post(command,data){const response=await fetch('./api/ha-templates/'+command,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw Error(result.error||response.status);return result;}
function renderFields(){
 for(const picker of pickers)picker.destroy();pickers=[];
 const root=$('fields');root.replaceChildren();
 const spec=draft.domain==='sensor'?sensorFields[draft.config.platform]:fields[draft.domain];
 for(const [key,type]of Object.entries(spec||{})){
  if(type==='filters'){
   const group=make('fieldset');group.className='schedule-day';group.disabled=draft.readOnly===true;group.append(make('legend',t.labels.filters));
   for(const [index,slot]of (draft.config.filters||[]).entries()){
    const row=make('fieldset');row.className='filter-entry';row.append(make('legend',String(index+1)+' · '+slot.filter));
    for(const [field,fieldType]of Object.entries(filterFields[slot.filter]||{})){
     const label=make('label',t.labels[field]||field),input=make(Array.isArray(fieldType)?'select':'input');
     if(Array.isArray(fieldType)){for(const value of ['',...fieldType]){const option=make('option',value||'—');option.value=value;input.append(option);}}else{input.type=['number','integer'].includes(fieldType)?'number':'text';if(input.type==='number')input.step=fieldType==='integer'?'1':'any';}
     input.setAttribute('aria-label',String(index+1)+' '+(t.labels[field]||field));input.value=typeof slot[field]==='object'?JSON.stringify(slot[field]):slot[field]??'';input.disabled=draft.readOnly===true;
     input.onchange=guard(()=>{requireValid();if(fieldType==='integer'&&input.value!==''&&!Number.isSafeInteger(Number(input.value)))throw Error(t.integerRequired);if(input.value==='')delete draft.config.filters[index][field];else draft.config.filters[index][field]=['integer','number'].includes(fieldType)?Number(input.value):fieldType==='duration'&&input.value.trim().startsWith('{')?JSON.parse(input.value):input.value;$('code').value=yaml(draft.config);emit();});label.append(input);row.append(label);
    }
    row.append(button(t.moveUp,()=>{requireValid();if(index){[draft.config.filters[index-1],draft.config.filters[index]]=[draft.config.filters[index],draft.config.filters[index-1]];$('code').value=yaml(draft.config);emit();renderFields();}}),button(t.removeFilter,()=>{requireValid();draft.config.filters.splice(index,1);$('code').value=yaml(draft.config);emit();renderFields();}));group.append(row);
   }
   const choice=make('select');choice.setAttribute('aria-label',t.addFilter);for(const value of Object.keys(filterFields)){const option=make('option',value);option.value=value;choice.append(option);}group.append(choice,button(t.addFilter,()=>{requireValid();(draft.config.filters??=[]).push({filter:choice.value});$('code').value=yaml(draft.config);emit();renderFields();}));root.append(group);continue;
  }
  if(type==='schedule'){
   const day=make('fieldset');day.className='schedule-day';day.append(make('legend',t.labels[key]));
   for(const [index,slot]of (draft.config[key]||[]).entries()){
    const row=make('div');row.className='schedule-slot';
    for(const side of ['from','to']){const label=make('label',t[side]),input=make('input');input.type='text';input.placeholder='HH:MM:SS';input.value=slot[side]||'';input.setAttribute('aria-label',t.labels[key]+' '+t[side]+' '+(index+1));input.disabled=draft.readOnly===true;input.onchange=guard(()=>{requireValid();draft.config[key][index]={...draft.config[key][index],[side]:input.value};$('code').value=yaml(draft.config);emit();});label.append(input);row.append(label);}
    const remove=button(t.removeSlot,()=>{requireValid();draft.config[key].splice(index,1);$('code').value=yaml(draft.config);emit();renderFields();});remove.disabled=draft.readOnly===true;remove.setAttribute('aria-label',t.labels[key]+' '+t.removeSlot+' '+(index+1));row.append(remove);day.append(row);
   }
   const add=button(t.addSlot,()=>{requireValid();(draft.config[key]??=[]).push({from:'',to:''});$('code').value=yaml(draft.config);emit();renderFields();});add.disabled=draft.readOnly===true;day.append(add);root.append(day);continue;
  }
  const label=make('label',t.labels[key]||key),input=make(Array.isArray(type)||type==='boolean'?'select':['textarea','lines','entity-list','duration','state-value'].includes(type)?'textarea':'input');
  input.setAttribute('aria-label',t.labels[key]||key);
  if(input.tagName==='SELECT')for(const [value,caption]of [['',type==='boolean'?t.booleanDefault:'—'],...(type==='boolean'?[['true','true'],['false','false']]:type.map(v=>[v,v]))]){const option=make('option',caption);option.value=value;input.append(option);}
  else if(input.tagName==='INPUT')input.type=['number','integer'].includes(type)?'number':'text';
  if(type==='number')input.step='any';if(type==='integer')input.step='1';input.value=['lines','entity-list'].includes(type)?(Array.isArray(draft.config[key])?draft.config[key]:draft.config[key]?[draft.config[key]]:[]).join('\n'):['duration','state-value'].includes(type)?draft.config[key]===undefined?'':typeof draft.config[key]==='object'?yaml(draft.config[key]):type==='state-value'?JSON.stringify(draft.config[key]):String(draft.config[key]):draft.config[key]??'';
  if(type==='lines')input.placeholder=t.onePerLine;
  input.disabled=draft.readOnly===true||(key==='unique_id'&&Boolean(draft.source?.key))||(key==='name'&&Boolean(draft.source?.key)&&(draft.domain==='sensor'||draft.domain==='mqtt'&&!draft.config.unique_id));
  if(draft.domain==='sensor'&&draft.source?.key&&['unit_prefix','unit_time','unit','device_class','state_class','state_characteristic'].includes(key))input.disabled=true;
  input.onchange=guard(()=>{requireValid();if(type==='integer'&&input.value!==''&&!Number.isSafeInteger(Number(input.value)))throw Error(t.integerRequired);if(['lines','entity-list'].includes(type))draft.config[key]=input.value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);else if(input.value==='')delete draft.config[key];else if(['duration','state-value'].includes(type)){const value=input.value,parsed=value.includes('{{')||value.includes('{%')?value:parseDocument(value);if(parsed?.errors?.length)throw Error(t.invalid);draft.config[key]=parsed?.toJS?parsed.toJS():parsed;}else draft.config[key]=['number','integer'].includes(type)||key==='qos'?Number(input.value):type==='boolean'?input.value==='true':input.value;$('code').value=yaml(draft.config);emit();});
  label.append(input);root.append(label);
  if(type==='entity'&&!draft.readOnly){const picker=createEntityPicker({locale,expanded:false,current:draft.config[key],load:(search,options)=>loadEntityPage(search,{...options,domains:draft.config.platform==='history_stats'?[]:draft.config.platform==='statistics'?['sensor','binary_sensor']:['sensor']}),onSelect:item=>{requireValid();draft.config[key]=item.entity_id;$('code').value=yaml(draft.config);emit();renderFields();},onClear:()=>{requireValid();delete draft.config[key];input.value='';$('code').value=yaml(draft.config);emit();}});pickers.push(picker);label.append(picker.root);void picker.refresh();}
  if(type==='entity-list'&&!draft.readOnly){const picker=createEntityPicker({locale,expanded:false,load:(search,options)=>loadEntityPage(search,{...options,domains:['sensor']}),onSelect:item=>{requireValid();const values=draft.config[key],list=Array.isArray(values)?values:values?[values]:[];draft.config[key]=[...new Set([...list,item.entity_id])];$('code').value=yaml(draft.config);emit();renderFields();}});pickers.push(picker);label.append(picker.root);void picker.refresh();}
 }
}
function show(){
 $('title').innerHTML=packageIcon(packageKind(draft.domain,draft.config));$('title').append(document.createTextNode(t.title+' · '+draft.domain+(draft.domain==='sensor'?' / '+draft.config.platform:draft.mqttDomain?' / '+draft.mqttDomain:'')));
 $('path').textContent=draft.source.path+(draft.entryId?' · '+draft.entryId:'');$('code').value=yaml(draft.config);$('code').readOnly=draft.readOnly===true;renderFields();
 $('hint').textContent=t.hint+(draft.domain==='group'?' '+t.groupHint:draft.domain==='input_button'?' '+t.buttonHint:draft.domain==='schedule'?' '+t.scheduleHint:'');
 if(draft.domain==='sensor')$('hint').textContent=t.platformHint;
 save.disabled=!draft.writeEnabled||draft.readOnly===true;
 report(draft.readOnly?common.unsupported:!draft.writeEnabled?common.readonly:common.ready);
}
async function catalogItem(){
 const response=await fetch('./api/ha-templates');const catalog=await response.json();if(!response.ok)throw Error(catalog.error);
 draft.writeEnabled=catalog.writeEnabled===true;save.disabled=!draft.writeEnabled||draft.readOnly===true;
 const source=catalog.sources.find(s=>s.path===draft.source.path);const item=source?.items.find(i=>i.editor==='package'&&i.domain===draft.domain&&(['mqtt','sensor'].includes(draft.domain)?(draft.config.unique_id?i.config.unique_id===draft.config.unique_id:i.key===draft.source.key):i.entryId===draft.entryId));return {source,item};
}
async function reloadSource(){const {source,item}=await catalogItem();if(!item)throw Error(common.sourceMissing);draft.config=item.config;draft.source={path:source.path,key:item.key,revision:source.revision};valid=true;emit();show();}
async function review(){const request=payload();await catalogItem();const result=await post('review',request);reviewed={...request,reviewHash:result.reviewHash};$('before').value=result.before;$('after').value=result.after;$('review').showModal();if(!draft.writeEnabled)report(common.readonly);}
const save=button(t.save,async()=>{
 if(!reviewed)throw Error(common.notReviewed);
 const request=structuredClone(reviewed),approved=JSON.stringify(Object.fromEntries(Object.entries(request).filter(([k])=>k!=='reviewHash'))),current=JSON.stringify(payload());
 if(current!==approved)throw Error(common.notReviewed);
 const result=await post('save',request);draft.source.revision=result.revision;
 const {source,item}=await catalogItem();if(item)draft.source={path:source.path,key:item.key,revision:source.revision};
 emit();document.dispatchEvent(new Event('template-saved'));$('review').close();report(result.restartRequired?t.restart:result.reloaded?t.saved:t.reload);
});
$('actions').append(button(common.saveDraft,()=>{requireValid();document.dispatchEvent(new Event('template-save-draft'));report(common.draftSaved);}),button(common.review,review),button(t.code,async()=>{const result=await post('review',payload());$('preview-code').value=result.after;$('preview').showModal();}),button(t.reloadSource,reloadSource));
$('hint').textContent=t.hint;$('identity').textContent=t.identity;$('form-title').textContent=t.form;$('yaml-title').textContent=t.yaml;$('code').setAttribute('aria-label',t.yaml);
$('review-title').textContent=common.review;$('before-label').prepend(common.before);$('after-label').prepend(common.after);$('review-actions').append(button(common.cancel,()=>$('review').close()),save);
$('preview-title').textContent=t.code;$('preview-actions').append(button(common.close,()=>$('preview').close()));
$('code').oninput=()=>{if(sync())renderFields();};
document.addEventListener('template-load',event=>{draft=structuredClone(event.detail);show();});
document.documentElement.setAttribute('data-template-ready','');window.frameElement?.dispatchEvent(new Event('template-ready'));
