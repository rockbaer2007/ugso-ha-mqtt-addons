import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {sensorPlatforms,sensorFields,filterFields,sensorDefaults,packageKind} from '../web/sensor-platforms.js';
import {packageIcon,packageIcons} from '../web/package-model.js';
import {packageText} from '../web/package-locales.js';
import {chooseNewTemplate} from '../web/template-studio.js';

test('six native sensor platforms have distinct icons, complete locales and native defaults',()=>{
 assert.equal(sensorPlatforms.length,6);assert.equal(new Set(Object.values(packageIcons)).size,18);
 for(const platform of sensorPlatforms){assert.equal(packageKind('sensor',{platform}),platform);assert.notEqual(packageIcon(platform),packageIcon('mqtt'));assert.equal(sensorDefaults(platform,'Example','id').platform,platform);}
 assert.equal(packageKind('sensor',{platform:'" onload="x'}),'sensor');assert.equal(packageIcon('sensor'),packageIcon('mqtt'));
 for(const locale of ['de','en','fr']){const t=packageText(locale);for(const platform of sensorPlatforms){assert.ok(t.platformNames[platform]);for(const field of Object.keys(sensorFields[platform]))assert.ok(t.labels[field],locale+':'+field);}for(const spec of Object.values(filterFields))for(const field of Object.keys(spec))assert.ok(t.labels[field]);}
});

test('platform creation uses only package or direct sensor-list destinations, retaining template choices',async()=>{
 const dom=new JSDOM('<body></body>'),old={document:globalThis.document,fetch:globalThis.fetch};globalThis.document=dom.window.document;
 globalThis.fetch=async()=>({ok:true,json:async()=>({sources:[{path:'template.yaml',kind:'list',items:[]},{path:'sensors.yaml',kind:'helper',sensorTarget:true,items:[]},{path:'packages/mixed.yaml',kind:'package',items:[]}],packageDirectories:['packages']})});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 try{for(const platform of sensorPlatforms){const pending=chooseNewTemplate('de');await new Promise(r=>setImmediate(r));const dialog=document.querySelector('dialog'),selects=dialog.querySelectorAll('select');selects[1].value='sensor:'+platform;selects[1].onchange();assert.equal(selects[0].options[0].disabled,true);assert.equal(selects[0].value,'sensors.yaml');dialog.returnValue='create';dialog.onclose();const value=await pending;assert.equal(value.graph.domain,'sensor');assert.equal(value.graph.editor,'package');assert.equal(value.graph.config.platform,platform);assert.equal(value.graph.entryId,undefined);}}
 finally{Object.assign(globalThis,old);dom.window.close();}
});

test('platform forms protect existing series identity, preserve structured durations and edit filter chains',async()=>{
 const html=await readFile(new URL('../web/package-editor.html',import.meta.url),'utf8'),dom=new JSDOM(html,{url:'http://localhost/package-editor.html?lang=de'});
 const names=['document','window','location','Event','CustomEvent','fetch'],old=Object.fromEntries(names.map(k=>[k,globalThis[k]]));for(const name of names.filter(k=>k!=='fetch'))globalThis[name]=dom.window[name];
 const calls=[];globalThis.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>({items:[],total:0})};};let changed;
 try{document.addEventListener('template-change',event=>changed=event.detail);await import('../web/package-editor.js?platforms='+Date.now());const load=config=>document.dispatchEvent(new CustomEvent('template-load',{detail:{editor:'package',source:{path:'packages/p.yaml',key:'existing'},domain:'sensor',config,writeEnabled:true}}));
 load({...sensorDefaults('integration','Energy','id'),max_sub_interval:{seconds:30}});
 assert.equal(document.querySelector('[aria-label="Name"]').disabled,true);assert.equal(document.querySelector('[aria-label="Unique-ID"]').disabled,true);assert.equal(document.querySelector('[aria-label="Einheitenpräfix"]').disabled,true);
 const interval=document.querySelector('[aria-label="Maximales Aktualisierungsintervall"]');interval.value='seconds: 15';await interval.onchange();assert.deepEqual(changed.config.max_sub_interval,{seconds:15});
 load({...sensorDefaults('history_stats','History','id'),state:['on','off']});const state=document.querySelector('[aria-label="Ausgewerteter Zustand (Text oder YAML-Liste)"]');state.value='"on"';await state.onchange();assert.equal(changed.config.state,'on');assert.equal(changed.config.start,'{{ today_at() }}');
 load({...sensorDefaults('filter','Filter','id'),filters:[{filter:'lowpass',time_constant:10,precision:2},{filter:'range',lower_bound:0,upper_bound:100}]});const constant=document.querySelector('[aria-label="1 Zeitkonstante"]');constant.value='5';await constant.onchange();assert.equal(changed.config.filters[0].time_constant,5);const up=[...document.querySelectorAll('button')].filter(b=>b.textContent==='Nach oben');await up[1].onclick();assert.equal(changed.config.filters[0].filter,'range');assert.equal(changed.config.filters[1].time_constant,5);
 load({...sensorDefaults('min_max','MinMax','id'),entity_ids:'sensor.a'});const list=document.querySelector('[aria-label="Quellentitäten (eine pro Zeile)"]');assert.equal(list.value,'sensor.a');list.value='sensor.a\nsensor.b';await list.onchange();assert.deepEqual(changed.config.entity_ids,['sensor.a','sensor.b']);
 assert.equal(calls.some(c=>c.options?.method==='POST'),false);
 }finally{Object.assign(globalThis,old);dom.window.close();}
});
