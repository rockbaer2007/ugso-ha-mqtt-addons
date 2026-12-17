import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionResult,comparePresentation,readPresentationSource,resolvePresentation,presentationEntityIds,presentationAttributes,validatePresentation,bindingTargets,targetValue,applyPresentation,resetPresentation} from '../web/property-bindings.js';
const states={'sensor.power':{state:'50',attributes:{ratio:0,enabled:false,color:'#00ff00'}},'switch.a':{state:'on',attributes:{}},'switch.b':{state:'off',attributes:{}},'sensor.bad':{state:'unavailable',attributes:{ratio:20}}};
const leaf=(entityId,value='on',operator='==',attribute='')=>({entityId,value,operator,attribute});
const group=(mode,...items)=>({mode,items});
const widget=rules=>({id:'w',type:'text',x:10,y:20,width:200,height:100,opacity:.3,textContent:'Base',entityId:'switch.real_action_target',presentationRules:{bindingsEnabled:true,bindings:[],conditionsEnabled:false,...rules}});
for(const [mode,items,valid,match]of [
 ['all',[leaf('switch.a'),leaf('switch.b','off')],true,true],
 ['any',[leaf('switch.a'),leaf('sensor.missing')],true,true],
 ['all',[leaf('switch.b'),leaf('sensor.missing')],true,false],
 ['all',[leaf('switch.a'),leaf('sensor.missing')],false,false],
 ['none',[leaf('switch.b'),leaf('sensor.missing')],false,false],
 ['none',[leaf('switch.a'),leaf('sensor.missing')],true,false],
 ['none',[leaf('switch.b'),leaf('switch.a','off')],true,true],
 ['any',[],false,false],
])test(`condition ${mode} ${JSON.stringify(items)}`,()=>assert.deepEqual(conditionResult(group(mode,...items),states),{valid,match}));
test('nested groups, explicit availability and numeric thresholds',()=>{
 assert.deepEqual(conditionResult(group('all',group('any',leaf('switch.b'),leaf('switch.a')),leaf('sensor.power',40,'>')),states),{valid:true,match:true});
 assert.equal(conditionResult(leaf('sensor.bad','', 'unavailable'),states).match,true);
 assert.equal(conditionResult(leaf('sensor.missing','','available'),states).match,false);
 assert.equal(conditionResult(leaf('not_an_entity','','unavailable'),states).valid,false);
 assert.equal(conditionResult(leaf('switch.a','true'),states).match,false);
 assert.equal(conditionResult(leaf('switch.a','on','>'),states).valid,false);
});
test('zero/false attributes are valid; inherited, structured and unavailable sources fail',()=>{
 assert.equal(readPresentationSource({entityId:'sensor.power',attribute:'ratio'},states).value,0);
 assert.equal(readPresentationSource({entityId:'sensor.power',attribute:'enabled'},states).value,false);
 for(const source of [{entityId:'sensor.power',attribute:'toString'},{entityId:'sensor.bad',attribute:'ratio'},{entityId:'sensor.power',attribute:'x|secret'}])assert.equal(readPresentationSource(source,states).valid,false);
 assert.equal(comparePresentation({valid:true,value:'Hello HOME'},'contains','home').match,true);
});
test('bindings transform only allowlisted presentation values and preserve saved state/targets',()=>{
 const w=widget({bindings:[{target:'width',entityId:'sensor.power',mode:'number',factor:2,offset:10},{target:'textContent',entityId:'switch.a',mode:'direct'}]});
 const before=JSON.stringify(w),result=resolvePresentation(w,states);
 assert.equal(result.model.width,110);assert.equal(result.model.cssWidth,'110px');assert.equal(result.model.textContent,'on');assert.equal(JSON.stringify(w),before);assert.equal(result.model.entityId,'switch.real_action_target');
 assert.throws(()=>validatePresentation(w,{...w.presentationRules,bindings:[{target:'entityId',entityId:'switch.a',mode:'direct'}]}));
 assert.equal(resolvePresentation(widget({bindingsEnabled:false,bindings:w.presentationRules.bindings}),states).model.width,200);
});
test('conditional colors and invalid sources retain base values',()=>{
 const row={target:'backgroundColor',mode:'condition',when:group('all',leaf('switch.a'),leaf('sensor.power',30,'>')),trueValue:'#00ff00',falseValue:'#ff0000'};
 assert.equal(resolvePresentation(widget({bindings:[row]}),states).values.backgroundColor,'#00ff00');
 row.when=group('none',leaf('sensor.missing'));
 assert.deepEqual(resolvePresentation(widget({bindings:[row]}),states).values,{});
 for(const value of ['url(https://example.test)','red;position:fixed','var(--secret)','expression(alert(1))'])assert.equal(targetValue('backgroundColor',value).valid,false);
 for(const value of ['',Infinity,'unavailable',-1,2])assert.equal(targetValue('opacity',value).valid,false);
});
test('source discovery includes nested groups and attributes once, excluding disabled rules',()=>{
 const w=widget({conditionsEnabled:true,conditions:group('all',leaf('switch.b')),bindings:[{target:'opacity',entityId:'sensor.power',attribute:'ratio'},{target:'tooltip',mode:'condition',when:group('any',leaf('sensor.power',0,'==','ratio'),leaf('switch.a')),trueValue:'A',falseValue:'B'}]});
 assert.deepEqual(presentationEntityIds(w).sort(),['sensor.power','switch.a','switch.b']);assert.deepEqual(presentationAttributes(w),['sensor.power|ratio']);
 w.presentationRules.conditionsEnabled=false;w.presentationRules.bindingsEnabled=false;assert.deepEqual(presentationEntityIds(w),[]);
});
test('limits, duplicate targets and Industrial housing restrictions are enforced',()=>{
 const w=widget({bindings:[{target:'opacity',entityId:'sensor.power'}]});assert.doesNotThrow(()=>validatePresentation(w,w.presentationRules));
 assert.throws(()=>validatePresentation(w,{...w.presentationRules,bindings:[...w.presentationRules.bindings,...w.presentationRules.bindings]}));
 assert.throws(()=>validatePresentation(w,{...w.presentationRules,conditionsEnabled:true,conditions:group('all',...Array.from({length:17},()=>leaf('switch.a')))}));
 let deep=leaf('switch.a');for(let i=0;i<6;i++)deep=group('all',deep);assert.equal(conditionResult(deep,states).valid,false);
 assert.deepEqual(bindingTargets({type:'ugso.industrial/gauge'}),['x','y','opacity','tooltip']);assert.ok(!bindingTargets({type:'switch'}).includes('textContent'));
 assert.doesNotThrow(()=>resolvePresentation({type:'text',presentationRules:{bindingsEnabled:true,bindings:{bad:true}}},states));
});
test('retained DOM styles and tooltip restore the static baseline on failure/disable',()=>{
 const content={style:{opacity:'.3',fontSize:'12px'},textContent:'Base'},element={style:{},title:'Original',querySelector:()=>content};
 applyPresentation(element,{values:{opacity:.4,fontSize:20,tooltip:'Bound'}},{type:'text'});assert.equal(content.style.opacity,'0.4');assert.equal(element.title,'Bound');
 resetPresentation(element);assert.equal(content.style.opacity,'.3');assert.equal(content.style.fontSize,'12px');assert.equal(element.title,'Original');
 applyPresentation(element,{values:{}},{type:'text'});assert.equal(content.style.opacity,'.3');
});
