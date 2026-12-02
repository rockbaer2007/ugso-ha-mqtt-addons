import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('registerEntityStateGroup')){console.log('Entity-state group already installed.');process.exit(0);}
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const registration=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerValueTools');
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addValueToolsToolbox');
const exports=tree.statements.filter(ts.isExportDeclaration);
if(registration.length!==1||palettes.length!==2||exports.length!==1)throw Error('Ambiguous entity-group anchors');
const edits=[[0,'import {registerEntityStateGroup,addEntityStateGroupToolbox} from "../entity-state-group-block.js";\n'],
 [exports[0].getStart(tree),`registerEntityStateGroup(${registration[0].arguments.map(n=>n.getText(tree)).join(',')});`],
 ...palettes.map(n=>[n.end,`;addEntityStateGroupToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`])];
let result=source;for(const [at,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,at)+text+result.slice(at);
await writeFile(path,result);console.log('Entity-state group installed in editor and catalog.');
