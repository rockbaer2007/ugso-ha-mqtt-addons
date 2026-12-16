import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {fields,helperDomains,defaults,packageIcons,packageIcon} from '../web/package-model.js';
import {packageMessages} from '../web/package-locales.js';
import {refreshTemplateSources,renderTemplateTree,chooseNewTemplate} from '../web/template-studio.js';

test('all twelve package types have distinct icons, forms and translated field labels',()=>{
 assert.equal(helperDomains.length,12);assert.equal(new Set(Object.values(packageIcons)).size,12);
 for(const domain of helperDomains){assert.ok(fields[domain]);assert.ok(defaults(domain,'Example','id'));}
 for(const locale of ['de','en','fr'])for(const spec of Object.values(fields))for(const field of Object.keys(spec))assert.ok(packageMessages[locale].labels[field],locale+': '+field);
 assert.equal(defaults('input_boolean','Example','id').initial,undefined);
 assert.equal(defaults('input_number','Example','id').initial,undefined);
 assert.equal(packageIcon('" onload="alert(1)'),packageIcon('mqtt'));
});

test('package tree uses domain icons while templates keep their template icon',async()=>{
 const dom=new JSDOM('<nav id="root"></nav>');const old={document:globalThis.document,fetch:globalThis.fetch};
 globalThis.document=dom.window.document;globalThis.fetch=async()=>({ok:true,json:async()=>({sources:[{path:'packages/helpers.yaml',kind:'package',items:helperDomains.map(domain=>({key:domain,name:domain,domain,editor:'package'}))},{path:'template.yaml',kind:'list',items:[{key:'template',name:'Template'}]}],packageDirectories:['packages']})});
 try{await refreshTemplateSources();renderTemplateTree(document.getElementById('root'),new Map(),{locale:'de',open:()=>{},show:()=>{},refresh:()=>{}});assert.equal(document.querySelectorAll('.package-type-icon').length,12);assert.equal(document.querySelectorAll('.template-type-icon').length,1);}
 finally{Object.assign(globalThis,old);dom.window.close();}
});

test('new helpers can only target packages, not the template include list',async()=>{
 const dom=new JSDOM('<body></body>');const old={document:globalThis.document,fetch:globalThis.fetch};
 globalThis.document=dom.window.document;globalThis.fetch=async()=>({ok:true,json:async()=>({sources:[{path:'template.yaml',kind:'list',items:[]},{path:'packages/mixed.yaml',kind:'package',revision:'unit-revision',items:[]}],packageDirectories:['packages']})});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 try{const pending=chooseNewTemplate('de');await new Promise(r=>setImmediate(r));const dialog=document.querySelector('dialog'),selects=dialog.querySelectorAll('select'),kind=selects[1];kind.value='input_number';kind.onchange();assert.equal(selects[0].value,'packages/mixed.yaml');assert.equal(selects[0].options[0].disabled,true);dialog.returnValue='create';dialog.onclose();const draft=await pending;assert.equal(draft.graph.editor,'package');assert.equal(draft.graph.domain,'input_number');assert.equal(draft.graph.config.state,undefined);assert.equal(draft.graph.config.initial,undefined);assert.equal(draft.graph.source.path,'packages/mixed.yaml');}
 finally{Object.assign(globalThis,old);dom.window.close();}
});

test('only studio drafts expose deletion, with the correct project callback and no file writes',async()=>{
 const dom=new JSDOM('<nav id="root"></nav>');const old={document:globalThis.document,fetch:globalThis.fetch};let removed;
 globalThis.document=dom.window.document;globalThis.fetch=async()=>({ok:true,json:async()=>({sources:[{path:'template.yaml',kind:'list',items:[{key:'saved',name:'Saved'}]}],packageDirectories:[]})});
 try{await refreshTemplateSources();const projects=new Map([['1',{type:'template',name:'Draft',graph:{source:{path:'packages/new.yaml'},config:{}}}],['2',{type:'template',name:'Saved',graph:{source:{path:'template.yaml',key:'saved'}}}]]);renderTemplateTree(document.getElementById('root'),projects,{locale:'de',open:()=>{},show:()=>{},refresh:()=>{},remove:id=>removed=id});assert.equal(document.querySelectorAll('[data-template-draft-delete]').length,1);document.querySelector('[data-template-draft-delete]').click();assert.equal(removed,'1');assert.ok(document.querySelector('[data-template-source]'));for(const locale of ['de','en','fr'])assert.match(packageMessages[locale].confirmDeleteDraft,/\{name\}/);}
 finally{Object.assign(globalThis,old);dom.window.close();}
});

