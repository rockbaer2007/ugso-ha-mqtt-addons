"""Real loopback MQTT broker, fake provider only. Start a test broker on 18890."""
import json
import os
from pathlib import Path
import queue
import sys
import tempfile
import threading
import time
import uuid
import paho.mqtt.client as mqtt

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from core import Gateway, TOPIC, connect_mqtt


def wait(predicate):
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline:
        if predicate():
            return
        time.sleep(0.02)
    raise AssertionError('Local MQTT test condition timed out')


with tempfile.TemporaryDirectory() as directory:
    now = [100]
    sent, received, configurations = [], [], {}
    connected = threading.Event()
    node = TOPIC.replace('/', '_')
    prefix = 'homeassistant/notify/' + node + '/'
    observer = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id='ugso-test-' + uuid.uuid4().hex)
    def observe(client, userdata, message):
        if message.topic.startswith(prefix):
            configurations[message.topic] = json.loads(message.payload) if message.payload else None
        else:
            received.append((message.topic, message.payload))
    observer.on_message = observe
    observer.on_connect = lambda client, *args: client.subscribe([(prefix + '+/config', 0), (TOPIC + '/#', 0)])
    observer.on_subscribe = lambda *args: connected.set()
    observer.connect('127.0.0.1', 18890)
    observer.loop_start()
    gateway = Gateway(directory, sender=lambda p, m: sent.append((p['id'], m)), clock=lambda: now[0])
    gateway.save({'profiles': [
        {'id': 'default', 'name': 'Posteingang', 'phone': '+49123456789', 'api_key': 'dummy_secret'},
        {'id': 'second', 'name': 'Other', 'phone': '+49123456780', 'api_key': 'other_secret'},
    ], 'default_profile': 'default'})
    connection = None
    try:
        assert connected.wait(5)
        # Retained commands must be rejected when a gateway (re)connects.
        observer.publish(TOPIC + '/notify/default/send', 'stale command', retain=True).wait_for_publish()
        observer.publish(prefix + 'removed/config', '{}', retain=True).wait_for_publish()
        # Keep test broker selection independent of the workstation environment.
        connection = connect_mqtt(gateway, {'mqtt': {'host': '127.0.0.1', 'port': 18890, 'use_supervisor': False}})
        wait(lambda: gateway.connected and configurations.get(prefix + 'default/config') is not None
             and configurations.get(prefix + 'second/config') is not None
             and prefix + 'removed/config' in configurations and configurations[prefix + 'removed/config'] is None
             and any(b'retained_rejected' in payload for topic, payload in received if topic == TOPIC + '/result'))
        assert gateway.pending.empty() and not sent
        observer.publish(TOPIC + '/notify/default/send', '', retain=True).wait_for_publish()
        text = 'Post da!!! "Grüße"\nSignal & WhatsApp'
        command = configurations[prefix + 'second/config']['command_topic']
        observer.publish(command, text).wait_for_publish()
        item = gateway.pending.get(timeout=5)
        result = gateway.process(item); gateway.pending.task_done()
        assert result['status'] == 'accepted'
        assert sent == [('second', text)]
        # Old Blocks/JSON callers remain compatible.
        observer.publish(TOPIC + '/send', json.dumps({'profile': 'default', 'message': 'Legacy', 'request_id': 'notify_test'})).wait_for_publish()
        item = gateway.pending.get(timeout=5)
        assert item['request_id'] == 'notify_test'
        assert gateway.process(item)['status'] == 'accepted'; gateway.pending.task_done()
        assert sent == [('second', text), ('default', 'Legacy')]
        before = gateway.path.read_bytes()
        observer.publish('homeassistant/status', 'online').wait_for_publish()
        wait(lambda: any(topic == TOPIC + '/profiles' for topic, _ in received))
        assert gateway.path.read_bytes() == before and gateway.pending.empty()
        profiles = gateway.public()['profiles']
        gateway.save({'profiles': profiles[1:], 'default_profile': 'second'})
        wait(lambda: configurations.get(prefix + 'default/config', 'pending') is None)
        assert sent == [('second', text), ('default', 'Legacy')]
        for config in [c for c in configurations.values() if c]:
            raw = json.dumps(config)
            assert all(secret not in raw for secret in ['dummy_secret', 'other_secret', '+49123456789', '+49123456780'])
            assert config['retain'] is False
        print(TOPIC + ': notify discovery, retained replay rejection, profile routing, legacy JSON, HA birth, removal and secret exclusion passed; fake provider only.')
    finally:
        if connection:
            connection.disconnect(); connection.loop_stop()
        observer.disconnect(); observer.loop_stop()
