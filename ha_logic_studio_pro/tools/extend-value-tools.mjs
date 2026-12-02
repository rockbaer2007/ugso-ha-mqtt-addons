import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('registerValueTools')){console.log('Value tools already installed.');process.exit(0);}
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const registration=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerProjectServices');
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addProjectServicesToolbox');
const exports=tree.statements.filter(ts.isExportDeclaration);
if(registration.length!==1||palettes.length!==2||exports.length!==1)throw Error('Ambiguous value-tools anchors');
const edits=[[0,'import {registerValueTools,addValueToolsToolbox} from "../value-tools-blocks.js";\n'],[exports[0].getStart(tree),`registerValueTools(${registration[0].arguments.slice(0,5).map(n=>n.getText(tree)).join(',')});`],
 ...palettes.map(n=>[n.end,`;addValueToolsToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`])];
let result=source;for(const [at,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,at)+text+result.slice(at);
await writeFile(path,result);console.log('JSON-path block installed in editor and catalog.');
