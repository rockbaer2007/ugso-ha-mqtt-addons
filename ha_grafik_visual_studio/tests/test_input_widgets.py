import json
import unittest
from unittest.mock import patch
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from test_states import APP
from input_widgets import input_command, input_target
from access_rights import ACTION_PATHS


class InputWidgetTests(unittest.TestCase):
    def entry(self, kind, **attrs):
        return {'entity_id':kind+'.own_test','state':'0','attributes':attrs}

    def test_numeric_type_bounds_and_step(self):
        entry=self.entry('input_number',min=-2,max=5,step=.5)
        request={'entity_id':entry['entity_id'],'input_type':'number','value':2.5}
        self.assertEqual(input_command(request,entry)['service_data'],{'value':2.5})
        for value in [True,'2.5',float('nan'),float('inf'),-3,6,.25,None,{}]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                input_command({**request,'value':value},entry)

    def test_text_limits(self):
        entry=self.entry('input_text',min=2,max=5)
        request={'entity_id':entry['entity_id'],'input_type':'text','value':'<b>'}
        self.assertEqual(input_command(request,entry)['service_data'],{'value':'<b>'})
        for value in ['', '123456', 3, True]:
            with self.assertRaises(ValueError):input_command({**request,'value':value},entry)

    def test_native_local_date_time_services(self):
        for kind,value,flags,expected in [('date','2028-02-29',(True,False),'2028-02-29'),('time','23:59',(False,True),'23:59:00'),('datetime','2027-01-02T03:04:05',(True,True),'2027-01-02 03:04:05')]:
            entry=self.entry('input_datetime',has_date=flags[0],has_time=flags[1])
            result=input_command({'entity_id':entry['entity_id'],'input_type':kind,'value':value},entry)
            self.assertEqual(result['service'],'set_datetime');self.assertEqual(result['service_data'],{kind:expected})

    def test_invalid_dates_modes_and_unavailability_never_produce_a_command(self):
        entry=self.entry('input_datetime',has_date=True,has_time=True)
        for value in ['2027-02-29T12:30','2026-01-02T25:30','2027-01-02T12:30Z','2027-01-02T12:30+01:00','0000-01-02T12:30',123]:
            with self.assertRaises(ValueError):input_command({'entity_id':entry['entity_id'],'input_type':'datetime','value':value},entry)
        with self.assertRaises(ValueError):input_command({'entity_id':entry['entity_id'],'input_type':'date','value':'2027-01-02'},entry)
        with self.assertRaises(ValueError):input_command({'entity_id':entry['entity_id'],'input_type':'datetime','value':'2027-01-02T12:30'},dict(entry,state='unavailable'))
        for entity in ['switch.test','number.test',None,'input_text.bad/name']:
            with self.assertRaises(ValueError):input_target({'entity_id':entity,'input_type':'text'})

    def test_http_route_rechecks_metadata_and_enforces_action_permissions(self):
        self.assertIn('/api/input-value',ACTION_PATHS)
        server=ThreadingHTTPServer(('127.0.0.1',0),APP.Handler);thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        try:
            payload={'entity_id':'input_number.own_test','input_type':'number','value':.25}
            with patch.object(APP,'load_home_assistant_states',return_value=[self.entry('input_number',min=0,max=10,step=.5)]) as states,patch.object(APP,'home_assistant_commands') as commands:
                def send():return urlopen(Request(f'http://127.0.0.1:{server.server_port}/api/input-value',data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'}))
                with self.assertRaises(HTTPError) as error:send()
                self.assertEqual(error.exception.code,400);commands.assert_not_called();states.assert_called_once()
                payload['value']=1.5
                with send() as response:self.assertTrue(json.load(response)['accepted'])
                commands.assert_called_once();self.assertEqual(commands.call_args.args[0][0]['target'],{'entity_id':payload['entity_id']})
        finally:server.shutdown();server.server_close();thread.join()
