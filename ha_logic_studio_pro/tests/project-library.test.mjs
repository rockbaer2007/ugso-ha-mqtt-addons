import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {parse} from 'yaml';
import {recipes,recipeText,recipeProject,recipeComparison,projectDiff} from '../web/recipes.js';
import {openRecipes,openProjectVersions} from '../web/project-library.js';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';

const mappings={ 'motion-light':{motion:'binary_sensor.motion',light:'light.test'},'power-helper':{power:'sensor.watts',helper:'input_boolean.test'},'switch-mirror':{input:'switch.in',output:'switch.out'},'startup-read':{sensor:'sensor.value'}};
test('all shipped recipes produce safe drafts with stable IDs and parseable YAML',()=>{
 for(const recipe of recipes)for(const locale of ['de','en','fr']){
  const project=recipeProject(recipe,mappings[recipe.id],recipeText[locale][recipe.key],locale);
  assert.equal(project.autostart,false);assert.equal(project.recipe.baseSource,project.source);
  assert.deepEqual(project.recipe.mapping,mappings[recipe.id]);
  if(recipe.type==='yaml'){const yaml=parse(project.source);assert.ok(yaml.triggers.length);assert.ok(yaml.actions.length);}
  else{assert.match(project.source,/await ha.waitForReady/);assert.doesNotMatch(project.source,/callAction|setState/);}
 }
});
test('recipe mapping rejects wrong domains, injection, empty names and self-loops',()=>{
 for(const invalid of ['sensor.x','light.x\nactions: []','light.X',''])assert.throws(()=>recipeProject(recipes[0],{motion:'binary_sensor.x',light:invalid},'Test'));
 assert.throws(()=>recipeProject(recipes[0],mappings['motion-light'],''));
 assert.throws(()=>recipeProject(recipes[2],{input:'switch.same',output:'switch.same'},'Loop'));
 assert.throws(()=>recipeProject({...recipes[0]},mappings['motion-light'],'Unknown'));
});
test('recipe comparison identifies local changes without modifying the project',()=>{
 const draft=recipeProject(recipes[0],mappings['motion-light'],'Test'),local=structuredClone(draft);
 local.source+='\n# local edit';const before=JSON.stringify(local);
 assert.equal(recipeComparison(local,draft).modified,true);assert.equal(recipeComparison(draft,draft).modified,false);
 assert.deepEqual(projectDiff(draft,local),['source']);assert.equal(JSON.stringify(local),before);
 assert.deepEqual(projectDiff(draft,{...draft,protocol:[],running:false,problem:false}),[]);
});
test('DE EN FR have complete library messages',()=>{
 for(const language of ['en','fr'])assert.deepEqual(Object.keys(recipeText[language]).sort(),Object.keys(recipeText.de).sort());
});

function dom(){const env=new JSDOM('<body></body>',{url:'http://localhost/'});globalThis.document=env.window.document;globalThis.window=env.window;env.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};env.window.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new env.window.Event('close'));};return env;}
test('recipe UI prevents incomplete import, shows local/base/new comparison and blocks unapproved overwrite',async()=>{
 const env=dom(),originalFetch=globalThis.fetch;globalThis.fetch=async()=>({ok:true,json:async()=>({items:[],total:0})});
 const p=recipeProject(recipes[0],mappings['motion-light'],'Existing');p.source+='\n# customized';let replaced=0;
 try{const d=openRecipes({projects:()=>new Map([['1',p]]),create:()=>assert.fail('Unexpected create'),replace:async()=>{replaced++;}});
  const find=text=>[...d.querySelectorAll('button')].find(b=>b.textContent===text);
  assert.equal(find(recipeText.de.create).disabled,true);
  const target=d.querySelector('select[aria-label="Vorhandenes Rezeptprojekt"]');target.value='1';target.dispatchEvent(new env.window.Event('change'));
  assert.equal(d.querySelectorAll('.project-comparison textarea').length,3);assert.equal(find(recipeText.de.update).disabled,true);
  const accept=d.querySelector('input[type=checkbox]');accept.checked=true;accept.dispatchEvent(new env.window.Event('change'));assert.equal(find(recipeText.de.update).disabled,false);
  await find(recipeText.de.update).onclick();assert.equal(replaced,1);assert.equal(d.isConnected,false);
 }finally{globalThis.fetch=originalFetch;env.window.close();}
});
test('history UI lists deleted projects, previews versions and restores only chosen project',async()=>{
 const env=dom(),originalFetch=globalThis.fetch;let restored;
 globalThis.fetch=async url=>({ok:true,json:async()=>url.includes('revision=')?{revision:2,project:{name:'Deleted example',type:'javascript',source:'ha.log(1)',autostart:true}}:{items:[{id:'4',name:'Deleted example',revision:2,reason:'deleted'}]}});
 env.window.confirm=()=>true;
 try{const d=await openProjectVersions({projects:()=>new Map(),replace:async(id,p)=>{restored={id,p};}});await new Promise(r=>setTimeout(r,0));
  assert.match(d.textContent,/Gelöscht/);assert.equal(d.querySelectorAll('textarea').length,2);
  const restore=[...d.querySelectorAll('button')].find(b=>b.textContent===recipeText.de.restore);await restore.onclick();
  assert.equal(restored.id,'4');assert.equal(restored.p.autostart,false);
 }finally{globalThis.fetch=originalFetch;env.window.close();}
});

const pro=await readFile(new URL('../web/pro.js',import.meta.url),'utf8');
const ast=ts.createSourceFile('pro.js',pro,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const replaceFunction=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='replaceLibraryProject').getText(ast);
test('restore rejects dirty/running/conflicting projects and changes only the chosen project on success',async()=>{
 for(const mode of ['dirty','running','conflict','runtime-offline','success']){
  const project={name:'Current',type:'javascript',source:'ha.log(2)',autostart:true,folder:''};
  const other={name:'Other',type:'yaml',source:'keep'};let shown=0,sent;
  const context=vm.createContext({structuredClone,projects:new Map([['1',project],['2',other]]),
   hasUnsavedChanges:()=>mode==='dirty',unsavedProjects:new Set(),flushProjects:async()=>{},projectRevision:3,pendingSave:undefined,runtimeRequest:false,
   projectFolders:new Map([['','Root']]),expertMode:false,checkpoints:new Map(),snapshot:p=>structuredClone(p),nextId:2,
   show:()=>shown++,fetch:async(url,request)=>request?(sent=JSON.parse(request.body),{ok:mode!=='conflict',json:async()=>({revision:4})}):{ok:mode!=='runtime-offline',json:async()=>({'1':{state:mode==='running'?'running':'stopped'}})}});
  vm.runInContext(replaceFunction,context);
  const replacement={...project,source:'ha.log(1)',protocol:['ignore']};
  if(mode==='success'){await context.replaceLibraryProject('1',replacement);assert.equal(context.projects.get('1').source,'ha.log(1)');assert.equal(context.projects.get('1').autostart,false);assert.equal(context.projects.get('2'),other);assert.equal(shown,1);assert.equal(sent.tree.projects[0][1].protocol,undefined);}
  else{await assert.rejects(context.replaceLibraryProject('1',replacement));assert.equal(context.projects.get('1'),project);assert.equal(shown,0);}
 }
});
