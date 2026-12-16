// Templates share the function-plan schemas and canvas, but never execute actions.
import {adapt, pins} from './catalog.js';
import {analyze, cast} from './core.js';

export const reusableTemplateTypes = new Set(('STATE_IN CONST AND OR XOR NOT GT GE LT LE EQ NE ADD SUB MUL DIV MIN MAX SEL LIMIT ROUND TO_BOOL TO_INT TO_REAL TO_STRING CONCAT COMMENT').split(' '));
export function templateDefinitions(raw) {
  return adapt(raw).filter(def => reusableTemplateTypes.has(def.type)).map(def => {
    if (def.type === 'STATE_IN') return {...def, params: def.params.filter(p => p.id !== 'demo')};
    return def;
  }).concat([
    {type:'JINJA',category:'expert',inputs:[],outputs:[{id:'Q',type:'ANY'}],params:[{id:'mode',type:'ENUM',options:['expression','template'],default:'expression'},{id:'expression',type:'STRING',default:'none'}]},
    {type:'TEMPLATE_OUT',category:'ha',inputs:[{id:'IN',type:'ANY'},{id:'AVAILABLE',type:'BOOL',default:true}],outputs:[],params:[]},
  ]);
}
const quote = value => JSON.stringify(value);
function literal(value, type) {
  const parsed = cast(value, type);
  return parsed === true ? 'true' : parsed === false ? 'false' : quote(parsed);
}
export function compileTemplateGraph(plan, definitions) {
  if (!Array.isArray(plan?.blocks) || plan.blocks.length > 200 || !Array.isArray(plan.links) || plan.links.length > 500) throw Error('Invalid template graph');
  const defs = definitions instanceof Map ? definitions : new Map(definitions.map(d => [d.type,d]));
  const allowed = new Set([...reusableTemplateTypes,'JINJA','TEMPLATE_OUT']);
  const ids = new Set();
  for (const block of plan.blocks) {
    if (!block || typeof block.id !== 'string' || ids.has(block.id) || !defs.has(block.type) || !allowed.has(block.type)) throw Error('Unknown or duplicate template block');
    ids.add(block.id);
  }
  const result = analyze(plan, defs, false);
  if (result.errors.length) throw Error(result.errors.join('\n'));
  const outputs = plan.blocks.filter(b => b.type === 'TEMPLATE_OUT');
  if (outputs.length !== 1) throw Error('Exactly one template output required');
  const expressions = new Map(), entities = new Set();
  function input(block, pin) {
    const source = result.incoming.get(block.id+'.'+pin.id);
    if (source) {
      const expression = expressions.get(source[0]);
      if (expression === undefined) throw Error('Missing template input');
      if (typeof expression !== 'string' && !(block.type === 'TEMPLATE_OUT' && pin.id === 'IN')) throw Error('Full Jinja templates must connect directly to TEMPLATE_OUT.IN');
      return expression;
    }
    return literal(block.params?.[pin.id] ?? pin.default ?? 0, pin.type);
  }
  for (const block of result.order) {
    const def = defs.get(block.type), params = block.params || {}, t = block.type;
    if (['COMMENT','TEMPLATE_OUT'].includes(t)) continue;
    const a = pins(def,block,'inputs').map(pin => input(block,pin));
    let expression;
    if (t === 'CONST') expression = literal(params.value,params.type || 'REAL');
    else if (t === 'STATE_IN') {
      if (!/^[a-z_]+\.[a-z0-9_]+$/.test(params.oid || '')) throw Error('Invalid entity ID');
      entities.add(params.oid);
      expression = params.attribute ? `state_attr(${quote(params.oid)}, ${quote(params.attribute)})` : `states(${quote(params.oid)})`;
      if (params.type === 'REAL') expression = `(${expression} | float(0))`;
      else if (params.type === 'INT') expression = `(${expression} | int(0))`;
      else if (params.type === 'BOOL') expression = `(${expression} | bool(false))`;
    } else if (t === 'JINJA') {
      if (params.mode === 'template') {
        if (typeof params.expression !== 'string' || params.expression.length > 20000) throw Error('Template must contain at most 20 KB');
        expressions.set(block.id,{template:params.expression});
        continue;
      }
      expression = String(params.expression || '').trim();
      if (!expression || expression.length > 20000 || /\{[{%#]|[%#}]\}/.test(expression)) throw Error('Enter a Jinja expression without delimiters');
      expression = `(${expression})`;
    } else if (['AND','OR','ADD','MUL','CONCAT'].includes(t)) {
      expression = '('+a.join(' '+({AND:'and',OR:'or',ADD:'+',MUL:'*',CONCAT:'~'})[t]+' ')+')';
    } else if (t === 'XOR') expression = `(((${a.map(x=>`(${x} | int)`).join(' + ')}) % 2) == 1)`;
    else if (t === 'NOT') expression = `(not ${a[0]})`;
    else if (t === 'SEL') expression = `(${a[2]} if ${a[0]} else ${a[1]})`;
    else if (['MIN','MAX'].includes(t)) expression = `([${a.join(', ')}] | ${t.toLowerCase()})`;
    else if (t === 'LIMIT') expression = `([${a[0]}, ([${a[2]}, ${a[1]}] | min)] | max)`;
    else if (t === 'ROUND') expression = `(${a[0]} | round(${a[1]}))`;
    else if (t.startsWith('TO_')) expression = `(${a[0]} | ${{TO_REAL:'float(0)',TO_INT:'int(0)',TO_BOOL:'bool(false)',TO_STRING:'string'}[t]})`;
    else {
      const op = {GT:'>',GE:'>=',LT:'<',LE:'<=',EQ:'==',NE:'!=',SUB:'-',DIV:'/'}[t];
      if (!op) throw Error('Unsupported template operation: '+t);
      expression = `(${a[0]} ${op} ${a[1]})`;
    }
    expressions.set(block.id,expression);
  }
  const output = outputs[0];
  if (!result.incoming.has(output.id+'.IN')) throw Error('Connect the template output');
  const outputPins = pins(defs.get('TEMPLATE_OUT'),output,'inputs');
  const automatic = [...entities].map(id=>`has_value(${quote(id)})`);
  const available = input(output,outputPins[1]);
  if (available !== 'true') automatic.push(available);
  const state=input(output,outputPins[0]);
  return {state:typeof state==='string'?`{{ ${state} }}`:state.template, availability:automatic.length?`{{ ${automatic.join(' and ')} }}`:undefined, entities:[...entities]};
}
