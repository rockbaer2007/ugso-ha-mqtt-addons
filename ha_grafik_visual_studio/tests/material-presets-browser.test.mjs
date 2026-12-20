import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const url=process.env.MATERIAL_PRESETS_TEST_URL;
test('Material presets: real editor, cancel, conflict approval, undo, save/reload and mobile DE EN FR',{skip:!url},async()=>{
  const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1500,height:1000}}),errors=[],writes=[];
    page.on('pageerror',error=>errors.push(error.message));
    const manifest=JSON.parse(await readFile(process.env.MATERIAL_MANIFEST,'utf8'));
    const base=await (await page.request.get(new URL('api/project',url).href)).json();
    let fixture,saved;
    await page.route('**/api/project*',route=>{if(route.request().method()==='PUT')saved=route.request().postDataJSON();return route.fulfill({json:saved||fixture});});
    await page.route('**/api/widget-packages',route=>route.fulfill({json:{packages:[manifest]}}));
    for(const path of ['material-value','switch','helper-value','widget-actions/execute'])await page.route(`**/api/${path}`,route=>{writes.push(path);return route.fulfill({json:{accepted:true}});});
    for(const locale of ['de','en','fr']){
      fixture=structuredClone(base);saved=undefined;fixture.settings={...fixture.settings,autoSave:false,widgetLocale:locale};
      const def=manifest.widgets.find(w=>w.defaults.materialKind==='value');
      fixture.pages[0].widgets=[{...def.defaults,id:'own-preset',type:def.type,x:20,y:20,width:260,height:120,fontSize:17,labelText:'Own <img src=x onerror=alert(1)>',entityId:'sensor.own_material',backgroundColor:'#123456',textColor:'#abcdef',enabledPropertyGroups:{'card-css-font':true,'card-css-background':true},actions:[{type:'none'}]}];
      fixture.currentPageId=fixture.pages[0].id;
      await page.goto(url);await page.locator('#own-preset').dispatchEvent('click');
      const {materialPresetText:t}=await import('../web/material-presets-editor.js');
      const open=()=>page.getByRole('button',{name:t('title',locale),exact:true}).click();
      await open();const dialog=page.locator('.material-presets-dialog');
      await dialog.locator('[data-preset=compact]').click();assert.equal(await dialog.getByRole('button',{name:t('apply',locale),exact:true}).isEnabled(),false);
      assert.equal(await dialog.locator('img,iframe,canvas').count(),0);
      assert.equal(await dialog.locator('.material-preset-preview').count(),3);
      await page.keyboard.press('Escape');assert.equal(await dialog.count(),0);
      await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('gespeichert'));
      assert.equal(saved.pages[0].widgets[0].fontSize,17,JSON.stringify(saved.pages.map(p=>({id:p.id,widgets:p.widgets.map(w=>({id:w.id,fontSize:w.fontSize}))}))));
      await open();await dialog.locator('[data-preset=compact]').click();await dialog.locator('input[type=checkbox]').check();
      await dialog.getByRole('button',{name:t('apply',locale),exact:true}).click();
      await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('gespeichert'));
      assert.equal(saved.pages[0].widgets[0].fontSize,12);
      for(const key of ['entityId','backgroundColor','textColor','x','y','width','height','actions'])assert.deepEqual(saved.pages[0].widgets[0][key],fixture.pages[0].widgets[0][key]);
      await page.keyboard.press('Control+z');await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('gespeichert'));assert.equal(saved.pages[0].widgets[0].fontSize,17);
      await page.reload();await page.locator('#own-preset').dispatchEvent('click');await open();await page.setViewportSize({width:390,height:844});
      await dialog.locator('[data-preset=large]').click();assert.equal(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1),true);
      if(process.env.MATERIAL_PRESETS_SCREENSHOT)await dialog.screenshot({path:process.env.MATERIAL_PRESETS_SCREENSHOT.replace('.png',`-${locale}.png`)});
      await page.keyboard.press('Escape');await page.setViewportSize({width:1500,height:1000});
    }
    const audit=await page.evaluate(async manifest=>{
      const {MATERIAL_PRESETS,planMaterialPreset,applyMaterialPreset}=await import('/material-presets.js');
      const {materialPresetPreview,openMaterialPresets}=await import('/material-presets-editor.js');
      const definitionFor=type=>manifest.widgets.find(def=>def.type===type),widgets=manifest.widgets.map((def,index)=>({...def.defaults,type:def.type,id:`schema-${index}`}));
      const before=JSON.stringify(widgets),counts=[];
      for(const preset of MATERIAL_PRESETS){const plan=planMaterialPreset(widgets,definitionFor,preset),updated=applyMaterialPreset(plan,widgets,definitionFor,{replace:true});counts.push({eligible:plan.rows.length,skipped:plan.skipped.length,changes:plan.changes});
        for(const row of plan.rows){const w=updated.find(w=>w.id===row.id);const preview=materialPresetPreview({...w,image:'https://example.invalid/image',contentIsHtml:true,cardText:'<img src=x onerror=alert(1)>',dataJson:'[{"image":"https://example.invalid/image"}]'},document,{projectStyle:'material3',pageTheme:'light'});document.body.append(preview);if(preview.querySelector('img,iframe,canvas,script'))throw new Error('Unsafe preview');preview.remove();}}
      const selected=[structuredClone(widgets.find(w=>w.materialKind==='value')),{id:'industrial',type:'industrial/tank',housing:{colour:'red'}}];
      let applied=false;const dialog=openMaterialPresets({widgets:selected,definitionFor,locale:'en',apply:()=>{applied=true;}});
      dialog.querySelector('[data-preset=compact]').click();const check=dialog.querySelector('input');check.checked=true;check.onchange();
      selected[0].entityId='sensor.changed_while_open';dialog.querySelector('.material-preset-actions button:last-child').click();
      const rejected=!applied&&dialog.querySelector('[role=status]').textContent.includes('changed');dialog.querySelector('.material-preset-actions button:first-child').click();delete selected[0].entityId;
      return {counts,rejected,unchanged:JSON.stringify(widgets)===before};
    },manifest);
    assert.ok(audit.counts.every(row=>row.eligible>35&&row.skipped>0&&row.eligible+row.skipped===49));assert.equal(audit.rejected,true);assert.equal(audit.unchanged,true);
    assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  }finally{await browser.close();}
});
