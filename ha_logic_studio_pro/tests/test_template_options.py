import copy
import unittest
import yaml
import test_templates as fixture
from ha_templates import TemplateStore, revision


class TemplateOptionTests(unittest.TestCase):
    def setUp(self):
        fixture.TemplateTests.setUp(self)
        self.path = self.root/'template.yaml'
        self.path.write_text('''# header retained
- unique_id: block_prefix
  variables:
    factor: 2 # variable comment
  sensor:
    - name: First
      unique_id: first
      state: '{{ factor }}'
      state_class: total
    - name: Second
      unique_id: second
      state: '{{ 9 }}' # sibling retained
  binary_sensor:
    - name: Door
      unique_id: door
      state: '{{ false }}'
''', encoding='utf-8')
        self.store = TemplateStore(self.root, self.root/'backups')

    def request(self, key='0:sensor:0'):
        source = next(s for s in self.store.catalog()['sources'] if s['path']=='template.yaml')
        item = next(i for i in source['items'] if i['key']==key)
        return {'path':source['path'], 'revision':source['revision'], 'key':key,
                'domain':item['domain'], 'config':copy.deepcopy(item['config']), 'shared':copy.deepcopy(item['shared'])}

    def test_shared_fields_and_entity_options_preserve_sibling_ids_and_comments(self):
        request = self.request()
        request['config']['attributes'] = {'label':'{{ "x" }}', 'level':3}
        request['config']['last_reset'] = '{{ today_at().isoformat() }}'
        request['shared'].update(triggers=[{'trigger':'event','event_type':'ugso159_test'}],
                                 conditions=[{'condition':'template','value_template':'{{ true }}'}],
                                 actions=[{'variables':{'seen':True}}], trigger_variables={'prefix':'ugso159'})
        request['sharedConfirmed'] = True
        result = self.store.review(request)
        parsed = yaml.safe_load(result['after'])[0]
        self.assertEqual(parsed['sensor'][0],request['config'])
        self.assertEqual(parsed['sensor'][1]['unique_id'],'second')
        self.assertEqual(parsed['unique_id'],'block_prefix')
        self.assertIn('# variable comment',result['after'])
        self.assertIn('# sibling retained',result['after'])
        self.assertEqual(parsed['actions'],request['shared']['actions'])

    def test_shared_changes_need_explicit_confirmation_and_block_identity_is_locked(self):
        request = self.request(); request['shared']['variables']['factor']=3
        with self.assertRaisesRegex(ValueError,'Confirm shared'):
            self.store.review(request)
        request['sharedConfirmed']=True; request['shared']['unique_id']='new_prefix'
        with self.assertRaisesRegex(ValueError,'identity'):
            self.store.review(request)

    def test_legacy_aliases_unchanged_shared_and_old_project_payloads_remain_compatible(self):
        request=self.request(); request.pop('shared'); request['config']['state']='{{ 4 }}'
        after=self.store.review(request)['after']
        self.assertIn('factor: 2 # variable comment',after)
        request=self.request(); request['shared'].update(trigger={'platform':'event','event_type':'old'},action=[{'variables':{'ok':1}}]);request['sharedConfirmed']=True
        self.assertIn('trigger:',self.store.review(request)['after'])

    def test_last_reset_classes_delay_and_variables_validation(self):
        request=self.request(); request['config'].update(last_reset='{{ now() }}',state_class='measurement')
        with self.assertRaisesRegex(ValueError,'last_reset'):
            self.store.review(request)
        request=self.request();request['config']['delay_on']=1
        with self.assertRaisesRegex(ValueError,'binary_sensor'):
            self.store.review(request)
        request=self.request('0:binary_sensor:0');request['config'].update(delay_on={'seconds':1},delay_off='00:00:02',attributes={'note':'kept'})
        self.assertIn('delay_off:',self.store.review(request)['after'])
        request=self.request();request['shared']['variables']={'bad name':1};request['sharedConfirmed']=True
        with self.assertRaisesRegex(ValueError,'variable name'):
            self.store.review(request)

    def test_new_package_with_shared_block_and_rollback(self):
        request={'path':'packages/new.yaml','revision':revision(''),'domain':'sensor','config':{'name':'New','unique_id':'new','state':'{{ response }}'},'shared':{'triggers':[{'trigger':'event','event_type':'ugso159_test'}],'actions':[{'variables':{'response':5}}]}}
        review=self.store.review(request);request['reviewHash']=review['reviewHash']
        self.assertEqual(yaml.safe_load(review['after'])['template'][0]['actions'],request['shared']['actions'])
        with self.assertRaisesRegex(ValueError,'restored'):
            self.store.save(request,lambda:(_ for _ in ()).throw(ValueError('invalid')),lambda:None)
        self.assertFalse((self.root/'packages/new.yaml').exists())

    def test_multi_entity_scope_metadata_and_shared_deletion(self):
        item=self.store.catalog()['sources'][0]['items'][0]
        self.assertEqual(item['sharedEntities'],['First','Second','Door'])
        request=self.request();request['shared']={'unique_id':'block_prefix'};request['sharedConfirmed']=True
        after=self.store.review(request)['after']
        self.assertNotIn('  variables:',after)
        self.assertIn('factor',yaml.safe_load(after)[0]['sensor'][0]['state'])
        self.assertEqual(self.path.read_text().count('unique_id:'),4)

    def test_last_entity_and_new_shared_fields_can_be_changed_together(self):
        request=self.request('0:binary_sensor:0')
        request['config']['attributes']={'note':'last entity'}
        request['shared']['variables']['factor']=5
        request['shared']['triggers']=[{'trigger':'event','event_type':'ugso159'}]
        request['sharedConfirmed']=True
        after=yaml.safe_load(self.store.review(request)['after'])[0]
        self.assertEqual(after['binary_sensor'][0]['attributes'],{'note':'last entity'})
        self.assertEqual(after['variables']['factor'],5)
        self.assertIn('factor: 5 # variable comment',self.store.review(request)['after'])

    def test_nested_attribute_action_and_trigger_comments_survive_scalar_edits(self):
        self.path.write_text('''- triggers:
    - trigger: event
      event_type: first_event # trigger comment
  actions:
    - variables:
        result: 2 # action comment
  sensor:
    - name: First
      unique_id: first
      state: '{{ result }}'
      attributes:
        note: first # attribute comment
''',encoding='utf-8')
        request=self.request();request['config']['attributes']['note']='second'
        request['shared']['triggers'][0]['event_type']='second_event'
        request['shared']['actions'][0]['variables']['result']=3
        request['sharedConfirmed']=True
        after=self.store.review(request)['after']
        for token in ['# trigger comment','# action comment','# attribute comment']:
            self.assertIn(token,after)
        self.assertEqual(yaml.safe_load(after)[0]['actions'][0]['variables']['result'],3)

    def test_shared_secret_fields_remain_byte_preserved_and_cannot_be_rewritten(self):
        self.path.write_text(self.path.read_text().replace('factor: 2 # variable comment','factor: 2 # variable comment\n    secret_value: !secret keep_me'),encoding='utf-8')
        request=self.request();request['config']['attributes']={'note':'allowed'}
        self.assertIn('secret_value: !secret keep_me',self.store.review(request)['after'])
        request['shared']['variables']['factor']=3;request['sharedConfirmed']=True
        with self.assertRaisesRegex(ValueError,'read-only'):
            self.store.review(request)


if __name__ == '__main__':
    unittest.main()
