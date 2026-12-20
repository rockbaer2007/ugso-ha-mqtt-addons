import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EFFECTS,INTERACTIVE_THEMES,effectEnabled,digitalTime,withInteractiveDesign,interactiveDesignGroups} from '../web/interactive-design.js';
import {validateStyleValues,resolveProjectStyle} from '../web/project-styles.js';
import {interactiveVocabulary} from '../web/interactive-locales.js';
import '../web/widget-sets/core.js';
import '../web/widget-sets/basic2.js';
import {getWidgetSets,getWidgetDefinition} from '../web/widget-registry.js';

test('existing interactive widgets keep their defaults; only explicit groups enable effects',()=>{
 const original={type:'old',defaults:{state:0},propertyGroups:[{label:'Original',fields:[]}]},before=structuredClone(original);
 const adapted=withInteractiveDesign(original);assert.deepEqual(original,before);assert.equal(adapted.defaults,original.defaults);
 assert.deepEqual(adapted.propertyGroups.slice(-2).map(g=>g.defaultEnabled),[false,false]);
 const set=getWidgetSets().find(s=>s.id==='ha-grafik-basic2');assert.equal(set.widgets.length,16);
 for(const type of ['interactive-clock-digital','interactive-clock-flip','interactive-clock-segment','interactive-input','interactive-effects'])assert.equal(getWidgetDefinition(type).interactiveWidget,true);
});
test('effect gates accept true/on/1 and never treat off/unknown as true',()=>{
 for(const value of [true,1,'ON','true','1'])assert.equal(effectEnabled({effectEntityId:'sensor.test'},{'sensor.test':{state:value}}),true);
 for(const value of [false,0,'off','false','0','unknown','unavailable',undefined,''])assert.equal(effectEnabled({effectEntityId:'sensor.test'},{'sensor.test':{state:value}}),false);
 assert.equal(effectEnabled({effectEntityId:'sensor.absent'}),false);assert.equal(effectEnabled({}),true);
});
test('digital clocks handle midnight, seconds, time zones, 12h and invalid zones',()=>{
 const now=new Date('2026-12-19T23:59:58Z');
 assert.equal(digitalTime({clockTimeZone:'UTC'},now),'23:59:58');
 assert.equal(digitalTime({clockTimeZone:'Europe/Berlin'},now),'00:59:58');
 assert.equal(digitalTime({clockTimeZone:'UTC',clockSeconds:false},now),'23:59');
 assert.match(digitalTime({clockTimeZone:'UTC',clock12h:true},now),/^11:59:58 pm$/);
 assert.equal(digitalTime({clockTimeZone:'Invalid/Zone'},now),'—');
});
test('themes are valid independent templates; assignments and local exceptions retain data',()=>{
 const snapshot=structuredClone(INTERACTIVE_THEMES);assert.equal(Object.keys(snapshot).length,5);
 for(const [id,values]of Object.entries(INTERACTIVE_THEMES)){
  assert.deepEqual(validateStyleValues(values),values);
  const project={styleTemplates:{version:1,defaultId:id,templates:[{id,name:id,values}]}},widget={type:'text',entityId:'sensor.kept',width:200,textColor:'#123456',styleTemplate:{enabled:true,source:'project',overrides:{textColor:'#abcdef'}}};
  const result=resolveProjectStyle(project,widget);assert.equal(result.model.entityId,'sensor.kept');assert.equal(result.model.width,200);assert.equal(result.values.textColor,'#abcdef');
 }
 assert.deepEqual(INTERACTIVE_THEMES,snapshot);
});
test('new effects, borders and clock controls have complete translations and inert CSS',()=>{
 for(const group of interactiveDesignGroups)for(const text of [group.label,...group.fields.map(f=>f.label)])for(const locale of ['en','fr'])assert.ok(interactiveVocabulary.get(text)?.[locale],text);
 for(const effect of EFFECTS)for(const locale of ['en','fr'])assert.ok(interactiveVocabulary.get(effect)?.[locale],effect);
 const css=readFileSync(new URL('../web/interactive-design.css',import.meta.url),'utf8');
 assert.match(css,/prefers-reduced-motion/);assert.match(css,/interactive-document-hidden/);assert.match(css,/pointer-events:none/);
 const js=readFileSync(new URL('../web/interactive-design.js',import.meta.url),'utf8');assert.doesNotMatch(js,/setInterval|fetch\(|innerHTML/);
});
