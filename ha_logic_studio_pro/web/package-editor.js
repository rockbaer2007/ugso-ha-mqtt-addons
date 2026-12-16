import {yaml} from './core.js';
import {parseDocument} from './vendor/pro-yaml.js';
import {fields,packageIcon} from './package-model.js';
import {packageText} from './package-locales.js';
import {templateText} from './template-locales.js';
const locale=new URLSearchParams(location.search).get('lang')||'de',t=packageText(locale),common=templateText(locale),$=id=>document.getElementById(id);
document.documentElement.lang=locale;
let draft,reviewed,valid=true;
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
 const root=$('fields');root.replaceChildren();
 for(const [key,type]of Object.entries(fields[draft.domain]||{})){
  if(type==='schedule'){
   const day=make('fieldset');day.className='schedule-day';day.append(make('legend',t.labels[key]));
   for(const [index,slot]of (draft.config[key]||[]).entries()){
    const row=make('div');row.className='schedule-slot';
    for(const side of ['from','to']){const label=make('label',t[side]),input=make('input');input.type='text';input.placeholder='HH:MM:SS';input.value=slot[side]||'';input.setAttribute('aria-label',t.labels[key]+' '+t[side]+' '+(index+1));input.disabled=draft.readOnly===true;input.onchange=guard(()=>{requireValid();draft.config[key][index]={...draft.config[key][index],[side]:input.value};$('code').value=yaml(draft.config);emit();});label.append(input);row.append(label);}
    const remove=button(t.removeSlot,()=>{requireValid();draft.config[key].splice(index,1);$('code').value=yaml(draft.config);emit();renderFields();});remove.disabled=draft.readOnly===true;remove.setAttribute('aria-label',t.labels[key]+' '+t.removeSlot+' '+(index+1));row.append(remove);day.append(row);
   }
   const add=button(t.addSlot,()=>{requireValid();(draft.config[key]??=[]).push({from:'',to:''});$('code').value=yaml(draft.config);emit();renderFields();});add.disabled=draft.readOnly===true;day.append(add);root.append(day);continue;
  }
  const label=make('label',t.labels[key]||key),input=make(Array.isArray(type)||type==='boolean'?'select':['textarea','lines'].includes(type)?'textarea':'input');
  input.setAttribute('aria-label',t.labels[key]||key);
  if(input.tagName==='SELECT')for(const [value,caption]of [['',type==='boolean'?t.booleanDefault:'—'],...(type==='boolean'?[['true','true'],['false','false']]:type.map(v=>[v,v]))]){const option=make('option',caption);option.value=value;input.append(option);}
  else if(input.tagName==='INPUT')input.type=['number','integer'].includes(type)?'number':'text';
  if(type==='number')input.step='any';if(type==='integer')input.step='1';input.value=type==='lines'?(draft.config[key]||[]).join('\n'):draft.config[key]??'';
  if(type==='lines')input.placeholder=t.onePerLine;
  input.disabled=draft.readOnly===true||(key==='unique_id'&&Boolean(draft.source?.key))||(key==='name'&&draft.domain==='mqtt'&&Boolean(draft.source?.key)&&!draft.config.unique_id);
  input.onchange=guard(()=>{requireValid();if(type==='integer'&&input.value!==''&&!Number.isSafeInteger(Number(input.value)))throw Error(t.integerRequired);if(type==='lines')draft.config[key]=input.value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);else if(input.value==='')delete draft.config[key];else draft.config[key]=['number','integer'].includes(type)||key==='qos'?Number(input.value):type==='boolean'?input.value==='true':input.value;$('code').value=yaml(draft.config);emit();});
  label.append(input);root.append(label);
 }
}
function show(){
 $('title').innerHTML=packageIcon(draft.domain);$('title').append(document.createTextNode(t.title+' · '+draft.domain+(draft.mqttDomain?' / '+draft.mqttDomain:'')));
 $('path').textContent=draft.source.path+(draft.entryId?' · '+draft.entryId:'');$('code').value=yaml(draft.config);$('code').readOnly=draft.readOnly===true;renderFields();
 $('hint').textContent=t.hint+(draft.domain==='group'?' '+t.groupHint:draft.domain==='input_button'?' '+t.buttonHint:draft.domain==='schedule'?' '+t.scheduleHint:'');
 save.disabled=!draft.writeEnabled||draft.readOnly===true;
 report(draft.readOnly?common.unsupported:!draft.writeEnabled?common.readonly:common.ready);
}
async function catalogItem(){
 const response=await fetch('./api/ha-templates');const catalog=await response.json();if(!response.ok)throw Error(catalog.error);
 draft.writeEnabled=catalog.writeEnabled===true;save.disabled=!draft.writeEnabled||draft.readOnly===true;
 const source=catalog.sources.find(s=>s.path===draft.source.path);const item=source?.items.find(i=>i.editor==='package'&&i.domain===draft.domain&&(draft.domain==='mqtt'?(draft.config.unique_id?i.config.unique_id===draft.config.unique_id:i.key===draft.source.key):i.entryId===draft.entryId));return {source,item};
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
