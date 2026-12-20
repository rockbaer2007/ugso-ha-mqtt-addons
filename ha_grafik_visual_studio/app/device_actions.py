"""Bounded native device commands. Capabilities are rechecked against HA state."""
import math
import re

FEATURES = {
    'cover': {'open_cover': 1, 'close_cover': 2, 'stop_cover': 8, 'position': 4},
    'fan': {'turn_on': 32, 'turn_off': 16, 'percentage': 1},
    'media_player': {'media_play': 16384, 'media_pause': 1, 'media_stop': 4096,
                     'media_next_track': 32, 'media_previous_track': 16, 'volume': 4,
                     'shuffle': 32768, 'repeat': 262144},
    'vacuum': {'start': 8192, 'pause': 4, 'stop': 8, 'return_to_base': 16},
    'lock': {'lock': 0, 'unlock': 0},
}


def device_command(request, entries):
    if not isinstance(request, dict) or set(request) - {'entity_id', 'action', 'value', 'confirmed'}:
        raise ValueError('Invalid device command')
    entity, action = request.get('entity_id'), request.get('action')
    if not isinstance(entity, str) or not re.fullmatch(r'[a-z][a-z0-9_]*\.[a-z0-9_]+', entity):
        raise ValueError('Invalid entity')
    domain = entity.split('.')[0]
    if domain not in FEATURES or not isinstance(action, str) or action not in FEATURES[domain]:
        raise ValueError('Unsupported device action')
    entry = next((e for e in entries if isinstance(e, dict) and e.get('entity_id') == entity), None)
    if not entry or not isinstance(entry.get('state'), str) or entry['state'] in ('unknown', 'unavailable'):
        raise ValueError('Device unavailable')
    attrs = entry.get('attributes') or {}
    if not isinstance(attrs, dict):
        raise ValueError('Invalid device attributes')
    feature = FEATURES[domain][action]
    supported = attrs.get('supported_features', 0)
    if feature and (isinstance(supported, bool) or not isinstance(supported, int) or supported & feature != feature):
        raise ValueError('Device capability missing')
    if domain == 'lock':
        if attrs.get('code_format') or entry['state'] not in ('locked', 'unlocked'):
            raise ValueError('Lock requires native HA controls')
        if action == 'unlock' and request.get('confirmed') is not True:
            raise ValueError('Unlock confirmation required')
    data = {}
    if action in ('position', 'percentage', 'volume'):
        value = request.get('value')
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not 0 <= value <= 100:
            raise ValueError('Expected percentage between 0 and 100')
        if action == 'position' and value != int(value):
            raise ValueError('Expected integer position')
        service, key = {'position': ('set_cover_position', 'position'), 'percentage': ('set_percentage', 'percentage'), 'volume': ('volume_set', 'volume_level')}[action]
        data[key] = value / 100 if action == 'volume' else value
    elif action == 'shuffle':
        value = request.get('value')
        if type(value) is not bool:
            raise ValueError('Expected boolean shuffle value')
        service, data = 'shuffle_set', {'shuffle': value}
    elif action == 'repeat':
        value = request.get('value')
        if not isinstance(value, str) or value not in ('off', 'one', 'all'):
            raise ValueError('Expected repeat mode off, one or all')
        service, data = 'repeat_set', {'repeat': value}
    else:
        if 'value' in request:
            raise ValueError('Unexpected device value')
        service = action
    return {'type': 'call_service', 'domain': domain, 'service': service,
            'target': {'entity_id': entity}, 'service_data': data}
