"""Parse a pure Jinja expression into function-plan blocks without rendering it."""
import re
from jinja2 import Environment, nodes


def template_plan(text):
    if not isinstance(text, str) or len(text) > 20000:
        raise ValueError('Template must contain at most 20 KB')
    expression = text.strip()
    fallback = {'blocks': [], 'links': [], 'converted': False}
    if not expression.startswith('{{') or not expression.endswith('}}'):
        return fallback
    blocks, links = [], []

    def block(kind, params=None, inputs=None):
        if len(blocks) >= 180:
            raise ValueError('Template graph too large')
        depth = max((b.get('_depth', 0) for b in (inputs or {}).values()), default=-1) + 1
        result = {'id': 'bt' + str(len(blocks)), 'type': kind, 'name': kind,
                  'x': 40 + depth * 245, 'y': 40 + (sum(b['_depth'] == depth for b in blocks)) * 220,
                  'params': params or {}, '_depth': depth}
        blocks.append(result)
        for pin, source in (inputs or {}).items():
            links.append({'from': [source['id'], 'Q' if source['type'] in ('STATE_IN', 'CONST', 'JINJA') else 'OUT'],
                          'to': [result['id'], pin]})
        return result

    def convert(node, depth=0):
        if depth > 30:
            raise ValueError('Expression too deep')
        child = lambda n: convert(n, depth + 1)
        if isinstance(node, nodes.Const) and type(node.value) in (str, int, float, bool):
            kind = 'BOOL' if type(node.value) is bool else 'REAL' if isinstance(node.value, (int, float)) else 'STRING'
            return block('CONST', {'type': kind, 'value': node.value})
        binary = {nodes.Add:'ADD', nodes.Sub:'SUB', nodes.Mul:'MUL', nodes.Div:'DIV', nodes.And:'AND', nodes.Or:'OR'}
        for cls, kind in binary.items():
            if isinstance(node, cls):
                return block(kind, {'inputCount': 2}, {'IN1': child(node.left), 'IN2': child(node.right)})
        if isinstance(node, nodes.Not):
            return block('NOT', inputs={'IN': child(node.node)})
        if isinstance(node, nodes.Neg) and isinstance(node.node, nodes.Const) and type(node.node.value) in (int,float):
            return block('CONST', {'type':'REAL', 'value':-node.node.value})
        if isinstance(node, nodes.Compare) and len(node.ops) == 1:
            kind = {'eq':'EQ','ne':'NE','gt':'GT','gteq':'GE','lt':'LT','lteq':'LE'}.get(node.ops[0].op)
            if kind:
                return block(kind, inputs={'IN1':child(node.expr),'IN2':child(node.ops[0].expr)})
        if isinstance(node, nodes.CondExpr) and node.expr2 is not None:
            return block('SEL', inputs={'G':child(node.test),'IN0':child(node.expr2),'IN1':child(node.expr1)})
        if isinstance(node, nodes.Call) and isinstance(node.node,nodes.Name) and not node.kwargs and not node.dyn_args and not node.dyn_kwargs:
            name=node.node.name
            args=[n.value if isinstance(n,nodes.Const) else None for n in node.args]
            if name in ('states','state_attr','is_state') and args and isinstance(args[0],str) and re.fullmatch(r'[a-z_]+\.[a-z0-9_]+',args[0]):
                if name=='states' and len(args)==1:
                    return block('STATE_IN',{'oid':args[0],'type':'STRING','attribute':''})
                if name=='state_attr' and len(args)==2 and isinstance(args[1],str):
                    return block('STATE_IN',{'oid':args[0],'type':'STRING','attribute':args[1]})
                if name=='is_state' and len(args)==2 and isinstance(args[1],str):
                    return block('EQ',inputs={'IN1':block('STATE_IN',{'oid':args[0],'type':'STRING','attribute':''}),
                                             'IN2':block('CONST',{'type':'STRING','value':args[1]})})
        if isinstance(node, nodes.Filter) and not node.kwargs and not node.dyn_args and not node.dyn_kwargs:
            defaults = {'float':0,'int':0,'bool':False,'string':None}
            kind = {'float':'TO_REAL','int':'TO_INT','bool':'TO_BOOL','string':'TO_STRING'}.get(node.name)
            if kind and (not node.args or (len(node.args)==1 and isinstance(node.args[0],nodes.Const) and node.args[0].value == defaults[node.name])):
                # int/float/bool without explicit defaults may raise in HA. Keep
                # them as code rather than silently adding a fallback value.
                if node.name!='string' and not node.args:
                    raise ValueError('Explicit conversion default required')
                return block(kind,inputs={'IN':child(node.node)})
            if node.name=='round' and len(node.args)<=1 and (not node.args or (isinstance(node.args[0],nodes.Const) and type(node.args[0].value) is int)):
                return block('ROUND',{'DIGITS':node.args[0].value if node.args else 0},inputs={'IN':child(node.node)})
        raise ValueError('Unsupported expression remains code')

    try:
        parsed=Environment().parse(expression)
        if len(parsed.body)!=1 or not isinstance(parsed.body[0],nodes.Output):
            return fallback
        values=[n for n in parsed.body[0].nodes if not isinstance(n,nodes.TemplateData) or n.data.strip()]
        if len(values)!=1 or isinstance(values[0],nodes.TemplateData):
            return fallback
        output=convert(values[0])
        block('TEMPLATE_OUT',inputs={'IN':output})
        for entry in blocks:
            entry.pop('_depth',None)
        return {'blocks':blocks,'links':links,'converted':True}
    except Exception:
        return fallback
