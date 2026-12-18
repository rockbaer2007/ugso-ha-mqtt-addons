"""Small native action vocabulary shared by Studio buttons. Never accepts services."""
import json
import math
import re

KINDS = {'scene': ('scene', 'turn_on'), 'script': ('script', 'turn_on'),
         'script_stop': ('script', 'turn_off'), 'button': ('button', 'press'),
         'input_button': ('input_button', 'press')}


def action_command(request, entries, services):
    if not isinstance(request, dict) or set(request) - {'kind', 'entityId', 'transition', 'variables', 'confirm', 'confirmed'}:
        raise ValueError('Invalid action')
    kind, entity = request.get('kind'), request.get('entityId')
    if not isinstance(kind, str) or kind not in KINDS:
        raise ValueError('Unsupported action')
    domain, service = KINDS[kind]
    if not isinstance(entity, str) or not re.fullmatch(domain+r'\.[a-z0-9_]+', entity):
        raise ValueError('Invalid action target')
    if 'confirm' in request and not isinstance(request['confirm'], bool):
        raise ValueError('Invalid confirmation setting')
    if request.get('confirm') and request.get('confirmed') is not True:
        raise ValueError('Confirmation required')
    entry = next((e for e in entries if isinstance(e, dict) and e.get('entity_id') == entity), None)
    if not entry or not isinstance(entry.get('state'), str) or entry['state'] == 'unavailable' or (domain == 'script' and entry['state'] not in ('on', 'off')):
        raise ValueError('Action target unavailable')
    if not isinstance(services, dict) or not isinstance(services.get(domain), dict) or service not in services[domain]:
        raise ValueError('HA action unavailable')
    data = {}
    if 'transition' in request:
        value = request['transition']
        if kind != 'scene' or isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not 0 <= value <= 300:
            raise ValueError('Invalid scene transition')
        data['transition'] = value
    if 'variables' in request:
        value = request['variables']
        if kind != 'script' or not isinstance(value, dict) or len(value) > 32:
            raise ValueError('Invalid script variables')
        try:
            encoded = json.dumps(value, allow_nan=False)
        except (ValueError, TypeError, RecursionError) as error:
            raise ValueError('Invalid script variables') from error
        if len(encoded.encode()) > 8192 or any(not isinstance(key, str) or not re.fullmatch(r'[a-zA-Z_][a-zA-Z0-9_]{0,63}', key) for key in value):
            raise ValueError('Invalid script variables')
        data['variables'] = value
    return {'type': 'call_service', 'domain': domain, 'service': service,
            'target': {'entity_id': entity}, 'service_data': data}


def action_catalog(entries, services):
    services = services if isinstance(services, dict) else {}
    result = []
    for entry in entries:
        if not isinstance(entry, dict):
            continue
        entity = entry.get('entity_id', '')
        if not isinstance(entity, str) or not re.fullmatch(r'(scene|script|button|input_button)\.[a-z0-9_]+', entity):
            continue
        kinds = []
        for kind, (domain, service) in KINDS.items():
            if entity.startswith(domain+'.') and isinstance(services.get(domain), dict) and service in services[domain]:
                kinds.append(kind)
        attrs = entry.get('attributes') if isinstance(entry.get('attributes'), dict) else {}
        result.append({'entityId': entity, 'name': str(attrs.get('friendly_name', entity))[:200],
                       'state': entry.get('state'), 'kinds': kinds})
    return {'targets': sorted(result, key=lambda e: e['entityId']), 'limit': 5000}
