import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('registerProjectVariables'))throw Error('Project variables already installed');
const tree=ts.createSourceFile(path,source,99,true),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous variable anchor '+rows.length);return rows[0];};
const registration=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerSelectionColour'));
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addSelectionColourToolbox');
if(palettes.length!==2)throw Error('Variable palettes missing');
const exports=one(tree.statements.filter(ts.isExportDeclaration));
const valueCase=one(nodes.filter(n=>ts.isCaseClause(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==='ugso_text_template'));
const valueCall=valueCase.statements[0].expression,block=valueCall.arguments[0].getText(tree),child=valueCall.arguments[1].getText(tree);
let reader=valueCase;while(!ts.isFunctionDeclaration(reader))reader=reader.parent;
const actionCase=one(nodes.filter(n=>ts.isCaseClause(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==='ugso_variable_set'));
let actionFunction=actionCase;while(!ts.isFunctionDeclaration(actionFunction))actionFunction=actionFunction.parent;
const actionBlock=actionFunction.parameters[0].name.getText(tree);
const asyncTypes=one(nodes.filter(n=>ts.isArrayLiteralExpression(n)&&n.elements[0]?.text==='ha_js_pause'&&n.elements.some(x=>x.text==='ha_js_action_wait')));
const callbacks=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree).endsWith('.registerToolboxCategoryCallback')&&['VARIABLE','UGSO_VARIABLES'].includes(n.arguments[0]?.text));
if(callbacks.length!==2)throw Error('Variable flyout callbacks missing');
const edits=[[0,'import {registerProjectVariables,addProjectVariableToolbox,projectVariableFlyout,projectVariableYaml} from "../project-variable-blocks.js";\n'],
 [exports.getStart(tree),`registerProjectVariables(${registration.arguments.map(n=>n.getText(tree)).join(',')});`],
 [valueCase.getStart(tree),`case"ugso_project_variable_get":return projectVariableYaml(${block},${child});`],
 [actionCase.getStart(tree),`case"ugso_project_variable_define":case"ugso_project_variable_set":return projectVariableYaml(${actionBlock},key=>${reader.name.text}(${actionBlock}.getInputTargetBlock(key)));`],
 [asyncTypes.end-1,',"ha_js_project_variable_define","ha_js_project_variable_set"'],
 ...palettes.map(n=>[n.end,`;addProjectVariableToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`])];
// Replacements for callbacks need explicit ranges, while other edits are insertions.
let result=source;
const replacements=callbacks.map(n=>{const callback=n.arguments[1],mode=n.arguments[0].text==='VARIABLE'?'js':'yaml';return [callback.getStart(tree),callback.end,`workspace=>projectVariableFlyout((${callback.getText(tree)})(workspace),${JSON.stringify(mode)})`];});
const changes=[...edits.map(([at,text])=>[at,at,text]),...replacements];
for(const[start,end,text]of changes.sort((a,b)=>b[0]-a[0]))result=result.slice(0,start)+text+result.slice(end);
await writeFile(path,result);
console.log('Project variables installed in both Blockly modes.');
