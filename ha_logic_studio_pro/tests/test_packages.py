import copy
import unittest
import yaml
import test_templates as fixture
from ha_packages import PackageStore
from ha_templates import revision


class PackageTests(unittest.TestCase):
    def setUp(self):
        fixture.TemplateTests.setUp(self)
        self.store = PackageStore(self.root, self.root/'backups')
        self.package = self.root/'packages'/'helpers.yaml'
        self.package.write_text('''# header
input_datetime:
  date:
    name: Date
    has_date: true
    has_time: false
input_number:
  power:
    name: Power
    min: 0 # preserve minimum comment
    max: 100
    step: 0.1
input_boolean:
  enabled:
    name: Enabled
input_text:
  message:
    name: Message
    max: 200
timer:
  pump:
    duration: "00:05:00"
utility_meter:
  energy:
    source: sensor.energy
    cycle: daily
mqtt:
  sensor:
    - name: Meter
      unique_id: meter
      state_topic: test/state # topic comment
      availability:
        - topic: test/online
      value_template: "{{ value_json.power }}"
  switch:
    - name: Switch
      unique_id: switch
      command_topic: test/set
# footer
''')

    def entry(self, domain, **changes):
        source = next(s for s in self.store.catalog()['sources'] if s['path']=='packages/helpers.yaml')
        item = next(i for i in source['items'] if i['domain']==domain)
        return {'path':source['path'], 'revision':source['revision'], 'key':item['key'],
                'domain':domain, 'editor':'package', 'config':dict(item['config'], **changes)}

    def test_all_seven_domains_are_discovered(self):
        source = next(s for s in self.store.catalog()['sources'] if s['path']=='packages/helpers.yaml')
        self.assertEqual(len(source['items']),8)
        self.assertEqual({i['domain'] for i in source['items']}, {'input_datetime','input_number','input_boolean','input_text','timer','utility_meter','mqtt'})

    def test_update_each_domain_preserves_siblings_and_comments(self):
        for domain, changes in [('input_datetime',{'has_time':True}),('input_number',{'max':150.5}),('input_boolean',{'initial':False}),('input_text',{'max':240}),('timer',{'duration':'00:10:00'}),('utility_meter',{'cycle':'monthly'}),('mqtt',{'state_topic':'new/state'})]:
            with self.subTest(domain=domain):
                result = self.store.review(self.entry(domain,**changes))
                before, after = yaml.safe_load(result['before']), yaml.safe_load(result['after'])
                self.assertEqual({k:v for k,v in before.items() if k!=domain},{k:v for k,v in after.items() if k!=domain})
                self.assertIn('# header',result['after']);self.assertIn('# footer',result['after'])
                self.assertIn('# preserve minimum comment',result['after'])
                self.assertIn('# topic comment',result['after'])

    def test_add_existing_and_new_packages_without_duplicate_sections(self):
        for domain in ['input_boolean','input_number','timer','mqtt']:
            with self.subTest(domain=domain):
                request=self.entry(domain);request.pop('key')
                request.update(entryId='another',config={'name':'Another','min':0,'max':100} if domain=='input_number' else {'name':'Another'})
                if domain=='mqtt':request.update(mqttDomain='sensor',config={'name':'Another','unique_id':'another','state_topic':'another/state'})
                result=self.store.review(request)
                self.assertEqual(sum(line==domain+':' for line in result['after'].splitlines()),1)
                request.update(path='packages/new.yaml',revision=revision(''))
                self.assertIn(domain,yaml.safe_load(self.store.review(request)['after']))

    def test_existing_identity_and_duplicate_helpers_rejected(self):
        request=self.entry('mqtt',unique_id='renamed')
        with self.assertRaisesRegex(ValueError,'identity'):self.store.review(request)
        request=self.entry('input_number');request.pop('key');request['entryId']='power'
        with self.assertRaisesRegex(ValueError,'already exists'):self.store.review(request)

    def test_mqtt_list_style_existing_entry(self):
        self.package.write_text('mqtt:\n  - sensor:\n      name: List sensor\n      unique_id: list_sensor\n      state_topic: test/state\ninput_boolean:\n  keep:\n    name: Keep\n')
        result=self.store.review(self.entry('mqtt',state_topic='new/state'))
        self.assertEqual(yaml.safe_load(result['after'])['mqtt'][0]['sensor']['state_topic'],'new/state')
        self.assertIn('input_boolean:\n  keep:\n    name: Keep\n',result['after'].replace('\r\n','\n'))

    def test_direct_and_nested_domain_includes_and_external_templates(self):
        (self.root/'configuration.yaml').write_text('input_number: !include numbers.yaml\nhomeassistant:\n  packages: !include_dir_named packages\n')
        (self.root/'numbers.yaml').write_text('included:\n  min: 0\n  max: 10\n')
        self.package.write_text('input_text: !include ../texts.yaml\ntemplate: !include ../template.yaml\n')
        (self.root/'texts.yaml').write_text('included_text:\n  name: Included text\n')
        catalog=self.store.catalog()
        self.assertTrue(any(i.get('entryId')=='included' for s in catalog['sources'] for i in s['items']))
        self.assertTrue(any(i.get('entryId')=='included_text' for s in catalog['sources'] for i in s['items']))
        self.assertIn('packages/helpers.yaml',[s['path'] for s in catalog['sources']])

    def test_approval_conflict_and_rollback(self):
        request=self.entry('input_number',max=170.5)
        before=self.package.read_bytes()
        with self.assertRaisesRegex(ValueError,'Review'):self.store.save(request,lambda:None,lambda:None)
        request['reviewHash']=self.store.review(request)['reviewHash']
        def fail():raise ValueError('invalid HA')
        with self.assertRaisesRegex(ValueError,'restored'):self.store.save(request,fail,lambda:self.fail('Invalid file reloaded'))
        self.assertEqual(self.package.read_bytes(),before)
        self.package.write_text('# external change\n'+before.decode())
        with self.assertRaisesRegex(ValueError,'changed'):self.store.save(request,lambda:None,lambda:None)

    def test_add_mqtt_platform_and_remove_optional_field(self):
        request=self.entry('mqtt');request.pop('key')
        request.update(mqttDomain='binary_sensor',config={'name':'Contact','unique_id':'contact','state_topic':'contact/state'})
        after=yaml.safe_load(self.store.review(request)['after'])
        self.assertEqual(after['mqtt']['binary_sensor'][0]['unique_id'],'contact')
        request=self.entry('input_number');request['config'].pop('step')
        self.assertNotIn('step',yaml.safe_load(self.store.review(request)['after'])['input_number']['power'])

    def test_secret_tags_preserved_but_cannot_be_injected(self):
        self.package.write_text('input_text:\n  protected:\n    name: Protected\n    initial: !secret text\n    max: 100\n')
        result=self.store.review(self.entry('input_text',max=200))
        self.assertIn('initial: !secret text',result['after'])
        request=self.entry('input_text',initial={'$haTag':'include','value':'../secrets.yaml'})
        with self.assertRaisesRegex(ValueError,'unchanged'):self.store.review(request)

    def test_flow_style_and_path_escape_refused(self):
        self.package.write_text('input_boolean:\n  enabled: {name: Enabled}\n')
        with self.assertRaisesRegex(ValueError,'cannot be edited'):self.store.review(self.entry('input_boolean',name='Changed'))
        request=self.entry('input_boolean');request.pop('key');request.update(path='../escape.yaml',revision=revision(''),entryId='another')
        with self.assertRaises(ValueError):self.store.review(request)

    def test_new_helper_types_lists_schedules_and_null_buttons(self):
        self.package.write_text('''# retain file
input_select:
  mode:
    options: ["on", "off", "0"]
    initial: "off"
input_button:
  press: # retain comment
  compact: {}
counter:
  hits:
    step: 1
    restore: true
schedule:
  weekly:
    name: Weekly
    monday:
      - from: "08:00:00"
        to: "12:00:00"
        data:
          brightness: 70
group:
  lamps:
    name: Lamps
    entities:
      - input_boolean.test
    all: false
''')
        catalog=self.store.catalog()
        source=next(s for s in catalog['sources'] if s['path']=='packages/helpers.yaml')
        self.assertEqual(len(source['items']),6)
        changes={'input_select':{'options':['on','off','new','0']},'input_button':{'name':'Press'},'counter':{'maximum':20},'schedule':{'monday':[{'from':'09:00:00','to':'24:00:00','data':{'brightness':70}}]},'group':{'all':True}}
        for domain,fields in changes.items():
            request=self.entry(domain,**fields)
            result=self.store.review(request)
            self.assertIn('# retain file',result['after'])
            self.assertIn('# retain comment',result['after'])
            after=yaml.safe_load(result['after'])
            if domain=='schedule':self.assertEqual(after['schedule']['weekly']['monday'][0]['data'],{'brightness':70})
            if domain=='input_select':self.assertEqual(after['input_select']['mode']['options'],['on','off','new','0'])
            new=copy.deepcopy(request);new.pop('key');new.update(path='packages/new_helpers.yaml',revision=revision(''),entryId='another')
            self.assertIn(domain,yaml.safe_load(self.store.review(new)['after']))
        null=next(i for i in source['items'] if i.get('entryId')=='compact')
        request={'path':source['path'],'revision':source['revision'],'editor':'package','domain':'input_button','key':null['key'],'config':{'name':'Compact'}}
        self.assertEqual(yaml.safe_load(self.store.review(request)['after'])['input_button']['compact']['name'],'Compact')

    def test_invalid_new_helpers_do_not_write_files(self):
        from ha_packages import validate_helper
        for domain,config in [('input_select',{'options':[]}),('input_select',{'options':['on','on']}),('input_select',{'options':['A'],'initial':'B'}),('counter',{'step':0}),('counter',{'initial':1.5}),('counter',{'minimum':5,'maximum':2}),('group',{'entities':['invalid']}),('schedule',{'monday':[{'from':'22:00','to':'08:00'}]}),('schedule',{'monday':[{'from':'08:00','to':'10:00'},{'from':'09:00','to':'11:00'}]})]:
            with self.subTest(domain=domain,config=config):
                with self.assertRaises(ValueError):validate_helper(domain,config)
        validate_helper('schedule',{'monday':[{'from':'08:00','to':'10:00'},{'from':'10:00','to':'24:00'}]})


if __name__=='__main__':unittest.main()
