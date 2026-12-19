import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const url=process.env.INTERACTIVE_TEST_URL;
const studio=process.env.STUDIO_TEST_URL;
test('full editor/runtime integration: new palette entries, overlays and shared clock tick',{skip:!studio},async()=>{
 const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({headless:true,channel:process.env.STUDIO_THEME_BROWSER||undefined});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const fixture=await(await page.request.get(new URL('api/project',studio).href)).json();fixture.settings={...fixture.settings,autoSave:false,widgetLocale:'fr'};fixture.pages=fixture.pages.slice(0,1);const p=fixture.pages[0];fixture.currentPageId=p.id;p.page={...p.page,width:1200,height:700};
  p.widgets=[{id:'digital',type:'interactive-clock-digital',x:10,y:10,width:320,height:100,clockSeconds:true,clockTimeZone:'UTC'},
   {id:'flip',type:'interactive-clock-flip',x:350,y:10,width:320,height:100,clockSeconds:true,clockTimeZone:'Europe/Berlin'},
   {id:'fx',type:'interactive-effects',x:10,y:140,width:320,height:150,effectPreset:'snow',effectCount:48,effectEntityId:'sensor.test'},
   {id:'old',type:'styled-switch',x:350,y:140,width:280,height:150,enabledPropertyGroups:{'interactive-effects':true,'interactive-border':true},effectPreset:'stars',effectCount:4,animatedBorder:'dash'},
   {id:'universal',type:'universal-button',x:10,y:320,width:320,height:120,state:'0',stateCount:'1',interaction:'read-only',defaultState:{contentType:'digitalclock',clockTimeZone:'UTC',clockSeconds:true},visualStates:[]}];
  await page.route('**/api/project*',r=>r.fulfill({json:fixture}));
  await page.route('**/api/ha-updates',r=>r.fulfill({json:{cursor:1,ready:true,status:'ready',changed:[],reset:false}}));
  const states=[{entity_id:'sensor.test',state:'on',attributes:{}}];await page.route('**/api/states*',r=>r.fulfill({json:{states}}));await page.route('**/api/entities*',r=>r.fulfill({json:{entities:[],states}}));
  await page.goto(studio);await page.locator('[data-widget-id="digital"] .interactive-digital-clock').waitFor();
  assert.equal(await page.locator('.widget-choice[data-widget-type="interactive-effects"]').count(),1);
  assert.equal(await page.locator('#stage .interactive-digital-clock').count(),3);
  await page.locator('#stage > [data-widget-id="digital"]').click();await page.locator('#properties').getByText('Bordure animée',{exact:true}).waitFor();
  assert.equal(await page.locator('[data-widget-id="old"] > .interactive-fx .interactive-fx-particle').count(),4);
  assert.equal(await page.locator('[data-widget-id="old"] > .interactive-animated-border').count(),1);
  await page.goto(new URL('?runtime=1',studio).href);const time=page.locator('[data-widget-id="digital"] .interactive-digital-clock');await time.waitFor();const before=await time.textContent();
  await page.waitForTimeout(1400);assert.notEqual(await time.textContent(),before);assert.equal(await page.locator('[data-widget-id="fx"] .interactive-fx-particle').count(),48);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});
test('real browser: bounded inert effects, clock ticks, paused motion and copied theme drafts',{skip:!url},async()=>{
 const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
 const browser=await chromium.launch({headless:true,channel:process.env.STUDIO_THEME_BROWSER||undefined});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.addStyleTag({url:new URL('interactive-design.css',url).href});
  const result=await page.evaluate(async()=>{
   const m=await import('./interactive-design.js'),host=document.querySelector('main');let now=new Date('2026-12-19T23:59:58Z');
   const clock=m.renderDigitalClock({width:320,height:100,clockTimeZone:'UTC'},document,{flip:true,runtime:true,now:()=>now});host.append(clock);
   const initial=clock.textContent;now=new Date('2026-12-20T00:00:00Z');m.updateDigitalClocks(document);const changed=clock.querySelectorAll('.clock-flipping').length;
   const next=clock.textContent;const particles=m.renderEffect({effectPreset:'snow',effectCount:999999,effectColor:'url(https://invalid.test)'},document,{standalone:true,runtime:true});host.append(particles);
   const noGate=m.renderEffect({effectPreset:'snow',effectEntityId:'sensor.absent'},document,{standalone:true,runtime:true});
   const frameHost=document.createElement('div');host.append(frameHost);m.applyInteractiveDesign(frameHost,{animatedBorder:'dash',animationWidth:999,enabledPropertyGroups:{'interactive-border':true}},document,{runtime:false});
   const frame=frameHost.querySelector('svg'),rect=frame.querySelector('rect');
   return {initial,next,changed,count:particles.children.length,colour:particles.style.getPropertyValue('--fx-colour'),gate:noGate.children.length,pointer:getComputedStyle(particles).pointerEvents,width:rect.getAttribute('stroke-width'),paused:getComputedStyle(rect).animationPlayState};
  });
  assert.equal(result.initial,'23:59:58');assert.equal(result.next,'00:00:00');assert.equal(result.changed,6);assert.equal(result.count,48);assert.equal(result.colour,'#29c8b5');assert.equal(result.gate,0);assert.equal(result.pointer,'none');assert.equal(result.width,'12');assert.equal(result.paused,'paused');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.interactive-fx-particle').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(async()=>{const {openProjectStyles}=await import('./project-styles-editor.js');window.testProject={pages:[]};openProjectStyles({project:window.testProject,locale:'de',apply:(catalog,assign)=>{window.applied={catalog,assign};}});});
  const themes=page.getByLabel('Theme-Vorlage hinzufügen',{exact:true});await themes.selectOption('ocean');assert.equal(await page.locator('dialog input[aria-label="Vorlagenname"]').inputValue(),'Ozean');
  await themes.selectOption('ocean');assert.equal(await page.locator('dialog input[aria-label="Vorlagenname"]').inputValue(),'Ozean 2');
  assert.deepEqual(await page.evaluate(()=>window.testProject),{pages:[]});await page.getByRole('button',{name:'Übernehmen',exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>({count:window.applied.catalog.templates.length,assign:window.applied.assign})),{count:2,assign:'none'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});
