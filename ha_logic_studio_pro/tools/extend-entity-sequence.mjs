import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('registerEntitySequence')){console.log('Entity sequence already installed.');process.exit(0);}
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous sequence anchor');return rows[0];};
const registration=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerEntityStateGroup'));
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addEntityStateGroupToolbox');
if(palettes.length!==2)throw Error('Ambiguous sequence palette anchors');
const exports=one(tree.statements.filter(ts.isExportDeclaration));
const asyncTypes=one(nodes.filter(n=>ts.isArrayLiteralExpression(n)&&n.elements[0]?.text==='ha_js_pause'&&n.elements.some(x=>x.text==='ha_js_action_wait')));
const edits=[[0,'import {registerEntitySequence,addEntitySequenceToolbox} from "../entity-sequence-blocks.js";\n'],
 [exports.getStart(tree),`registerEntitySequence(${registration.arguments.map(n=>n.getText(tree)).join(',')});`],
 ...palettes.map(n=>[n.end,`;addEntitySequenceToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`]),
 [asyncTypes.end-1,',"ha_js_entities_each","ha_js_entity_action"']];
let result=source;for(const[at,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,at)+text+result.slice(at);
await writeFile(path,result);console.log('Sequential entity blocks installed.');
