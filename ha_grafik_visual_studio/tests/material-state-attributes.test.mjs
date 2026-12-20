import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {materialAttributes, materialValue} from '../web/material-widgets.js';

const source=readFileSync(new URL('../web/app.js',import.meta.url),'utf8');
const requestCode=source.slice(source.indexOf('async function fetchEntityStates('),source.indexOf('\nfunction editorLiveEntityIds('));

// Exercise the real app request/response path. Like HA, this fixture sends no
// attributes unless the app explicitly asks for them.
function client(widgets,records){
  const requests=[];
  const bindings={URLSearchParams,materialAttributes,healthyLiveWidgets:()=>widgets,isIndustrialWeather:()=>false,
    getWidgetDefinition:()=>({render:{kind:'material-widget'}}),isRestWidget:()=>false,
    isEnergy:()=>false,presentationAttributes:()=>[],
    fetch:async url=>{
      const query=new URL(url,'http://127.0.0.1').searchParams;
      const ids=query.getAll('entity_id'),selected=query.getAll('attribute');
      requests.push({ids,selected});
      return {ok:true,json:async()=>({states:ids.filter(id=>records[id]).map(id=>({entity_id:id,state:records[id].state,
        attributes:Object.fromEntries(selected.filter(v=>v.startsWith(id+'|')).map(v=>v.slice(id.length+1)).filter(name=>Object.hasOwn(records[id].attributes,name)).map(name=>[name,records[id].attributes[name]]))}))})};
    }};
  return {requests,fetch:new Function(...Object.keys(bindings),requestCode+';return fetchEntityStates;')(...Object.values(bindings))};
}

test('Material live reads deliver chosen numeric attributes without unrelated HA data',async()=>{
  const widgets=['elevation','azimuth','elevation'].map(entityAttribute=>({entityId:'sun.sun',entityAttribute,materialKind:'value'}));
  const c=client(widgets,{'sun.sun':{state:'below_horizon',attributes:{elevation:-40.75,azimuth:282.37,unrelated:'not requested'}}});
  const values=await c.fetch(['sun.sun']);
  assert.equal(materialValue(widgets[0],values),-40.75);
  assert.equal(materialValue(widgets[1],values),282.37);
  assert.deepEqual(c.requests[0].selected,['sun.sun|elevation','sun.sun|azimuth']);
  assert.equal(values['sun.sun'].attributes.unrelated,undefined);
});

test('state-only reads and a genuinely missing attribute remain distinguishable',async()=>{
  const widgets=[{entityId:'sensor.test',entityAttribute:'missing',materialKind:'value'}];
  const c=client(widgets,{'sensor.test':{state:'12',attributes:{}}});
  const values=await c.fetch(['sensor.test']);
  assert.equal(materialValue(widgets[0],values),undefined);
  assert.equal(materialValue({...widgets[0],entityAttribute:''},values),'12');
});

test('attribute rebinding replaces the requested attribute and respects entity batches',async()=>{
  const widget={entityId:'sun.sun',entityAttribute:'elevation',materialKind:'value'};
  const c=client([widget,{entityId:'sensor.other',entityAttribute:'hidden'}],{'sun.sun':{state:'below_horizon',attributes:{elevation:-1,azimuth:2}}});
  await c.fetch(['sun.sun']);widget.entityAttribute='azimuth';
  const values=await c.fetch(['sun.sun']);
  assert.deepEqual(c.requests.map(r=>r.selected),[['sun.sun|elevation'],['sun.sun|azimuth']]);
  assert.equal(materialValue(widget,values),2);
});

test('invalid attribute selectors cannot widen the selected HA payload',()=>{
  for(const name of ['',null,12,'a|b','line\nfeed','x'.repeat(129)])assert.deepEqual(materialAttributes({entityId:'sun.sun',entityAttribute:name}),[]);
  assert.deepEqual(materialAttributes({entityId:'invalid',entityAttribute:'elevation'}),[]);
  assert.deepEqual(materialAttributes({entityId:'sun.sun',entityAttribute:'x'.repeat(128)}),['sun.sun|'+'x'.repeat(128)]);
});
