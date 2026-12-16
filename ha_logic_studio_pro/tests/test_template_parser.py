import json
from pathlib import Path
import subprocess
import unittest
from jinja2 import Environment
from template_parser import template_plan


class TemplateParserTests(unittest.TestCase):
    def test_numeric_and_boolean_expressions_become_real_blocks(self):
        cases = [
            "{{ states('sensor.power') | float(0) + 5 }}",
            "{{ ((states('sensor.power') | float(0) + 5) | round(1)) / 3 }}",
            "{{ 150 if is_state('switch.pump', 'on') else 0 }}",
            "{{ state_attr('sensor.power', 'voltage') | float(0) }}",
            "{{ (states('sensor.power') | float(0)) > 5 }}",
            "{{ is_state('switch.pump', 'on') and not is_state('switch.uv', 'on') }}",
        ]
        plans = [template_plan(text) for text in cases]
        for plan in plans:
            self.assertTrue(plan['converted'])
            self.assertEqual(plan['blocks'][-1]['type'], 'TEMPLATE_OUT')
        # Exercise the actual browser compiler against the imported AST plans.
        script = """
import fs from 'node:fs';
import {templateDefinitions,compileTemplateGraph} from './web/template-graph.js';
const defs=templateDefinitions(JSON.parse(fs.readFileSync('./web/reference-blocks.json')));
const plans=JSON.parse(fs.readFileSync(0,'utf8'));
console.log(JSON.stringify(plans.map(p=>compileTemplateGraph(p,defs).state)));
"""
        process = subprocess.run(['node','--input-type=module','-e',script],cwd=Path(__file__).resolve().parents[1],
                                 input=json.dumps(plans),text=True,capture_output=True,check=True)
        compiled=json.loads(process.stdout)
        env=Environment()
        values={'sensor.power':'5.75','switch.pump':'on','switch.uv':'off'}
        env.globals.update(states=lambda entity:values[entity],state_attr=lambda *args:230.25,
                           is_state=lambda entity,state:values[entity]==state)
        for original,result in zip(cases,compiled):
            self.assertEqual(env.from_string(original).render(),env.from_string(result).render(),(original,result))

    def test_unsupported_jinja_is_left_untouched(self):
        for text in ["{% set n = 2 %}{{ n }}", "{{ states('sensor.power') | float }}", "{{ custom_function() }}", "{{ a }} {{ b }}"]:
            self.assertEqual(template_plan(text),{'blocks':[],'links':[],'converted':False})

    def test_parser_never_invokes_calls(self):
        self.assertFalse(template_plan("{{ __import__('os').system('never') }}")['converted'])


if __name__ == '__main__':
    unittest.main()
