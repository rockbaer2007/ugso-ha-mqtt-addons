import copy
import unittest
import yaml
import test_templates as fixture
from ha_packages import PackageStore
from ha_templates import revision, document
from ha_sensor_platforms import validate_sensor, SENSOR_PLATFORMS


CONFIGS = [
    {'platform': 'integration', 'name': 'Energy', 'source': 'sensor.power', 'unit_prefix': 'k', 'round': 3},
    {'platform': 'derivative', 'name': 'Rate', 'source': 'sensor.power', 'time_window': {'seconds': 30}},
    {'platform': 'statistics', 'name': 'Mean', 'entity_id': 'sensor.power', 'state_characteristic': 'mean', 'max_age': {'hours': 1}},
    {'platform': 'filter', 'name': 'Filtered', 'entity_id': 'sensor.power', 'filters': [{'filter': 'lowpass', 'time_constant': 10, 'precision': 2}]},
    {'platform': 'min_max', 'name': 'Sum', 'entity_ids': ['sensor.a', 'sensor.b'], 'type': 'sum'},
    {'platform': 'history_stats', 'name': 'Duration', 'entity_id': 'input_boolean.pump', 'state': 'on', 'type': 'time', 'start': '{{ today_at() }}', 'end': '{{ now() }}'}
]


class SensorPlatformTests(unittest.TestCase):
    def setUp(self):
        fixture.TemplateTests.setUp(self)
        self.store = PackageStore(self.root, self.root/'backups')
        self.file = self.root/'packages'/'platforms.yaml'
        values = copy.deepcopy(CONFIGS)
        for index, value in enumerate(values):
            value['unique_id'] = 'preserve_'+str(index)
        self.file.write_text('# preserve header\nsensor:\n'+yaml.safe_dump(values, sort_keys=False)+'\ninput_boolean:\n  keep:\n    name: Keep\n', encoding='utf-8')

    def request(self, index):
        source = next(s for s in self.store.catalog()['sources'] if s['path']=='packages/platforms.yaml')
        item = next(i for i in source['items'] if i['config'].get('platform')==SENSOR_PLATFORMS[index])
        return {'editor':'package', 'domain':'sensor', 'path':source['path'], 'revision':source['revision'], 'key':item['key'], 'config':copy.deepcopy(item['config'])}

    def test_all_six_discovered_and_lossless_option_edits(self):
        for index, platform in enumerate(SENSOR_PLATFORMS):
            with self.subTest(platform=platform):
                request=self.request(index)
                request['config']['scan_interval']=60
                before=self.file.read_text()
                result=self.store.review(request)
                a,b=yaml.safe_load(before),yaml.safe_load(result['after'])
                expected=copy.deepcopy(a);expected['sensor'][index]['scan_interval']=60
                self.assertEqual(b,expected)
                self.assertIn('# preserve header',result['after'])
                self.assertEqual(self.file.read_text(),before)

    def test_identity_platform_and_name_protected(self):
        for field in ('unique_id','name','platform','object_id','default_entity_id','unit_prefix','unit_time','device_class','state_class'):
            request=self.request(0);request['config'][field]='changed'
            with self.assertRaises(ValueError):self.store.review(request)
        request=self.request(2);request['config']['state_characteristic']='max_value'
        with self.assertRaises(ValueError):self.store.review(request)

    def test_append_to_mixed_and_new_package(self):
        for index, platform in enumerate(SENSOR_PLATFORMS):
            request=self.request(index);request.pop('key');request['config'].update(name='New '+platform,unique_id='new_'+platform)
            result=self.store.review(request)
            after=yaml.safe_load(result['after'])
            self.assertEqual(len(after['sensor']),7)
            self.assertEqual(sum(line=='sensor:' for line in result['after'].splitlines()),1)
            self.assertEqual(after['sensor'][:6],yaml.safe_load(self.file.read_text())['sensor'])
            request.update(path='packages/new_'+platform+'.yaml',revision=revision(''))
            self.assertEqual(yaml.safe_load(self.store.review(request)['after']),{'sensor':[request['config']]})

    def test_direct_include_and_inline_configuration(self):
        config=self.root/'configuration.yaml'
        original=config.read_text()
        direct=self.root/'sensors.yaml';direct.write_text(yaml.safe_dump(CONFIGS,sort_keys=False),encoding='utf-8')
        config.write_text(original+'\nsensor: !include sensors.yaml\n',encoding='utf-8')
        source=next(s for s in self.store.catalog()['sources'] if s['path']=='sensors.yaml')
        self.assertTrue(source['sensorTarget']);self.assertEqual(len(source['items']),6)
        item=source['items'][0];request={'editor':'package','domain':'sensor','path':source['path'],'revision':source['revision'],'key':item['key'],'config':{**item['config'],'method':'left'}}
        self.assertEqual(yaml.safe_load(self.store.review(request)['after'])[0]['method'],'left')
        request.pop('key');request['config'].update(name='Direct new',unique_id='direct_new')
        self.assertEqual(len(yaml.safe_load(self.store.review(request)['after'])),7)
        config.write_text(original+'\nsensor:\n'+yaml.safe_dump(CONFIGS,sort_keys=False),encoding='utf-8')
        source=next(s for s in self.store.catalog()['sources'] if s['path']=='configuration.yaml')
        item=next(i for i in source['items'] if i.get('editor')=='package' and i['config'].get('platform')=='integration')
        request.update(path=source['path'],revision=source['revision'],key=item['key'],config={**item['config'],'method':'left'})
        after=self.store.review(request)['after'];self.assertIn('homeassistant:',after);self.assertEqual(document(after)[0]['sensor'][0]['method'],'left')

    def test_unknown_platform_and_comments_preserved(self):
        self.file.write_text(self.file.read_text()+'sensor_extra: keep\n',encoding='utf-8')
        text=self.file.read_text().replace('sensor:\n','sensor:\n- platform: custom_unknown\n  name: Never touch\n  field: retained # keep comment\n',1)
        self.file.write_text(text,encoding='utf-8')
        request=self.request(0);request['config']['method']='left'
        result=self.store.review(request)
        self.assertIn('field: retained # keep comment',result['after'])
        self.assertEqual(yaml.safe_load(result['after'])['sensor'][0],yaml.safe_load(text)['sensor'][0])

    def test_invalid_inputs_rejected_before_save(self):
        invalid=[{'platform':'integration','source':'bad'}, {'platform':'integration','source':'sensor.power','round':1.5}, {'platform':'statistics','entity_id':'sensor.a','state_characteristic':'mean'}, {'platform':'filter','entity_id':'sensor.a','filters':[]}, {'platform':'min_max','entity_ids':[]}, {'platform':'history_stats','entity_id':'switch.a','state':True,'start':'x','end':'y'}, {'platform':'history_stats','entity_id':'switch.a','state':'on','start':'x','end':'y','duration':10}]
        for value in invalid:
            with self.subTest(value=value):
                with self.assertRaises(ValueError):validate_sensor(value)
        for value in CONFIGS:validate_sensor(value)

    def test_conflict_review_hash_and_rollback(self):
        request=self.request(0);request['config']['method']='left'
        result=self.store.review(request);request['reviewHash']=result['reviewHash']
        original=self.file.read_bytes()
        def reject():raise ValueError('HA refused config')
        with self.assertRaises(ValueError):self.store.save(request,reject,lambda:None)
        self.assertEqual(self.file.read_bytes(),original)
        self.file.write_text(self.file.read_text()+'# concurrent change\n')
        with self.assertRaises(ValueError):self.store.review(request)


if __name__=='__main__':unittest.main()
