import {mountFlow} from './vendor/flow-editor.js';
import {categories,createBlock,pins,resolved} from './catalog.js';
import {connectionCandidate} from './connections.js';
import {arrangeBlocks,boundedPosition} from './flow-model.js';
import {yaml} from './core.js';
import {parseDocument} from './vendor/pro-yaml.js';
import {createEntityPicker} from './entity-picker.js';
import {templateDefinitions,compileTemplateGraph} from './template-graph.js';
import {templateText} from './template-locales.js';
import {translate} from './i18n.js';
import {renderTemplateOptions,optionMessages} from './template-options.js';

const $=id=>document.getElementById(id);
const locale=new URLSearchParams(location.search).get('lang')||'de', text=templateText(locale);
document.documentElement.lang=locale;
const defs=new Map(templateDefinitions(await (await fetch('./reference-blocks.json')).json()).map(d=>[d.type,d]));
const compact=matchMedia('(max-width: 900px)');
let manualPanels=false;
function responsivePanels(){if(!manualPanels){document.body.dataset.paletteHidden=String(compact.matches);document.body.dataset.propertiesHidden=String(compact.matches);}}
compact.addEventListener('change',responsivePanels);responsivePanels();
function togglePanel(side){manualPanels=true;const key=side+'Hidden';document.body.dataset[key]=String(document.body.dataset[key]!=='true');if(compact.matches&&document.body.dataset[key]==='false')document.body.dataset[side==='palette'?'propertiesHidden':'paletteHidden']='true';}
function showProperties(id){selected=id;document.body.dataset.propertiesHidden='false';if(compact.matches)document.body.dataset.paletteHidden='true';renderProperties();$('properties').hidden=false;$('template-code').hidden=true;}
let draft,selected,pending,reviewed,history=[],future=[],pickers=[];
const make=(tag,content,className)=>{const node=document.createElement(tag);if(content!==undefined)node.textContent=content;if(className)node.className=className;return node;};
const button=(caption,action,title)=>{const node=make('button',caption);node.type='button';if(title)node.title=title;node.onclick=()=>guard(action);return node;};
const report=(message,error=false)=>{$('status').textContent=String(message);$('status').dataset.error=String(error);};
function guard(action){try{Promise.resolve(action()).catch(e=>report(text.error+': '+e.message,true));}catch(e){report(text.error+': '+e.message,true);}}
function emit(){reviewed=undefined;document.dispatchEvent(new CustomEvent('template-change',{detail:structuredClone(draft)}));}
function checkpoint(){history.push(structuredClone(draft));if(history.length>60)history.shift();future=[];}
function change(action){checkpoint();action();emit();renderNodes();renderProperties();}
function field(caption,value,set,type='text',options){
 const label=make('label',caption),input=make(options?'select':type==='textarea'?'textarea':'input');
 if(!options&&type!=='textarea')input.type=type;
 if(options)for(const option of options){const item=make('option',option);item.value=option;input.append(item);}
 input.value=value??'';input.setAttribute('aria-label',caption);
 input.onchange=()=>guard(()=>set(type==='number'?Number(input.value):input.value));label.append(input);return label;
}
function parseConfig(){const doc=parseDocument($('entity-config').value);if(doc.errors.length)throw Error(doc.errors[0].message);const value=doc.toJS();if(!value||Array.isArray(value)||typeof value!=='object')throw Error('YAML mapping required');return value;}
function markGraphState(){draft.graphOutdated=draft.graphSource!==draft.config.state;if(draft.graphOutdated)report(text.graphStale);}
function syncConfig(){draft.config=parseConfig();markGraphState();emit();}
function setConfig(key,value){const config=parseConfig();if(value==='')delete config[key];else config[key]=value;draft.config=config;$('entity-config').value=yaml(config);markGraphState();emit();}
function renderCode(){
 const root=$('template-code');root.replaceChildren();
 root.append(make('p',text.fallback,'template-hint'));
 for(const [key,caption]of Object.entries({name:text.name,unique_id:text.unique,unit_of_measurement:text.unit,device_class:text.deviceClass,state_class:text.stateClass,icon:text.icon})){
  const control=field(caption,draft.config[key],v=>setConfig(key,v));
  if(key==='unique_id'&&draft.source?.key)control.querySelector('input').readOnly=true;
  if(key==='name'&&draft.source?.key&&!draft.config.unique_id)control.querySelector('input').readOnly=true;
  control.querySelector('input').oninput=control.querySelector('input').onchange;
  root.append(control);
 }
 const domain=field(text.kind,draft.domain,v=>{draft.domain=v;emit();},'text',['sensor','binary_sensor']);
 domain.querySelector('select').disabled=Boolean(draft.source?.key);root.append(domain);
 for(const [key,caption]of [['state',text.state],['availability',text.availability]]){const control=field(caption,draft.config[key],v=>setConfig(key,v),'textarea');control.querySelector('textarea').oninput=control.querySelector('textarea').onchange;root.append(control);}
 const automatic=make('label',text.autoAvailability),toggle=make('input');toggle.type='checkbox';toggle.checked=draft.autoAvailability===true;toggle.onchange=()=>{draft.autoAvailability=toggle.checked;emit();};automatic.prepend(toggle);root.append(automatic);
 const config=field(text.config,yaml(draft.config),syncConfig,'textarea');config.querySelector('textarea').id='entity-config';config.querySelector('textarea').oninput=()=>guard(syncConfig);root.append(config);
 if(Object.keys(draft.shared||{}).length){const shared=make('details');shared.append(make('summary',text.shared),make('pre',yaml(draft.shared)));root.append(shared);}
}
function renderProperties(){
 for(const picker of pickers)picker.destroy();pickers=[];
 const root=$('properties');root.replaceChildren();
 const block=draft?.plan.blocks.find(b=>b.id===selected);
 if(!block){root.append(make('p',text.noSelection),make('p',text.graphHelp));return;}
 const def=defs.get(block.type);root.append(make('h3',block.type));
 root.append(field(text.name,block.name,v=>change(()=>block.name=v)));
 for(const param of def.params||[]){
  const caption={oid:text.entity,attribute:text.attribute,type:text.type,mode:text.kind,value:text.value,expression:block.params.mode==='template'?text.state:text.expression,text:text.comment}[param.id]||param.id;
  if(param.type==='ENTITY'){
   const label=make('label',caption),picker=createEntityPicker({locale,current:block.params[param.id],onSelect:item=>change(()=>block.params[param.id]=item.entity_id),onClear:()=>change(()=>block.params[param.id]='')});
   label.append(picker.element||picker.root);root.append(label);pickers.push(picker);continue;
  }
  const type=resolved(param.type,block);
  const options=param.options||(type==='BOOL'?['false','true']:undefined);
  root.append(field(caption,String(block.params[param.id]??param.default??''),v=>change(()=>block.params[param.id]=type==='BOOL'?v==='true':['REAL','INT','TIME'].includes(type)?Number(v):v),param.id==='expression'?'textarea':['REAL','INT','TIME'].includes(type)?'number':'text',options));
 }
 if(def.extensible)root.append(field(text.inputs,pins(def,block,'inputs').length,v=>change(()=>{block.params.inputCount=Math.max(def.extensible.min,Math.min(def.extensible.max,v));draft.plan.links=draft.plan.links.filter(l=>l.to[0]!==block.id||pins(def,block,'inputs').some(p=>p.id===l.to[1]));}),'number'));
 for(const pin of pins(def,block,'inputs')){
  if(draft.plan.links.some(l=>l.to[0]===block.id&&l.to[1]===pin.id))continue;
  root.append(field(pin.id,block.params[pin.id]??pin.default,v=>change(()=>block.params[pin.id]=pin.type==='BOOL'?v==='true':['REAL','INT','TIME'].includes(pin.type)?Number(v):v),['REAL','INT','TIME'].includes(pin.type)?'number':'text',pin.type==='BOOL'?['false','true']:undefined));
 }
 root.append(button(text.remove,()=>change(()=>{draft.plan.blocks=draft.plan.blocks.filter(b=>b!==block);draft.plan.links=draft.plan.links.filter(l=>l.from[0]!==block.id&&l.to[0]!==block.id);selected=undefined;})));
}
function accent(def){return categories.find(c=>c[0]===def.category)?.[2]||'#398dff';}
function pin(block,spec,side){
 const node=make('button',spec.id,'pin '+(side==='outputs'?'out':''));node.type='button';
 Object.assign(node.dataset,{block:block.id,pin:spec.id,side});node.style.setProperty('--pin',spec.type==='BOOL'?'#24cc74':spec.type==='STRING'?'#ffce00':'#22caff');node.title=spec.type;
 node.onclick=()=>guard(()=>{if(side==='outputs'){pending={block:block.id,pin:spec.id,side};report(spec.id+' →');}else if(pending){const link=connectionCandidate(draft.plan,defs,pending,{block:block.id,pin:spec.id,side});change(()=>draft.plan.links.push(link));pending=undefined;}});
 return node;
}
function renderNodes(){
 if(!draft)return;
 const nodes=draft.plan.blocks.map(block=>{
  const def=defs.get(block.type);if(!def)throw Error('Unknown template block: '+block.type);
  const node=make('article',undefined,'block'+(block.id===selected?' selected':''));node.style.setProperty('--accent',accent(def));
  const header=make('header');header.append(make('strong',block.name),button('⚙',()=>showProperties(block.id)));node.append(header,make('div',block.type,'typename'));
  if(block.type==='STATE_IN')node.append(make('div',block.params.oid||text.entity,'entity'));
  if(block.type==='CONST')node.append(make('div',String(block.params.value),'entity'));
  const ins=pins(def,block,'inputs'),outs=pins(def,block,'outputs');
  for(let i=0;i<Math.max(ins.length,outs.length);i++){const row=make('div',undefined,'pinrow');if(ins[i])row.append(pin(block,ins[i],'inputs'));if(outs[i])row.append(pin(block,outs[i],'outputs'));node.append(row);}
  node.querySelectorAll('button').forEach(n=>n.classList.add('nodrag','nopan'));
  return{id:block.id,type:'logic',position:{x:block.x,y:block.y},selected:block.id===selected,dragHandle:'.block header',data:{element:node,accent:accent(def)}};
 });
 canvas.render({nodes,links:draft.plan.links,grid:true});
}
function add(type,position={x:100,y:100}){if(!defs.has(type))return;change(()=>{const block=createBlock(defs.get(type),position.x,position.y);draft.plan.blocks.push(block);selected=block.id;});}
function palette(){
 const query=$('search').value.toLowerCase(),root=$('palette');root.replaceChildren();
 for(const [category,name,color]of categories){
  const entries=[...defs.values()].filter(d=>d.category===category&&d.type.toLowerCase().includes(query));if(!entries.length)continue;
  const group=make('details');group.open=true;group.append(make('summary',translate(name,locale)));
  for(const def of entries){const control=button(def.type,()=>add(def.type,{x:80+(draft?.plan.blocks.length||0)%4*245,y:80+Math.floor((draft?.plan.blocks.length||0)/4)*200}));control.className='choice';control.style.setProperty('--accent',color);control.draggable=true;control.ondragstart=e=>e.dataTransfer.setData('text/plain',def.type);group.append(control);}
  root.append(group);
 }
}
function payload(){syncConfig();if(!draft.source)throw Error(text.destination);return {...draft.source,config:draft.config,domain:draft.domain,...(draft.shared===undefined?{}:{shared:draft.shared,sharedConfirmed:draft.sharedConfirmed===true})};}
async function refreshContext(){
 const response=await fetch('./api/ha-templates'),catalog=await response.json();if(!response.ok)throw Error(catalog.error);
 draft.writeEnabled=catalog.writeEnabled===true;saveButton.disabled=!draft.writeEnabled||draft.readOnly===true;
 const source=catalog.sources.find(s=>s.path===draft.source?.path),uid=draft.config.unique_id;
 const item=source?.items.find(i=>i.editor!=='package'&&i.domain===draft.domain&&(uid?i.config.unique_id===uid:i.key===draft.source?.key));
 if(item){draft.sharedEntities=item.sharedEntities;draft.sharedEditable=item.sharedEditable;draft.shared??=item.shared;}
}
async function showOptions(){
 syncConfig();await refreshContext();const labels=optionMessages[locale]||optionMessages.en;
 $('template-options-title').textContent=labels.title;
 renderTemplateOptions($('template-options-body'),draft,{locale,report,change:next=>{checkpoint();Object.assign(draft,next);$('entity-config').value=yaml(draft.config);markGraphState();emit();renderCode();}});
 $('template-options').showModal();
}
async function post(command,data){const response=await fetch('./api/ha-templates/'+command,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw Error(String(result.error||'').includes('File changed')?text.conflict:result.error||response.status);return result;}
async function review(){await refreshContext();const request=payload(),result=await post('review',request);reviewed={request,result};$('before').value=result.before;$('after').value=result.after;$('review').showModal();}
async function showYaml(){const result=await post('review',payload());$('yaml-preview-path').textContent=result.path||draft.source.path;$('yaml-preview-code').value=result.after;$('yaml-preview').showModal();}
async function save(){
 if(!reviewed)throw Error(text.notReviewed);
 const approved=reviewed;
 if(JSON.stringify(payload())!==JSON.stringify(approved.request))throw Error(text.notReviewed);
 await refreshContext();if(!draft.writeEnabled)throw Error(text.readonly);
 const result=await post('save',{...approved.request,reviewHash:approved.result.reviewHash});
 draft.source.revision=result.revision;
 if(!draft.source.key){const catalog=await (await fetch('./api/ha-templates')).json();const source=catalog.sources.find(s=>s.path===draft.source.path);draft.source.key=source?.items.find(i=>i.config.unique_id===draft.config.unique_id)?.key;}
 $('review').close();emit();document.dispatchEvent(new CustomEvent('template-saved',{detail:structuredClone(draft)}));report((result.reloaded?text.saved:result.warning)+(draft.graphOutdated?' · '+text.graphStale:''));
}
function apply(){syncConfig();if(draft.graphOutdated)throw Error(text.graphStale);const result=compileTemplateGraph(draft.plan,defs);change(()=>{draft.config.state=result.state;draft.graphSource=result.state;if(draft.autoAvailability&&result.availability)draft.config.availability=result.availability;});renderCode();report(text.ready);}
async function rebuildPlan(){
 const parsed=await post('parse',{template:String(draft.config.state??'')});
 if(parsed.converted)draft.plan={blocks:parsed.blocks,links:parsed.links};
 else {const code=createBlock(defs.get('JINJA'),60,150),output=createBlock(defs.get('TEMPLATE_OUT'),440,150);code.params.mode='template';code.params.expression=String(draft.config.state??'');draft.plan={blocks:[code,output],links:[{from:[code.id,'Q'],to:[output.id,'IN']}]};}
 draft.graphSource=draft.config.state;draft.graphOutdated=false;selected=undefined;
}
async function readGraph(){syncConfig();checkpoint();await rebuildPlan();emit();renderNodes();renderCode();renderProperties();report(text.ready);}
async function reloadSource(){
 const response=await fetch('./api/ha-templates'),catalog=await response.json();if(!response.ok)throw Error(catalog.error);
 const source=catalog.sources.find(s=>s.path===draft.source?.path),uid=draft.config.unique_id;
 const item=source?.items.find(i=>i.domain===draft.domain&&(uid?i.config.unique_id===uid:i.config.name===draft.config.name));
 if(!item)throw Error(text.sourceMissing);
 checkpoint();draft.config=item.config;draft.shared=item.shared;draft.sharedEntities=item.sharedEntities;draft.sharedEditable=item.sharedEditable;draft.sharedConfirmed=false;draft.source={path:source.path,key:item.key,revision:source.revision};await rebuildPlan();emit();renderNodes();renderCode();renderProperties();report(text.ready);
}
const canvas=mountFlow($('flow-root'),{
 validate:(a,b,index)=>connectionCandidate(draft.plan,defs,a,b,draft.plan.links[index]),
 connect:link=>change(()=>draft.plan.links.push(link)),report,
 reconnect:(index,link)=>change(()=>draft.plan.links[index]=link),
 select:id=>{selected=id;renderProperties();},properties:showProperties,
 dragStart:()=>checkpoint(),move:(id,position)=>{const b=draft.plan.blocks.find(b=>b.id===id);if(b){Object.assign(b,boundedPosition(position));emit();renderNodes();}},
 keyboardMove:(id,position)=>change(()=>Object.assign(draft.plan.blocks.find(b=>b.id===id),boundedPosition(position))),
 removeEdge:index=>change(()=>draft.plan.links.splice(index,1)),drop:(type,position)=>add(type,position),zoom:()=>{},
});
$('title').textContent=text.title;$('palette-title').textContent=text.palette;$('search').placeholder=text.palette;$('search').setAttribute('aria-label',text.palette);$('search').oninput=palette;
$('actions').append(button(text.saveDraft,()=>{syncConfig();document.dispatchEvent(new Event('template-save-draft'));report(text.draftSaved);}),button(text.apply,apply,text.applyHelp),button(text.preview,async()=>{syncConfig();report(text.result+': '+(await post('preview',{template:draft.config.state})).result);}),button(text.review,review),button(text.export,()=>{syncConfig();const blob=new Blob([yaml([{...draft.shared,[draft.domain]:[draft.config]}])+'\n'],{type:'text/yaml'}),url=URL.createObjectURL(blob),link=make('a');link.href=url;link.download=(String(draft.config.unique_id||'template').replace(/[^a-zA-Z0-9_-]/g,'_'))+'.yaml';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
$('planbar').append(button(text.palette,()=>togglePanel('palette')),button(text.properties,()=>togglePanel('properties')),button(text.readGraph,readGraph,text.readGraphHelp),button(text.reloadSource,reloadSource),button(text.undo,()=>{if(history.length){future.push(structuredClone(draft));draft=history.pop();emit();renderNodes();renderCode();renderProperties();}}),button(text.redo,()=>{if(future.length){history.push(structuredClone(draft));draft=future.pop();emit();renderNodes();renderCode();renderProperties();}}),button('−',()=>canvas.zoom(-.1)),button('+',()=>canvas.zoom(.1)),button(text.fit,()=>canvas.fit()),button(text.arrange,()=>change(()=>arrangeBlocks(draft.plan.blocks,draft.plan.links))));
$('right-tabs').append(button(text.properties,()=>{$('properties').hidden=false;$('template-code').hidden=true;}),button(text.code,()=>{$('properties').hidden=true;$('template-code').hidden=false;}));
const optionLabels=optionMessages[locale]||optionMessages.en;
$('planbar').prepend(button(optionLabels.title,showOptions));
$('template-options-actions').append(button(optionLabels.close,()=>{$('template-options').close();renderCode();}));
$('properties').hidden=true;$('review-title').textContent=text.review;$('before-label').prepend(text.before);$('after-label').prepend(text.after);
const saveButton=button(text.save,save);$('review-actions').append(button(text.cancel,()=>$('review').close()),saveButton);
$('actions').append(button(text.showYaml,showYaml,text.yamlHelp));
$('yaml-preview-title').textContent=text.showYaml;$('yaml-preview-hint').textContent=text.yamlHelp;$('yaml-preview-code').setAttribute('aria-label',text.showYaml);
$('yaml-preview-actions').append(button(text.close,()=>$('yaml-preview').close()));
document.addEventListener('template-load',async event=>{
 draft=structuredClone(event.detail);draft.plan??={blocks:[],links:[]};selected=undefined;history=[];future=[];
 try{await refreshContext();}catch{draft.writeEnabled=false;}
 const hadGraph=Boolean(draft.plan.blocks.length);
 draft.autoAvailability??=!draft.config.availability;
 saveButton.disabled=!draft.writeEnabled||draft.readOnly===true;saveButton.title=saveButton.disabled?text.readonly:'';
 if(!draft.plan.blocks.length){
  try { const parsed=await post('parse',{template:String(draft.config.state??'')});if(parsed.converted)draft.plan={blocks:parsed.blocks,links:parsed.links}; } catch {}
 }
 if(!draft.plan.blocks.length){
  const output=createBlock(defs.get('TEMPLATE_OUT'),440,150);draft.plan.blocks.push(output);
  const raw=typeof draft.config.state==='string'?draft.config.state.trim().match(/^\{\{([\s\S]*)\}\}$/):null;
  const code=createBlock(defs.get('JINJA'),60,150);code.params.expression=raw?raw[1].trim():String(draft.config.state??'');code.params.mode=raw?'expression':'template';draft.plan.blocks.unshift(code);draft.plan.links.push({from:[code.id,'Q'],to:[output.id,'IN']});
 }
 if(!hadGraph){draft.graphSource=draft.config.state;draft.graphOutdated=false;}else if(draft.graphSource===undefined)draft.graphOutdated=true;
 $('source-path').textContent=draft.source?.path||'';palette();renderNodes();renderCode();renderProperties();report(draft.graphOutdated?text.graphStale:text.ready);
});
document.documentElement.setAttribute('data-template-ready','');
window.frameElement?.dispatchEvent(new Event('template-ready'));
