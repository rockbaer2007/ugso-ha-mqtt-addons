import json
import unittest
from http.server import ThreadingHTTPServer
from threading import Thread
from unittest.mock import patch
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from test_states import APP
from device_actions import device_command


class MediaPlayerTests(unittest.TestCase):
    def entry(self, features=32768 | 262144, state='playing'):
        return {'entity_id':'media_player.own_test','state':state,'attributes':{'supported_features':features}}

    def test_exact_native_services_and_typed_values(self):
        for action, values, service, key in [('shuffle',[True,False],'shuffle_set','shuffle'),('repeat',['off','one','all'],'repeat_set','repeat')]:
            for value in values:
                with self.subTest(action=action,value=value):
                    result=device_command({'entity_id':'media_player.own_test','action':action,'value':value},[self.entry()])
                    self.assertEqual(result,{'type':'call_service','domain':'media_player','service':service,'target':{'entity_id':'media_player.own_test'},'service_data':{key:value}})

    def test_invalid_missing_or_cross_domain_values_never_create_a_command(self):
        for action, values in [('shuffle',[None,0,1,'true','false',[],{}]),('repeat',[None,False,True,0,1,'','ALL','group',[],{}])]:
            for value in values:
                with self.subTest(action=action,value=value),self.assertRaises(ValueError):
                    device_command({'entity_id':'media_player.own_test','action':action,'value':value},[self.entry()])
            with self.assertRaises(ValueError):device_command({'entity_id':'media_player.own_test','action':action},[self.entry()])
            with self.assertRaises(ValueError):device_command({'entity_id':'fan.own_test','action':action,'value':'all'},[])

    def test_capability_loss_unavailability_and_wrong_target_are_rechecked(self):
        for action,value,other in [('shuffle',True,262144),('repeat','one',32768)]:
            request={'entity_id':'media_player.own_test','action':action,'value':value}
            for entry in [self.entry(0),self.entry(other),self.entry(True),self.entry(state='unknown'),self.entry(state='unavailable'),{'entity_id':'media_player.other','state':'playing','attributes':{'supported_features':32768|262144}}]:
                with self.subTest(action=action,entry=entry),self.assertRaises(ValueError):device_command(request,[entry])

    def test_http_endpoint_rechecks_ha_state_and_propagates_provider_failure(self):
        server=ThreadingHTTPServer(('127.0.0.1',0),APP.Handler)
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        def send(body):return urlopen(Request(f'http://127.0.0.1:{server.server_port}/api/device-control',data=json.dumps(body).encode(),headers={'Content-Type':'application/json'}))
        request={'entity_id':'media_player.own_test','action':'shuffle','value':True}
        try:
            with patch.object(APP,'home_assistant_commands',side_effect=[[[self.entry()]],[None]]) as calls:
                with send(request) as response:self.assertTrue(json.load(response)['accepted'])
                self.assertEqual(calls.call_args.args[0],[device_command(request,[self.entry()])])
            for entry in [self.entry(0),self.entry(state='unavailable')]:
                with patch.object(APP,'home_assistant_commands',return_value=[[entry]]) as calls:
                    with self.assertRaises(HTTPError) as error:send(request)
                    self.assertEqual(error.exception.code,400);self.assertEqual(calls.call_count,1)
            with patch.object(APP,'home_assistant_commands',side_effect=[[[self.entry()]],APP.HomeAssistantAPIError('private detail')]) as calls:
                with self.assertRaises(HTTPError) as error:send(request)
                self.assertEqual(error.exception.code,503);self.assertNotIn('private detail',error.exception.read().decode());self.assertEqual(calls.call_count,2)
        finally:server.shutdown();server.server_close();thread.join()
