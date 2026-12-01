// Extend the released generator with checked AST anchors; preserve other blocks.
import ts from 'typescript';
import {readFile, writeFile} from 'node:fs/promises';
const path = process.argv[2] ?? 'web/vendor/pro-blocks.js';
const source = await readFile(path, 'utf8');
if (source.includes('registerProjectStart')) throw Error('Project-start extension already installed');
const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const nodes = [];
function walk(node) { nodes.push(node); ts.forEachChild(node, walk); }
walk(tree);
const unique = rows => { if (rows.length !== 1) throw Error('Ambiguous project-start anchor: ' + rows.length); return rows[0]; };
const registration = unique(nodes.filter(n => ts.isCallExpression(n) && n.expression.getText(tree) === 'registerSensorStateBlocks'));
const toolbox = unique(nodes.filter(n => ts.isCallExpression(n) && n.expression.getText(tree) === 'addStateBranchToolbox'));
const nativeStart = unique(nodes.filter(n => ts.isCaseClause(n) && ts.isStringLiteral(n.expression) && n.expression.text === 'ugso_start_trigger'));
const exports = unique(tree.statements.filter(ts.isExportDeclaration));
const edits = [
  [0, 'import {registerProjectStart,addProjectStartToolbox} from "../project-start-block.js";\n'],
  [exports.getStart(tree), `registerProjectStart(${registration.arguments.map(n => n.getText(tree)).join(',')});`],
  [toolbox.end, `;addProjectStartToolbox(${toolbox.arguments.map(n => n.getText(tree)).join(',')})`],
  [nativeStart.getStart(tree), 'case"ugso_project_start":'],
];
let result = source;
for (const [position, value] of edits.sort((a,b) => b[0]-a[0])) result = result.slice(0,position) + value + result.slice(position);
await writeFile(path,result);
console.log('Project-start blocks installed in released generator.');
