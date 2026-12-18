import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from unittest.mock import patch
from urllib.request import Request, urlopen
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
import main
from runtime_control import RuntimeControl
REAL_ACCESS_USER = main.Handler.access_user

ADMIN = {"id": "admin", "is_active": True, "is_owner": True, "group_ids": []}
READER = {"id": "reader", "is_active": True, "group_ids": ["system-users"]}


class RuntimeHTTPTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.document = {"schemaVersion": 2, "name": "Preserve", "currentPageId": "one", "pages": [{"id": "one", "name": "One", "visible": True, "widgets": []}]}
        self.policy = {"version": 1, "enabled": False, "rules": []}
        self.user = ADMIN
        self.control = RuntimeControl(self.root / "runtime-control.json", lambda _: [[ADMIN]], lambda _: self.document, lambda: self.policy, lambda: True)
        for name,value in {"DATA_DIR":self.root,"PROJECTS_DIR":self.root/"projects","PROJECT_FILE":self.root/"project.json","RUNTIME_CONTROL":self.control}.items():
            patcher=patch.object(main,name,value);patcher.start();self.addCleanup(patcher.stop)
        self.root.joinpath('projects').mkdir()
        (self.root/'projects/main.json').write_text(json.dumps(self.document))
        self.original=(self.root/'projects/main.json').read_bytes()
        patcher=patch.object(main.Handler,'access_user',lambda _:self.user);patcher.start();self.addCleanup(patcher.stop)
        self.server=ThreadingHTTPServer(('127.0.0.1',0),main.Handler)
        self.server.daemon_threads=True
        thread=threading.Thread(target=self.server.serve_forever,daemon=True);thread.start()
        self.addCleanup(self.server.server_close);self.addCleanup(self.server.shutdown)

    def request(self,path='',method='GET',body=None):
        req=Request(f'http://127.0.0.1:{self.server.server_port}/api/runtime-control'+path,
            data=None if body is None else json.dumps(body).encode(),method=method,
            headers={'Content-Type':'application/json','X-Studio-Project':'main','X-Studio-Page':'one'})
        try:response=urlopen(req,timeout=3)
        except HTTPError as error:response=error
        return response.status,json.loads(response.read())

    def test_requires_trusted_identity_even_when_acl_is_disabled(self):
        self.user=None
        for path,method,body in [('', 'GET',None),('/session','GET',None),('/register','POST',{}),('/future','POST',{})]:
            self.assertEqual(self.request(path,method,body)[0],403)

    def test_only_admin_can_enable_or_list_other_browsers(self):
        self.user=READER
        self.assertEqual(self.request()[0],403)
        self.assertEqual(self.request('', 'PUT',{'enabled':True,'revision':'x'})[0],403)
        self.assertEqual(self.request('/session')[0],200)
        self.user=ADMIN
        code,data=self.request()
        self.assertEqual(code,200)
        self.assertFalse(data['config']['enabled'])
        self.assertEqual(self.request('', 'PUT',{'enabled':True,'revision':data['revision']})[0],200)
        self.assertEqual(self.request('', 'PUT',{'enabled':False,'revision':data['revision']})[0],409)
        self.assertEqual((self.root/'projects/main.json').read_bytes(),self.original)

    def test_register_poll_unregister_and_secret_not_in_admin_response(self):
        self.control.enable(True,self.control.overview()['revision'])
        self.user=READER
        code,session=self.request('/register','POST',{'browser_id':'own','project_id':'main','page_id':'one','name':'Tablet'})
        self.assertEqual(code,200)
        self.assertEqual(self.request('/poll','POST',session)[0],200)
        self.user=ADMIN
        self.assertNotIn(session['token'],json.dumps(self.request()[1]))
        self.assertEqual(self.request('/poll','POST',session)[0],403)
        self.user=READER
        self.assertEqual(self.request('/unregister','POST',session)[0],200)
        self.assertEqual(self.request('/poll','POST',session)[0],403)

    def test_unknown_operations_cannot_dispatch_or_modify_projects(self):
        for path,method,body in [('/dispatch','POST',{}),('', 'DELETE',{}),('/session','POST',{}),('/register','GET',None)]:
            self.assertEqual(self.request(path,method,body)[0],403)
        self.assertEqual((self.root/'projects/main.json').read_bytes(),self.original)

    def test_real_identity_function_rejects_spoofed_remote_user_header(self):
        # Override the fixture's identity only for this check: real peer is localhost.
        with patch.object(main.Handler,'access_user',REAL_ACCESS_USER):
            self.assertEqual(self.request('/session')[0],403)
