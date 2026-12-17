import test from 'node:test';
import assert from 'node:assert/strict';
import {projectChanges} from '../web/project-library.js';

test('version diff includes changed, added and removed nested fields without modifying projects',()=>{
 const before={name:'House',settings:{autoSave:true},pages:[{widgets:[{entityId:'sensor.power',state:0}]}],old:1};
 const after=structuredClone(before);after.pages[0].widgets[0].state=150;after.settings.unit='W';delete after.old;
 const snapshot=structuredClone(before),changes=projectChanges(before,after);
 assert.deepEqual(changes.map(item=>item.path).sort(),['old','pages.0.widgets.0.state','settings.unit']);
 assert.deepEqual(before,snapshot);assert.equal(changes.find(item=>item.path.endsWith('state')).after,150);
});
test('same data has no diff and deleted project can be compared',()=>{
 assert.deepEqual(projectChanges({a:1},{a:1}),[]);
 assert.deepEqual(projectChanges(null,{a:1}),[{path:'',before:null,after:{a:1}}]);
});
