const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createRequire}=require('node:module');
const {JSDOM}=createRequire(path.resolve(__dirname,'../../dashboard_user_manager/package.json'))('jsdom');

for(const provider of ['callmebot','callmebot_signal']) {
  const directory=path.resolve(__dirname,'../..',provider,'app/static');
  const read=name=>fs.readFileSync(path.join(directory,name),'utf8');
  const key=provider==='callmebot'?'ugso-callmebot':'ugso-callmebot-signal';
  test(`${provider}: restored preferences and language/theme buttons preserve unsaved profile, message and MQTT fields without writes`,async()=>{
    const dom=new JSDOM(read('index.html'),{url:'https://offline.invalid/',runScripts:'outside-only'}),w=dom.window,calls=[];
    try {
      w.localStorage.setItem(key+'-language','fr');w.localStorage.setItem(key+'-appearance','dark');
      w.requestId=()=> 'offline-test-id';
      w.fetch=async(url,options={})=>{
        calls.push(options);
        assert.notEqual(options.method,'POST','changing header preferences must never send anything');
        return {ok:true,json:async()=>({csrf:'test',profiles:[{id:'existing',name:'Original <>&',phone:'+49123456789'}],default_profile:'existing',recent:[],history:[],connected:false,mqtt:{host:'original-broker',port:1883,use_supervisor:true},topic:'ugso/'+provider+'/send'})};
      };
      vm.runInContext(read('admin.mjs').replace(/^export /gm,''),dom.getInternalVMContext());
      vm.runInContext(read('app.js').replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,''),dom.getInternalVMContext());
      for(let i=0;i<15;i++)await new Promise(resolve=>setImmediate(resolve));
      assert.equal(w.document.documentElement.lang,'fr');assert.equal(w.document.body.dataset.theme,'dark');
      assert.equal(w.document.querySelector('[data-language="fr"]').getAttribute('aria-pressed'),'true');
      assert.equal(w.document.querySelector('[data-appearance="dark"]').getAttribute('aria-pressed'),'true');
      assert.equal(w.document.querySelector('select#language'),null);assert.equal(w.document.querySelector('select#appearance'),null);
      const values={name:'Unsaved recipient',key:'unsaved-private-key',message:'Unsent message','mqtt-host':'unsaved-broker','mqtt-password':'unsaved-password','backup-password':'unsaved-backup-password'};
      for(const [id,value] of Object.entries(values))w.document.getElementById(id).value=value;
      for(const locale of ['de','en','fr','system']) {
        const button=w.document.querySelector(`[data-language="${locale}"]`);button.click();
        assert.equal(button.getAttribute('aria-pressed'),'true');assert.equal(w.localStorage.getItem(key+'-language'),locale);
        assert.equal(w.document.querySelectorAll('[data-language][aria-pressed="true"]').length,1);
        for(const [id,value] of Object.entries(values))assert.equal(w.document.getElementById(id).value,value,id);
        assert.ok(w.document.querySelector('#profiles').textContent.includes('Original <>&'));
      }
      for(const appearance of ['light','dark','system']) {
        const button=w.document.querySelector(`[data-appearance="${appearance}"]`);button.click();
        assert.equal(button.getAttribute('aria-pressed'),'true');assert.equal(w.document.body.dataset.theme,appearance);assert.equal(w.localStorage.getItem(key+'-appearance'),appearance);
        assert.equal(w.document.querySelectorAll('[data-appearance][aria-pressed="true"]').length,1);
        for(const [id,value] of Object.entries(values))assert.equal(w.document.getElementById(id).value,value,id);
      }
      assert.equal(calls.length,1);assert.equal(w.document.querySelectorAll('header h1').length,1);
    } finally {w.close();}
  });
}
