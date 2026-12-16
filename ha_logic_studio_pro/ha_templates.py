"""Bounded template discovery and reviewed, conflict-checked YAML changes.

Only files reached from configuration.yaml are writable. Existing entity fields
are replaced by YAML source ranges, leaving unrelated sections and comments intact.
"""
from datetime import datetime, timezone
import copy
import hashlib
import os
from pathlib import Path
import re
import tempfile
import threading
import yaml
from ha_import import SourceReader, ImportLoader, bounded


def revision(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def document(text):
    if len(text.encode('utf-8')) > 1_000_000:
        raise ValueError('YAML exceeds 1 MB')
    data = bounded(yaml.load(text, Loader=ImportLoader))
    return data, yaml.compose(text, Loader=ImportLoader)


def member(node, key):
    if isinstance(node, yaml.MappingNode):
        return next((v for k, v in node.value if k.value == key), None)
    return None


def dumped(value):
    return yaml.safe_dump(value, allow_unicode=True, sort_keys=False, width=1000).removesuffix('...\n').rstrip('\n')


def insertion(text, mark, addition):
    position = mark.index
    line = text.rfind('\n', 0, position) + 1
    if not text[line:position].strip():
        return line, addition
    return position, '\n' + addition


class TemplateStore:
    def __init__(self, root, backup):
        self.reader = SourceReader(root, backup)
        self.lock = threading.RLock()

    def read(self, name):
        path = self.reader.path(name)
        if not path.is_file():
            return ''
        if path.stat().st_size > 1_000_000:
            raise ValueError('YAML exceeds 1 MB')
        raw = path.read_bytes()
        # Backups preserve the exact bytes and relative filename before parsing.
        stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
        saved = self.reader.backup / stamp / name
        saved.parent.mkdir(parents=True, exist_ok=True)
        saved.write_bytes(raw)
        return raw.decode('utf-8')

    def discover(self):
        sources, directories, visited = {}, [], set()

        def source(name, kind):
            if len(sources) >= 250:
                raise ValueError('Too many template sources')
            text = self.read(name)
            data, node = document(text)
            root = node if kind == 'list' else member(node, 'template')
            if root is not None and root.tag.startswith('!'):
                root = None
            if isinstance(root, yaml.ScalarNode) and root.tag == 'tag:yaml.org,2002:null':
                root = None
            items = []
            if root is not None and not isinstance(root, yaml.SequenceNode):
                raise ValueError('Template must be a YAML list: ' + name)
            for block_index, block in enumerate(root.value if root else []):
                if not isinstance(block, yaml.MappingNode):
                    continue
                for domain_node, entries in block.value:
                    if domain_node.value not in ('sensor', 'binary_sensor') or not isinstance(entries, yaml.SequenceNode):
                        continue
                    for index, entity in enumerate(entries.value):
                        if not isinstance(entity, yaml.MappingNode):
                            continue
                        # Construct from the already parsed document; source slices are
                        # indented, so parsing a block slice separately is unreliable.
                        block_data = data[block_index] if kind == 'list' else data['template'][block_index]
                        config = block_data[domain_node.value][index]
                        key = f'{block_index}:{domain_node.value}:{index}'
                        items.append({'key': key, 'name': str(config.get('name', config.get('unique_id', key))),
                                      'domain': domain_node.value, 'config': config,
                                      'shared': {k: v for k, v in block_data.items() if k not in ('sensor', 'binary_sensor')},
                                      'sharedEntities': [str(c.get('name', c.get('unique_id', d))) for d, values in block_data.items() if isinstance(values, list) and d not in ('triggers', 'trigger', 'conditions', 'condition', 'actions', 'action') for c in values if isinstance(c, dict) and ('name' in c or 'unique_id' in c)],
                                      'sharedEditable': not block.flow_style,
                                      'editable': not entity.flow_style,
                                      '_node': entity, '_block': block})
            sources[name] = {'path': name, 'kind': kind, 'revision': revision(text), 'exists': bool(text),
                             'items': items, '_text': text, '_node': node, '_root': root}

        def relative(base, value):
            return self.reader.path(str(Path(base).parent / value)).relative_to(self.reader.root).as_posix()

        def templates(value, base):
            if isinstance(value, dict) and value.get('$haTag') == 'include':
                source(relative(base, value['value']), 'list')
            elif isinstance(value, dict) and value.get('$haTag') == 'include_dir_merge_list':
                folder = self.reader.path(relative(base, value['value']))
                for path in sorted(folder.rglob('*.yaml')):
                    source(path.relative_to(self.reader.root).as_posix(), 'list')
            elif isinstance(value, list):
                source(base, 'package')

        def package_file(name):
            if name in visited:
                return
            visited.add(name)
            data, _ = document(self.read(name))
            if data is not None and not isinstance(data, dict):
                raise ValueError('Package must be a mapping: ' + name)
            if isinstance(data, dict) and isinstance(data.get('template'), dict) and '$haTag' in data['template']:
                source(name, 'package')
                templates(data['template'], name)
            else:
                source(name, 'package')

        def packages(value, base):
            if not isinstance(value, dict):
                return
            tag = value.get('$haTag')
            if tag in ('include_dir_named', 'include_dir_merge_named'):
                folder_name = relative(base, value['value'])
                folder = self.reader.path(folder_name)
                if tag == 'include_dir_named':
                    directories.append(folder_name)
                for path in sorted(folder.rglob('*.yaml')):
                    if tag == 'include_dir_named':
                        package_file(path.relative_to(self.reader.root).as_posix())
                    else:
                        nested, _ = document(self.read(path.relative_to(self.reader.root).as_posix()))
                        packages(nested, path.relative_to(self.reader.root).as_posix())
            elif tag == 'include':
                name = relative(base, value['value'])
                nested, _ = document(self.read(name))
                packages(nested, name)
            elif not tag:
                for item in value.values():
                    if isinstance(item, dict) and item.get('$haTag') == 'include':
                        package_file(relative(base, item['value']))
                    # Inline package mapping needs a separate path context; retain
                    # it in the file but do not offer unsafe whole-file replacement.

        config, _ = document(self.read('configuration.yaml'))
        if not isinstance(config, dict):
            raise ValueError('configuration.yaml must contain a mapping')
        templates(config.get('template'), 'configuration.yaml')
        home = config.get('homeassistant', {})
        if isinstance(home, dict) and home.get('$haTag') == 'include':
            home_name = relative('configuration.yaml', home['value'])
            home, _ = document(self.read(home_name))
            packages(home.get('packages', {}) if isinstance(home, dict) else {}, home_name)
        elif isinstance(home, dict):
            packages(home.get('packages', {}), 'configuration.yaml')
        return {'sources': list(sources.values()), 'packageDirectories': sorted(set(directories))}

    def catalog(self):
        with self.lock:
            result = self.discover()
            return {'sources': [{k: ([{x: y for x, y in item.items() if not x.startswith('_')} for item in v] if k == 'items' else v)
                                 for k, v in source.items() if not k.startswith('_')} for source in result['sources']],
                    'packageDirectories': result['packageDirectories']}

    def prepare(self, payload):
        from template_options import SHARED_OPTIONS, mapping_edits, validate_options
        current = self.discover()
        name = payload.get('path')
        source = next((s for s in current['sources'] if s['path'] == name), None)
        if source is None:
            if not isinstance(name, str) or not re.fullmatch(r'[A-Za-z0-9_/-]+\.yaml', name):
                raise ValueError('Choose an included template source')
            path = self.reader.path(name)
            if path.parent.relative_to(self.reader.root).as_posix() not in current['packageDirectories'] or path.exists():
                raise ValueError('New package must be inside an included package directory')
            source = {'path': name, 'kind': 'package', 'revision': revision(''), '_text': '', '_root': None, 'items': []}
        if payload.get('revision') != source['revision']:
            raise ValueError('File changed; reload before saving')
        config = payload.get('config')
        if not isinstance(config, dict) or not config.get('name') or (not payload.get('key') and not config.get('unique_id')) or 'state' not in config:
            raise ValueError('Name, unique_id and state are required')
        bounded(config)
        if any(isinstance(v, dict) and '$haTag' in v for v in config.values()):
            raise ValueError('HA include tags cannot be introduced through entity fields')
        domain = payload.get('domain', 'sensor')
        if domain not in ('sensor', 'binary_sensor'):
            raise ValueError('Only sensor and binary_sensor outputs supported')
        text = source['_text']
        newline = '\r\n' if '\r\n' in text else '\n'
        key = payload.get('key')
        shared = payload.get('shared')
        if shared is not None and not isinstance(shared, dict):
            raise ValueError('Shared options must be a mapping')
        if key is not None:
            item = next((x for x in source['items'] if x['key'] == key), None)
            if not item or not item['editable'] or item['domain'] != domain:
                raise ValueError('This template cannot be replaced graphically')
            if config.get('unique_id') != item['config'].get('unique_id'):
                raise ValueError('Existing unique_id must be preserved')
            if not item['config'].get('unique_id') and config.get('name') != item['config'].get('name'):
                raise ValueError('Existing name without unique_id must be preserved')
            for identity in ('default_entity_id', 'object_id'):
                if config.get(identity) != item['config'].get(identity):
                    raise ValueError('Existing entity identity must be preserved: '+identity)
            previous_shared = item['shared']
            if shared is None:
                shared = previous_shared
            changed_shared = {k for k in set(shared)|set(previous_shared) if shared.get(k) != previous_shared.get(k) or (k in shared) != (k in previous_shared)}
            if changed_shared-set(SHARED_OPTIONS):
                raise ValueError('Shared block identity and unsupported options must remain unchanged')
            if changed_shared and payload.get('sharedConfirmed') is not True:
                raise ValueError('Confirm shared changes for every entity in this template block')
            validate_options(domain, config, shared, previous_shared)
            node = item['_node']
            edits = mapping_edits(text, item['_block'], previous_shared, shared) if changed_shared else []
            known = {k.value: (k, v) for k, v in node.value}
            for field, value in config.items():
                if field in known and value == item['config'].get(field):
                    continue
                if field in known:
                    k, v = known[field]
                    if isinstance(value, (list, dict)):
                        replacement = '\n' + '\n'.join(' ' * (k.start_mark.column + 2) + line for line in dumped(value).splitlines()) + '\n'
                    else:
                        # JSON quoting keeps multiline Jinja on one YAML line and
                        # avoids implicit YAML bool/null/number conversions.
                        import json
                        replacement = json.dumps(value, ensure_ascii=False)
                    if v.end_mark.line > v.start_mark.line:
                        replacement = replacement.rstrip('\n') + '\n' + ' '*v.end_mark.column
                    edits.append((v.start_mark.index, v.end_mark.index, replacement))
                else:
                    indent = node.start_mark.column
                    addition = '\n'.join(' ' * indent + line for line in dumped({field: value}).splitlines()) + '\n'
                    position, addition = insertion(text, node.end_mark, addition)
                    edits.append((position, position, addition))
            for field in set(item['config']) - set(config):
                k, v = known[field]
                start = text.rfind('\n', 0, k.start_mark.index) + 1
                end = v.end_mark.index
                line = text.rfind('\n', 0, end) + 1
                if not text[line:end].strip():
                    end = line
                else:
                    following = text.find('\n', end)
                    end = len(text) if following < 0 else following + 1
                comments = ''.join(line + '\n' for line in text[start:end].splitlines() if line.lstrip().startswith('#'))
                edits.append((start, end, comments))
            for start, end, value in sorted(edits, reverse=True):
                text = text[:start] + value.replace('\n', newline) + text[end:]
        else:
            shared = shared or {}
            if set(shared)-set(SHARED_OPTIONS):
                raise ValueError('Unsupported new shared option')
            validate_options(domain, config, shared)
            for s in current['sources']:
                if any(x['config'].get('unique_id') == config['unique_id'] for x in s['items']):
                    raise ValueError('unique_id already exists')
            entry = (dumped([{**shared, domain: [config]}]) + '\n').replace('\n', newline)
            root = source['_root']
            if source['kind'] == 'list':
                if isinstance(root, yaml.SequenceNode) and not root.value:
                    text = text[:root.start_mark.index] + entry.rstrip('\r\n') + text[root.end_mark.index:]
                elif root is not None and getattr(root, 'flow_style', False):
                    raise ValueError('Flow-style template lists require a code edit')
                else:
                    text = text + (newline if text and not text.endswith('\n') else '') + entry
            elif root is None:
                text = text + (newline if text and not text.endswith('\n') else '') + 'template:' + newline + newline.join('  '+line for line in entry.splitlines()) + newline
            else:
                if getattr(root, 'flow_style', False):
                    raise ValueError('Flow-style template lists require a code edit')
                addition = newline.join(' '*root.start_mark.column + line for line in entry.splitlines()) + newline
                position, addition = insertion(text, root.end_mark, addition)
                text = text[:position] + addition + text[position:]
        after, _ = document(text)
        original, _ = document(source['_text'])
        if original is None:
            original = [] if source['kind'] == 'list' else {}
        expected = copy.deepcopy(original)
        if source['kind'] != 'list' and expected.get('template') is None:
            expected['template'] = []
        container = expected if source['kind'] == 'list' else expected.setdefault('template', [])
        if key is not None:
            block_number, entity_domain, index = key.split(':')
            container[int(block_number)][entity_domain][int(index)] = config
            if payload.get('shared') is not None:
                block = container[int(block_number)]
                for field in list(block):
                    if field in SHARED_OPTIONS and field not in shared:
                        del block[field]
                block.update(shared)
        else:
            container.append({**shared, domain: [config]})
        if after != expected:
            raise ValueError('Lossless edit not possible for this YAML layout; no file changed')
        return source, text

    @staticmethod
    def atomic(path, content):
        path.parent.mkdir(parents=True, exist_ok=True)
        mode = path.stat().st_mode if path.exists() else None
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.ugso-template-', delete=False) as handle:
            temp = Path(handle.name)
            handle.write(content.encode('utf-8'))
            handle.flush()
            os.fsync(handle.fileno())
        try:
            if mode is not None:
                os.chmod(temp, mode)
            os.replace(temp, path)
        finally:
            if temp.exists():
                temp.unlink()

    def review(self, payload):
        with self.lock:
            source, text = self.prepare(payload)
            return {'path': source['path'], 'before': source['_text'], 'after': text,
                    'reviewHash': revision(text), 'revision': source['revision']}

    def save(self, payload, validate, reload):
        with self.lock:
            source, text = self.prepare(payload)
            if payload.get('reviewHash') != revision(text):
                raise ValueError('Review the exact change before saving')
            path = self.reader.path(source['path'])
            before = path.read_bytes().decode('utf-8') if path.exists() else ''
            if revision(before) != source['revision']:
                raise ValueError('File changed; reload before saving')
            self.atomic(path, text)
            try:
                validate()
            except Exception:
                if revision(path.read_bytes().decode('utf-8')) != revision(text):
                    raise ValueError('Validation failed and another editor changed the file; restore from backup manually')
                if before:
                    self.atomic(path, before)
                else:
                    path.unlink()
                raise ValueError('HA configuration check failed; original file restored')
            try:
                reload()
                return {'saved': True, 'reloaded': True, 'revision': revision(text)}
            except Exception:
                return {'saved': True, 'reloaded': False, 'revision': revision(text),
                        'warning': 'Saved and validated; template reload failed. Reload templates in HA.'}
