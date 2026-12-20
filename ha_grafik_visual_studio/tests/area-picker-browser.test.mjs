import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const url=process.env.AREA_PICKER_TEST_URL;
test('area selection in real editor: DE EN FR, overrides, cancellation, missing area, retry, save/reload and mobile',{skip:!url},async()=>{
 const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1500,height:1000}});page.setDefaultTimeout(10000);const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));
  const base=await(await page.request.get(new URL('api/project',url).href)).json();let project,saved,failed=false;
  const catalog={areas:[{area_id:'house',name:'Haus <b>literal</b>'},{area_id:'garden',name:'Garten'}],devices:[{id:'dev',area_id:'house'}],entities:[{entity_id:'climate.one',device_id:'dev'},{entity_id:'climate.two',device_id:'dev',area_id:'garden'},{entity_id:'weather.forecast'},{entity_id:'sensor.other',area_id:'house'}],states:['climate.one','climate.two','weather.forecast','sensor.other'].map(entity_id=>({entity_id,state:'unavailable',attributes:{friendly_name:entity_id}}))};
  await page.route('**/api/project*',r=>{if(r.request().method()==='PUT')saved=r.request().postDataJSON();return r.fulfill({json:saved||project});});
  await page.route('**/api/page-sources',r=>r.fulfill({status:failed?503:200,json:failed?{error:'own test'}:catalog}));
  await page.route('**/api/states*',r=>r.fulfill({json:Object.fromEntries(catalog.states.map(x=>[x.entity_id,x]))}));
  await page.route('**/api/ha-updates*',r=>r.fulfill({json:{cursor:1,ready:true,status:'ready',changed:[]}}));
  for(const path of ['device-control','climate-control','helper-state'])await page.route('**/api/'+path,r=>{writes.push(r.request().postData());return r.fulfill({status:403,json:{error:'No writes in this test'}});});
  const labels={de:['HA-Bereich auswählen','HA-Bereich','Entitäten suchen','Übernehmen','Abbrechen','Neu lesen'],en:['Select HA area','HA area','Search entities','Apply','Cancel','Read again'],fr:['Choisir la zone HA','Zone HA','Rechercher les entités','Appliquer','Annuler','Relire']};
  for(const [locale,l]of Object.entries(labels)){
   saved=undefined;project=structuredClone(base);project.settings={...project.settings,autoSave:false,widgetLocale:locale};project.pages=project.pages.slice(0,1);project.currentPageId=project.pages[0].id;
   project.pages[0].widgets=[{id:'area-test',type:'device-thermostat-tile',deviceKind:'thermostat',presentation:'tile',title:'Own area test',entityId:'climate.one',x:10,y:10,width:300,height:260,readOnly:true,showName:true,showState:true}];
   await page.goto(url);await page.locator('#area-test strong').click();await page.locator('#properties details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
   const launch=page.locator('#properties').getByRole('button',{name:l[0],exact:true});await launch.click();let dialog=page.locator('.area-picker-dialog');await dialog.getByLabel(l[1],{exact:true}).selectOption('garden');
   assert.equal(await dialog.locator('.area-picker-result').count(),1);assert.ok((await dialog.locator('.area-picker-result').innerText()).includes('climate.two'));await dialog.getByRole('button',{name:l[4],exact:true}).click();await dialog.waitFor({state:'detached'});
   await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('gespeichert'));assert.equal(saved.pages[0].widgets[0].entityId,'climate.one');assert.equal(saved.pages[0].widgets[0].haAreaId,undefined);
   await launch.click();dialog=page.locator('.area-picker-dialog');await dialog.getByLabel(l[1],{exact:true}).selectOption('house');assert.equal(await dialog.locator('.area-picker-result').count(),1);assert.equal(await dialog.locator('option b').count(),0);
   await dialog.getByLabel(l[1],{exact:true}).selectOption('__unassigned__');assert.equal(await dialog.locator('.area-picker-result').count(),0);assert.equal(await dialog.getByRole('button',{name:l[3],exact:true}).isEnabled(),false);
   await dialog.getByLabel(l[1],{exact:true}).selectOption('garden');await dialog.locator('.area-picker-result').click();await dialog.getByRole('button',{name:l[3],exact:true}).click();await dialog.waitFor({state:'detached'});
   await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('gespeichert'));assert.equal(saved.pages[0].widgets[0].entityId,'climate.two');assert.equal(saved.pages[0].widgets[0].haAreaId,'garden');
   await page.reload();await page.locator('#area-test strong').click();await page.locator('#properties details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));await launch.click();dialog=page.locator('.area-picker-dialog');assert.equal(await dialog.getByLabel(l[1],{exact:true}).inputValue(),'garden');
   failed=true;await dialog.getByRole('button',{name:l[5],exact:true}).click();await page.waitForFunction(()=>!document.querySelector('.area-picker-dialog footer button').disabled);assert.equal(await dialog.getByRole('button',{name:l[3],exact:true}).isEnabled(),false);assert.equal(await dialog.locator('.area-picker-result').count(),0);failed=false;
   catalog.areas.pop();await dialog.getByRole('button',{name:l[5],exact:true}).click();await page.waitForFunction(()=>!document.querySelector('.area-picker-dialog footer button').disabled);assert.equal(await dialog.getByLabel(l[1],{exact:true}).inputValue(),'garden');assert.equal(await dialog.locator('.area-picker-result').count(),0);
   await page.setViewportSize({width:390,height:844});assert.equal(await dialog.evaluate(e=>e.getBoundingClientRect().width<=innerWidth&&e.scrollWidth<=e.clientWidth+1),true);await dialog.getByRole('button',{name:l[4],exact:true}).click();await dialog.waitFor({state:'detached'});await page.setViewportSize({width:1500,height:1000});catalog.areas.push({area_id:'garden',name:'Garten'});
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 }finally{await browser.close();}
});
