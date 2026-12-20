import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

test('widget and tool catalogs use running version, retain future gates and recover from health failures', {skip:!process.env.PLAYWRIGHT_MODULE}, async()=>{
  const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
  let version='0.1.260',healthStatus=200;const writes=[],healthRequests=[];
  const html=`<html lang="de"><body>
    ${['widget','tool'].map(kind=>`<section id="settings-panel-${kind==='widget'?'widgets':'tools'}"><div class="settings-package-install"></div><p id="${kind}-package-message" role="status"></p></section>`).join('')}
    <script type="module">
      import {mountPackageBrowser} from '/package-browser.js';
      import {setLanguagePreference} from '/localization.js';
      setLanguagePreference(new URLSearchParams(location.search).get('locale')||'de');
      for(const kind of ['widget','tool'])mountPackageBrowser(kind,{installedPackages:async()=>[],install:async()=>{throw Error('No installation in this test')}}).open();
    </script></body></html>`;
  const server=createServer(async(req,res)=>{
    if(req.method!=='GET'){writes.push(req.url);res.writeHead(405).end();return;}
    if(req.url.startsWith('/?')||req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
    if(req.url==='/health'){healthRequests.push(version);res.writeHead(healthStatus,{'Content-Type':'application/json'});res.end(JSON.stringify(healthStatus===200?{version}:{error:'offline'}));return;}
    if(req.url==='/api/package-catalog'){
      res.setHeader('Content-Type','application/json');res.end(JSON.stringify({catalog_url:'https://example.invalid',packages:['widget','tool'].flatMap(kind=>[
        ['calendar','0.1.267'],['printer','0.1.261'],['solar','0.1.280'],['future','0.1.323']
      ].map(([name,min])=>({id:`demo.${kind}.${name}`,kind,name,version:'1.0.0',license:'MIT',minimum_studio_version:min})))}));return;
    }
    try {
      // Serve only the first-party module directory used by this loopback fixture.
      const base=new URL('../web/',import.meta.url);const target=new URL(req.url.slice(1),base);
      if(!target.href.startsWith(base.href))throw Error('path');
      res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'image/svg+xml');res.end(await readFile(target));
    }catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const base=`http://127.0.0.1:${server.address().port}/`;
    for(const locale of ['de','en','fr']){
      version='0.1.260';await page.goto(base+'?locale='+locale);
      await page.locator('article').nth(7).waitFor();
      for(const kind of ['widgets','tools'])assert.equal(await page.locator(`#settings-panel-${kind} article button:disabled`).count(),4);
      version='0.1.322';
      for(const kind of ['widgets','tools'])await page.locator(`#settings-panel-${kind} .package-source-content > button`).click();
      await page.waitForFunction(()=>document.querySelectorAll('article button:not(:disabled)').length===6);
      for(const kind of ['widgets','tools']){
        assert.equal(await page.locator(`#settings-panel-${kind} article button:disabled`).count(),1);
        assert.equal(await page.locator(`#settings-panel-${kind} article`).filter({hasText:'future'}).locator('button').isDisabled(),true);
      }
      healthStatus=503;await page.reload();await page.waitForFunction(()=>Array.from(document.querySelectorAll('[role=status]')).every(e=>e.textContent==='offline'));
      assert.equal(await page.locator('article button').count(),0);
      healthStatus=200;version='invalid';await page.reload();
      await page.waitForFunction(()=>Array.from(document.querySelectorAll('[role=status]')).every(e=>e.textContent.length>20));
      const text=await page.locator('[role=status]').first().innerText();
      assert.ok(locale==='de'?text.includes('Studio-Version'):locale==='en'?text.includes('Studio version'):text.includes('version de Studio'));
      assert.equal(await page.locator('article button').count(),0);
      version='0.1.322';await page.reload();await page.waitForFunction(()=>document.querySelectorAll('article button:not(:disabled)').length===6);
    }
    assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);assert.ok(healthRequests.length>=24);
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
});
