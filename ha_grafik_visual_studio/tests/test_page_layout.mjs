import test from 'node:test';
import assert from 'node:assert/strict';
import {pageLayout,layoutOptions,validateLayout,connectedWidgetIds,fitScale,placeLayoutWidget} from '../web/page-layout.js';
const widget=(id,x=200,y=100)=>({id,type:'text',x,y,width:200,height:100});
const surface=()=>({page:{width:1920,height:1080},widgets:[widget('a'),widget('b',900),widget('c',1600)]});
test('legacy layout stays exact and reading never writes project data',()=>{
 const s=surface(),before=JSON.stringify(s),r=pageLayout(s,390);
 assert.deepEqual([r.width,r.height,r.active,r.placements.size],[1920,1080,false,0]);assert.equal(JSON.stringify(s),before);
});
test('profile boundaries, custom thresholds and forced preview',()=>{
 const s=surface();s.page.layout={profilesEnabled:true};
 for(const [w,id]of [[390,'phone'],[767,'phone'],[768,'tablet'],[1199,'tablet'],[1200,'desktop']])assert.equal(pageLayout(s,w).profile,id);
 assert.equal(pageLayout(s,1920,'phone').width,390);
 s.page.layout.profiles=[{id:'phone',maxWidth:500}];assert.equal(pageLayout(s,501).profile,'tablet');
});
test('sections wrap, preserve input coordinates and never omit unassigned widgets',()=>{
 const s=surface();s.page.layout={mode:'sections',profilesEnabled:true,sections:[{id:'s1',name:'First',widgetIds:['a']},{id:'s2',widgetIds:['b']},{id:'s3',widgetIds:['c']}]};
 const before=JSON.stringify(s),desktop=pageLayout(s,1600),phone=pageLayout(s,390);
 assert.equal(desktop.placements.get('a').top,desktop.placements.get('c').top);
 assert.ok(phone.placements.get('c').top>phone.placements.get('b').top);assert.equal(JSON.stringify(s),before);
 s.page.layout.sections.length=1;assert.equal(pageLayout(s,390).placements.size,3);
});
test('connections, collectors and groups belong to a single section',()=>{
 const s=surface();s.widgets.push({id:'line',type:'svg-connection',startWidgetId:'a',endWidgetId:'b',startX:400,startY:150,endX:900,endY:150}, {id:'collector',type:'svg-connection',startCollector:'line:p1',endWidgetId:'c',startX:650,startY:150,endX:1600,endY:150});
 assert.deepEqual([...connectedWidgetIds(s.widgets,['a'])].sort(),['a','b','c','collector','line']);
 s.page.layout={mode:'sections',sections:[{id:'one',widgetIds:['a']},{id:'two',widgetIds:['c']}]};
 const r=pageLayout(s,390);assert.equal(r.sections.length,1);
 const a=r.placements.get('a'),b=r.placements.get('b');assert.equal(a.scale,b.scale);assert.ok(Math.abs((b.left-a.left)-(900-200)*a.scale)<1e-8);
 s.widgets=[{...widget('a'),editorGroupId:'g'},{...widget('b'),editorGroupId:'g'},widget('c')];assert.equal(connectedWidgetIds(s.widgets,['a']).size,2);
});
test('route bounds and CSS pixel placement share affine transform',()=>{
 const s={page:{layout:{mode:'sections'}},widgets:[{...widget('a'),cssLeft:'300px'}, {id:'line',type:'svg-connection',startWidgetId:'a'}]};
 const r=pageLayout(s,390,'',()=>[{x:300,y:100},{x:500,y:100}]);const p=r.placements.get('line'),a=r.placements.get('a');assert.equal(p.left+300*p.scale,a.left);
 const node={style:{}};placeLayoutWidget(node,a,s.widgets[0]);assert.equal(node.style.left,`${a.left}px`);placeLayoutWidget(node,null,s.widgets[0]);assert.equal(node.style.left,'300px');assert.equal(node.style.transform,'');
});
test('fit modes never enlarge; containment respects both axes',()=>{
 assert.equal(fitScale({width:1920,height:1080,fit:'shrink'},960,200),.5);
 assert.equal(fitScale({width:1920,height:1080,fit:'contain'},960,270),.25);
 assert.equal(fitScale({width:100,height:100,fit:'contain'},900,900),1);
 assert.equal(fitScale({width:1920,height:1080,fit:'none'},390,400),1);
});
test('invalid breakpoints, dimensions and duplicate sections are rejected',()=>{
 const o=layoutOptions();o.profiles[0].maxWidth=1300;assert.throws(()=>validateLayout(o));o.profiles[0].maxWidth=767;o.profiles[1].width=-1;assert.throws(()=>validateLayout(o));
 const d=layoutOptions();d.sections=[{id:'x'},{id:'x'}];assert.throws(()=>validateLayout(d));
});
test('tiny viewport and stale section IDs remain finite and safe',()=>{
 const s=surface();s.page.layout={mode:'sections',sections:[{id:'gone',widgetIds:['missing']}]};const r=pageLayout(s,1);
 assert.equal(r.width,1);assert.equal(r.placements.size,3);for(const p of r.placements.values())assert.ok(Number.isFinite(p.left)&&Number.isFinite(p.top)&&p.scale>0);
});
