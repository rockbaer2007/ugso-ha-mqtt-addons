import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
const tree=ts.createSourceFile(path,source,99,true),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const waits=nodes.filter(n=>ts.isArrayLiteralExpression(n)&&n.elements.some(e=>ts.isStringLiteral(e)&&e.text==='ha_js_pause')&&n.elements.some(e=>ts.isSpreadElement(e)&&e.expression.getText(tree)==='orderedOutputTypes'));
if(waits.length!==1)throw Error('Ambiguous async timer anchor');
const asyncEdit=waits[0].elements.some(e=>ts.isStringLiteral(e)&&e.text==='ha_js_pause_dynamic')?[]:
 [[waits[0].getStart(tree),waits[0].end,waits[0].getText(tree).replace('[','["ha_js_pause_dynamic",')]];
if(source.includes('addTimerToolbox')){
 let result=source;for(const[a,b,text]of asyncEdit)result=result.slice(0,a)+text+result.slice(b);
 await writeFile(path,result);process.exit(0);
}
const anchors=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerProjectVariables');
if(anchors.length!==1)throw Error('Ambiguous timer registration anchor');
const call=anchors[0],installed=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerTimerInputs');
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addProjectStartToolbox');
if(installed.length>1||palettes.length!==2)throw Error('Ambiguous timer extension anchors');
const code=`registerTimerInputs(${call.arguments.map(n=>n.getText(tree)).join(',')})`;
const edits=[...asyncEdit,...(installed.length?[[installed[0].getStart(tree),installed[0].end,code]]:[[call.parent.end,call.parent.end,code+';']])];
for(const p of palettes)edits.push([p.end,p.end,`;addTimerToolbox(${p.arguments.map(n=>n.getText(tree)).join(',')})`]);
let result=source;for(const[a,b,text]of edits.sort((x,y)=>y[0]-x[0]))result=result.slice(0,a)+text+result.slice(b);
const old='import {registerTimerInputs} from "../timer-inputs.js";';
if(installed.length&&!result.includes(old))throw Error('Timer import anchor missing');
result=installed.length?result.replace(old,'import {registerTimerInputs,addTimerToolbox} from "../timer-inputs.js";'):'import {registerTimerInputs,addTimerToolbox} from "../timer-inputs.js";\n'+result;
await writeFile(path,result);
