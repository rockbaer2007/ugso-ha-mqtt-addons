import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
if(source.includes('registerSelectionColour'))throw Error('Selection/colour already installed');
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous selection/colour anchor: '+rows.length);return rows[0];};
const registration=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerTextTemplates'));
const palettes=nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='addTextTemplateToolbox');
if(palettes.length!==2)throw Error('Ambiguous toolbox anchors');
const textCase=one(nodes.filter(n=>ts.isCaseClause(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==='ugso_text_template'));
const call=textCase.statements[0].expression,block=call.arguments[0].getText(tree),child=call.arguments[1].getText(tree);
const exports=one(tree.statements.filter(ts.isExportDeclaration));
const sensor=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='sensorStateYaml'));
const valueReader=one(nodes.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text===sensor.arguments[1].getText(tree)));
let reader=textCase;while(!ts.isFunctionDeclaration(reader))reader=reader.parent;
const parent=valueReader.parameters[0].name.getText(tree),input=valueReader.parameters[1].name.getText(tree);
const types=['entities_area','entities_device','entities_label','temperature_convert','temperature_clamp'].map(x=>'ugso_'+x);
const edits=[[0,'import {registerSelectionColour,addSelectionColourToolbox,selectionColourYaml} from "../selection-colour-blocks.js";\n'],
 [exports.getStart(tree),`registerSelectionColour(${registration.arguments.map(n=>n.getText(tree)).join(',')});`],
 [textCase.getStart(tree),types.map(x=>`case${JSON.stringify(x)}:`).join('')+`return selectionColourYaml(${block},${child});`],
 [valueReader.body.getStart(tree)+1,`if(${JSON.stringify(types)}.includes(${parent}.getInputTargetBlock(${input})?.type))return \`{{ \${${reader.name.text}(${parent}.getInputTargetBlock(${input}))} }}\`;`],
 ...palettes.map(n=>[n.end,`;addSelectionColourToolbox(${n.arguments.map(a=>a.getText(tree)).join(',')})`])];
let result=source;for(const[at,text]of edits.sort((a,b)=>b[0]-a[0]))result=result.slice(0,at)+text+result.slice(at);
await writeFile(path,result);console.log('Selection and colour blocks installed in both modes and catalog');
