from http.client import HTTPConnection
import json
from pathlib import Path
import tempfile
import threading
import unittest
from server import LogicServer


class TemplateHTTPTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        root=Path(self.temp.name);config=root/'config';config.mkdir()
        (config/'configuration.yaml').write_text('template: !include template.yaml\n')
        (config/'template.yaml').write_text('[]\n')
        self.server=LogicServer(('127.0.0.1',0),root/'data',config_root=config)
        thread=threading.Thread(target=self.server.serve_forever,daemon=True);thread.start()
        self.addCleanup(self.server.server_close);self.addCleanup(self.server.shutdown)

    def request(self,path,payload=None,headers=None):
        connection=HTTPConnection(*self.server.server_address,timeout=5)
        try:
            connection.request('GET' if payload is None else 'POST',path,
                               body=None if payload is None else json.dumps(payload),
                               headers={'Content-Type':'application/json',**(headers or {})})
            response=connection.getresponse();return response.status,json.loads(response.read())
        finally:connection.close()

    def test_write_disabled_and_cross_origin_rejected(self):
        code,catalog=self.request('/api/ha-templates');self.assertEqual(code,200);self.assertFalse(catalog['writeEnabled'])
        source=catalog['sources'][0]
        request={'path':source['path'],'revision':source['revision'],'config':{'name':'Test','unique_id':'test','state':'{{ 3 }}'}}
        code,review=self.request('/api/ha-templates/review',request);self.assertEqual(code,200)
        request['reviewHash']=review['reviewHash']
        self.assertEqual(self.request('/api/ha-templates/save',request)[0],403)
        self.assertEqual(self.request('/api/ha-templates/review',request,{'Sec-Fetch-Site':'cross-site'})[0],403)
        self.assertEqual((self.server.templates.reader.root/'template.yaml').read_text(),'[]\n')

    def test_configured_write_calls_check_then_reload(self):
        self.server.template_write=True
        calls=[]
        self.server.template_ha=lambda path,payload,raw=False: calls.append(path) or {'result':'valid'}
        source=self.request('/api/ha-templates')[1]['sources'][0]
        request={'path':source['path'],'revision':source['revision'],'config':{'name':'Test','unique_id':'test','state':'{{ 3 }}'}}
        review=self.request('/api/ha-templates/review',request)[1];request['reviewHash']=review['reviewHash']
        code,saved=self.request('/api/ha-templates/save',request)
        self.assertEqual(code,200);self.assertTrue(saved['reloaded'])
        self.assertEqual(calls,['config/core/check_config','services/template/reload'])

    def test_helpers_reload_their_domain_and_utility_meter_never_restarts(self):
        root=self.server.templates.reader.root
        (root/'configuration.yaml').write_text('homeassistant:\n  packages: !include_dir_named packages\n')
        (root/'packages').mkdir()
        path=root/'packages'/'helpers.yaml'
        path.write_text('input_number:\n  test:\n    min: 0\n    max: 10\nutility_meter:\n  energy:\n    source: sensor.energy\n    cycle: daily\n')
        self.server.template_write=True
        calls=[]
        self.server.template_ha=lambda route,payload,raw=False: calls.append(route) or {'result':'valid'}
        for domain,field,value in [('input_number','max',20.5),('utility_meter','cycle','monthly')]:
            source=self.request('/api/ha-templates')[1]['sources'][0]
            item=next(i for i in source['items'] if i['domain']==domain)
            request={'editor':'package','path':source['path'],'revision':source['revision'],'key':item['key'],
                     'domain':domain,'config':dict(item['config'],**{field:value})}
            code,review=self.request('/api/ha-templates/review',request);self.assertEqual(code,200)
            request['reviewHash']=review['reviewHash']
            code,saved=self.request('/api/ha-templates/save',request);self.assertEqual(code,200)
            self.assertEqual(saved['reloaded'],domain=='input_number')
            if domain=='utility_meter':self.assertTrue(saved['restartRequired'])
        self.assertEqual(calls,['config/core/check_config','services/input_number/reload','config/core/check_config'])

    def test_sensor_platform_save_reloads_only_the_actual_platform(self):
        import yaml
        from test_sensor_platforms import CONFIGS
        root=self.server.templates.reader.root
        (root/'configuration.yaml').write_text('homeassistant:\n  packages: !include_dir_named packages\n')
        (root/'packages').mkdir()
        (root/'packages'/'sensors.yaml').write_text(yaml.safe_dump({'sensor':CONFIGS},sort_keys=False),encoding='utf-8')
        self.server.template_write=True;calls=[]
        self.server.template_ha=lambda route,payload,raw=False:calls.append(route) or {'result':'valid'}
        for value in CONFIGS:
            source=self.request('/api/ha-templates')[1]['sources'][0]
            item=next(i for i in source['items'] if i['config'].get('platform')==value['platform'])
            request={'editor':'package','path':source['path'],'revision':source['revision'],'key':item['key'],'domain':'sensor','config':item['config']}
            status,review=self.request('/api/ha-templates/review',request);self.assertEqual(status,200)
            request['reviewHash']=review['reviewHash'];status,result=self.request('/api/ha-templates/save',request)
            self.assertEqual(status,200);self.assertTrue(result['reloaded'])
            self.assertEqual(calls[-2:],['config/core/check_config','services/'+value['platform']+'/reload'])
        self.assertNotIn('services/sensor/reload',calls)
        self.assertNotIn('services/homeassistant/restart',calls)

    def test_sensor_platform_permission_and_identity_fail_without_writes(self):
        import yaml
        from test_sensor_platforms import CONFIGS
        root=self.server.templates.reader.root
        (root/'configuration.yaml').write_text('sensor: !include sensors.yaml\n')
        file=root/'sensors.yaml';file.write_text(yaml.safe_dump(CONFIGS),encoding='utf-8')
        source=self.request('/api/ha-templates')[1]['sources'][0];item=source['items'][0]
        request={'editor':'package','domain':'sensor','path':source['path'],'revision':source['revision'],'key':item['key'],'config':item['config']}
        request['reviewHash']=self.request('/api/ha-templates/review',request)[1]['reviewHash'];before=file.read_bytes()
        self.assertEqual(self.request('/api/ha-templates/save',request)[0],403)
        self.server.template_write=True;request['config']['name']='Renamed'
        self.assertEqual(self.request('/api/ha-templates/review',request)[0],400)
        self.assertEqual(file.read_bytes(),before)


    def test_shared_template_scope_confirmation_permission_and_reload(self):
        root=self.server.templates.reader.root
        file=root/'template.yaml'
        file.write_text('- variables:\n    factor: 2\n  sensor:\n    - name: First\n      unique_id: first\n      state: "{{ factor }}"\n    - name: Second\n      unique_id: second\n      state: "{{ factor }}"\n',encoding='utf-8')
        source=self.request('/api/ha-templates')[1]['sources'][0];item=source['items'][0]
        self.assertEqual(item['sharedEntities'],['First','Second'])
        request={'path':source['path'],'key':item['key'],'revision':source['revision'],'domain':'sensor','config':item['config'],'shared':{'variables':{'factor':3}}}
        before=file.read_bytes()
        self.assertEqual(self.request('/api/ha-templates/review',request)[0],400)
        request['sharedConfirmed']=True
        request['reviewHash']=self.request('/api/ha-templates/review',request)[1]['reviewHash']
        self.assertEqual(self.request('/api/ha-templates/save',request)[0],403)
        self.assertEqual(file.read_bytes(),before)
        self.server.template_write=True;calls=[]
        self.server.template_ha=lambda route,payload,raw=False:calls.append(route) or {'result':'valid'}
        self.assertTrue(self.request('/api/ha-templates/save',request)[1]['reloaded'])
        self.assertEqual(calls,['config/core/check_config','services/template/reload'])
        self.assertIn('unique_id: second',file.read_text())


if __name__=='__main__':unittest.main()
