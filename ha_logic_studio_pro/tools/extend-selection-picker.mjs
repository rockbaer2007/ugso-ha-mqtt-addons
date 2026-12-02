import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const matches=nodes.filter(n=>ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.AmpersandAmpersandToken&&
 n.left.getText(tree).includes('==="yaml"')&&n.right.getText(tree).startsWith('["area_id","label_id","floor_id","device_id"].includes('));
if(matches.length!==1)throw Error('Ambiguous registry picker guard: '+matches.length);
const node=matches[0];
await writeFile(path,source.slice(0,node.getStart(tree))+node.right.getText(tree)+source.slice(node.end));
console.log('Native HA registry pickers enabled in both Blockly modes');
