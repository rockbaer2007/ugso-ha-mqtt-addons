import hashlib
from pathlib import Path
import tempfile
import unittest
import yaml
from ha_templates import TemplateStore, revision


class TemplateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        (self.root/'packages').mkdir()
        (self.root/'configuration.yaml').write_text('template: !include template.yaml\nhomeassistant:\n  packages: !include_dir_named packages\n')
        (self.root/'template.yaml').write_text('# preserve this comment\n- sensor:\n    - name: Existing\n      unique_id: existing\n      state: >-\n        {{ 42 }}\n      unit_of_measurement: W # retain unit\n')
        (self.root/'packages'/'mixed.yaml').write_text('# package comment\ninput_boolean:\n  test:\n    name: Keep me\n')
        self.store = TemplateStore(self.root,self.root/'backups')

    def request(self, path='template.yaml', key=None):
        source = next(s for s in self.store.catalog()['sources'] if s['path']==path)
        config = {'name':'New sensor','unique_id':'new_sensor','state':'{{ 5.25 }}'}
        if key:
            config = dict(source['items'][0]['config'],state='{{ 43 }}')
        return {'path':path,'revision':source['revision'],'config':config,'domain':'sensor',**({'key':key} if key else {})}

    def test_discovers_sources_and_packages_without_templates(self):
        catalog = self.store.catalog()
        self.assertEqual({s['path'] for s in catalog['sources']},{'template.yaml','packages/mixed.yaml'})
        self.assertEqual(catalog['packageDirectories'],['packages'])
        self.assertTrue(list((self.root/'backups').glob('*/template.yaml')))

    def test_append_existing_package_preserves_other_sections_exactly(self):
        request = self.request('packages/mixed.yaml')
        result = self.store.review(request)
        self.assertTrue(result['after'].startswith(result['before']))
        self.assertEqual(yaml.safe_load(result['after'])['input_boolean']['test']['name'],'Keep me')

    def test_existing_multiline_entity_retains_id_comments_and_siblings(self):
        result = self.store.review(self.request(key='0:sensor:0'))
        self.assertIn('# preserve this comment',result['after'])
        self.assertIn('unit_of_measurement: W # retain unit',result['after'])
        self.assertEqual(yaml.safe_load(result['after'])[0]['sensor'][0]['unique_id'],'existing')
        self.assertEqual(yaml.safe_load(result['after'])[0]['sensor'][0]['state'],'{{ 43 }}')

    def test_review_is_mandatory_and_conflicts_are_rejected(self):
        request = self.request()
        with self.assertRaisesRegex(ValueError,'Review'):
            self.store.save(request,lambda:None,lambda:None)
        review = self.store.review(request)
        request['reviewHash'] = review['reviewHash']
        (self.root/'template.yaml').write_text('# external change\n')
        with self.assertRaisesRegex(ValueError,'changed'):
            self.store.save(request,lambda:None,lambda:None)

    def test_save_validates_reloads_and_rolls_back_on_invalid_configuration(self):
        request = self.request()
        request['reviewHash'] = self.store.review(request)['reviewHash']
        before = (self.root/'template.yaml').read_bytes()
        def fail(): raise ValueError('invalid')
        with self.assertRaisesRegex(ValueError,'restored'):
            self.store.save(request,fail,lambda:self.fail('Must not reload invalid config'))
        self.assertEqual((self.root/'template.yaml').read_bytes(),before)
        calls=[]
        result=self.store.save(request,lambda:calls.append('validate'),lambda:calls.append('reload'))
        self.assertTrue(result['reloaded'])
        self.assertEqual(calls,['validate','reload'])

    def test_new_package_is_included_and_traversal_is_rejected(self):
        request={'path':'packages/new.yaml','revision':revision(''),'config':{'name':'New','unique_id':'new','state':'{{ 1 }}'}}
        request['reviewHash']=self.store.review(request)['reviewHash']
        self.store.save(request,lambda:None,lambda:None)
        self.assertIn('packages/new.yaml',[s['path'] for s in self.store.catalog()['sources']])
        for path in ['../outside.yaml','unconfigured/new.yaml','packages/../new.yaml']:
            with self.assertRaises(ValueError):
                self.store.review(dict(request,path=path))

    def test_duplicate_identity_and_identity_changes_are_rejected(self):
        request=self.request();request['config']['unique_id']='existing'
        with self.assertRaisesRegex(ValueError,'already exists'):self.store.review(request)
        request=self.request(key='0:sensor:0');request['config']['unique_id']='renamed'
        with self.assertRaisesRegex(ValueError,'preserved'):self.store.review(request)

    def test_add_and_remove_optional_fields_without_changing_other_entities(self):
        request=self.request(key='0:sensor:0')
        request['config']['icon']='mdi:flash'
        result=self.store.review(request)
        self.assertEqual(yaml.safe_load(result['after'])[0]['sensor'][0]['icon'],'mdi:flash')
        request['config'].pop('unit_of_measurement')
        result=self.store.review(request)
        self.assertNotIn('unit_of_measurement',yaml.safe_load(result['after'])[0]['sensor'][0])

    def test_append_package_template_without_final_newline(self):
        (self.root/'packages'/'mixed.yaml').write_text('input_boolean: {}\ntemplate:\n  - sensor:\n      - name: First\n        unique_id: first\n        state: 1')
        result=self.store.review(self.request('packages/mixed.yaml'))
        self.assertEqual(len(yaml.safe_load(result['after'])['template']),2)

    def test_append_include_list_never_inserts_template_wrapper(self):
        request=self.request()
        result=self.store.review(request)
        parsed=yaml.safe_load(result['after'])
        self.assertIsInstance(parsed,list)
        self.assertEqual(len(parsed),2)
        self.assertNotIn('\ntemplate:',result['after'])
        self.assertTrue(result['after'].startswith(result['before']))
        self.assertEqual(parsed[0]['sensor'][0]['unique_id'],'existing')

    def test_existing_package_keeps_exactly_one_template_section(self):
        (self.root/'packages'/'mixed.yaml').write_text('# preserve\ninput_boolean: {}\ntemplate:\n  - sensor:\n      - name: First\n        unique_id: first\n        state: 1\n')
        request=self.request('packages/mixed.yaml')
        result=self.store.review(request)
        self.assertEqual(result['after'].count('\ntemplate:'),1)
        self.assertEqual(len(yaml.safe_load(result['after'])['template']),2)
        self.assertEqual(yaml.safe_load(result['after'])['input_boolean'],{})


if __name__ == '__main__':
    unittest.main()
