import json
import unittest
from unittest.mock import patch
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from test_states import APP
from widget_actions import KINDS, action_command, action_catalog


class WidgetActionTests(unittest.TestCase):
    def setUp(self):
        self.entries = [{'entity_id': d+'.own', 'state': 'off' if d=='script' else 'unknown', 'attributes': {'friendly_name': 'Own '+d}} for d in ['scene','script','button','input_button']]
        self.services = {d: {s: {}} for d,s in KINDS.values()}
        self.services['script'] = {'turn_on':{},'turn_off':{}}

    def test_native_single_target_vocabulary_and_stateless_unknown(self):
        for kind,(domain,service) in KINDS.items():
            command = action_command({'kind':kind,'entityId':domain+'.own'}, self.entries, self.services)
            self.assertEqual(command, {'type':'call_service','domain':domain,'service':service,'target':{'entity_id':domain+'.own'},'service_data':{}})

    def test_optional_scene_transition_and_typed_script_variables(self):
        self.assertEqual(action_command({'kind':'scene','entityId':'scene.own','transition':1.5},self.entries,self.services)['service_data'], {'transition':1.5})
        variables={'amount':1.5,'enabled':False,'label':'Hello','list':[1,2],'object':{'safe':True}}
        self.assertEqual(action_command({'kind':'script','entityId':'script.own','variables':variables},self.entries,self.services)['service_data'],{'variables':variables})
        for value in [False,-1,301,'1',float('nan'),float('inf')]:
            with self.assertRaises(ValueError):action_command({'kind':'scene','entityId':'scene.own','transition':value},self.entries,self.services)
        for value in [[],None,{'x':float('nan')},{'x':'x'*8193},{'../x':1},{str(n):n for n in range(33)}]:
            with self.assertRaises(ValueError):action_command({'kind':'script','entityId':'script.own','variables':value},self.entries,self.services)

    def test_rejects_unavailable_service_mismatches_and_arbitrary_services(self):
        base={'kind':'button','entityId':'button.own'}
        for change in [{'kind':'restart'},{'entityId':'switch.own'},{'entityId':'button.own\n'},{'service':'restart'},{'value':1},{'variables':{}},{'transition':0},{'confirm':'true'}]:
            with self.assertRaises(ValueError):action_command({**base,**change},self.entries,self.services)
        with self.assertRaises(ValueError):action_command(base,[],self.services)
        with self.assertRaises(ValueError):action_command(base,self.entries,{})
        with self.assertRaises(ValueError):action_command(base,[{**self.entries[2],'state':'unavailable'}],self.services)
        with self.assertRaises(ValueError):action_command({'kind':'script','entityId':'script.own'},[{**self.entries[1],'state':'unknown'}],self.services)

    def test_confirmation_is_strict_and_catalog_is_read_only_minimal(self):
        base={'kind':'button','entityId':'button.own','confirm':True}
        for value in [False,1,'true',None]:
            with self.assertRaises(ValueError):action_command({**base,'confirmed':value},self.entries,self.services)
        action_command({**base,'confirmed':True},self.entries,self.services)
        result=action_catalog(self.entries+[{'entity_id':'sensor.private','attributes':{'secret':'never'}}],self.services)
        self.assertEqual(len(result['targets']),4)
        self.assertEqual(next(x for x in result['targets'] if x['entityId']=='script.own')['kinds'],['script','script_stop'])
        self.assertNotIn('secret',json.dumps(result))

    def test_http_checks_state_and_services_before_one_dispatch(self):
        server=ThreadingHTTPServer(('127.0.0.1',0),APP.Handler)
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        base=f'http://127.0.0.1:{server.server_port}'
        request={'kind':'script','entityId':'script.own','variables':{'test':1.25}}
        def send(body):return urlopen(Request(base+'/api/widget-action',data=json.dumps(body).encode(),headers={'Content-Type':'application/json'}))
        try:
            with patch.object(APP,'home_assistant_commands',side_effect=[[self.entries,self.services],[None]]) as calls:
                with send(request) as response:self.assertTrue(json.load(response)['accepted'])
                self.assertEqual(calls.call_count,2)
                self.assertEqual(calls.call_args.args[0],[action_command(request,self.entries,self.services)])
            with patch.object(APP,'home_assistant_commands',return_value=[self.entries,{}]) as calls:
                with self.assertRaises(HTTPError) as error:send(request)
                self.assertEqual(error.exception.code,400);self.assertEqual(calls.call_count,1)
            with patch.object(APP,'home_assistant_commands',side_effect=[[self.entries,self.services],APP.HomeAssistantAPIError('private')]):
                with self.assertRaises(HTTPError) as error:send(request)
                self.assertEqual(error.exception.code,503);self.assertNotIn('private',error.exception.read().decode())
            with patch.object(APP,'home_assistant_commands',return_value=[self.entries,self.services]) as calls:
                with urlopen(base+'/api/action-targets') as response:self.assertEqual(len(json.load(response)['targets']),4)
                self.assertEqual(calls.call_count,1)
        finally:server.shutdown();server.server_close();thread.join()
