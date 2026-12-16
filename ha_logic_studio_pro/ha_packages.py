"""Package helpers and MQTT entities, edited without rewriting sibling YAML."""
import copy
import json
import re
from pathlib import Path
import yaml
from ha_templates import TemplateStore, document, dumped, insertion, member, revision
from ha_import import bounded
from ha_sensor_platforms import SENSOR_PLATFORMS, validate_sensor

HELPERS = ('input_datetime', 'input_number', 'input_boolean', 'input_text', 'timer', 'utility_meter',
           'input_select', 'input_button', 'counter', 'schedule', 'group')
WEEKDAYS = ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')


def validate_helper(domain, config):
    if domain == 'input_select':
        options = config.get('options')
        if not isinstance(options, list) or not options or any(not isinstance(v, str) or not v for v in options) or len(set(options)) != len(options):
            raise ValueError('input_select: options must be distinct, nonempty strings')
        if 'initial' in config and config['initial'] not in options:
            raise ValueError('input_select: initial must be an option')
    if domain == 'counter':
        for field in ('initial', 'step', 'minimum', 'maximum'):
            if field in config and type(config[field]) is not int:
                raise ValueError('counter: integer required for ' + field)
        if config.get('step', 1) <= 0 or config.get('minimum', float('-inf')) > config.get('maximum', float('inf')):
            raise ValueError('counter: invalid step or bounds')
    if domain == 'group':
        if not isinstance(config.get('entities'), list) or any(not isinstance(v, str) or not re.fullmatch(r'[a-z_]+\.[a-z0-9_]+', v) for v in config['entities']):
            raise ValueError('group: entities must be a list of entity IDs')
    if domain == 'schedule':
        def seconds(value, end=False):
            if not isinstance(value, str) or not re.fullmatch(r'(?:[01][0-9]|2[0-3]):[0-5][0-9](?::[0-5][0-9])?', value):
                if end and value in ('24:00', '24:00:00'):
                    return 86400
                raise ValueError('schedule: time must be HH:MM or HH:MM:SS')
            parts = [int(p) for p in value.split(':')]
            return parts[0]*3600 + parts[1]*60 + (parts[2] if len(parts) == 3 else 0)
        for day in WEEKDAYS:
            blocks = config.get(day, [])
            if not isinstance(blocks, list):
                raise ValueError('schedule: day must be a list')
            spans = []
            for block in blocks:
                if not isinstance(block, dict) or ('data' in block and not isinstance(block['data'], dict)):
                    raise ValueError('schedule: invalid block or data mapping')
                start, end = seconds(block.get('from')), seconds(block.get('to'), True)
                if end <= start:
                    raise ValueError('schedule: end must follow start; split overnight blocks')
                spans.append((start, end))
            ordered = sorted(spans)
            if any(a[1] > b[0] for a, b in zip(ordered, ordered[1:])):
                raise ValueError('schedule: overlapping time blocks')
MQTT = ('sensor', 'binary_sensor', 'switch', 'button', 'number', 'select', 'text', 'light',
        'cover', 'climate', 'fan', 'lock', 'alarm_control_panel', 'camera', 'device_tracker',
        'event', 'image', 'siren', 'vacuum', 'water_heater', 'humidifier', 'date', 'datetime',
        'time', 'notify', 'update', 'valve', 'lawn_mower', 'infrared')


def at(value, path):
    for key in path:
        value = value[key]
    return value


def node_at(node, path):
    for key in path:
        node = node.value[key] if isinstance(key, int) else member(node, key)
    return node


