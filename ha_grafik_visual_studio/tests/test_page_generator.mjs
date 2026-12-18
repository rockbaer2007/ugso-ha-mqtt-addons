import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogIndex,matchesSource,eligibleEntities,generatedType,planPages,buildGeneratedPages} from '../web/page-generator.js';
import {pageLayout} from '../web/page-layout.js';
const fixture=()=>({
 areas:[{area_id:'house',name:'House',floor_id:'ground',labels:['area-label']},{area_id:'garden',name:'Garden',floor_id:'outside'}],
 floors:[{floor_id:'ground',name:'Ground'},{floor_id:'outside',name:'Outside'}],
 labels:[{label_id:'device-label',name:'Device label'},{label_id:'area-label',name:'Area label'},{label_id:'own',name:'Own'}],
 devices:[{id:'dev',name:'Panel',area_id:'house',labels:['device-label']}],
 entities:[{entity_id:'switch.pump',device_id:'dev'},{entity_id:'sensor.override',device_id:'dev',area_id:'garden',labels:['own']},{entity_id:'sensor.disabled',device_id:'dev',disabled_by:'user'},{entity_id:'sensor.hidden',device_id:'dev',hidden_by:'user'},{entity_id:'sensor.diag',device_id:'dev',entity_category:'diagnostic'},{entity_id:'sensor.missing',device_id:'dev'},{entity_id:'sensor.offline',device_id:'dev'}],
 states:['switch.pump','sensor.override','sensor.disabled','sensor.hidden','sensor.diag','sensor.offline'].map(entity_id=>({entity_id,state:entity_id==='sensor.offline'?'unavailable':'0',attributes:{friendly_name:entity_id}}))
});
test('effective area overrides device area; floor follows effective area',()=>{
 const index=catalogIndex(fixture()),[override]=index.entities.filter(e=>e.id==='sensor.override');
 assert.equal(override.areaId,'garden');assert.equal(override.floorId,'outside');
 assert.ok(matchesSource(override,'devices','dev'));assert.ok(!matchesSource(override,'areas','house'));
 assert.ok(matchesSource(override,'labels','own'));assert.ok(matchesSource(override,'labels','device-label'));
 assert.ok(!matchesSource(override,'labels','area-label'));
});
test('labels combine own, device and effective area, with no duplicate entity rows',()=>{
 const f=fixture();f.entities.push({...f.entities[0]});const index=catalogIndex(f),e=index.entities.find(e=>e.id==='switch.pump');
 assert.equal(index.entities.filter(e=>e.id==='switch.pump').length,1);
 assert.ok(e.labels.has('device-label')&&e.labels.has('area-label'));
});
test('disabled and missing states excluded; zero and unavailable retained; diagnostics/hidden opt-in',()=>{
 const index=catalogIndex(fixture());
 assert.deepEqual(eligibleEntities(index).map(e=>e.id).sort(),['sensor.offline','sensor.override','switch.pump']);
 assert.equal(eligibleEntities(index,{diagnostic:true,hidden:true}).length,5);
 const f=fixture();f.devices[0].disabled_by='user';assert.equal(eligibleEntities(catalogIndex(f)).length,0);
});
test('domain filtering, exclusions, empty scopes and existing names preserved',()=>{
 const index=catalogIndex(fixture()),old=[{id:'old',name:'House',widgets:[{id:'original'}]}],before=JSON.stringify(old);
 const plan=planPages(index,{kind:'areas',sourceIds:['house','house','garden'],excluded:['sensor.offline'],prefix:'',domain:'switch'},old);
 assert.equal(plan.length,1);assert.equal(plan[0].name,'House (2)');assert.equal(plan[0].entities[0].id,'switch.pump');assert.equal(JSON.stringify(old),before);
});
test('source IDs checked and huge selections fail instead of silently truncating',()=>{
 const index=catalogIndex(fixture());
 for(const options of [{kind:'unknown',sourceIds:['house']},{kind:'areas',sourceIds:['missing']},{kind:'areas',sourceIds:Array(21).fill('house')}]){
  assert.throws(()=>planPages(index,options));
 }
});
test('large groups split into bounded pages with unique names; over 400 entities fail atomically',()=>{
 const f=fixture();f.entities=Array.from({length:41},(_,i)=>({entity_id:'sensor.x'+i,area_id:'house'}));f.states=f.entities.map(e=>({...e,state:'1'}));
 const index=catalogIndex(f),plan=planPages(index,{kind:'areas',sourceIds:['house']});
 assert.deepEqual(plan.map(p=>p.entities.length),[20,20,1]);assert.deepEqual(plan.map(p=>p.name),['House','House (2)','House (3)']);
 f.entities=Array.from({length:401},(_,i)=>({entity_id:'sensor.x'+i,area_id:'house'}));f.states=f.entities.map(e=>({...e,state:'1'}));
 assert.throws(()=>planPages(catalogIndex(f),{kind:'areas',sourceIds:['house']}));
});
test('different selected scopes may intentionally repeat an entity on separate pages',()=>{
 const plan=planPages(catalogIndex(fixture()),{kind:'labels',sourceIds:['device-label','area-label']});
 assert.equal(plan.length,2);assert.ok(plan.every(p=>p.entities.some(e=>e.id==='switch.pump')));
});
test('existing HA device types selected by capabilities, other domains display read-only values',()=>{
 for(const [id,modes,type]of [['light.a',['onoff'],'switch'],['light.a',['brightness'],'dimmer'],['light.a',['rgb'],'color'],['climate.a',[],'thermostat'],['sensor.a',[],'value'],['cover.a',[],'value']]){
  assert.equal(generatedType({id,state:{attributes:{supported_color_modes:modes}}}),'device-'+type+'-tile');
 }
});
test('generated pages have fresh IDs, read-only targets, safe icons and responsive sections without input mutation',()=>{
 const f=fixture();f.states[0].attributes.icon='https://invalid/image.svg';const plan=planPages(catalogIndex(f),{kind:'areas',sourceIds:['house']});
 const before=JSON.stringify(plan);let serial=0,prepared=0;
 const api={pageId:()=> 'page-'+ ++serial,widgetId:()=> 'widget-'+ ++serial,definition:type=>({defaults:{deviceKind:type.split('-')[1],readOnly:false,width:10}}),prepare:w=>{prepared++;w.enabledPropertyGroups={background:false};},columns:1};
 const pages=buildGeneratedPages(plan,api),page=pages[0],w=page.widgets[0];
 assert.ok(page.widgets.every(w=>w.readOnly&&w.width===240));assert.equal(w.icon,undefined);assert.equal(prepared,page.widgets.length);
 assert.equal(JSON.stringify(plan),before);assert.equal(new Set([...pages.map(p=>p.id),...page.widgets.map(w=>w.id)]).size,page.widgets.length+1);
 assert.ok(page.page.height<=4320);assert.equal(pageLayout(page,390).placements.size,page.widgets.length);
 assert.throws(()=>buildGeneratedPages(plan,{...api,columns:7}));
});
