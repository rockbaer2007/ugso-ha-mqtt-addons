import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../custom_components/ha_grafik_visual_studio/www/panel.js',import.meta.url),'utf8');

function fixture({addons=[{slug:'local_ha_grafik_visual_studio'}],url='/api/hassio_ingress/test-session/'}={}){
 let Panel;
 class Element {attachShadow(){this.shadowRoot={querySelector:()=>({tag:'style'}),replaceChildren(...nodes){this.nodes=nodes;}};}}
 const document={cookie:'',createElement:tag=>({tag})},calls=[];
 vm.runInNewContext(source,{HTMLElement:Element,customElements:{get:()=>undefined,define:(name,value)=>{assert.equal(name,'ha-grafik-ingress-panel-v0311');Panel=value;}},document,location:{origin:'http://192.0.2.1',protocol:'http:'},URL});
 const panel=new Panel();panel._panel={config:{addon_suffix:'_ha_grafik_visual_studio',path:'/runtime'}};
 panel._hass={user:{id:'own-admin'},async callWS(request){calls.push(request);if(request.endpoint==='/addons')return {addons};if(request.endpoint.endsWith('/info'))return {ingress:true,ingress_url:url};if(request.endpoint==='/ingress/session')return {session:'fixture-only-session'};throw Error('Unexpected request');}};
 return {panel,document,calls};
}
test('native HA panel resolves ingress from app details when summary lacks flags',async()=>{
 const {panel,document,calls}=fixture();await panel._openPanel();
 assert.deepEqual(calls.map(x=>x.endpoint),['/addons','/addons/local_ha_grafik_visual_studio/info','/ingress/session']);
 assert.equal(panel._frame.src,'/api/hassio_ingress/test-session/runtime');
 assert.equal(panel._frame.title,'HA Grafik Runtime');
 assert.match(document.cookie,/ingress_session=fixture-only-session/);
 assert.equal(calls[2].data.user_id,'own-admin');
});
test('two matching installations cannot silently select the wrong app',async()=>{
 const {panel,calls}=fixture({addons:[{slug:'local_ha_grafik_visual_studio'},{slug:'repository_ha_grafik_visual_studio'}]});await panel._openPanel();
 assert.equal(calls.length,1);assert.equal(panel._frame,undefined);
 assert.match(panel.shadowRoot.nodes[1].textContent,/Mehrere Studio-Apps/);
});
test('external or non-ingress URLs are rejected before creating a session',async()=>{
 for(const url of ['https://example.test/api/hassio_ingress/test/','/api/auth/','/api/hassio_ingress/test/?next=other']){
  const {panel,document,calls}=fixture({url});await panel._openPanel();
  assert.equal(panel._frame,undefined);assert.equal(document.cookie,'');assert.equal(calls.length,2);
 }
});
test('editor and runtime module imports register the versioned element only once',()=>{
 const registry=new Map();let definitions=0;
 const customElements={get:name=>registry.get(name),define:(name,value)=>{assert.equal(registry.has(name),false);definitions++;registry.set(name,value);}};
 for(let index=0;index<2;index++)vm.runInNewContext(source,{HTMLElement:class{},customElements});
 assert.equal(definitions,1);
});
