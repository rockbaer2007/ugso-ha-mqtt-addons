import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import '../web/widget-sets/core.js';
import '../web/widget-sets/gauges.js';
import {getWidgetSets} from '../web/widget-registry.js';
const component=process.env.VARIANTS_TEST_URL,studio=process.env.STUDIO_TEST_URL;
const playwright=()=>createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
function manifest(){const r=spawnSync(process.env.PYTHON||'python',['-c',"import sys,json;from pathlib import Path;sys.path.insert(0,'app');from widget_packages import read_package_zip;print(json.dumps(read_package_zip(Path('packages/energy/ugso.energy.wg').read_bytes())))"],{cwd:new URL('..',import.meta.url),encoding:'utf8'});assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);}

test('real browser: all ten Gauges and eight Energy kinds fit 72 small/large cases',{skip:!component},async()=>{
 const browser=await playwright().chromium.launch({channel:process.env.STUDIO_THEME_BROWSER||undefined,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(component);
  const definitions=[...getWidgetSets().flatMap(s=>s.widgets).filter(w=>w.type.startsWith('gauge-')),...manifest().widgets];
  const result=await page.evaluate(async(defs)=>{
   const {renderGauge}=await import('./gauges.js'),{renderEnergy}=await import('./energy.js');const main=document.querySelector('main');main.style.display='grid';main.style.gridTemplateColumns='repeat(4, 380px)';const rows=[];
   for(const d of defs)for(const [width,height]of [[96,72],[160,100],[240,240],[480,320]]){
    const host=document.createElement('div');Object.assign(host.style,{width:width+'px',height:height+'px',position:'relative',overflow:'hidden'});main.append(host);
    const w={...d.defaults,type:d.type,id:d.type+width,width,height,label:'Tank\nNord',state:37.5,unit:d.type.startsWith('gauge-')?'kWh':d.defaults.unit,enabledPropertyGroups:{'gauge-details':true},multilineLabel:true,scaleDigits:3};
    if(w.energyKind==='costs')w.consumptionEntityId='sensor.counter';
    const ctx={states:{},locale:'de',runtime:false,widgets:[],history:()=>new Promise(()=>{}),statistics:()=>new Promise(()=>{}),refresh:()=>{}};
    const root=w.type.startsWith('gauge-')?renderGauge(w,document,ctx):renderEnergy(w,document,ctx);host.append(root);
    const a=host.getBoundingClientRect(),b=root.getBoundingClientRect();const escaped=[];
    for(const svg of root.querySelectorAll('svg'))for(const t of svg.querySelectorAll('text')){const v=svg.viewBox.baseVal,r=t.getBBox();if(r.x<v.x-1||r.x+r.width>v.x+v.width+1||r.y<v.y-1||r.y+r.height>v.y+v.height+1)escaped.push(t.textContent);}
    rows.push({type:w.type,width,height,outside:b.right>a.right+1||b.bottom>a.bottom+1,horizontal:root.scrollWidth>root.clientWidth+1,invalid:[...root.querySelectorAll('svg *')].some(e=>[...e.attributes].some(a=>/NaN|Infinity/.test(a.value))),escaped});
   }return rows;
  },definitions);
  assert.equal(result.length,72);assert.deepEqual(result.filter(r=>r.outside||r.horizontal||r.invalid||r.escaped.length),[]);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});

test('full app: Energy retains original source/history IDs and renders separate export/attribute conversion',{skip:!studio},async()=>{
 const browser=await playwright().chromium.launch({channel:process.env.STUDIO_THEME_BROWSER||undefined,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));const pack=manifest();
  const project=await(await page.request.get(new URL('api/project',studio).href)).json();project.settings={...project.settings,autoSave:false,widgetLocale:'en'};project.pages=project.pages.slice(0,1);const p=project.pages[0];project.currentPageId=p.id;p.page={...p.page,width:1300,height:1000};
  const def=kind=>pack.widgets.find(d=>d.defaults.energyKind===kind),base={...def('distribution').defaults,type:def('distribution').type,nodeCount:1,node1Name:'PV',node1EntityId:'sensor.pv',houseEntityId:'sensor.house',gridEntityId:'sensor.grid',exportEntityId:'sensor.export',width:320,height:250,y:0};
  p.widgets=[{...base,id:'separate',x:0},{...base,id:'missing',x:350,exportEntityId:'sensor.absent'},{...base,id:'converted',x:700,unit:'kW',sourceOptionsEnabled:true,node1EntityId:'sensor.attr',sourceAttribute__node1EntityId:'reading',sourceAutoUnit__node1EntityId:true,sourceAutoUnit__gridEntityId:true,sourceAutoUnit__exportEntityId:true,sourceAutoUnit__houseEntityId:true},
   {...def('costs').defaults,type:def('costs').type,id:'history',x:0,y:300,width:400,height:250,costMode:'history',consumptionEntityId:'sensor.counter',sourceOptionsEnabled:true,sourceAttribute__consumptionEntityId:'reading',sourceAutoUnit__consumptionEntityId:true}];
  const states=[['grid',-200,'W'],['export',200,'W'],['pv',1000,'W'],['house',800,'W'],['attr','active','W'],['counter','active','Wh']].map(([id,state,unit])=>({entity_id:'sensor.'+id,state:String(state),attributes:{unit_of_measurement:unit,reading:id==='counter'?100000:2000}}));
  await page.route('**/api/project*',r=>r.fulfill({json:project}));await page.route('**/api/widget-packages',r=>r.fulfill({json:{packages:[pack]}}));await page.route('**/api/ha-updates',r=>r.fulfill({json:{cursor:1,ready:true,status:'ready',changed:[]}}));await page.route('**/api/states*',r=>r.fulfill({json:{states}}));await page.route('**/api/entities*',r=>r.fulfill({json:{entities:[],states}}));
  await page.route('**/api/energy-history',r=>{const data=r.request().postDataJSON();requests.push(data);return r.fulfill({json:{...data,series:Object.fromEntries(data.entity_ids.map(id=>[id,[]]))}});});
  await page.goto(studio);await page.locator('#separate svg text').filter({hasText:'-200 W'}).waitFor();
  assert.match(await page.locator('#missing').textContent(),/—/);assert.doesNotMatch(await page.locator('#missing').textContent(),/-200 W/);
  assert.equal(await page.locator('#missing circle[r="65"][stroke-dasharray]').count(),0,'Incomplete sources never produce a complete share ring');
  await page.locator('#converted svg text').filter({hasText:/^2 kW$/}).waitFor();assert.ok(requests.some(r=>r.entity_ids.includes('sensor.counter')&&r.attributes?.['sensor.counter']==='reading'));assert.ok(requests.every(r=>r.entity_ids.every(id=>!id.startsWith('sensor.studio_source_'))));assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});
