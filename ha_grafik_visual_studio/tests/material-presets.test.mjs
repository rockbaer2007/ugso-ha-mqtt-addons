import test from 'node:test';
import assert from 'node:assert/strict';
import {MATERIAL_PRESETS,materialPresetEligible,planMaterialPreset,applyMaterialPreset} from '../web/material-presets.js';
import {materialPresetText} from '../web/material-presets-editor.js';
const keys=['fontSize','cornerRadius','valueFontSize','iconSize','inputTextFontSize','thumbSize','trackWidth','titleFontSize','rowHeight','rowGap','lineWidth','fcEventFontSize','viewGap'];
const definition=kind=>({render:{kind:'material-widget'},defaults:{materialKind:kind},propertyGroups:[{fields:keys.map(key=>({key,type:'number',min:0,max:100}))}]});
const resolve=type=>definition(type.split('/')[1]);
const widget=(kind='value',extra={})=>({id:'own',type:`ugso.materialdesign/${kind}`,materialKind:kind,fontSize:17,...extra});
test('presets preserve identity, content, colours, controls, geometry and Industrial housing',()=>{
  const source=widget('value',{entityId:'sensor.own',entityAttribute:'power',unit:'W',state:41,actions:[{service:'turn_on'}],width:100,height:75,x:12,y:32,backgroundColor:'#123456',textColor:'#abcdef',designStyle:'legacy',themeMode:'light',styleTemplate:{id:'local'},presentationRules:[{path:'x'}],enabledPropertyGroups:{css:true},url:'https://example.test',minValue:0,maxValue:200});
  for(const preset of MATERIAL_PRESETS){const original=structuredClone(source),industrial={id:'industrial',type:'industrial/tank',housing:{color:'red'}};
    const selection=[source,industrial],plan=planMaterialPreset(selection,resolve,preset);assert.equal(plan.conflicts,1);
    assert.throws(()=>applyMaterialPreset(plan,selection,resolve),/confirmation/);
    const result=applyMaterialPreset(plan,selection,resolve,{replace:true});
    assert.deepEqual(source,original);assert.equal(result[1],industrial);assert.deepEqual(plan.skipped,['industrial']);
    for(const key of Object.keys(source).filter(key=>!keys.includes(key)))assert.deepEqual(result[0][key],source[key],key);
  }
});
test('mixed families use bounded schema fields and explicit changes only',()=>{
  const rows=['value','icon','button','checkbox','switch','select','autocomplete','input','slider','slider-round','progress','progress-circular','card','list','icon-list','table','alerts','chart','calendar','layout'].map(kind=>widget(kind,{id:kind}));
  for(const preset of MATERIAL_PRESETS){const plan=planMaterialPreset(rows,resolve,preset),result=applyMaterialPreset(plan,rows,resolve,{replace:true});
    assert.equal(plan.rows.length,20);assert.equal(plan.skipped.length,0);assert.ok(result.every(row=>row.fontSize>=12&&row.fontSize<=20));
  }
  const restricted=()=>({render:{kind:'material-widget'},defaults:{materialKind:'value'},propertyGroups:[{fields:[{key:'fontSize',type:'number',min:15,max:18},{key:'cornerRadius',type:'text'},{key:'entityId',type:'text'}]}]});
  assert.equal(planMaterialPreset([widget()],restricted,'compact').rows.length,0);
  assert.deepEqual(planMaterialPreset([widget()],restricted,'comfortable').rows[0].changes.map(c=>c.key),['fontSize']);
});
test('empty, default, unsupported and idempotent selections do not migrate widgets',()=>{
  assert.equal(planMaterialPreset([],resolve,'compact').changes,0);
  assert.equal(materialPresetEligible(widget('version'),resolve('ugso.materialdesign/version')),false);
  assert.equal(materialPresetEligible({...widget(),type:'industrial/value'},definition('value')),false);
  assert.equal(materialPresetEligible(widget(),definition('input')),false);
  const rows=[widget('value',{fontSize:undefined})],plan=planMaterialPreset(rows,resolve,'compact');
  assert.equal(plan.conflicts,0);const result=applyMaterialPreset(plan,rows,resolve);assert.equal(planMaterialPreset(result,resolve,'compact').changes,0);
});
test('stale widgets, modified plans, package changes and duplicate IDs cannot apply',()=>{
  const rows=[widget()],plan=planMaterialPreset(rows,resolve,'compact');
  rows[0].entityId='sensor.changed';assert.throws(()=>applyMaterialPreset(plan,rows,resolve,{replace:true}),/changed/);delete rows[0].entityId;
  const forged=structuredClone(plan);forged.rows[0].changes.push({key:'entityId',value:'sensor.wrong'});assert.throws(()=>applyMaterialPreset(forged,rows,resolve,{replace:true}),/changed/);
  assert.throws(()=>applyMaterialPreset(plan,rows,()=>definition('input'),{replace:true}),/changed/);
  assert.throws(()=>planMaterialPreset([widget(),widget()],resolve,'compact'),/ID/);
  assert.throws(()=>planMaterialPreset(rows,resolve,'unknown'),/Invalid/);
  assert.throws(()=>planMaterialPreset(Array(501).fill(widget()),resolve,'compact'),/selection/);
});
test('all preset dialog labels have complete DE EN FR translations',()=>{
  for(const locale of ['de','en','fr'])for(const key of ['title','compact','comfortable','large','apply','cancel','preview','hint','sample','replace','changes','skipped','empty','error','widget','field','before','after','missing'])assert.notEqual(materialPresetText(key,locale),key);
});
test('inactive groups stay inactive and their fields are not offered or replaced',()=>{
  const rows=[widget('value',{enabledPropertyGroups:{'card-css-font':false}})],enabled=(w,key)=>key!=='fontSize';
  const plan=planMaterialPreset(rows,resolve,'compact',enabled);
  assert.ok(plan.rows[0].changes.every(change=>change.key!=='fontSize'));
  const result=applyMaterialPreset(plan,rows,resolve,{replace:true,fieldEnabled:enabled});
  assert.equal(result[0].fontSize,17);assert.deepEqual(result[0].enabledPropertyGroups,rows[0].enabledPropertyGroups);
  assert.throws(()=>applyMaterialPreset(plan,rows,resolve,{replace:true}),/changed/);
});
