import test from 'node:test';
import assert from 'node:assert/strict';
import {STYLE_FIELDS,styleEligible,styleValue,validateStyleValues,validateStyleCatalog,projectStyleCatalog,resolveProjectStyle,projectStyleResolver,captureStyle,applyProjectStyle} from '../web/project-styles.js';
import {styleText} from '../web/project-styles-editor.js';
const project={styleTemplates:{version:1,defaultId:'base',templates:[{id:'base',name:'Base',values:{textColor:'#112233',backgroundColor:'#ddeeff',fontSize:24,radius:12,padding:8}},{id:'other',name:'Other',values:{textColor:'#aabbcc',radius:2}}]}};
const widget={id:'w',type:'text',x:10,y:20,width:200,height:60,textColor:'#ffffff',fontSize:13,radius:0,entityId:'sensor.real',styleTemplate:{enabled:true,source:'project',id:'',overrides:{}}};
test('legacy widgets are unchanged until explicit style assignment; render is immutable',()=>{
 const original={...widget};delete original.styleTemplate;const before=structuredClone(project);
 assert.deepEqual(resolveProjectStyle(project,original).values,{});assert.equal(resolveProjectStyle(project,original).model,original);
 const snapshot=structuredClone(widget),result=resolveProjectStyle(project,widget);
 assert.equal(result.values.fontSize,24);assert.equal(result.model.entityId,'sensor.real');assert.deepEqual(widget,snapshot);assert.deepEqual(project,before);
 assert.equal(result.model.x,widget.x);assert.equal(result.model.width,widget.width);
});
test('default changes propagate across widgets while selected template and local values win',()=>{
 const local={...widget,styleTemplate:{enabled:true,source:'project',overrides:{textColor:'#ff0000',radius:0,padding:0}}};
 const direct={...widget,styleTemplate:{enabled:true,source:'selected',id:'other',overrides:{}}};
 assert.equal(resolveProjectStyle(project,local).values.radius,0);assert.equal(resolveProjectStyle(project,local).values.padding,0);
 const changed=structuredClone(project);changed.styleTemplates.templates[0].values.textColor='#000000';
 assert.equal(resolveProjectStyle(changed,widget).values.textColor,'#000000');assert.equal(resolveProjectStyle(changed,local).values.textColor,'#ff0000');
 changed.styleTemplates.defaultId='other';assert.equal(resolveProjectStyle(changed,widget).values.radius,2);assert.equal(resolveProjectStyle(changed,direct).values.radius,2);
});
test('an original-value exception restores the saved field, not a copied old template value',()=>{
 const local={...widget,styleTemplate:{...widget.styleTemplate,overrides:{textColor:null,radius:null}}},result=resolveProjectStyle(project,local);
 assert.equal(Object.hasOwn(result.values,'textColor'),false);assert.equal(result.model.textColor,'#ffffff');assert.equal(result.model.radius,0);
 assert.equal(resolveProjectStyle(project,{...local,textColor:'#abcdef'}).model.textColor,'#abcdef');
});
test('Industrial housing, legacy and future industrial definitions remain excluded',()=>{
 for(const w of [{...widget,type:'ugso.industrial/gauge'},{...widget,type:'industrial-clock'}]){assert.equal(styleEligible(w),false);assert.equal(resolveProjectStyle(project,w).active,false);assert.equal(resolveProjectStyle(project,w).model,w);}
 assert.equal(styleEligible(widget,{render:{kind:'industrial-future'}}),false);
 for(const type of ['svg-connection','linebox','value-converter'])assert.equal(styleEligible({...widget,type}),false);
 assert.equal(styleEligible({...widget,type:'ugso.energy/costs'}),true);
});
test('missing, deleted, disabled or malformed templates fall back without changing stored assignments',()=>{
 for(const p of [{},{styleTemplates:{version:1,defaultId:'',templates:[]}},{styleTemplates:{version:2,defaultId:'base',templates:[]}}])assert.equal(resolveProjectStyle(p,widget).model,widget);
 assert.equal(resolveProjectStyle(project,{...widget,styleTemplate:{...widget.styleTemplate,enabled:false}}).active,false);
 for(const overrides of [{x:99},{textColor:'url(https://example.test/x)'},[],{fontSize:999}])assert.equal(resolveProjectStyle(project,{...widget,styleTemplate:{...widget.styleTemplate,overrides}}).active,false);
 assert.equal(resolveProjectStyle(project,{...widget,styleTemplate:{...widget.styleTemplate,enabled:'true'}}).active,false);
});
test('catalog limits, unique names/IDs and typed inert fields reject code, geometry and URLs',()=>{
 const base=structuredClone(project.styleTemplates);
 for(const bad of [{...base,templates:[...base.templates,base.templates[0]]},{...base,defaultId:'missing'},{...base,templates:Array(33).fill(base.templates[0])},{...base,templates:[{...base.templates[0],name:''}]}])assert.throws(()=>validateStyleCatalog(bad));
 for(const values of [{cssClass:'evil'},{x:1},{entityId:'switch.target'},{backgroundImage:'https://example.test'},{textColor:'red;display:none'},{fontFamily:'url(example)'},{fontSize:NaN},{fontSize:false},{padding:-1},{radius:201},{boxShadow:'url(example)'}])assert.throws(()=>validateStyleValues(values));
 assert.equal(styleValue('padding','0'),0);assert.equal(styleValue('fontFamily','"Open Sans", sans-serif'),'"Open Sans", sans-serif');
 assert.equal(styleValue('backgroundColor','transparent'),'transparent');assert.throws(()=>validateStyleValues({radius:null}));assert.deepEqual(validateStyleValues({radius:null},true),{radius:null});
});
test('one prepared catalog resolves many widgets without changing project JSON',()=>{
 const before=JSON.stringify(project),resolve=projectStyleResolver(project);
 assert.equal(resolve(widget).values.radius,12);assert.equal(resolve({...widget,id:'second'}).values.radius,12);assert.equal(JSON.stringify(project),before);
 assert.deepEqual(projectStyleCatalog({}),{version:1,defaultId:'',templates:[]});
});
test('capture includes common styles only, never devices, geometry or Industrial housing fields',()=>{
 assert.deepEqual(captureStyle({...widget,housingColor:'#ff0000',switchEntityId1:'switch.a',boxShadow:'url(test)'}),{textColor:'#ffffff',fontSize:13,radius:0});
});
test('frame and self-contained card receive selected properties only; original values are untouched',()=>{
 for(const card of [null,{style:{setProperty(key,value){this[key]=value;}},classList:{add(){}}}]){
  const content={style:{fontWeight:'700'},querySelector:()=>card},element={dataset:{styleWidgetType:'sensor'},querySelector:()=>content};
  applyProjectStyle(element,{active:true,id:'base',values:{textColor:'#112233',fontSize:24,padding:0,textAlign:'right'}});
  const target=card||content;assert.equal(target.style.color,'#112233');assert.equal(target.style.fontSize,'24px');assert.equal(target.style.padding,'0px');assert.equal(element.dataset.projectStyle,'base');assert.equal(content.style.fontWeight,'700');assert.equal(content.style.justifyContent,'flex-end');
 }
});
test('new editor and field labels are present in DE EN FR with stable technical keys',()=>{
 for(const locale of ['de','en','fr']){for(const key of ['title','local','apply','cancel','hint','localHint','original','custom','missing'])assert.notEqual(styleText(key,locale),key);for(const field of STYLE_FIELDS)assert.ok(field.label[locale]);}
 assert.equal(styleText('original','fr'),'Valeur initiale du widget');
});