test('new helper forms preserve list strings, counter integers and schedule data without executing actions',async()=>{
 const html=await readFile(new URL('../web/package-editor.html',import.meta.url),'utf8'),dom=new JSDOM(html,{url:'http://localhost/package-editor.html?lang=de'});
 const names=['document','window','location','Event','CustomEvent','fetch'],old=Object.fromEntries(names.map(k=>[k,globalThis[k]]));for(const name of names.filter(k=>k!=='fetch'))globalThis[name]=dom.window[name];
 let changed,calls=0;globalThis.fetch=async()=>{calls++;throw Error('No action expected');};
 try{document.addEventListener('template-change',event=>changed=event.detail);await import('../web/package-editor.js?helpers='+Date.now());const load=(domain,config)=>document.dispatchEvent(new CustomEvent('template-load',{detail:{editor:'package',source:{path:'packages/helpers.yaml'},entryId:'test',domain,config,writeEnabled:true}}));
 load('input_select',{name:'Select',options:['on','off'],initial:'off'});const options=document.querySelector('[aria-label="Auswahloptionen (eine pro Zeile)"]');options.value='on\noff\n0';await options.onchange();assert.deepEqual(changed.config.options,['on','off','0']);assert.equal(changed.config.initial,'off');
 load('counter',{step:1,restore:true});const step=document.querySelector('[aria-label="Schrittweite"]');step.value='1.5';await step.onchange();assert.equal(document.getElementById('status').dataset.error,'true');assert.equal(document.getElementById('code').value.includes('1.5'),false);step.value='2';await step.onchange();assert.equal(changed.config.step,2);
 load('schedule',{name:'Plan',monday:[{from:'08:00:00',to:'12:00:00',data:{brightness:70}}]});const end=document.querySelector('[aria-label="Montag Bis 1"]');end.value='24:00';await end.onchange();assert.equal(changed.config.monday[0].to,'24:00');assert.deepEqual(changed.config.monday[0].data,{brightness:70});
 load('group',{entities:['input_boolean.test']});const entities=document.querySelector('[aria-label="Entitäten (eine pro Zeile)"]');entities.value='input_boolean.test\ninput_boolean.other';await entities.onchange();assert.equal(changed.config.entities.length,2);
 load('input_button',{name:'Press'});assert.equal(calls,0);assert.equal(document.querySelectorAll('#fields input').length,2);
 }finally{Object.assign(globalThis,old);dom.window.close();}
});

test('package editor reviews and saves exact form changes; invalid YAML keeps last valid draft',async()=>{
 const html=await readFile(new URL('../web/package-editor.html',import.meta.url),'utf8');const dom=new JSDOM(html,{url:'http://localhost/package-editor.html?lang=de'});
 const names=['document','window','location','Event','CustomEvent','fetch'],old=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
 for(const name of names.filter(k=>k!=='fetch'))globalThis[name]=dom.window[name];
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const requests=[];let changed,writeEnabled=true;
 globalThis.fetch=async(url,options)=>{if(options){const data=JSON.parse(options.body);requests.push([url,data]);return {ok:true,json:async()=>url.endsWith('review')?{before:'before',after:'after',reviewHash:'approved'}:{saved:true,reloaded:true,revision:'next'}};}return {ok:true,json:async()=>({writeEnabled,sources:[{path:'packages/helpers.yaml',revision:'next',items:[{editor:'package',domain:'input_number',entryId:'power',key:'key',config:{name:'Power',min:0,max:20.5}}]}]})};};
 try{
  document.addEventListener('template-change',event=>changed=event.detail);
  await import('../web/package-editor.js?test='+Date.now());
  document.dispatchEvent(new CustomEvent('template-load',{detail:{editor:'package',source:{path:'packages/helpers.yaml',key:'key',revision:'before'},entryId:'power',domain:'input_number',config:{name:'Power',min:0,max:10},writeEnabled:true}}));
  const max=document.querySelector('[aria-label="Maximum"]');max.value='20.5';await max.onchange();assert.equal(changed.config.max,20.5);
  await [...document.querySelectorAll('#actions button')].find(b=>b.textContent==='Änderungen prüfen').onclick();
  await [...document.querySelectorAll('#review-actions button')].find(b=>b.textContent==='In HA speichern').onclick();
  assert.ok(requests.find(([url,data])=>url.endsWith('/save')&&data.config.max===20.5&&data.reviewHash==='approved'));
  writeEnabled=false;
  await [...document.querySelectorAll('#actions button')].find(b=>b.textContent==='Änderungen prüfen').onclick();
  assert.equal([...document.querySelectorAll('#review-actions button')].find(b=>b.textContent==='In HA speichern').disabled,true);
  assert.equal(document.getElementById('status').textContent.includes('Templates bearbeiten'),true);
  document.getElementById('code').value='max: [';document.getElementById('code').oninput();assert.equal(changed.config.max,20.5);assert.equal(document.getElementById('status').dataset.error,'true');
 }finally{Object.assign(globalThis,old);dom.window.close();}
});
