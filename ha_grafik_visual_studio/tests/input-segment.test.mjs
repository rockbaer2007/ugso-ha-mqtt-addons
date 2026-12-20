import test from 'node:test';
import assert from 'node:assert/strict';
import {inputSpec,inputSubmission,inputText} from '../web/ha-input.js';
import {segmentClockTime} from '../web/segment-clock.js';
import {interactiveClockDefinitions} from '../web/widget-sets/interactive-design.js';
const widget={entityId:'input_number.own',inputType:'number'},entry={state:'1',attributes:{min:0,max:10,step:.5}};
test('typed number input accepts comma/point, applies decimals and rejects invalid bounds/step',()=>{
 assert.deepEqual(inputSubmission(widget,entry,'3,5'),{valid:true,value:3.5});
 for(const value of ['','1e3','1.25','NaN','-1','11'])assert.equal(inputSubmission(widget,entry,value).valid,false,value);
 assert.equal(inputSpec({...widget,inputStep:0},entry).available,false);
 assert.equal(inputSpec({...widget,inputMax:-1},entry).available,false);
 assert.equal(inputSpec(widget,{...entry,state:'unavailable'}).available,false);
 assert.equal(inputSubmission({...widget,inputDecimals:0},entry,'3.5').value,4);
});
test('helper type and local date/time capabilities are explicit, not inferred',()=>{
 assert.equal(inputSpec({...widget,entityId:'sensor.test'},entry).available,false);
 const date={entityId:'input_datetime.own',inputType:'date'},state={state:'2028-02-29',attributes:{has_date:true,has_time:false}};
 assert.equal(inputSubmission(date,state,'2028-02-29').valid,true);assert.equal(inputSubmission(date,state,'2027-02-29').valid,false);
 assert.equal(inputSpec({...date,inputType:'datetime'},state).available,false);
 const time={inputType:'time'};for(const value of ['25:00','12:99','12:30Z'])assert.equal(inputSubmission(time,null,value).valid,false);
 assert.equal(inputSubmission(time,null,'12:30:05').valid,true);
});
test('text lengths, literal contents and complete runtime feedback locales',()=>{
 const w={inputType:'text',entityId:'input_text.own',inputMaxLength:5},e={state:'abc',attributes:{min:2,max:10}};
 assert.equal(inputSubmission(w,e,'<b>').valid,true);assert.equal(inputSubmission(w,e,'123456').valid,false);assert.equal(inputSubmission(w,e,'').valid,false);
 for(const language of ['de','en','fr'])for(const key of ['apply','cancel','minus','plus','invalid','sent','error'])assert.ok(inputText(key,language));
});
test('segment clock uses IANA zone, 12/24 hours, seconds, leading zero and localized date',()=>{
 const date=new Date('2026-12-20T08:05:06Z');assert.equal(segmentClockTime({clockTimeZone:'UTC'},date).time,'08:05:06');
 assert.equal(segmentClockTime({clockTimeZone:'Europe/Berlin',clockSeconds:false,clockLeadingZero:false},date).time,'9:05');
 assert.equal(segmentClockTime({clockTimeZone:'UTC',clock12h:true},date).period,'AM');
 assert.equal(segmentClockTime({clockTimeZone:'No/Such'},date).error,true);
 assert.notEqual(segmentClockTime({clockTimeZone:'UTC',clockDateFormat:'long'},date,'de').date,segmentClockTime({clockTimeZone:'UTC',clockDateFormat:'long'},date,'fr').date);
});
test('existing digital/flip definitions unchanged; segment clock is additive',()=>{
 assert.deepEqual(interactiveClockDefinitions.map(d=>d.type),['interactive-clock-digital','interactive-clock-flip','interactive-clock-segment']);
 assert.equal(interactiveClockDefinitions[0].defaults.height,100);assert.equal(interactiveClockDefinitions[0].propertyGroups[0].fields.some(f=>f.key==='clockSegmentShape'),false);
});