class PackageStore(TemplateStore):
    def discover(self):
        result = super().discover()
        sources = {s['path']: s for s in result['sources']}

        def inspect(name, prefix=(), included_domain=None):
            if name not in sources:
                text = self.read(name)
                data, node = document(text)
                sources[name] = {'path': name, 'kind': 'helper', 'revision': revision(text),
                                 'exists': bool(text), 'items': [], '_text': text, '_node': node, '_root': None}
            source = sources[name]
            data, node = document(source['_text'])
            def item(path, domain, entry_id=None, mqtt_domain=None):
                config, entry_node = at(data, path), node_at(node, path)
                empty = config is None and domain in HELPERS
                compact_empty = isinstance(entry_node, yaml.MappingNode) and not entry_node.value and entry_node.flow_style
                if not (isinstance(config, dict) or empty) or isinstance(config, dict) and '$haTag' in config:
                    return
                config = {} if empty else config
                if domain == 'sensor' and config.get('platform') not in SENSOR_PLATFORMS:
                    return
                key = 'package:' + json.dumps(path, separators=(',', ':'))
                if any(i['key'] == key for i in source['items']):
                    return
                source['items'].append({'key': key, 'name': str(config.get('name') or entry_id or config.get('unique_id') or key),
                    'domain': domain, 'entryId': entry_id, 'mqttDomain': mqtt_domain, 'editor': 'package',
                    'config': config, 'editable': empty or compact_empty or not entry_node.flow_style,
                    '_node': entry_node, '_path': path, '_null': empty or compact_empty})

            if included_domain == 'sensor':
                source['_sensorList'] = True
                source['sensorTarget'] = True
            domains = (included_domain,) if included_domain else (*HELPERS, 'mqtt', 'sensor')
            for domain in domains:
                path = prefix if included_domain else (*prefix, domain)
                try:
                    section = at(data, path)
                except (KeyError, TypeError):
                    continue
                if isinstance(section, dict) and '$haTag' in section:
                    tag, value = section['$haTag'], section['value']
                    relative = self.reader.path(str(Path(name).parent / value))
                    if tag == 'include':
                        child = relative.relative_to(self.reader.root).as_posix()
                        if (child, domain) in visited:
                            raise ValueError('Recursive helper include')
                        visited.add((child, domain))
                        inspect(child, (), domain)
                    elif tag in ('include_dir_merge_named', 'include_dir_merge_list'):
                        for file in sorted(relative.rglob('*.yaml')):
                            child = file.relative_to(self.reader.root).as_posix()
                            if (child, domain) in visited:
                                raise ValueError('Recursive helper include')
                            visited.add((child, domain))
                            inspect(child, (), domain)
                    continue
                if domain in HELPERS and isinstance(section, dict):
                    for entry_id in section:
                        item((*path, entry_id), domain, entry_id)
                elif domain == 'sensor' and isinstance(section, list):
                    for index in range(len(section)):
                        item((*path, index), domain)
                elif domain == 'mqtt':
                    containers = [(path, section)] if isinstance(section, dict) else [((*path, i), v) for i, v in enumerate(section)] if isinstance(section, list) else []
                    for base, container in containers:
                        if not isinstance(container, dict):
                            continue
                        for subtype, entries in container.items():
                            if subtype not in MQTT:
                                continue
                            if isinstance(entries, list):
                                for i in range(len(entries)):
                                    item((*base, subtype, i), domain, mqtt_domain=subtype)
                            elif isinstance(entries, dict):
                                item((*base, subtype), domain, mqtt_domain=subtype)

        visited = set()
        for source in list(sources.values()):
            if source['kind'] == 'package':
                inspect(source['path'])
        # Direct helper includes are also valid, while the central configuration
        # itself remains outside the helper write surface.
        config, _ = document(self.read('configuration.yaml'))
        for domain in (*HELPERS, 'mqtt', 'sensor'):
            value = config.get(domain)
            if isinstance(value, dict) and value.get('$haTag') == 'include':
                path = self.reader.path(value['value']).relative_to(self.reader.root).as_posix()
                inspect(path, (), domain)
            elif domain == 'sensor' and isinstance(value, list):
                inspect('configuration.yaml', ('sensor',), 'sensor')
                sources['configuration.yaml']['_sensorList'] = False
                sources['configuration.yaml']['_sensorInline'] = True
            elif domain == 'sensor' and isinstance(value, dict) and value.get('$haTag') == 'include_dir_merge_list':
                folder = self.reader.path(value['value'])
                for file in sorted(folder.rglob('*.yaml')):
                    inspect(file.relative_to(self.reader.root).as_posix(), (), 'sensor')
        if len(sources) > 250:
            raise ValueError('Too many configuration sources')
        result['sources'] = list(sources.values())
        return result

    def prepare(self, payload):
        if payload.get('editor') != 'package':
            return super().prepare(payload)
        current = self.discover()
        name, domain = payload.get('path'), payload.get('domain')
        if domain not in (*HELPERS, 'mqtt', 'sensor'):
            raise ValueError('Unsupported package domain')
        source = next((s for s in current['sources'] if s['path'] == name), None)
        if source is None:
            if not isinstance(name, str) or not re.fullmatch(r'[A-Za-z0-9_/-]+\.yaml', name):
                raise ValueError('Choose an included package')
            path = self.reader.path(name)
            if path.exists() or path.parent.relative_to(self.reader.root).as_posix() not in current['packageDirectories']:
                raise ValueError('New package must be inside an included package directory')
            source = {'path': name, 'kind': 'package', 'revision': revision(''), '_text': '', 'items': []}
        if payload.get('revision') != source['revision']:
            raise ValueError('File changed; reload before saving')
        config = payload.get('config')
        if not isinstance(config, dict):
            raise ValueError('Entity configuration must be a mapping')
        bounded(config)
        validate_helper(domain, config)
        if domain == 'sensor':
            validate_sensor(config)
        key = payload.get('key')
        item = next((i for i in source['items'] if i['key'] == key and i.get('editor') == 'package'), None) if key else None
        if key and (not item or not item['editable'] or item['domain'] != domain):
            raise ValueError('This entry cannot be edited')
        if item:
            if payload.get('entryId') not in (None, item.get('entryId')) or payload.get('mqttDomain') not in (None, item.get('mqttDomain')):
                raise ValueError('Existing entity key and MQTT type must be preserved')
            for identity in ('unique_id', 'object_id', 'default_entity_id'):
                if config.get(identity) != item['config'].get(identity):
                    raise ValueError('Existing identity must be preserved: ' + identity)
            if domain == 'sensor' and any(config.get(field) != item['config'].get(field) for field in ('platform', 'name')):
                raise ValueError('Existing sensor platform and name must be preserved')
            if domain == 'sensor' and any(config.get(field) != item['config'].get(field) for field in ('unit_prefix', 'unit_time', 'unit', 'device_class', 'state_class', 'state_characteristic')):
                raise ValueError('Existing statistic identity and units must be preserved; create a new sensor for a different measurement')
            if domain == 'mqtt' and not item['config'].get('unique_id') and config.get('name') != item['config'].get('name'):
                raise ValueError('Existing MQTT name without unique_id must be preserved')
        def tags(value):
            if isinstance(value, dict):
                if '$haTag' in value:
                    return True
                return any(tags(v) for v in value.values())
            return isinstance(value, list) and any(tags(v) for v in value)
        for field, value in config.items():
            if tags(value) and (not item or value != item['config'].get(field)):
                raise ValueError('Include/secret tags must remain unchanged')
        text = source['_text']
        original, node = document(text)
        original = {} if original is None else original
        expected = copy.deepcopy(original)
        if item:
            parent = at(expected, item['_path'][:-1])
            parent[item['_path'][-1]] = config
            if item.get('_null'):
                if not config:
                    return source, text
                entry_node = item['_node']
                parent_node = node_at(node, item['_path'][:-1])
                entity_key = next(k for k, v in parent_node.value if k.value == item['_path'][-1])
                newline = '\r\n' if '\r\n' in text else '\n'
                end = text.find('\n', entry_node.end_mark.index)
                end = len(text) if end < 0 else end+1
                addition = newline.join(' '*(entity_key.start_mark.column+2)+line for line in dumped(config).splitlines())+newline
                text = text[:end]+('' if text[:end].endswith('\n') else newline)+addition+text[end:]
                text = text[:entry_node.start_mark.index]+text[entry_node.end_mark.index:]
                if document(text)[0] != expected:
                    raise ValueError('Lossless edit not possible; no file changed')
                return source, text
            edits = []
            known = {k.value: (k, v) for k, v in item['_node'].value}
            for field, value in config.items():
                if field in known and value == item['config'].get(field):
                    continue
                if field in known:
                    k, v = known[field]
                    replacement = json.dumps(value, ensure_ascii=False) if not isinstance(value, (dict, list)) else '\n' + '\n'.join(' '*(k.start_mark.column+2)+line for line in dumped(value).splitlines()) + '\n'
                    if v.end_mark.line > v.start_mark.line:
                        replacement = replacement.rstrip('\n') + '\n' + ' '*v.end_mark.column
                    edits.append((v.start_mark.index, v.end_mark.index, replacement))
                else:
                    addition = '\n'.join(' '*item['_node'].start_mark.column+line for line in dumped({field: value}).splitlines())+'\n'
                    pos, addition = insertion(text, item['_node'].end_mark, addition)
                    edits.append((pos, pos, addition))
            for field in set(item['config'])-set(config):
                k, v = known[field]
                start = text.rfind('\n', 0, k.start_mark.index)+1
                end = v.end_mark.index
                line = text.rfind('\n', 0, end)+1
                end = line if not text[line:end].strip() else (text.find('\n', end)+1 or len(text))
                comments = ''.join(line+'\n' for line in text[start:end].splitlines() if line.lstrip().startswith('#'))
                edits.append((start, end, comments))
            newline = '\r\n' if '\r\n' in text else '\n'
            for start, end, replacement in sorted(edits, reverse=True):
                text = text[:start]+replacement.replace('\n', newline)+text[end:]
        else:
            if source['kind'] != 'package' and not (domain == 'sensor' and (source.get('_sensorList') or source.get('_sensorInline'))):
                raise ValueError('New entries require an included package file')
            entry_id = payload.get('entryId', '')
            subtype = payload.get('mqttDomain', 'sensor')
            if domain not in ('mqtt', 'sensor') and not re.fullmatch(r'[a-z][a-z0-9_]*', entry_id):
                raise ValueError('A lowercase entity key is required')
            for s in current['sources']:
                for i in s['items']:
                    if i.get('editor') != 'package':
                        continue
                    if domain not in ('mqtt', 'sensor') and i['domain'] == domain and i.get('entryId') == entry_id:
                        raise ValueError('Entity key already exists')
                    if domain == 'mqtt' and config.get('unique_id') and i['domain'] == 'mqtt' and i['config'].get('unique_id') == config['unique_id']:
                        raise ValueError('MQTT unique_id already exists')
                    if domain == 'sensor' and i['domain'] == 'sensor' and ((config.get('unique_id') and config['unique_id'] == i['config'].get('unique_id')) or config.get('name') and config['name'] == i['config'].get('name')):
                        raise ValueError('Sensor name or unique_id already exists')
            root = node if domain == 'sensor' and source.get('_sensorList') else member(node, domain)
            if domain == 'sensor':
                if not config.get('name') or not config.get('unique_id'):
                    raise ValueError('New sensors require name and unique_id')
                existing = expected if source.get('_sensorList') else expected.setdefault('sensor', [])
                if not isinstance(existing, list):
                    raise ValueError('Sensor section must be a list')
                existing.append(config)
                addition, target = [config], root
            elif domain == 'mqtt':
                if subtype not in MQTT or not config.get('name') or not config.get('unique_id'):
                    raise ValueError('MQTT type, name and unique_id are required')
                if domain in expected and not isinstance(expected[domain], dict):
                    raise ValueError('Add MQTT entries to a mapping-style package')
                container = expected.setdefault(domain, {})
                existing = container.setdefault(subtype, [])
                if not isinstance(existing, list):
                    raise ValueError('MQTT platform must be a list when adding entries')
                existing.append(config)
                addition = {subtype: [config]}
                target = member(root, subtype)
                if target is not None:
                    addition = [config]
            else:
                if domain in expected and not isinstance(expected[domain], dict):
                    raise ValueError('Helper section must be a mapping')
                if entry_id in expected.setdefault(domain, {}):
                    raise ValueError('Entity key already exists')
                expected[domain][entry_id] = config
                addition, target = {entry_id: config}, None
            target = target if domain in ('mqtt', 'sensor') and target is not None else root
            if target is not None:
                if not isinstance(target, (yaml.MappingNode, yaml.SequenceNode)) or target.flow_style:
                    raise ValueError('This section requires a code edit')
                addition = '\n'.join(' '*target.start_mark.column+line for line in dumped(addition).splitlines())+'\n'
                pos, addition = insertion(text, target.end_mark, addition)
                text = text[:pos]+addition+text[pos:]
            else:
                text += ('\n' if text and not text.endswith('\n') else '')+dumped({domain: addition})+'\n'
        after, _ = document(text)
        if after != expected:
            raise ValueError('Lossless edit not possible; no file changed')
        return source, text
