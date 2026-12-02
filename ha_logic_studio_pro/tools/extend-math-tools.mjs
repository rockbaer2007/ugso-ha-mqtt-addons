import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('registerMathTools')){console.log('Math tools already installed.');process.exit(0);}
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous math-tools anchor');return rows[0];};
const registration=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerValueTools'));
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addValueToolsToolbox');
if(palettes.length!==2)throw Error('Ambiguous math palette anchors');
const exports=one(tree.statements.filter(ts.isExportDeclaration));
const edits=[[0,'import {registerMathTools,addMathToolsToolbox} from "../math-tools-blocks.js";\n'],[exports.getStart(tree),`registerMathTools(${registration.arguments.map(n=>n.getText(tree)).join(',')});`],...palettes.map(n=>[n.end,`;addMathToolsToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`])];
let result=source;for(const[at,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,at)+text+result.slice(at);
await writeFile(path,result);console.log('Math calculation blocks installed.');
