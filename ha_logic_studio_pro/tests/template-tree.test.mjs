import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {refreshTemplateSources,renderTemplateTree,chooseNewTemplate} from '../web/template-studio.js';

test('template navigation distinguishes YAML files from folders and keeps compact actions',async()=>{
 const dom=new JSDOM('<nav id="tree" class="project-tree"></nav>');
 const oldDocument=globalThis.document,oldFetch=globalThis.fetch;globalThis.document=dom.window.document;
 globalThis.fetch=async()=>({ok:true,json:async()=>({sources:[{path:'template.yaml',items:[{key:'0:sensor:0',name:'Power',domain:'sensor',config:{}}]},{path:'packages/existing.yaml',items:[]}],packageDirectories:['packages']})});
 try{
  await refreshTemplateSources();const root=document.getElementById('tree'),projects=new Map();let opened;
  const options={locale:'de',open:(source,item)=>opened=[source.path,item.key],show:()=>{},refresh:()=>{}};
  renderTemplateTree(root,projects,options);
  assert.equal(root.querySelectorAll('.project-row').length,1);
  assert.equal(root.querySelectorAll('.project-folder-icon').length,2);
  assert.equal(root.querySelectorAll('[data-template-source] > summary .yaml-file-icon').length,2);
  const row=root.querySelector('.project-row');assert.equal(row.querySelectorAll(':scope>.project-row-name').length,1);
  assert.ok(row.querySelector('.project-row-actions button svg'));
  row.querySelector('button').click();assert.deepEqual(opened,['template.yaml','0:sensor:0']);
  const folder=root.querySelector('[data-template-folder="source:template.yaml"]');folder.open=true;
  renderTemplateTree(root,projects,options);
  assert.equal(root.querySelector('[data-template-folder="source:template.yaml"]').open,true);
 }finally{globalThis.document=oldDocument;globalThis.fetch=oldFetch;dom.window.close();}
});
test('new templates work on HTTP without crypto.randomUUID',async()=>{
 const dom=new JSDOM('<body></body>');
 const oldDocument=globalThis.document,oldFetch=globalThis.fetch,descriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto'),original=globalThis.crypto;
 globalThis.document=dom.window.document;
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues:array=>original.getRandomValues(array)}});
 globalThis.fetch=async()=>({ok:true,json:async()=>({sources:[{path:'template.yaml',revision:'unit-revision',items:[]}],packageDirectories:[]})});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 try{
  const pending=chooseNewTemplate('de');await new Promise(resolve=>setImmediate(resolve));
  const dialog=document.querySelector('dialog');assert.ok(dialog);
  assert.equal(dialog.querySelector('select').getAttribute('aria-label'),'Zieldatei');
  dialog.returnValue='create';dialog.onclose();const draft=await pending;
  assert.match(draft.graph.config.unique_id,/^ugso_template_b[a-f0-9]+$/);
  assert.equal(draft.graph.source.path,'template.yaml');
 }finally{globalThis.document=oldDocument;globalThis.fetch=oldFetch;Object.defineProperty(globalThis,'crypto',descriptor);dom.window.close();}
});
