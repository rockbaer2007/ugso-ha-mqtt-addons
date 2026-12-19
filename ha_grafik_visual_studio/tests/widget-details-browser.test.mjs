import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const url=process.env.WIDGET_DETAILS_TEST_URL;
test('real browser: literal text, numeric validation, safe Technic rows and optional gauge details',{skip:!url},async()=>{
  const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1200,height:850}}), errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(url);
    await page.evaluate(async()=>{
      const {renderMaterialWidget}=await import('/material-widgets.js');
      window.writes=[];
      const states={'input_text.own_widget_test':{state:'00123',attributes:{min:0,max:32}},'input_number.own_widget_test':{state:'0',attributes:{min:0,max:100}}};
      for(const [id,entityId,label] of [['literal','input_text.own_widget_test','Own literal text'],['numeric','input_number.own_widget_test','Own number']]) {
        const node=renderMaterialWidget({id,entityId,materialKind:'input',labelText:label,inputType:'number',maxLength:32},document,{runtime:true,states,write:async(entity,value)=>{window.writes.push({entity,value});return true;}});
        node.id=id;document.querySelector('#test').append(node);
      }
    });
    const input=page.getByRole('textbox',{name:'Own literal text'});
    assert.equal(await input.getAttribute('type'),'text');
    assert.equal(await input.getAttribute('inputmode'),'decimal');
    for(const text of ['00123','1e3','1.20','Étage <b>Nord</b>']) {
      await input.fill(text);await input.press('Enter');
      const last=await page.evaluate(()=>window.writes.at(-1));
      assert.deepEqual(last,{entity:'input_text.own_widget_test',value:text});
    }
    const number=page.getByRole('spinbutton',{name:'Own number'});
    await number.fill('');await number.press('Enter');
    assert.equal(await page.evaluate(()=>window.writes.filter(r=>r.entity.startsWith('input_number.')).length),0);
    await number.fill('12.5');await number.press('Enter');
    assert.deepEqual(await page.evaluate(()=>window.writes.at(-1)),{entity:'input_number.own_widget_test',value:12.5});
    await page.evaluate(async()=>{
      const {renderTechnicStatusList}=await import('/technic-status-list.js');
      const {renderGauge}=await import('/gauges.js');
      const root=document.querySelector('#test');
      const rows=renderTechnicStatusList({rowCount:2,valueType1:'text',rowEntityId1:'sensor.own_text',prefix1:'[',suffix1:']',valueType2:'bool',rowEntityId2:'sensor.own_bool'},document,{states:{'sensor.own_text':{state:'00123 <b>Nord</b>'},'sensor.own_bool':{state:'ON'}}});
      rows.id='technic';root.append(rows);
      const gauge=renderGauge({type:'gauge-radial',state:12.34,minValue:0,maxValue:100,digits:1,unit:'kWh',label:'Tank\nNord',labelColor:'#123456',unitColor:'#654321',scaleDigits:2,multilineLabel:true,enabledPropertyGroups:{'gauge-details':true}},document);
      gauge.id='own-gauge';root.append(gauge);
    });
    assert.match(await page.locator('#technic').innerText(),/\[00123 <b>Nord<\/b>\]/);
    assert.match(await page.locator('#technic').innerText(),/Ein/);
    assert.equal(await page.locator('#technic b').count(),0);
    assert.equal(await page.locator('#own-gauge tspan[fill="#654321"]').textContent(),' kWh');
    assert.equal(await page.locator('#own-gauge .gauge-instrument-label').innerText(),'Tank\nNord');
    assert.ok((await page.locator('#own-gauge svg text').allTextContents()).some(text=>text==='20.00'));
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
