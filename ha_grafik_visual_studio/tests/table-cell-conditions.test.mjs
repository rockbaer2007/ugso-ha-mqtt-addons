import test from 'node:test';
import assert from 'node:assert/strict';
import {interactiveColumns,tableCellMatches,tableCellRules,tableRowRule} from '../web/interactive-table.js';
import {interactiveTableDefinition,tableEntryGroups} from '../web/widget-sets/interactive-table.js';
import {interactiveText} from '../web/interactive-locales.js';
const widget={cellConditionsEnabled:true,countCellConditions:1,cellConditionKey1:'power',cellConditionOperator1:'>=',cellConditionValue1:'80',cellConditionColor1:'#ff0000'};
const rows=[{name:'Pump',power:100,status:'on'},{name:'UV',power:16,status:'off'}],columns=interactiveColumns({},rows);
test('cell conditions are opt-in and legacy row rules remain independent',()=>{
 assert.equal(tableCellRules({...widget,cellConditionsEnabled:false},rows[0],columns).size,0);
 assert.equal(tableCellRules({...widget,cellConditionsEnabled:undefined},rows[0],columns).size,0);
 const rowWidget={...widget,countRowConditions:1,rowConditionKey1:'name',rowConditionValue1:'Pump',rowConditionColor1:'blue'};
 assert.equal(tableRowRule(rowWidget,rows[0],columns).background,'blue');
 assert.deepEqual(tableCellRules(rowWidget,rows[0],columns).get('power'),{color:'#ff0000'});
 assert.equal(interactiveTableDefinition.propertyGroups.find(g=>g.masterKey==='cellConditionsEnabled').defaultEnabled,false);
 assert.deepEqual(interactiveTableDefinition.propertyGroups.slice(0,7).map(g=>g.label),['Allgemein','Sortierung','Zeilenbedingungen','CSS Tabelle – Darstellung','CSS Tabelle – Rahmenradius','CSS Tabelle – Rahmen','CSS Tabelle – Äußerer Schatten']);
});
test('numeric comparisons preserve zero and reject missing, nonfinite and unavailable thresholds',()=>{
 for(const [op,a,b,match]of [['===',0,'0',true],['!=','off','on',true],['>',2,'1',true],['<',1,'2',true],['>=',2,'2',true],['<=',2,'2',true],['===',false,'false',true],['===','on','on',true],['===',false,'0',false]])assert.equal(tableCellMatches(a,op,b),match);
 for(const v of [null,undefined,NaN,Infinity,'','unknown','unavailable',{},[],false])assert.equal(tableCellMatches(v,'>',80),false);
 assert.equal(tableCellMatches(10,'eval','10'),false);
 assert.equal(tableCellRules(widget,rows[1],columns).size,0);
});
test('all matching rules merge per property and later property wins',()=>{
 const w={...widget,countCellConditions:3,cellConditionKey2:'status',cellConditionValue2:'on',cellConditionTarget2:'power',cellConditionBackground2:'linear-gradient(red, blue)',cellConditionKey3:'power',cellConditionOperator3:'>',cellConditionValue3:0,cellConditionColor3:'#ffffff'};
 assert.deepEqual(tableCellRules(w,rows[0],columns).get('power'),{color:'#ffffff',background:'linear-gradient(red, blue)'});
 assert.equal(tableCellRules(w,rows[0],columns).has('name'),false);
});
test('keys override numeric indices; hidden and raw check fields, formula values and explicit targets work',()=>{
 const row={'0':'literal',status:'error',power:10};
 const w={...widget,countColumns:3,columnKey1:'status',columnHidden1:true,columnKey2:'power',columnKey3:'total',columnFormula3:'power * 2',cellConditionKey1:'0',cellConditionOperator1:'===',cellConditionValue1:'error',cellConditionTarget1:'1'};
 let c=interactiveColumns(w,[row]);assert.equal(tableCellRules(w,row,c).get('power').color,'#ff0000');
 w.cellConditionKey1='total';w.cellConditionOperator1='>=';w.cellConditionValue1=20;w.cellConditionTarget1='';assert.ok(tableCellRules(w,row,c).has('total'));
 w.cellConditionKey1='status';w.countColumns=1;w.columnKey1='power';w.cellConditionValue1='error';w.cellConditionOperator1='===';w.cellConditionTarget1='power';c=interactiveColumns(w,[row]);assert.ok(tableCellRules(w,row,c).has('power'));
 w.cellConditionTarget1='missing';assert.equal(tableCellRules(w,row,c).size,0);
 const literal=interactiveColumns({},[row]);assert.equal(tableCellRules({...widget,cellConditionKey1:'0',cellConditionOperator1:'===',cellConditionValue1:'literal'},row,literal).get('0').color,'#ff0000');
});
test('conditions never evaluate code or accept background resource URLs',()=>{
 for(const value of ['url(https://example.invalid/x)','image-set(url(x) 1x)','red; color:blue','var(--external)','r\\65 d']){
  const result=tableCellRules({...widget,cellConditionBackground1:value},rows[0],columns).get('power');assert.equal(result.background,undefined);
 }
 assert.equal(tableCellRules({...widget,cellConditionKey1:'constructor'},rows[0],columns).size,0);
 assert.equal(tableCellRules({...widget,cellConditionValue1:'process.exit()'},rows[0],columns).size,0);
});
test('condition counts and translated editor labels are bounded',()=>{
 const groups=tableEntryGroups({countCellConditions:999});
 assert.equal(groups.length,20);assert.equal(groups[19].label,'Zellbedingung [20]');
 assert.equal(interactiveText('Zellbedingung [2]','en'),'Cell condition [2]');
 assert.equal(interactiveText('Zellbedingung [2]','fr'),'Condition de cellule [2]');
 assert.equal(tableEntryGroups({countCellConditions:-1}).length,0);
});
