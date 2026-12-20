import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const url=process.env.TABLE_CELL_TEST_URL;
test('table cells: property editor, save/reload, HA attribute updates, filtering and mobile DE EN FR',{skip:!url},async()=>{
 const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1450,height:950}});page.setDefaultTimeout(15000);
  const base=await(await page.request.get(url+'api/project')).json();let project,saved,cursor=0,writes=0;
  const data=[{name:'Pump',power:150,status:'error'},{name:'UV',power:16,status:'ok'},{name:'Missing',power:'unavailable',status:'unknown'},{name:'Zero',power:0,status:'ok'}];
  const state={entity_id:'sensor.own_table',state:'4',attributes:{readings:data}};
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/project*',r=>{const path=new URL(r.request().url()).pathname;if(r.request().method()==='PUT')saved=r.request().postDataJSON();return r.fulfill({headers:{'X-Project-Revision':'own-test'},json:path.endsWith('/projects')?[{id:'main',name:'Own table'}]:path.endsWith('/project-library')?{project:saved||project,revision:'own-test',projects:[],versions:[]}:saved||project});});
  await page.route('**/api/states*',r=>r.fulfill({json:{states:[state]}}));
  await page.route('**/api/ha-updates*',r=>r.fulfill({json:{cursor:++cursor,ready:true,status:'ready',changed:[state.entity_id]}}));
  await page.route('**/api/commands',r=>{writes++;return r.fulfill({status:403,json:{error:'No writes in this test'}});});
  for(const [locale,heading]of [['de','Zellbedingungen'],['en','Cell conditions'],['fr','Conditions des cellules']]){
   saved=undefined;data[0].power=150;project=structuredClone(base);project.settings={...project.settings,autoSave:false,widgetLocale:locale};project.pages=project.pages.slice(0,1);project.currentPageId=project.pages[0].id;project.pages[0].page={width:950,height:700};
   const w={id:'cells',name:'Own table',type:'interactive-table',x:10,y:10,width:800,height:360,entityId:state.entity_id,entityAttribute:'readings',tableData:JSON.stringify(data),countColumns:3,columnKey1:'name',columnKey2:'power',columnKey3:'status',columnHidden3:true,sortable1:true,sortable2:true,columnFilterable1:true,pagination:true,rowsPerPage:2,showHead:true,headerHeight:35,columnHeight:40,cellConditionsEnabled:true,countCellConditions:3,cellConditionKey1:'power',cellConditionOperator1:'>=',cellConditionValue1:'80',cellConditionColor1:'#ff0000',cellConditionKey2:'status',cellConditionValue2:'error',cellConditionTarget2:'power',cellConditionBackground2:'linear-gradient(red, blue)',cellConditionKey3:'power',cellConditionOperator3:'>',cellConditionValue3:100,cellConditionColor3:'#ffffff',countRowConditions:1,rowConditionKey1:'status',rowConditionValue1:'error',rowConditionColor1:'#333333',rowConditionValueColor1:'#ffff00'};
   Object.assign(w,{textColor:'#e7ecee',backgroundHeader:'#202b38',backgroundOddRow:'#202426',backgroundEvenRow:'#26313d'});
   project.pages[0].page.background='#101a24';project.pages[0].page.textColor='#e7ecee';
   project.pages[0].widgets=[w,{...w,id:'old',name:'Legacy table',y:390,height:220,entityId:'',cellConditionsEnabled:false,rowsPerPage:4}];
   await page.goto(url);await page.locator('#cells tbody tr').first().waitFor();await page.locator('#cells th').first().click();await page.getByText(heading,{exact:true}).click();
   const master=page.locator('#properties summary').filter({hasText:heading}).locator('input[type=checkbox]');assert.equal(await master.isChecked(),true);await master.uncheck();await master.check();
   await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('gespeichert'));assert.equal(saved.pages[0].widgets[0].countCellConditions,3);assert.equal(saved.pages[0].widgets[0].cellConditionsEnabled,true);
   await page.reload();await page.locator('#cells tbody tr').first().waitFor();
   await page.goto(url+'?mode=runtime');await page.locator('#cells tbody tr').filter({hasText:'Pump'}).waitFor();
   const power=()=>page.locator('#cells tbody tr').filter({hasText:'Pump'}).locator('td').nth(1);
   assert.equal(await power().evaluate(e=>e.style.color),'rgb(255, 255, 255)');assert.ok((await power().evaluate(e=>e.style.background)).includes('linear-gradient'));
   assert.equal(await page.locator('#old tbody td').nth(1).evaluate(e=>e.style.color),'');
   data[0].power=20;await page.waitForFunction(()=>Array.from(document.querySelectorAll('#cells tbody tr')).find(e=>e.textContent.includes('Pump'))?.children[1].textContent==='20');
   assert.equal(await power().evaluate(e=>e.style.color),'');assert.ok((await power().evaluate(e=>e.style.background)).includes('linear-gradient'));
   const next=page.locator('#cells .interactive-table-pagination button').last();await next.click();assert.equal(await page.locator('#cells tbody tr').count(),2);assert.ok((await page.locator('#cells tbody').innerText()).includes('unavailable'));
   await page.locator('#cells th').nth(1).locator('button').first().click();assert.ok(await page.locator('#cells tbody tr').count()>0);
   await page.locator('#cells details summary').click();await page.locator('#cells details').getByRole('checkbox',{name:'UV',exact:true}).uncheck();
   assert.ok(!(await page.locator('#cells tbody').innerText()).includes('UV'));
   await page.locator('#cells details').getByRole('checkbox',{name:'UV',exact:true}).check();
   await page.locator('#cells details summary').click();
   if(process.env.TABLE_CELL_SCREENSHOT)await page.screenshot({path:process.env.TABLE_CELL_SCREENSHOT.replace('.png','-desktop-'+locale+'.png')});
   await page.setViewportSize({width:390,height:844});assert.equal(await page.locator('#cells .interactive-table').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
   if(process.env.TABLE_CELL_SCREENSHOT)await page.screenshot({path:process.env.TABLE_CELL_SCREENSHOT.replace('.png','-'+locale+'.png')});
   await page.setViewportSize({width:1450,height:950});
  }
  assert.equal(writes,0);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});
