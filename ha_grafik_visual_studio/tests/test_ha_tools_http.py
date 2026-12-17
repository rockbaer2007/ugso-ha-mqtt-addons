import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from unittest.mock import patch

SOURCE=Path(__file__).resolve().parents[1]/'app'/'main.py'
sys.path.insert(0,str(SOURCE.parent))
SPEC=importlib.util.spec_from_file_location('grafik_tools_http',SOURCE)
APP=importlib.util.module_from_spec(SPEC);SPEC.loader.exec_module(APP)


class HTTPTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.patch=patch.object(APP,'PROJECTS_DIR',Path(self.temp.name));self.patch.start();self.addCleanup(self.patch.stop)
        (Path(self.temp.name)/'main.json').write_text('{"name":"Demo","widgets":[{"id":"w1","entityId":"sensor.test"}]}')
        self.server=ThreadingHTTPServer(('127.0.0.1',0),APP.Handler)
        self.thread=Thread(target=self.server.serve_forever,daemon=True);self.thread.start()
        self.base=f'http://127.0.0.1:{self.server.server_port}'
        self.addCleanup(self.close)

    def close(self):
        self.server.shutdown();self.server.server_close();self.thread.join(timeout=2)

    def test_usage_read_only_api(self):
        with urlopen(self.base+'/api/entity-usage?entity_id=sensor.test') as response:
            result=json.load(response)
        self.assertEqual(result['total'],1)
        self.assertEqual(result['results'][0]['widget_id'],'w1')
        with self.assertRaises(HTTPError) as error:urlopen(self.base+'/api/entity-usage?entity_id=../bad')
        self.assertEqual(error.exception.code,400)

    def test_notifications_are_filtered_and_no_raw_state_or_credentials_returned(self):
        result={'cursor':2,'ready':True,'status':'ready','connections':1,'reset':False,'changed':['sensor.test']}
        request=Request(self.base+'/api/ha-updates',data=b'{"cursor":1,"entities":["sensor.test"]}',headers={'Content-Type':'application/json'})
        with patch.object(APP.HA_SESSION,'updates',return_value=result) as updates:
            with urlopen(request) as response:self.assertEqual(json.load(response),result)
            updates.assert_called_once_with(1,['sensor.test'])
        for payload in [{'cursor':-1,'entities':[]},{'cursor':True,'entities':[]},{'cursor':0,'entities':['invalid']},{'cursor':0,'entities':list(range(1001))}]:
            request=Request(self.base+'/api/ha-updates',data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'})
            with self.assertRaises(HTTPError) as error:urlopen(request)
            self.assertEqual(error.exception.code,400)


if __name__=='__main__':unittest.main()
