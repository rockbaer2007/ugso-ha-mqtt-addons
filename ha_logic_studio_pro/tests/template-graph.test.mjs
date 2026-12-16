import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {templateDefinitions,compileTemplateGraph} from '../web/template-graph.js';
import {createBlock} from '../web/catalog.js';
const raw=JSON.parse(await readFile(new URL('../web/reference-blocks.json',import.meta.url)));
const defs=new Map(templateDefinitions(raw).map(d=>[d.type,d]));
function graph(types){return {blocks:types.map((type,i)=>({...createBlock(defs.get(type)),id:'b'+i})),links:[]};}
function wire(plan,from,to,input='IN'){const b=plan.blocks[from];const output=defs.get(b.type).outputs[0].id;plan.links.push({from:[b.id,output],to:[plan.blocks[to].id,input]});}
test('only pure function-plan blocks are offered for HA templates',()=>{
  for(const type of ['STATE_IN','CONST','ADD','SEL','ROUND','TO_REAL','TEMPLATE_OUT','JINJA'])assert.ok(defs.has(type));
  for(const type of ['STATE_OUT','PROJECT_START','HA_READY','TON','CTU','JS','MQTT_PUBLISH'])assert.equal(defs.has(type),false);
});
test('entity power calculation produces Jinja and automatic availability',()=>{
  const plan=graph(['STATE_IN','STATE_IN','ADD','ROUND','TEMPLATE_OUT']);
  plan.blocks[0].params={oid:'sensor.phase_1',type:'REAL'};plan.blocks[1].params={oid:'sensor.phase_2',type:'REAL'};
  plan.blocks[3].params.DIGITS=1;
  wire(plan,0,2,'IN1');wire(plan,1,2,'IN2');wire(plan,2,3);wire(plan,3,4);
  const result=compileTemplateGraph(plan,defs);
  assert.match(result.state,/float\(0\).*\+.*float\(0\).*round\(1\)/);
  assert.equal(result.availability,'{{ has_value("sensor.phase_1") and has_value("sensor.phase_2") }}');
});
test('conditional selection retains false and true branches',()=>{
  const plan=graph(['STATE_IN','SEL','TEMPLATE_OUT']);plan.blocks[0].params={oid:'switch.pump',type:'BOOL'};
  plan.blocks[1].params.IN0=0;plan.blocks[1].params.IN1=150;
  wire(plan,0,1,'G');wire(plan,1,2);
  assert.match(compileTemplateGraph(plan,defs).state,/150 if .*bool\(false\).* else 0/);
});
test('raw expressions remain expressions and do not execute in JavaScript',()=>{
  const plan=graph(['JINJA','TEMPLATE_OUT']);plan.blocks[0].params.expression='states("sensor.power") | float(0)';wire(plan,0,1);
  assert.match(compileTemplateGraph(plan,defs).state,/states\("sensor.power"\)/);
  plan.blocks[0].params.expression='{% include "file" %}';assert.throws(()=>compileTemplateGraph(plan,defs),/without delimiters/);
});
test('cycles, missing connections and forged action blocks are rejected',()=>{
  const plan=graph(['ADD','ADD','TEMPLATE_OUT']);wire(plan,0,1,'IN1');wire(plan,1,0,'IN1');wire(plan,1,2);
  assert.throws(()=>compileTemplateGraph(plan,defs),/Rückkopplung/);
  assert.throws(()=>compileTemplateGraph(graph(['TEMPLATE_OUT']),defs),/Connect/);
  plan.blocks[0].type='STATE_OUT';assert.throws(()=>compileTemplateGraph(plan,defs),/Unknown/);
});
test('complex Jinja remains a lossless code block and cannot feed arithmetic',()=>{
 const plan=graph(['JINJA','TEMPLATE_OUT']);plan.blocks[0].params={mode:'template',expression:'{% set n = 2 %}{{ n }}'};wire(plan,0,1);
 assert.equal(compileTemplateGraph(plan,defs).state,'{% set n = 2 %}{{ n }}');
 const math=createBlock(defs.get('TO_REAL'));math.id='bmath';plan.blocks.splice(1,0,math);plan.links=[];wire(plan,0,1);wire(plan,1,2);
 assert.throws(()=>compileTemplateGraph(plan,defs),/directly/);
});
