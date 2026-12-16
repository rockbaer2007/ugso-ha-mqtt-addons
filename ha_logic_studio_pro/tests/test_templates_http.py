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


if __name__=='__main__':unittest.main()
