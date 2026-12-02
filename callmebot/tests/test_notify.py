"""Native notification targets, without real HA or provider connections."""
import json
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from core import Gateway, TOPIC, connect_mqtt

CONFIG = {'profiles': [
    {'id': 'default', 'name': 'Posteingang', 'phone': '+49123456789', 'api_key': 'dummy_secret'},
    {'id': 'second', 'name': 'Zweiter Empfänger', 'phone': '+49123456780', 'api_key': 'other_secret'},
], 'default_profile': 'default'}


class NotifyTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.sent, self.published = [], []
        self.g = Gateway(self.temp.name, sender=lambda p, m: self.sent.append((p['id'], m)), clock=lambda: 100)
        self.g.save(CONFIG)
        self.client = MagicMock()
        self.client.publish.side_effect = lambda topic, payload, **kw: self.published.append((topic, payload, kw))
        with patch.dict('os.environ', {'MQTT_HOST': ''}), patch('paho.mqtt.client.Client', return_value=self.client):
            connect_mqtt(self.g, {'mqtt': {'host': '127.0.0.1', 'port': 18890}})
        self.client.on_connect(self.client, None, None, SimpleNamespace(is_failure=False), None)

    def receive(self, topic, payload, retained=False):
        self.client.on_message(self.client, None, SimpleNamespace(topic=topic, payload=payload, retain=retained))

    def configs(self):
        return [(topic, json.loads(payload), kw) for topic, payload, kw in self.published
                if topic.startswith(self.g.notify_discovery.prefix) and payload]

    def test_discovery_has_stable_per_profile_targets_and_no_secrets(self):
        configs = self.configs()
        self.assertEqual(len(configs), 2)
        node = TOPIC.replace('/', '_')
        for (topic, config, options), profile in zip(configs, CONFIG['profiles']):
            self.assertEqual(topic, f'homeassistant/notify/{node}/{profile["id"]}/config')
            self.assertEqual(config['default_entity_id'], f'notify.{node}_{profile["id"]}')
            self.assertEqual(config['command_topic'], TOPIC + '/notify/' + profile['id'] + '/send')
            self.assertEqual(config['name'], profile['name'])
            self.assertTrue(options['retain'])
            self.assertFalse(config['retain'])
            self.assertEqual(config['qos'], 0)
            self.assertEqual(config['availability_topic'], TOPIC + '/availability')
        discovery = json.dumps(configs)
        for secret in ['dummy_secret', 'other_secret', '+49123456789', '+49123456780']:
            self.assertNotIn(secret, discovery)
        self.assertEqual(len({config['unique_id'] for _, config, _ in configs}), 2)
        self.client.will_set.assert_called_once_with(TOPIC + '/availability', 'offline', qos=0, retain=True)
        subscriptions = {call.args[0] for call in self.client.subscribe.call_args_list}
        self.assertEqual(subscriptions, {TOPIC + '/send', TOPIC + '/notify/+/send',
                                        self.g.notify_discovery.prefix + '+/config', 'homeassistant/status'})

    def test_notify_routes_literal_unicode_message_to_its_profile_once(self):
        message = 'Post da!!! "Grüße"\nSignal & WhatsApp {kein_template}'
        self.receive(TOPIC + '/notify/second/send', message.encode())
        self.assertEqual(self.sent, [])
        item = self.g.pending.get_nowait()
        self.assertEqual(item['profile'], 'second')
        self.assertEqual(self.g.process(item)['status'], 'accepted')
        self.g.pending.task_done()
        self.assertEqual(self.sent, [('second', message)])
        self.assertNotIn(message, json.dumps(self.g.public()))

    def test_json_looking_notification_is_text_and_never_redirects_recipient(self):
        message = '{"profile":"second","message":"redirect"}'
        self.receive(TOPIC + '/notify/default/send', message.encode())
        item = self.g.pending.get_nowait()
        self.g.process(item); self.g.pending.task_done()
        self.assertEqual(self.sent, [('default', message)])

    def test_retained_invalid_and_unknown_commands_never_send_or_use_default(self):
        cases = [(TOPIC + '/notify/default/send', b'old', True),
                 (TOPIC + '/notify/missing/send', b'body', False),
                 (TOPIC + '/notify/default/send', b'\xff', False),
                 (TOPIC + '/notify/default/send', b'x' * 4001, False),
                 (TOPIC + '/notify/default/send', b' ', False),
                 (TOPIC + '/notify/default/send', b'x' * 20001, False),
                 (TOPIC + '/notify/default/extra/send', b'bad', False),
                 (TOPIC + '_other/notify/default/send', b'bad', False)]
        for topic, payload, retained in cases:
            self.receive(topic, payload, retained)
        self.assertTrue(self.g.pending.empty())
        self.assertEqual(self.sent, [])

    def test_legacy_json_send_still_routes_and_keeps_request_id(self):
        self.receive(TOPIC + '/send', json.dumps({'profile': 'second', 'message': 'Legacy', 'request_id': 'old_api'}).encode())
        item = self.g.pending.get_nowait()
        self.assertEqual(item['request_id'], 'old_api')
        self.assertEqual(item['profile'], 'second')
        self.assertEqual(self.g.process(item)['status'], 'accepted')
        self.g.pending.task_done()

    def test_profile_rename_keeps_entity_ids_and_removal_clears_own_discovery(self):
        first = self.configs()[0][1]
        profiles = self.g.public()['profiles']
        profiles[0]['name'] = 'Neuer Name'
        self.g.save({'profiles': profiles[:1], 'default_profile': 'default'})
        self.assertIn((self.g.notify_discovery.config_topic('second'), '', {'qos': 0, 'retain': True}), self.published)
        last = self.configs()[-1][1]
        self.assertEqual(last['name'], 'Neuer Name')
        for key in ['unique_id', 'default_entity_id', 'command_topic']:
            self.assertEqual(last[key], first[key])
        self.assertEqual(self.g.settings['profiles'][0]['api_key'], 'dummy_secret')
        self.receive(TOPIC + '/notify/second/send', b'no fallback')
        self.assertTrue(self.g.pending.empty())

    def test_restart_reconciles_stale_discovery_without_touching_other_apps(self):
        self.published.clear()
        topic = self.g.notify_discovery.config_topic('old_profile')
        self.receive(topic, b'{}', True)
        self.assertEqual(self.published, [(topic, '', {'qos': 0, 'retain': True})])
        self.receive(topic, b'', True)
        self.receive('homeassistant/notify/other_app/old_profile/config', b'{}', True)
        self.receive(self.g.notify_discovery.prefix + '../bad/config', b'{}', True)
        self.assertEqual(len(self.published), 1)
        self.assertTrue(self.g.pending.empty())

    def test_ha_birth_republishes_targets_without_enqueue_or_profile_rewrite(self):
        before = self.g.path.read_bytes()
        self.published.clear()
        self.receive('homeassistant/status', b'offline', True)
        self.assertEqual(self.published, [])
        self.receive('homeassistant/status', b'online')
        self.assertEqual(len(self.configs()), 2)
        self.assertIn((TOPIC + '/availability', 'online', {'retain': True}), self.published)
        self.assertTrue(self.g.pending.empty())
        self.assertEqual(self.sent, [])
        self.assertEqual(self.g.path.read_bytes(), before)
        self.assertEqual(Gateway(self.temp.name).settings, CONFIG)

    def test_discovery_publish_failure_is_retried_without_sending_or_rewriting_profiles(self):
        before = self.g.path.read_bytes()
        self.g.publish = MagicMock(side_effect=RuntimeError('offline'))
        self.g.publish_profiles()
        self.g.publish = self.client.publish
        self.published.clear()
        self.g.publish_profiles()
        self.assertEqual(len(self.configs()), 2)
        self.assertEqual(self.g.path.read_bytes(), before)
        self.assertEqual(self.sent, [])


if __name__ == '__main__':
    unittest.main()
