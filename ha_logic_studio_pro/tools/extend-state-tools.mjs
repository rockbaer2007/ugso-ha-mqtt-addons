// Extend only checked anchors in the shipped bundle; preserve existing workspaces.
import ts from 'typescript';
import {readFile, writeFile} from 'node:fs/promises';
const path = process.argv[2] ?? 'web/vendor/pro-blocks.js';
const source = await readFile(path, 'utf8');
const installed = source.includes('registerStateTools');
const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS), nodes = [];
function walk(n) { nodes.push(n); ts.forEachChild(n, walk); } walk(tree);
const one = list => { if (list.length !== 1) throw Error('Ambiguous state-tools anchor'); return list[0]; };
const register = one(nodes.filter(n => ts.isCallExpression(n) && n.expression.getText(tree) === 'registerProjectStart'));
const toolbox = one(nodes.filter(n => ts.isCallExpression(n) && n.expression.getText(tree) === 'addProjectStartToolbox'));
const exports = one(tree.statements.filter(ts.isExportDeclaration));
const edits = installed ? [] : [[0, 'import {registerStateTools,addStateToolsToolbox} from "../state-tools-blocks.js";\n'],
  [exports.getStart(tree), `registerStateTools(${register.arguments.map(n => n.getText(tree)).join(',')});`],
  [toolbox.end, `;addStateToolsToolbox(${toolbox.arguments.map(n => n.getText(tree)).join(',')})`]];
const asyncTypes = one(nodes.filter(n => ts.isArrayLiteralExpression(n) && n.elements[0]?.text === 'ha_js_pause' &&
  n.elements.some(item => item.text === 'ha_js_sensor_state_decimal')));
if (!asyncTypes.elements.some(item => item.text === 'ha_js_action_wait')) edits.push([asyncTypes.end - 1, ',"ha_js_action_wait"']);
let result = source;
for (const [at, text] of edits.sort((a,b) => b[0]-a[0])) result = result.slice(0,at) + text + result.slice(at);
await writeFile(path, result);
console.log('State tools installed without replacing the existing frontend.');
