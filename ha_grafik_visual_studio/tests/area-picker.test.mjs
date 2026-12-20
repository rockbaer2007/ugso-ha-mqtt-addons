import test from 'node:test';
import assert from 'node:assert/strict';
import {areaEntities,areaWidget,areaText} from '../web/area-picker.js';
const data={areas:[{area_id:'house',name:'Haus'},{area_id:'garden',name:'Garten'}],devices:[{id:'dev',area_id:'house'},{id:'disabled',area_id:'house',disabled_by:'user'}],entities:[
 {entity_id:'climate.device',device_id:'dev'}, {entity_id:'sensor.override',device_id:'dev',area_id:'garden'},
 {entity_id:'weather.forecast'}, {entity_id:'sensor.hidden',area_id:'house',hidden_by:'user'},
 {entity_id:'sensor.diag',area_id:'house',entity_category:'diagnostic'}, {entity_id:'sensor.disabled',area_id:'house',disabled_by:'user'},
 {entity_id:'sensor.device_disabled',device_id:'disabled'}, {entity_id:'sensor.missing',area_id:'house'},
 {entity_id:'sensor.unavailable',area_id:'house'},
],states:['climate.device','sensor.override','weather.forecast','sensor.hidden','sensor.diag','sensor.disabled','sensor.device_disabled','sensor.unavailable'].map(entity_id=>({entity_id,state:'unavailable',attributes:{friendly_name:entity_id}}))};
test('area lookup uses entity override before device fallback and excludes disabled hidden diagnostic/missing states',()=>{
 const before=JSON.stringify(data);assert.deepEqual(areaEntities(data,{area:'house'}).map(e=>e.id),['climate.device','sensor.unavailable']);
 assert.deepEqual(areaEntities(data,{area:'garden'}).map(e=>e.id),['sensor.override']);assert.equal(JSON.stringify(data),before);
});
test('unassigned weather, domain filter, search and removed area do not choose a fallback',()=>{
 assert.deepEqual(areaEntities(data,{area:'__unassigned__'}).map(e=>e.id),['weather.forecast']);
 assert.deepEqual(areaEntities(data,{domains:['climate']}).map(e=>e.id),['climate.device']);
 assert.deepEqual(areaEntities(data,{query:'OVERRIDE'}).map(e=>e.id),['sensor.override']);assert.deepEqual(areaEntities(data,{area:'gone'}),[]);
 assert.deepEqual(areaEntities({},{}),[]);
});
test('weather/heating eligibility excludes unrelated widgets and leaves Industrial geometry alone',()=>{
 for(const kind of ['technic-temperature','heating-params','room-table','industrial-heating','industrial-weather'])assert.equal(areaWidget({},kind),true);
 assert.equal(areaWidget({deviceKind:'thermostat'},'device'),true);assert.equal(areaWidget({chartMode:'weather'},'chart'),true);
 assert.equal(areaWidget({},'chart'),false);assert.equal(areaWidget({deviceKind:'media'},'device'),false);
});
test('all area picker interface strings are complete DE EN FR',()=>{
 for(const language of ['de','en','fr'])for(const key of ['launch','title','area','all','none','search','apply','cancel','reload','loading','error','empty','missing','hint','limit'])assert.ok(areaText(key,language));
 assert.equal(areaText('launch','fr'),'Choisir la zone HA');
});
