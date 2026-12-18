import test from 'node:test';
import assert from 'node:assert/strict';
import {accessRequest,accessText} from '../web/access-rights.js';
test('API context preserves revision, body, abort signal and explicit target project',()=>{
 const options={method:'PUT',body:'{}',headers:{'X-Project-Revision':'exact'},signal:new AbortController().signal};
 const [url,next]=accessRequest('api/project?project=other',options,{project:'main',page:'public'},'http://localhost/studio/');
 assert.equal(url,'api/project?project=other');assert.equal(next.headers.get('X-Project-Revision'),'exact');assert.equal(next.headers.get('X-Studio-Page'),'public');assert.equal(next.headers.get('X-Studio-Project'),'main');assert.equal(next.body,'{}');assert.equal(next.signal,options.signal);
});
test('no context headers are leaked to external URLs or static resources',()=>{
 for(const path of ['https://external.example/api/action','widget.png']){const options={method:'GET'};assert.deepEqual(accessRequest(path,options,{project:'private',page:'secret'},'http://localhost/studio/'),[path,options]);}
});
test('all permission editor labels have complete DE EN FR translations',()=>{
 for(const locale of ['de','en','fr'])for(const key of ['title','enabled','hint','project','page','all','subject','role','deny','view','operate','edit','targets','add','remove','save','close','error','saved','limit'])assert.notEqual(accessText(key,locale),key);
});
