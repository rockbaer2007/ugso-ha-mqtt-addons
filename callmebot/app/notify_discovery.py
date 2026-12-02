"""Native HA MQTT notify entities. Only public profile IDs/names enter discovery."""
import json
import re

PROFILE = re.compile(r"[a-z][a-z0-9_]{0,39}")


class NotifyDiscovery:
    def __init__(self, topic, device):
        self.topic = topic
        self.device = device
        self.node = device['identifiers'][0]
        self.prefix = 'homeassistant/notify/' + self.node + '/'
        self.known = set()

    def config_topic(self, profile):
        return self.prefix + profile + '/config'

    def publish(self, profiles, publish):
        current = {row['id'] for row in profiles}
        for profile in sorted(self.known - current):
            publish(self.config_topic(profile), '', qos=0, retain=True)
        for row in profiles:
            payload = {
                'name': row['name'],
                'unique_id': self.node + '_notify_' + row['id'],
                'default_entity_id': 'notify.' + self.node + '_' + row['id'],
                'command_topic': self.topic + '/notify/' + row['id'] + '/send',
                'availability_topic': self.topic + '/availability',
                'icon': 'mdi:message-text-outline',
                'qos': 0,
                'retain': False,
                'device': self.device,
            }
            publish(self.config_topic(row['id']), json.dumps(payload, ensure_ascii=False), qos=0, retain=True)
        self.known = current

    def reconcile(self, topic, payload, profiles, publish):
        """Remove stale own discovery after offline profile edits/restart; never send."""
        if not topic.startswith(self.prefix) or not topic.endswith('/config'):
            return False
        profile = topic[len(self.prefix):-len('/config')]
        if not PROFILE.fullmatch(profile):
            return False
        if payload and profile not in {row['id'] for row in profiles}:
            publish(topic, '', qos=0, retain=True)
        return True

    def command_profile(self, topic):
        prefix = self.topic + '/notify/'
        if not topic.startswith(prefix) or not topic.endswith('/send'):
            return None
        profile = topic[len(prefix):-len('/send')]
        return profile if PROFILE.fullmatch(profile) else None
