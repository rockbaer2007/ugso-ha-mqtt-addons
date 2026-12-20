import json
import unittest
from http.server import ThreadingHTTPServer
from threading import Thread
from unittest.mock import patch
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from test_states import APP
from device_actions import device_command, FEATURES


class DeviceActionTests(unittest.TestCase):
    def entry(self, domain, **changes):
        return {'entity_id': domain+'.test', 'state': 'locked' if domain=='lock' else 'on',
                'attributes': {'supported_features': sum(FEATURES[domain].values())}, **changes}

    def test_all_supported_commands_are_native_and_single_target(self):
        for domain, actions in FEATURES.items():
            for action in actions:
                with self.subTest(domain=domain, action=action):
                    request={'entity_id':domain+'.test','action':action}
                    if action in ('position','percentage','volume'):request['value']=50
                    if action == 'shuffle':request['value']=True
                    if action == 'repeat':request['value']='all'
                    if action=='unlock':request['confirmed']=True
                    command=device_command(request,[self.entry(domain)])
                    self.assertEqual(command['domain'],domain)
                    self.assertEqual(command['target'],{'entity_id':domain+'.test'})
                    self.assertEqual(command['type'],'call_service')
                    if action=='volume':self.assertEqual(command['service_data'],{'volume_level':.5})

    def test_rejects_bad_target_action_features_and_unavailable_before_write(self):
        for domain in FEATURES:
            action=next(iter(FEATURES[domain]))
            request={'entity_id':domain+'.test','action':action}
            for state in ('unknown','unavailable',None):
                with self.subTest(domain=domain,state=state),self.assertRaises(ValueError):
                    device_command(request,[self.entry(domain,state=state)])
            if domain!='lock':
                with self.assertRaises(ValueError):device_command(request,[self.entry(domain,attributes={'supported_features':0})])
            with self.assertRaises(ValueError):device_command({**request,'action':'restart'},[self.entry(domain)])
            with self.assertRaises(ValueError):device_command({**request,'service':'restart'},[self.entry(domain)])
        for entity in ('sensor.test','../cover.test','cover.test\n'):
            with self.assertRaises(ValueError):device_command({'entity_id':entity,'action':'open_cover'},[])

    def test_numeric_bounds_and_strict_lock_confirmation(self):
        for value in (True,None,'50',-1,101,float('nan'),float('inf')):
            with self.subTest(value=value),self.assertRaises(ValueError):
                device_command({'entity_id':'fan.test','action':'percentage','value':value},[self.entry('fan')])
        for confirmation in (None,False,1,'true'):
            with self.assertRaises(ValueError):device_command({'entity_id':'lock.test','action':'unlock','confirmed':confirmation},[self.entry('lock')])
        for state,attrs in [('jammed',{}),('locked',{'code_format':'^\\d{4}$'})]:
            with self.assertRaises(ValueError):device_command({'entity_id':'lock.test','action':'unlock','confirmed':True},[self.entry('lock',state=state,attributes=attrs)])
        with self.assertRaises(ValueError):device_command({'entity_id':'cover.test','action':'position','value':12.5},[self.entry('cover')])
        with self.assertRaises(ValueError):device_command({'entity_id':'fan.test','action':'turn_on','value':1},[self.entry('fan')])

    def test_http_rechecks_capabilities_and_reports_provider_failure(self):
        server=ThreadingHTTPServer(('127.0.0.1',0),APP.Handler)
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        def send(body):return urlopen(Request(f'http://127.0.0.1:{server.server_port}/api/device-control',data=json.dumps(body).encode(),headers={'Content-Type':'application/json'}))
        request={'entity_id':'cover.test','action':'open_cover'}
        try:
            with patch.object(APP,'home_assistant_commands',side_effect=[[[self.entry('cover')]],[None]]) as calls:
                with send(request) as response:self.assertTrue(json.load(response)['accepted'])
                self.assertEqual(calls.call_count,2)
                self.assertEqual(calls.call_args.args[0],[device_command(request,[self.entry('cover')])])
            with patch.object(APP,'home_assistant_commands',return_value=[[self.entry('cover',attributes={})]]) as calls:
                with self.assertRaises(HTTPError) as error:send(request)
                self.assertEqual(error.exception.code,400);self.assertEqual(calls.call_count,1)
            with patch.object(APP,'home_assistant_commands',side_effect=[[[self.entry('cover')]],APP.HomeAssistantAPIError('private')]):
                with self.assertRaises(HTTPError) as error:send(request)
                self.assertEqual(error.exception.code,503);self.assertNotIn('private',error.exception.read().decode())
        finally:server.shutdown();server.server_close();thread.join()
