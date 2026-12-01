import ts from 'typescript';
import {readFile,writeFile} from 'node:fs/promises';
const path=process.argv[2]??'web/vendor/pro-blocks.js',source=await readFile(path,'utf8');
const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nodes=[];
function walk(node){nodes.push(node);ts.forEachChild(node,walk);}walk(tree);
const one=rows=>{if(rows.length!==1)throw Error('Ambiguous catalog anchor');return rows[0];};
const exports=tree.statements.filter(ts.isExportDeclaration);
if(source.includes('createBlockCatalogTools')){
  if(exports.length===2){
    const extra=exports[1],names=extra.exportClause.elements.map(x=>x.getText(tree)).join(',');
    const result=source.slice(0,extra.getStart(tree))+source.slice(extra.end);
    const at=exports[0].exportClause.end-1;
    await writeFile(path,(result.slice(0,at)+','+names+result.slice(at)).trimEnd()+'\n');
  }
  else await writeFile(path,source.trimEnd()+'\n');
  console.log('Catalog tools already installed.');process.exit(0);
}
const registration=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree)==='registerProjectServices'));
const mount=one(tree.statements.filter(n=>ts.isFunctionDeclaration(n)&&n.body.getText(tree).includes('.inject(')));
const setLocale=mount.body.statements[0].expression.expression.getText(tree);
const toolboxDecl=one(nodes.filter(n=>ts.isVariableDeclaration(n)&&n.initializer&&ts.isConditionalExpression(n.initializer)&&n.initializer.getText(tree).includes('==="js"')));
const conditional=toolboxDecl.initializer;
const jsToolbox=conditional.whenTrue.expression.getText(tree),yaml=conditional.whenFalse;
const injection=one(nodes.filter(n=>ts.isCallExpression(n)&&n.expression.getText(tree).endsWith('.inject')));
const theme=injection.arguments[1].properties.find(p=>p.name?.getText(tree)==='theme').initializer;
const modeName=mount.parameters[4].name.getText(tree);
const transformed=ts.transform(theme,[context=>{
 const visit=node=>ts.isIdentifier(node)&&node.text===modeName?ts.factory.createIdentifier('mode'):ts.visitEachChild(node,visit,context);return node=>ts.visitNode(node,visit);
}]);
const themeCode=ts.createPrinter().printNode(ts.EmitHint.Expression,transformed.transformed[0],tree);transformed.dispose();
const code=`\nconst {getBlockCatalog,renderCatalogImage,disposeCatalogRenderer}=createBlockCatalogTools(${registration.arguments[0].getText(tree)},{setLanguage:${setLocale},jsTypes:${registration.arguments[4].getText(tree)},themeFor:mode=>${themeCode},toolboxFor:(locale,mode)=>{const toolbox=mode==='js'?${jsToolbox}(locale,{whatsapp:{},signal:{}}):${yaml.expression.getText(tree)}(${yaml.arguments[0].getText(tree)},locale);addSensorStateToolbox(toolbox,mode);addStateBranchToolbox(toolbox,mode);addProjectStartToolbox(toolbox,mode);addStateToolsToolbox(toolbox,mode);addProjectServicesToolbox(toolbox,mode);return toolbox;}});\n`;
const at=one(exports).exportClause.end-1;
const updated=source.slice(0,at)+',getBlockCatalog,renderCatalogImage,disposeCatalogRenderer'+source.slice(at);
await writeFile(path,('import {createBlockCatalogTools} from "../block-catalog-runtime.js";\n'+updated+code).trimEnd()+'\n');
console.log('Catalog access installed without changing project generation.');
