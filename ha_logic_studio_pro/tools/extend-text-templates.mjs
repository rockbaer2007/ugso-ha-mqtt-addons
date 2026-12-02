import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous text-template anchor: '+rows.length);return rows[0];};
const registration=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerSensorStateBlocks'));
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addValueToolsToolbox');
if(palettes.length!==2)throw Error('Ambiguous text palettes');
const literal=n=>ts.isStringLiteral(n)&&n.text==='ugso_text';
const textCase=one(nodes.filter(n=>ts.isCaseClause(n)&&literal(n.expression)));
let reader=textCase;while(!ts.isFunctionDeclaration(reader))reader=reader.parent;
const child=one(nodes.filter(n=>ts.isVariableDeclaration(n)&&n.initializer&&ts.isArrowFunction(n.initializer)&&n.initializer.getText(tree).includes(reader.name.text+'('+reader.parameters[0].name.getText(tree)+'.getInputTargetBlock(')));
const block=reader.parameters[0].name.getText(tree);
const exports=one(tree.statements.filter(ts.isExportDeclaration));
const edits=[[0,'import {registerTextTemplates,addTextTemplateToolbox,textTemplateYaml} from "../text-template-blocks.js";\n'],
  [exports.getStart(tree),`registerTextTemplates(${registration.arguments.map(n=>n.getText(tree)).join(',')});`],
  [textCase.getStart(tree),`case"ugso_text_template":return textTemplateYaml(${block},${child.name.getText(tree)});`],
  ...palettes.map(n=>[n.end,`;addTextTemplateToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`])];
const sensor=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='sensorStateYaml'));
const valueReader=one(nodes.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text===sensor.arguments[1].getText(tree)));
const parent=valueReader.parameters[0].name.getText(tree),input=valueReader.parameters[1].name.getText(tree);
const wrapper=[valueReader.body.getStart(tree)+1,`if(${parent}.getInputTargetBlock(${input})?.type==="ugso_text_template")return \`{{ \${${reader.name.text}(${parent}.getInputTargetBlock(${input}))} }}\`;`];
if(source.includes('registerTextTemplates')){
 if(valueReader.body.getText(tree).includes('ugso_text_template'))throw Error('Text templates already installed');
 await writeFile(path,source.slice(0,wrapper[0])+wrapper[1]+source.slice(wrapper[0]));
 console.log('Native value wrapper installed.');process.exit(0);
}
edits.push(wrapper);
let result=source;for(const[at,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,at)+text+result.slice(at);
await writeFile(path,result);console.log('Text templates installed in both Blockly modes.');
