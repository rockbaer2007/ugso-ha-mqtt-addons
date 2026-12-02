import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('ioBrokerXml'))throw Error('Import format extension already installed');
const tree=ts.createSourceFile(path,source,99,true),nodes=[];
function walk(n){nodes.push(n);ts.forEachChild(n,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous import/tree anchor: '+rows.length);return rows[0];};
const exports=one(tree.statements.filter(ts.isExportDeclaration));
const imported=one(exports.exportClause.elements.filter(n=>n.name.text==='importIoBroker')).propertyName.text;
const fn=one(nodes.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text===imported));
const convert=one(nodes.filter(n=>ts.isFunctionDeclaration(n)&&n.parent===fn.body));
const final=convert.body.statements.at(-1);if(!ts.isReturnStatement(final))throw Error('Converter return missing');
const api=one(nodes.filter(n=>ts.isObjectLiteralExpression(n)&&n.properties.some(p=>p.name?.getText(tree)==='exportSelection')));
const snapshot=api.properties.find(p=>p.name?.getText(tree)==='snapshot').initializer;
const saved=one(nodes.filter(n=>ts.isCallExpression(n)&&n.getStart(tree)>=snapshot.getStart(tree)&&n.end<=snapshot.end));
const workspace=saved.arguments[0].getText(tree);
const B=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerProjectVariables')).arguments[0].getText(tree);
const edits=[[0,0,'import {ioBrokerXml,importedBlockState} from "../iobroker-import-format.js";\nimport {applyWorkspaceMapping} from "../virtual-points.js";\n'],
 [fn.body.getStart(tree)+1,fn.body.getStart(tree)+1,`${fn.parameters[0].name.text}=ioBrokerXml(${fn.parameters[0].name.text});`],
 [final.expression.getStart(tree),final.expression.end,`importedBlockState(${final.expression.getText(tree)},${convert.parameters[0].name.text})`],
 [api.getStart(tree)+1,api.getStart(tree)+1,`mapVirtualPoint:(source,entity,domains)=>applyWorkspaceMapping(${workspace},${B},source,entity,domains),`]];
let result=source;for(const[start,end,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,start)+text+result.slice(end);
await writeFile(path,result);console.log('Import formats, inactive blocks and live mapping API installed');
