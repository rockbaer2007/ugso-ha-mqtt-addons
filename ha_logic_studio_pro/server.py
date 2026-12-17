"""Local preview or Home Assistant ingress app."""
import argparse
from datetime import datetime, timedelta, timezone
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import re
import subprocess
import tempfile
import threading
from time import monotonic
from collections import deque
from urllib.parse import parse_qs, quote, urlsplit
from urllib.error import HTTPError
from urllib.request import Request, build_opener, HTTPRedirectHandler
import webbrowser
import yaml
from ha_import import SourceReader,parse_documents
from ha_templates import TemplateStore
from ha_packages import PackageStore
from template_parser import template_plan
from shared_ha import SharedHA
from project_versions import ProjectVersions

ROOT = Path(__file__).resolve().parent
VERSION = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version']
MAX_BODY = 1_000_000
TEST_RUN_SLOTS = threading.BoundedSemaphore(2)
RUNTIME_LOG_MAX_AGE = timedelta(days=30)
RUNTIME_LOG_MAX_BYTES = 64 * 1024
RUNTIME_LOG_MAX_ENTRIES = 100
OUTPUT_DOMAINS = {'switch', 'light', 'input_boolean', 'input_number', 'input_text', 'sensor'}
BOOL_DOMAINS = {'switch', 'light', 'input_boolean', 'binary_sensor'}
SAFE_ATTRIBUTES = {'brightness', 'temperature', 'current_temperature', 'target_temperature',
                   'battery', 'battery_level', 'humidity', 'current_humidity', 'voltage', 'current',
                   'power', 'energy', 'min', 'max', 'step', 'min_temp', 'max_temp', 'effect',
                   'color_temp_kelvin', 'min_color_temp_kelvin', 'max_color_temp_kelvin',
                   'next_rising', 'next_setting', 'next_dawn', 'next_dusk', 'next_noon', 'next_midnight'}


def public_entity(item):
    entity_id = item.get('entity_id', '')
    if not re.fullmatch(r'[a-z_]+\.[a-z0-9_]+', entity_id):
        return None
    attr = item.get('attributes') or {}
    state = str(item.get('state', 'unknown'))[:500]
    domain = entity_id.split('.')[0]
    signal = 'BOOL' if domain in BOOL_DOMAINS else 'STRING'
    if signal == 'STRING' and state not in ('unknown', 'unavailable'):
        try:
            if math.isfinite(float(state)):
                signal = 'REAL'
        except ValueError:
            pass
    return {'entity_id': entity_id, 'name': str(attr.get('friendly_name') or entity_id)[:200],
            'state': state, 'domain': domain, 'signal_type': signal,
            'unit': str(attr.get('unit_of_measurement') or '')[:40],
            'device_class': str(attr.get('device_class') or '')[:60],
            'output_supported': domain in OUTPUT_DOMAINS,
            'attributes': {key: value for key, value in attr.items() if key in SAFE_ATTRIBUTES and
                           (value is None or type(value) in (str, int, float, bool)) and
                           (not isinstance(value, float) or math.isfinite(value)) and len(str(value)) <= 500}}


def search_entities(items, search='', domains='', output=False):
    domains = set(filter(None, domains.split(',')))
    search = search.casefold()[:200]
    return [item for item in items if (not output or item['output_supported']) and
            (not domains or item['domain'] in domains) and
            search in ' '.join(str(item.get(key, '')) for key in ('entity_id', 'name', 'area', 'device')).casefold()]


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Store:
    prefix = 'workspace'
    empty = {'revision': 0, 'plan': None, 'preferences': None}

    def __init__(self, root):
        self.root = Path(root)
        self.lock = threading.Lock()

    def path(self, user):
        return self.root / (self.prefix + '-' + hashlib.sha256(user.encode()).hexdigest()[:32] + '.json')

    def read(self, user):
        path = self.path(user)
        return json.loads(path.read_text(encoding='utf-8')) if path.exists() else self.empty.copy()

    def write(self, user, payload):
        if not isinstance(payload, dict) or type(payload.get('revision')) is not int:
            raise ValueError('Revision fehlt.')
        plan, preferences = payload.get('plan'), payload.get('preferences', {})
        if not isinstance(plan, dict) or plan.get('format') != 'ugso.logic/1':
            raise ValueError('Ungültiges Projektformat.')
        if not isinstance(plan.get('blocks'), list) or len(plan['blocks']) > 200 or not isinstance(plan.get('links'), list) or len(plan['links']) > 500 or not isinstance(preferences, dict):
            raise ValueError('Projektlimit überschritten.')
        clean_prefs = {k: [v for v in preferences.get(k, []) if isinstance(v, str)][:100]
                       for k in ('favorites', 'recent', 'collapsed') if isinstance(preferences.get(k, []), list)}
        if preferences.get('language') in ('de', 'en', 'fr'):
            clean_prefs['language'] = preferences['language']
        return self.commit(user, payload['revision'], {'plan': plan, 'preferences': clean_prefs})

    def commit(self, user, revision, content):
        with self.lock:
            old = self.read(user)
            if revision != old['revision']:
                return None
            self.root.mkdir(parents=True, exist_ok=True)
            path = self.path(user)
            if path.exists():
                backups = self.root / 'backups'
                backups.mkdir(exist_ok=True)
                (backups / f'{path.stem}-{old["revision"]:08d}.json').write_bytes(path.read_bytes())
                for expired in sorted(backups.glob(path.stem + '-*.json'))[:-10]:
                    expired.unlink()
            result = {'revision': old['revision'] + 1, **content,
                      'saved_at': datetime.now(timezone.utc).isoformat()}
            temp = path.with_suffix('.tmp')
            temp.write_text(json.dumps(result, ensure_ascii=False), encoding='utf-8')
            if isinstance(self, ProjectVersions):
                self.record_versions(user, old, result)
            temp.replace(path)
            if isinstance(self, ProjectVersions):
                try:
                    self.prune_versions(user)
                except OSError:
                    print('Project history retention could not be completed.', flush=True)
            return result


class ProjectStore(ProjectVersions, Store):
    prefix = 'pro-projects'
    empty = {'revision': 0, 'tree': None}

    def autostart_projects(self):
        for path in sorted(self.root.glob('pro-projects-*.json')):
            try:
                saved = json.loads(path.read_text(encoding='utf-8'))
                owner = saved.get('owner')
                if not isinstance(owner, str) or self.path(owner) != path:
                    continue
                entries = (saved.get('tree') or {}).get('projects', [])
                for project_id, project in entries:
                    if project.get('autostart') is True:
                        yield owner, project_id, project
            except (OSError, ValueError, TypeError, AttributeError):
                print('Ein Projektbaum konnte für den Autostart nicht gelesen werden.', flush=True)

    def write(self, user, payload):
        if not isinstance(payload, dict) or type(payload.get('revision')) is not int:
            raise ValueError('Revision fehlt.')
        tree = payload.get('tree')
        if (not isinstance(tree, dict) or not {'folders', 'projects'} <= tree.keys() or
                tree.keys() - {'folders', 'projects', 'expertMode'} or
                type(tree.get('expertMode', False)) is not bool):
            raise ValueError('Ungültiger Projektbaum.')
        for key in ('folders', 'projects'):
            entries = tree[key]
            if not isinstance(entries, list) or len(entries) > 1000:
                raise ValueError('Ungültige Projektliste.')
            seen = set()
            for entry in entries:
                if not isinstance(entry, list) or len(entry) != 2:
                    raise ValueError('Ungültiger Projekteintrag.')
                entry_id, value = entry
                if not isinstance(entry_id, str) or len(entry_id) > 128 or entry_id in seen:
                    raise ValueError('Ungültige Projekt-ID.')
                seen.add(entry_id)
                if key == 'folders':
                    if not isinstance(value, str):
                        raise ValueError('Ungültiger Ordner.')
                elif not re.fullmatch(r'[0-9]{1,15}', entry_id) or not isinstance(value, dict) or not isinstance(value.get('name'), str) or value.get('type') not in (
                        'yaml', 'rules', 'blocks', 'blocks-js', 'flow', 'javascript', 'typescript', 'template'):
                    raise ValueError('Ungültiges Projekt.')
                if key == 'projects' and (type(value.get('autostart', False)) is not bool or
                        (value.get('autostart') and value['type'] not in ('javascript', 'typescript', 'flow', 'blocks-js'))):
                    raise ValueError('Ungültige Autostart-Einstellung.')
                if key == 'projects':
                    shared_script_ids(value.get('sharedScripts', []))
        return self.commit(user, payload['revision'], {'tree': tree, 'owner': user})


def shared_script_ids(ids):
    if (not isinstance(ids, list) or len(ids) > 8 or
            any(not isinstance(item, str) or not re.fullmatch(r'[0-9]{1,15}', item) for item in ids) or
            len(set(ids)) != len(ids)):
        raise ValueError('Ungültige Auswahl globaler Skripte.')
    return ids


def shared_scripts(saved, ids, project_id=None):
    ids = shared_script_ids(ids)
    if not ids:
        return []
    projects = dict((saved['tree'] or {}).get('projects', []))
    libraries = []
    total = 0
    for script_id in ids:
        script = projects.get(script_id, {})
        if (script_id == project_id or script.get('folder') != 'global' or
                script.get('type') not in ('javascript', 'typescript')):
            raise ValueError('Globales Skript fehlt oder ist nicht verfügbar: ' + script_id)
        source, language = runtime_source(script)
        total += len(source.encode('utf-8'))
        if total > 64_000:
            raise ValueError('Globale Skripte dürfen zusammen höchstens 64 KB umfassen.')
        libraries.append({'id': script_id, 'name': script['name'][:100], 'source': source, 'language': language})
    return libraries


def runtime_source(project, blocks_source=None):
    kind = project.get('type')
    if kind not in ('javascript', 'typescript', 'blocks-js', 'flow'):
        raise ValueError('Projekttyp kann nicht in der Runtime gestartet werden.')
    if kind == 'flow':
        graph = project.get('graph')
        source = json.dumps(graph, ensure_ascii=False) if isinstance(graph, dict) else None
    else:
        source = blocks_source if kind == 'blocks-js' else project.get('source')
        if kind == 'blocks-js' and blocks_source is None:
            result = subprocess.run(
                ['node', str(ROOT / 'runtime' / 'generate-blocks.mjs')],
                input=json.dumps({'workspace': project.get('workspace'), 'name': project.get('name', '')}),
                encoding='utf-8', capture_output=True, timeout=10, check=True,
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0,
            )
            source = json.loads(result.stdout).get('source')
    if not isinstance(source, str) or not source.strip() or len(source.encode('utf-8')) > 64_000:
        raise ValueError('Quelltext fehlt oder überschreitet 64 KB.')
    return source, kind if kind in ('typescript', 'flow') else 'javascript'


class ScriptRuntime:
    def __init__(self, log_root=None):
        self.lock = threading.Lock()
        self.jobs = {}
        self.memory_root = None
        self.log_root = Path(log_root) if log_root is not None else None

    def log_directory(self, user):
        return self.log_root / hashlib.sha256(user.encode()).hexdigest()

    @staticmethod
    def retained_log(entries):
        cutoff = datetime.now(timezone.utc) - RUNTIME_LOG_MAX_AGE
        retained = deque(maxlen=RUNTIME_LOG_MAX_ENTRIES)
        size = 2  # JSON array brackets
        for entry in reversed(entries):
            try:
                timestamp = datetime.fromisoformat(entry['time'])
                if timestamp.tzinfo is None or timestamp <= cutoff:
                    continue
                entry_size = len(json.dumps(entry, ensure_ascii=False).encode('utf-8'))
            except (KeyError, TypeError, ValueError):
                continue
            size += entry_size + (2 if retained else 0)
            if size > RUNTIME_LOG_MAX_BYTES or len(retained) >= RUNTIME_LOG_MAX_ENTRIES:
                break
            retained.appendleft(entry)
        return retained

    @staticmethod
    def write_log(path, entries):
        try:
            if not entries:
                path.unlink(missing_ok=True)
                return
            path.parent.mkdir(parents=True, exist_ok=True)
            temp = path.with_suffix('.tmp')
            temp.write_bytes(json.dumps(list(entries), ensure_ascii=False).encode('utf-8'))
            temp.replace(path)
        except OSError:
            print('Runtime-Protokoll konnte nicht gespeichert werden.', flush=True)

    def read_log(self, path):
        try:
            entries = json.loads(path.read_text(encoding='utf-8'))
            if not isinstance(entries, list):
                raise ValueError('Runtime-Protokoll ist keine Liste.')
            retained = self.retained_log(entries)
            if list(retained) != entries:
                self.write_log(path, retained)
            return retained
        except FileNotFoundError:
            return deque(maxlen=RUNTIME_LOG_MAX_ENTRIES)
        except (OSError, ValueError, TypeError):
            print('Runtime-Protokoll konnte nicht gelesen werden.', flush=True)
            return deque(maxlen=RUNTIME_LOG_MAX_ENTRIES)

    def prune_job(self, key, job):
        retained = self.retained_log(job['messages'])
        if retained != job['messages']:
            job['messages'] = retained
            if self.log_root is not None:
                self.write_log(self.log_directory(key[0]) / (key[1] + '.json'), retained)
        return list(retained)

    def prune_logs(self):
        with self.lock:
            for key, job in self.jobs.items():
                if job.get('record_log', True):
                    self.prune_job(key, job)
            if self.log_root is not None:
                active = {self.log_directory(user) / (project + '.json') for user, project in self.jobs}
                for path in self.log_root.glob('*/*.json'):
                    if path not in active:
                        self.read_log(path)

    def add_message(self, key, job, text, error, line=None):
        entry = {'text': text[:1000], 'error': error, 'time': datetime.now(timezone.utc).isoformat()}
        if error and type(line) is int and line > 0:
            entry['line'] = line
        job['messages'].append(entry)
        job['messages'] = self.retained_log(job['messages'])
        if self.log_root is not None:
            self.write_log(self.log_directory(key[0]) / (key[1] + '.json'), job['messages'])

    def saved_messages(self, key):
        if self.log_root is None:
            return deque(maxlen=RUNTIME_LOG_MAX_ENTRIES)
        return self.read_log(self.log_directory(key[0]) / (key[1] + '.json'))

    def save_projects(self, store, user, payload):
        with self.lock:
            result = store.write(user, payload)
            if result is None:
                return None
            project_ids = dict(result['tree']['projects'])
            if self.log_root is not None:
                for path in self.log_directory(user).glob('*.json'):
                    if path.stem not in project_ids:
                        try:
                            path.unlink(missing_ok=True)
                        except OSError:
                            print('Runtime-Protokoll konnte nicht gelöscht werden.', flush=True)
            for key, job in self.jobs.items():
                if key[0] == user and key[1] not in project_ids:
                    job['record_log'] = False
                    job['messages'].clear()
            return result

    def startup_error(self, user, project_id, error):
        with self.lock:
            if len(self.jobs) >= 64:
                print('Weitere Autostart-Fehler: ' + str(error), flush=True)
                return
            key = (user, project_id)
            job = {'process': None, 'state': 'error', 'messages': self.saved_messages(key)}
            self.jobs[key] = job
            self.add_message(key, job, str(error), True)

    def status(self, user, read_projects):
        with self.lock:
            projects = dict((read_projects()['tree'] or {}).get('projects', []))
            result = {key[1]: {'state': job['state'], 'messages': self.prune_job(key, job),
                              'outdated': job.get('project_snapshot', projects.get(key[1])) != projects.get(key[1])}
                      for key, job in self.jobs.items() if key[0] == user and key[1] in projects}
            if self.log_root is not None:
                for path in self.log_directory(user).glob('*.json'):
                    if path.stem in projects and path.stem not in result:
                        result[path.stem] = {'state': 'stopped', 'messages': list(self.read_log(path))}
            live = [(key[1], job['flow_source'], job['diagnosis']) for key, job in self.jobs.items()
                    if key[0] == user and key[1] in result and job['state'] == 'running' and 'diagnosis' in job]
        if live:
            for project_id, source, diagnosis in live:
                if json.loads(source) == projects.get(project_id, {}).get('graph'):
                    result[project_id]['diagnosis'] = diagnosis
        return result

    def clear_messages(self, user, project_id):
        with self.lock:
            job = self.jobs.get((user, project_id))
            if self.log_root is not None:
                (self.log_directory(user) / (project_id + '.json')).unlink(missing_ok=True)
            if job is not None:
                job['messages'].clear()

    def control(self, user, project_id, command, source=None, language=None, home_assistant=None, libraries=None, project_snapshot=None):
        key = (user, project_id)
        with self.lock:
            previous = self.jobs.get(key)
            if previous and previous['process'] and previous['process'].poll() is None:
                if command == 'start':
                    raise ValueError('Skript läuft bereits.')
                self.stop_job(previous)
            if command == 'stop':
                return
            if sum(job['process'] is not None and job['process'].poll() is None for job in self.jobs.values()) >= 4:
                raise ValueError('Maximal vier laufende Skripte.')
            if key not in self.jobs and len(self.jobs) >= 64:
                expired = next((k for k, j in self.jobs.items() if j['process'] is None or j['process'].poll() is not None), None)
                if expired is not None:
                    del self.jobs[expired]
            env = {key: value for key, value in os.environ.items()
                   if key.upper() in {'PATH', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'TMPDIR'}}
            with tempfile.TemporaryFile() as input_file:
                payload = {'source': source, 'language': language, 'homeAssistant': home_assistant,
                           'libraries': libraries or []}
                if language != 'flow' and self.memory_root:
                    owner = hashlib.sha256(json.dumps([user, project_id], ensure_ascii=False).encode()).hexdigest()
                    payload['projectData'] = {'owner': owner, 'file': str(self.memory_root.parent / 'project-data' / (owner + '.json'))}
                if language == 'flow' and json.loads(source).get('retainMemory') is True and self.memory_root:
                    digest = hashlib.sha256(json.dumps([user, project_id], ensure_ascii=False).encode()).hexdigest()
                    payload['memoryFile'] = str(self.memory_root / (digest + '.json'))
                input_file.write(json.dumps(payload, ensure_ascii=False).encode('utf-8'))
                input_file.seek(0)
                runner = 'fbd-run.mjs' if language == 'flow' else 'live-run.mjs'
                process = subprocess.Popen(['node', str(ROOT / 'runtime' / runner)], stdin=input_file,
                                           stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, encoding='utf-8', env=env,
                                           creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0)
            messages = previous['messages'] if previous else self.saved_messages(key)
            job = {'process': process, 'state': 'starting', 'messages': messages}
            if project_snapshot is not None:
                job['project_snapshot'] = project_snapshot
            if language == 'flow':
                job['flow_source'] = source
            self.jobs[key] = job
            threading.Thread(target=self.collect, args=(key, job), daemon=True).start()

    def collect(self, key, job):
        process = job['process']
        with process.stdout as stream:
            for line in stream:
                message = json.loads(line)
                with self.lock:
                    if self.jobs.get(key) is not job or job['state'] == 'stopped':
                        continue
                    kind = message['type']
                    if kind == 'fbd-diagnosis':
                        if 'flow_source' in job:
                            job['diagnosis'] = message['diagnosis']
                        continue
                    if kind in ('running', 'error'):
                        job['state'] = kind
                    if message['text'] and job.get('record_log', True):
                        self.add_message(key, job, message['text'], kind == 'error', message.get('line'))
        with self.lock:
            if process.wait() and job['state'] not in ('error', 'stopped'):
                job['state'] = 'error'
            elif job['state'] != 'error':
                job['state'] = 'stopped'

    @staticmethod
    def stop_job(job):
        # A replacement may start only after the previous isolated worker has exited.
        job['state'] = 'stopped'
        process = job['process']
        if process is not None and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=2)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=2)

    def close(self):
        with self.lock:
            for job in self.jobs.values():
                self.stop_job(job)


class LogicServer(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, address, data_dir, supervisor=False, demo=False, config_root=None, template_write=False):
        super().__init__(address, Handler)
        self.store = Store(data_dir)
        self.projects = ProjectStore(data_dir)
        self.runtime = ScriptRuntime(Path(data_dir) / 'runtime-logs')
        self.shared_ha = SharedHA(ROOT)
        self.next_log_prune = 0
        self.runtime.memory_root = Path(data_dir).resolve() / 'fbd-memory'
        self.supervisor, self.demo = supervisor, demo
        self.sources=SourceReader(config_root,Path(data_dir)/'ha-source-backups') if config_root else None
        self.templates = PackageStore(config_root, Path(data_dir)/'ha-template-backups') if config_root else None
        self.template_write = template_write
        self.runtime_options = Path(data_dir) / 'options.json'
        self.entity_lock = threading.Lock()
        self.entity_cache = []
        self.entity_cache_until = 0
        self.entity_context_cache = {}
        self.entity_context_until = 0
        self.sensor_bridge = None
        self.sensor_bridge_config = None
        self.next_bridge_check = 0

    def template_write_enabled(self):
        if not self.supervisor:
            return self.template_write
        options = json.loads(self.runtime_options.read_text(encoding='utf-8')) if self.runtime_options.exists() else {}
        return options.get('template_editor_write') is True

    def template_ha(self, path, payload, raw=False):
        if not self.supervisor or not os.environ.get('SUPERVISOR_TOKEN'):
            raise ValueError('Live template preview and configuration check require Home Assistant')
        request = Request('http://supervisor/core/api/' + path, data=json.dumps(payload).encode('utf-8'),
                          headers={'Authorization': 'Bearer '+os.environ['SUPERVISOR_TOKEN'],
                                   'Content-Type': 'application/json'}, method='POST')
        with build_opener(NoRedirect).open(request, timeout=60) as response:
            result = response.read(MAX_BODY + 1)
        if len(result) > MAX_BODY:
            raise ValueError('HA response too large')
        return result.decode('utf-8') if raw else json.loads(result)

    def validate_template_config(self):
        result = self.template_ha('config/core/check_config', {})
        if not isinstance(result, dict) or result.get('result') != 'valid':
            raise ValueError('HA configuration is invalid')

    def service_actions(self):
        now = monotonic()
        if self.supervisor and now >= self.next_bridge_check:
            self.next_bridge_check = now + 10
            self.sync_sensor_bridge()
        if now >= self.next_log_prune:
            self.next_log_prune = now + 3600
            self.runtime.prune_logs()

    def live_runtime_config(self):
        if not self.supervisor:
            return None
        token = os.environ.get('SUPERVISOR_TOKEN')
        if not token:
            raise ValueError('HA-Verbindung für die Runtime nicht verfügbar.')
        options = json.loads(self.runtime_options.read_text(encoding='utf-8')) if self.runtime_options.exists() else {}
        result = {'token': token}
        for option, key, pattern, flag, all_key in (
            ('runtime_read_entities', 'readable', r'[a-z][a-z0-9_]*\.[a-z0-9_]+', 'runtime_read_all', 'readAll'),
            ('runtime_write_entities', 'writable', r'[a-z][a-z0-9_]*\.[a-z0-9_]+', 'runtime_write_all', 'writeAll'),
            ('runtime_events', 'events', r'[a-z][a-z0-9_]*', 'runtime_events_all', 'eventsAll'),
            ('runtime_mqtt_topics', 'mqttTopics', r'[^+#\x00-\x1f\x7f]+', 'runtime_mqtt_all', 'mqttAll'),
        ):
            enabled = options.get(flag, False)
            if type(enabled) is not bool:
                raise ValueError('Ungültige Runtime-Freigabe: ' + flag)
            result[all_key] = enabled
            if enabled:
                # Ignore the inactive list in this runtime snapshot; never rewrite options.json.
                result[key] = []
                continue
            values = options.get(option, [])
            if not isinstance(values, list) or len(values) > 128 or any(
                not isinstance(value, str) or len(value) > 128 or not re.fullmatch(pattern, value) for value in values
            ):
                raise ValueError('Ungültige Runtime-Freigabe: ' + option)
            result[key] = list(dict.fromkeys(values))
        return result

    def sync_sensor_bridge(self):
        try:
            config = self.shared_runtime_config()
            enabled = config['writeAll'] or bool(config['writable'])
            if self.sensor_bridge and self.sensor_bridge.poll() is None and config == self.sensor_bridge_config:
                return
            self.stop_sensor_bridge()
            if not enabled:
                return
            self.sensor_bridge = subprocess.Popen(
                ['node', str(ROOT / 'runtime' / 'sensor-state-bridge.mjs')], stdin=subprocess.PIPE,
                text=True, encoding='utf-8',
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0)
            self.sensor_bridge.stdin.write(json.dumps(config))
            self.sensor_bridge.stdin.close()
            self.sensor_bridge_config = config
        except (OSError, ValueError, subprocess.SubprocessError) as error:
            self.stop_sensor_bridge()
            print('Sensorzustand-Brücke nicht verfügbar: ' + str(error), flush=True)

    def stop_sensor_bridge(self):
        if self.sensor_bridge is not None:
            if self.sensor_bridge.poll() is None:
                self.sensor_bridge.terminate()
                try:
                    self.sensor_bridge.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    self.sensor_bridge.kill()
                    self.sensor_bridge.wait(timeout=5)
            self.sensor_bridge = None
            self.sensor_bridge_config = None

    def server_close(self):
        self.stop_sensor_bridge()
        self.runtime.close()
        self.shared_ha.close()
        super().server_close()

    def shared_runtime_config(self):
        config = self.live_runtime_config()
        return self.shared_ha.ensure(config) if config is not None else None

    def start_configured_projects(self):
        if not self.supervisor:
            return
        for user, project_id, project in self.projects.autostart_projects():
            try:
                source, language = runtime_source(project)
                options = self.shared_runtime_config()
                libraries = shared_scripts(self.projects.read(user), project.get('sharedScripts', []), project_id)
                self.runtime.control(user, project_id, 'start', source, language,
                                     {**options, 'startupRetry': True}, libraries, project_snapshot=project)
            except (ValueError, OSError, subprocess.SubprocessError) as error:
                self.runtime.startup_error(user, project_id, error)

    def entity_states(self):
        if self.demo:
            data = json.loads((ROOT / 'examples' / 'entities-demo.json').read_text(encoding='utf-8'))
        elif self.supervisor and os.environ.get('SUPERVISOR_TOKEN'):
            req = Request('http://supervisor/core/api/states', headers={
                'Authorization': 'Bearer ' + os.environ['SUPERVISOR_TOKEN'], 'Accept': 'application/json'})
            with build_opener(NoRedirect).open(req, timeout=12) as response:
                body = response.read(10_000_001)
                if len(body) > 10_000_000:
                    raise ValueError('Entitätsliste zu groß.')
                data = json.loads(body)
        else:
            raise ConnectionError('Keine HA-Verbindung.')
        if not isinstance(data, list):
            raise ValueError('Ungültige HA-Antwort.')
        return data

    def entities(self):
        # Search keystrokes and pagination reuse a short read-only snapshot.
        # Runtime access remains governed exclusively by live_runtime_config.
        with self.entity_lock:
            if monotonic() < self.entity_cache_until:
                return self.entity_cache
            items = list(filter(None, (public_entity(item) for item in self.entity_states())))
            context = self.entity_context()
            for item in items:
                item.update(context.get(item['entity_id'], {}))
            self.entity_cache = sorted(items, key=lambda item: (item['name'].casefold(), item['entity_id']))
            self.entity_cache_until = monotonic() + 3
            return self.entity_cache

    def entity_context(self):
        if not self.supervisor or not os.environ.get('SUPERVISOR_TOKEN'):
            return {}
        if monotonic() < self.entity_context_until:
            return self.entity_context_cache
        self.entity_context_until = monotonic() + 15
        template = '{% set r = namespace(items=[]) %}{% for s in states %}' \
                   '{% set r.items = r.items + [[s.entity_id, area_name(s.entity_id) or "", ' \
                   'device_attr(s.entity_id, "name_by_user") or device_attr(s.entity_id, "name") or ""]] %}' \
                   '{% endfor %}{{ r.items | to_json }}'
        request = Request('http://supervisor/core/api/template',
                          data=json.dumps({'template': template}).encode(),
                          headers={'Authorization': 'Bearer ' + os.environ['SUPERVISOR_TOKEN'],
                                   'Content-Type': 'application/json'})
        try:
            with build_opener(NoRedirect).open(request, timeout=4) as response:
                body = response.read(MAX_BODY + 1)
            if len(body) > MAX_BODY:
                return self.entity_context_cache
            rows = json.loads(body)
            if not isinstance(rows, list):
                return self.entity_context_cache
            context = {}
            for row in rows:
                if not isinstance(row, list) or len(row) != 3 or not all(isinstance(value, str) for value in row):
                    continue
                entity_id, area, device = row
                if re.fullmatch(r'[a-z_]+\.[a-z0-9_]+', entity_id):
                    context[entity_id] = {'area': area[:200], 'device': device[:200]}
            self.entity_context_cache = context
            self.entity_context_until = monotonic() + 60
        except (OSError, ValueError, TypeError):
            # A missing template permission must not hide otherwise readable entities.
            pass
        return self.entity_context_cache

    def linked_yaml_entity(self, entity_id, command):
        domain = entity_id.split('.')[0]
        commands = {
            'automation': {'enable': ('turn_on', {}), 'disable': ('turn_off', {'stop_actions': True}),
                           'run': ('trigger', {'skip_condition': False})},
            'script': {'run': ('turn_on', {}), 'stop': ('turn_off', {})},
        }
        headers = {'Authorization': 'Bearer ' + os.environ['SUPERVISOR_TOKEN'],
                   'Content-Type': 'application/json'}
        base = 'http://supervisor/core/api/'
        opener = build_opener(NoRedirect)

        def read_status():
            with opener.open(Request(base + 'states/' + entity_id, headers=headers), timeout=12) as response:
                state = json.load(response)
            attributes = state.get('attributes', {})
            return {'entity_id': entity_id, 'state': state['state'],
                    'name': attributes.get('friendly_name', entity_id),
                    'last_triggered': attributes.get('last_triggered')}

        status = read_status()
        if command == 'status':
            return status
        if command not in commands[domain] or status['state'] not in ('on', 'off'):
            raise ValueError('Aktion für diesen HA-Eintrag nicht verfügbar.')
        service, fields = commands[domain][command]
        data = json.dumps({'entity_id': entity_id, **fields}).encode()
        with opener.open(Request(base + f'services/{domain}/{service}', data=data, headers=headers), timeout=12):
            pass
        return read_status()

    def action_names(self):
        return sorted(self.action_fields())

    def rule_targets(self, kind):
        if kind not in ('area', 'label', 'floor', 'device') or not self.supervisor or not os.environ.get('SUPERVISOR_TOKEN'):
            raise ValueError('HA-Ziele nicht verfügbar.')
        if kind == 'area':
            template = '{% set r = namespace(items=[]) %}{% for id in areas() %}' \
                       '{% set r.items = r.items + [{"id": id, "name": area_name(id), "entities": area_entities(id)}] %}' \
                       '{% endfor %}{{ r.items | to_json }}'
        elif kind == 'label':
            template = '{% set r = namespace(items=[]) %}{% for id in labels() %}' \
                       '{% set m = namespace(entities=label_entities(id)) %}' \
                       '{% for device in label_devices(id) %}{% set m.entities = m.entities + device_entities(device) %}{% endfor %}' \
                       '{% for area in label_areas(id) %}{% set m.entities = m.entities + area_entities(area) %}{% endfor %}' \
                       '{% set r.items = r.items + [{"id": id, "name": label_name(id), "entities": m.entities | unique | list}] %}' \
                       '{% endfor %}{{ r.items | to_json }}'
        elif kind == 'floor':
            template = '{% set r = namespace(items=[]) %}{% for id in floors() %}' \
                       '{% set r.items = r.items + [{"id": id, "name": floor_name(id)}] %}' \
                       '{% endfor %}{{ r.items | to_json }}'
        else:
            template = '{% set r = namespace(items=[], ids=[]) %}' \
                       '{% for state in states %}{% set id = device_id(state.entity_id) %}' \
                       '{% if id and id not in r.ids %}{% set name = device_attr(id, "name_by_user") or device_attr(id, "name") or id %}' \
                       '{% set r.ids = r.ids + [id] %}{% set r.items = r.items + [{"id": id, "name": name, "entities": device_entities(id)}] %}{% endif %}' \
                       '{% endfor %}{{ r.items | to_json }}'
        request = Request('http://supervisor/core/api/template', data=json.dumps({'template': template}).encode(),
                          headers={'Authorization': 'Bearer ' + os.environ['SUPERVISOR_TOKEN'],
                                   'Content-Type': 'application/json'})
        with build_opener(NoRedirect).open(request, timeout=12) as response:
            body = response.read(MAX_BODY + 1)
        if len(body) > MAX_BODY:
            raise ValueError('HA-Zielliste zu groß.')
        return json.loads(body)

    def action_fields(self):
        if not self.supervisor or not os.environ.get('SUPERVISOR_TOKEN'):
            return {}
        request = Request('http://supervisor/core/api/services', headers={
            'Authorization': 'Bearer ' + os.environ['SUPERVISOR_TOKEN'], 'Accept': 'application/json'})
        with build_opener(NoRedirect).open(request, timeout=12) as response:
            body = response.read(10_000_001)
        if len(body) > 10_000_000:
            raise ValueError('Aktionsliste zu groß.')
        result = {}
        for item in json.loads(body):
            if not re.fullmatch(r'[a-z0-9_]+', item['domain']):
                continue
            for service, description in item['services'].items():
                if not re.fullmatch(r'[a-z0-9_]+', service):
                    continue
                fields = set()
                pending = [description.get('fields', {})]
                while pending:
                    for name, field in pending.pop().items():
                        if isinstance(field, dict) and isinstance(field.get('fields'), dict):
                            pending.append(field['fields'])
                        else:
                            fields.add(name)
                result[f'{item["domain"]}.{service}'] = sorted(fields) if fields else None
        return result

    def callmebot_catalogs(self):
        sources = {'ugso_callmebot': 'whatsapp', 'ugso_callmebot_signal': 'signal'}
        catalogs = {}
        for item in self.entity_states():
            if not isinstance(item, dict) or not str(item.get('entity_id', '')).startswith('sensor.'):
                continue
            if not str(item.get('state', '')).isdigit():
                continue
            attrs = item.get('attributes')
            if not isinstance(attrs, dict):
                continue
            source = attrs.get('source')
            profiles = attrs.get('profiles')
            if not isinstance(source, str) or source not in sources or not isinstance(profiles, list) or len(profiles) > 16:
                continue
            public = {}
            for profile in profiles:
                if not isinstance(profile, dict):
                    continue
                pid, name = profile.get('id'), profile.get('name')
                if isinstance(pid, str) and re.fullmatch(r'[a-z][a-z0-9_]{0,39}', pid) and isinstance(name, str):
                    public[pid] = name[:80]
            catalogs[sources[source]] = public
        return catalogs


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / 'web'), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'same-origin')
        super().end_headers()

    def allowed(self):
        if self.server.supervisor:
            return self.client_address[0] == '172.30.32.2'
        return self.client_address[0] in ('127.0.0.1', '::1') and self.headers.get('Host', '').split(':')[0] in ('localhost', '127.0.0.1')

    def user(self):
        return self.headers.get('X-Remote-User-Id', 'ingress') if self.server.supervisor else 'local'

    def reply(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.allowed():
            self.reply(403, {'error': 'Nur über HA-Ingress beziehungsweise localhost öffnen.'})
            return
        route = urlsplit(self.path)
        try:
            if route.path == '/api/info':
                self.reply(200, {'version': VERSION, 'mode': 'homeassistant' if self.server.supervisor else 'demo' if self.server.demo else 'local',
                                 'entities_available': bool(self.server.demo or self.server.supervisor), 'read_only_ha': True})
            elif route.path == '/api/callmebot':
                self.reply(200, self.server.callmebot_catalogs() if self.server.supervisor or self.server.demo else {})
            elif route.path == '/api/rules-actions':
                self.reply(200, {'items': self.server.action_names()})
            elif route.path == '/api/rules-targets' and self.runtime_user():
                kind = parse_qs(route.query).get('kind', [''])[0]
                self.reply(200, {'items': self.server.rule_targets(kind)})
            elif route.path == '/api/yaml-catalog':
                self.reply(200, {'entities': [item['entity_id'] for item in self.server.entities()],
                                 'actions': self.server.action_fields()})
            elif route.path == '/api/entities':
                query = parse_qs(route.query)
                search = query.get('q', [''])[0].casefold()[:200]
                domains = query.get('domain', [''])[0]
                output = query.get('output', ['0'])[0] == '1'
                offset = max(0, int(query.get('offset', ['0'])[0]))
                items = search_entities(self.server.entities(), search, domains, output)
                self.reply(200, {'items': items[offset:offset+100], 'total': len(items), 'offset': offset, 'demo': self.server.demo})
            elif route.path == '/api/workspace':
                self.reply(200, self.server.store.read(self.user()))
            elif route.path == '/api/pro-projects':
                self.reply(200, {**self.server.projects.read(self.user()),
                                 'next_id': self.server.projects.highest_project_id(self.user())})
            elif route.path == '/api/project-versions':
                query = parse_qs(route.query)
                self.reply(200, self.server.projects.versions(self.user(), query.get('id', [''])[0], query.get('revision', [None])[0]))
            elif route.path == '/api/pro-runtime' and self.runtime_user():
                user = self.user()
                self.reply(200, self.server.runtime.status(user, lambda: self.server.projects.read(user)))
            elif route.path == '/api/ha-runtime' and self.runtime_user():
                self.reply(200, self.server.shared_ha.status())
            elif route.path == '/api/ha-templates' and self.runtime_user():
                result = self.server.templates.catalog() if self.server.templates else {'sources': [], 'packageDirectories': []}
                self.reply(200, {**result, 'writeEnabled': self.server.template_write_enabled(),
                                 'connected': self.server.supervisor})
            elif route.path == '/api/ha-sources':
                if not self.server.sources:raise ValueError('Kein HA-Konfigurationsordner eingebunden. YAML-Datei oder Text importieren.')
                kind=parse_qs(route.query).get('kind',['automation'])[0]
                self.reply(200,{'items':self.server.sources.sources(kind),'read_only':True})
            elif route.path.startswith('/api/'):
                self.reply(404, {'error': 'Unbekannte API.'})
            else:
                candidate = Path(self.translate_path(route.path)).resolve()
                if not candidate.is_relative_to((ROOT / 'web').resolve()) or (candidate.is_dir() and not (candidate / 'index.html').is_file()):
                    self.reply(404, {'error': 'Nicht gefunden.'})
                else:
                    super().do_GET()
        except (ValueError, TypeError) as error:
            self.reply(400, {'error': 'Ungültige Anfrage oder Antwort.'})
        except Exception:
            self.reply(503, {'error': 'HA oder App-Speicher nicht erreichbar. Bitte erneut versuchen.'})

    def do_PUT(self):
        if not self.allowed():
            self.reply(403, {'error': 'Zugriff verweigert.'})
            return
        stores = {'/api/workspace': self.server.store, '/api/pro-projects': self.server.projects}
        store = stores.get(urlsplit(self.path).path)
        if store is None:
            self.reply(404, {'error': 'Nur Projektspeicherung erlaubt; keine HA-Schreibaktionen.'})
            return
        if self.headers.get_content_type() != 'application/json' or self.headers.get('Sec-Fetch-Site') == 'cross-site':
            self.reply(403, {'error': 'JSON-Anfrage derselben Herkunft erforderlich.'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if length <= 0 or length > MAX_BODY:
                self.reply(413, {'error': 'Maximal 1 MB.'})
                return
            user = self.user()
            payload = json.loads(self.rfile.read(length))
            result = (self.server.runtime.save_projects(store, user, payload)
                      if store is self.server.projects else store.write(user, payload))
            self.reply(409 if result is None else 200, {'error': 'Projekt wurde in einem anderen Fenster geändert.'} if result is None else {'revision': result['revision'], 'saved_at': result['saved_at']})
        except (ValueError, TypeError):
            self.reply(400, {'error': 'Ungültiges Projekt.'})
        except OSError:
            self.reply(503, {'error': 'Speichern fehlgeschlagen. Projekt als Datei sichern.'})

    def do_POST(self):
        path = urlsplit(self.path).path
        if path == '/api/pro-export-yaml':
            self.export_yaml()
            return
        if not self.allowed() or self.headers.get_content_type()!='application/json' or self.headers.get('Sec-Fetch-Site')=='cross-site':
            self.reply(403,{'error':'JSON-Anfrage derselben Herkunft erforderlich.'});return
        if path == '/api/pro-test-run':
            self.run_javascript_preview()
            return
        if path == '/api/pro-runtime':
            self.control_runtime()
            return
        if path == '/api/pro-yaml-link':
            self.control_yaml_link()
            return
        if path in ('/api/ha-templates/review', '/api/ha-templates/save', '/api/ha-templates/preview', '/api/ha-templates/parse'):
            self.control_templates(path.rsplit('/', 1)[-1])
            return
        if path!='/api/parse-ha':
            self.reply(404,{'error':'Nur lesender YAML-Import erlaubt.'});return
        try:
            length=int(self.headers.get('Content-Length','0'))
            if length<1 or length>MAX_BODY:raise ValueError('Maximal 1 MB.')
            payload=json.loads(self.rfile.read(length))
            items=parse_documents(payload.get('text'),payload.get('kind','automation'))
            self.reply(200,{'items':items})
        except Exception:
            self.reply(400,{'error':'YAML/JSON ungültig, zu groß oder nicht als HA-Eintrag unterstützt. Keine Datei verändert.'})

    def runtime_user(self):
        return not self.server.supervisor or bool(self.headers.get('X-Remote-User-Id'))

    def control_templates(self, command):
        if not self.runtime_user():
            self.reply(403, {'error': 'Benutzerkennung fehlt.'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= MAX_BODY:
                raise ValueError('Maximal 1 MB.')
            payload = json.loads(self.rfile.read(length))
            if not isinstance(payload, dict):
                raise ValueError('JSON object required')
            if command == 'parse':
                result = template_plan(payload.get('template'))
            elif command == 'preview':
                text = payload.get('template')
                if not isinstance(text, str) or not text or len(text) > 20000:
                    raise ValueError('Template required (maximum 20 KB)')
                result = {'result': self.server.template_ha('template', {'template': text}, raw=True)}
            elif not self.server.templates:
                raise ValueError('Kein HA-Konfigurationsordner eingebunden.')
            elif command == 'review':
                result = self.server.templates.review(payload)
            else:
                if not self.server.template_write_enabled():
                    self.reply(403, {'error': 'Template-Schreibfreigabe in den App-Einstellungen aktivieren.'})
                    return
                domain = payload.get('config', {}).get('platform') if payload.get('editor') == 'package' and payload.get('domain') == 'sensor' else payload.get('domain', 'sensor') if payload.get('editor') == 'package' else 'template'
                # Utility meters require a manually scheduled restart, never an
                # automatic restart from a file editor save.
                def reload_domain():
                    if domain in ('utility_meter', 'counter'):
                        raise ValueError('Restart required')
                    self.server.template_ha('services/' + domain + '/reload', {})
                result = self.server.templates.save(payload, self.server.validate_template_config, reload_domain)
                if payload.get('editor') == 'package' and not result.get('reloaded'):
                    result['warning'] = 'Saved and validated. Reload ' + domain + ' in HA or plan a restart.'
                    result['restartRequired'] = domain in ('utility_meter', 'counter')
            self.reply(200, result)
        except (ValueError, TypeError, KeyError) as error:
            self.reply(400, {'error': str(error) or 'Ungültiges Template.'})
        except (OSError, yaml.YAMLError):
            self.reply(503, {'error': 'Template-Datei oder Home Assistant nicht verfügbar.'})

    def control_yaml_link(self):
        if not self.server.supervisor or not self.runtime_user() or not os.environ.get('SUPERVISOR_TOKEN'):
            self.reply(403, {'error': 'Home Assistant ist nicht verbunden.'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 1 <= length <= 4096:
                raise ValueError()
            payload = json.loads(self.rfile.read(length))
            project_id, entity_id, command = (payload.get(key) for key in ('id', 'entity_id', 'command'))
            if (not isinstance(entity_id, str) or not re.fullmatch(r'(automation|script)\.[a-z0-9_]{1,255}', entity_id)
                    or not isinstance(command, str)):
                raise ValueError()
            if command != 'status':
                saved = self.server.projects.read(self.user())
                project = dict((saved['tree'] or {}).get('projects', [])).get(project_id, {})
                if (project.get('type') != 'yaml' or project.get('haLink') != entity_id
                        or project.get('kind') != entity_id.split('.')[0]):
                    self.reply(409, {'error': 'Verknüpfung zuerst speichern.'})
                    return
            self.reply(200, self.server.linked_yaml_entity(entity_id, command))
        except HTTPError as error:
            self.reply(404 if error.code == 404 else 502, {'error': 'HA-Eintrag nicht erreichbar.'})
        except (AttributeError, TypeError, ValueError):
            self.reply(400, {'error': 'Ungültige HA-Verknüpfung oder Aktion.'})
        except OSError:
            self.reply(503, {'error': 'HA-Eintrag nicht erreichbar.'})

    def control_runtime(self):
        if not self.runtime_user():
            self.reply(403, {'error': 'Benutzerkennung fehlt.'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 1 <= length <= 400_000:
                raise ValueError('Ungültige Runtime-Anfrage.')
            payload = json.loads(self.rfile.read(length))
            if not isinstance(payload, dict):
                raise ValueError('Ungültige Runtime-Anfrage.')
            project_id, command = payload.get('id'), payload.get('command')
            if not isinstance(project_id, str) or not re.fullmatch(r'[0-9]{1,15}', project_id) or command not in ('start', 'stop', 'restart', 'clear-log'):
                raise ValueError('Ungültiger Runtime-Befehl.')
            user = self.user()
            if command == 'clear-log':
                saved = self.server.projects.read(user)
                if project_id not in dict((saved['tree'] or {}).get('projects', [])):
                    raise ValueError('Projekt nicht gefunden.')
                self.server.runtime.clear_messages(user, project_id)
            elif command == 'stop':
                self.server.runtime.control(user, project_id, command)
            else:
                saved = self.server.projects.read(user)
                if payload.get('revision') != saved['revision']:
                    raise ValueError('Projektstand neu laden.')
                project = dict((saved['tree'] or {}).get('projects', [])).get(project_id, {})
                source, language = runtime_source(project, payload.get('source'))
                libraries = shared_scripts(saved, project.get('sharedScripts', []), project_id)
                self.server.runtime.control(user, project_id, command, source, language,
                                            self.server.shared_runtime_config(), libraries, project_snapshot=project)
            self.reply(200, self.server.runtime.status(user, lambda: self.server.projects.read(user)))
        except (ValueError, UnicodeError) as error:
            self.reply(400, {'error': str(error)})
        except (OSError, subprocess.SubprocessError):
            self.reply(503, {'error': 'Runtime konnte nicht gestartet werden.'})

    def export_yaml(self):
        if (not self.allowed() or self.headers.get('Sec-Fetch-Site') == 'cross-site'
                or self.headers.get_content_type() != 'application/x-www-form-urlencoded'):
            self.reply(403, {'error': 'Zugriff verweigert.'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 1 <= length <= 3 * MAX_BODY:
                raise ValueError()
            fields = parse_qs(self.rfile.read(length).decode('ascii'), max_num_fields=2, errors='strict')
            filename, = fields['filename']
            source, = fields['source']
            body = source.replace('\r\n', '\n').encode('utf-8')
            if len(body) > MAX_BODY or not re.fullmatch(r'[\w-]{1,180}\.(script|automation)\.yaml', filename):
                raise ValueError()
        except (KeyError, ValueError):
            self.reply(400, {'error': 'YAML-Export ungültig oder zu groß.'})
            return
        self.send_response(200)
        self.send_header('Content-Type', 'application/yaml; charset=utf-8')
        self.send_header('Content-Disposition', "attachment; filename=logic-studio.yaml; filename*=UTF-8''" + quote(filename))
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def run_javascript_preview(self):
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 1 <= length <= 400_000:
                raise ValueError()
            payload = json.loads(self.rfile.read(length))
            source = payload.get('source') if isinstance(payload, dict) else None
            if not isinstance(source, str) or not source.strip() or len(source.encode('utf-8')) > 64_000:
                raise ValueError()
            language = payload.get('language', 'javascript')
            if language not in ('javascript', 'typescript'):
                raise ValueError()
            check_only = payload.get('checkOnly') is True and language == 'typescript'
            ids = payload.get('sharedScripts', [])
            if ids and not self.runtime_user():
                self.reply(403, {'error': 'Benutzerkennung fehlt.'})
                return
            libraries = shared_scripts(self.server.projects.read(self.user()), ids) if ids else []
        except (ValueError, UnicodeError) as error:
            self.reply(400, {'error': str(error) or 'JavaScript-Quelltext mit höchstens 64 KB eingeben.'})
            return
        if not TEST_RUN_SLOTS.acquire(blocking=False):
            self.reply(429, {'error': 'Zwei Testläufe sind bereits aktiv.'})
            return
        try:
            env = {key: value for key, value in os.environ.items()
                   if key.upper() in {'PATH', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'TMPDIR'}}
            time_zone = None
            if not check_only and self.server.supervisor and not self.server.demo:
                try:
                    req = Request('http://supervisor/core/api/config', headers={
                        'Authorization': 'Bearer ' + os.environ['SUPERVISOR_TOKEN'],
                        'Accept': 'application/json'})
                    with build_opener(NoRedirect).open(req, timeout=4) as response:
                        time_zone = json.loads(response.read(1_000_001))['time_zone']
                    if not isinstance(time_zone, str) or not time_zone:
                        raise ValueError()
                except (OSError, ValueError, KeyError, TypeError):
                    self.reply(503, {'error': 'Home-Assistant-Zeitzone für den Testlauf nicht verfügbar.'})
                    return
            result = subprocess.run(
                ['node', str(ROOT / 'runtime' / 'test-run.mjs'), '--stdin'],
                input=json.dumps({'source': source, 'language': language, 'timeZone': time_zone,
                                  'checkOnly': check_only, 'libraries': libraries}, ensure_ascii=False), encoding='utf-8',
                capture_output=True, timeout=5, env=env, check=True,
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0,
            )
            self.reply(200, json.loads(result.stdout))
        except subprocess.TimeoutExpired:
            self.reply(503, {'error': 'Zeitlimit des JavaScript-Testlaufs erreicht.'})
        except (OSError, ValueError, subprocess.SubprocessError):
            self.reply(503, {'error': 'JavaScript-Runtime nicht verfügbar. Node.js und npm-Abhängigkeiten prüfen.'})
        finally:
            TEST_RUN_SLOTS.release()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=4181)
    parser.add_argument('--no-browser', action='store_true')
    parser.add_argument('--ha-app', action='store_true')
    parser.add_argument('--demo-entities', action='store_true')
    parser.add_argument('--data-dir', default=str(ROOT / 'userdata'))
    parser.add_argument('--ha-config-root',default=None,help='Optionaler HA-Konfigurationsordner; Schreiben nur mit separater App-Freigabe')
    args = parser.parse_args()
    host = '0.0.0.0' if args.ha_app else '127.0.0.1'
    with LogicServer((host, args.port), '/data' if args.ha_app else args.data_dir, args.ha_app, args.demo_entities, '/ha-config' if args.ha_app else args.ha_config_root) as server:
        print(f'HA Logic Studio Pro {VERSION}: ' + ('HA-Ingress' if args.ha_app else f'http://127.0.0.1:{args.port}/'), flush=True)
        if not args.no_browser and not args.ha_app:
            webbrowser.open(f'http://127.0.0.1:{args.port}/')
        try:
            if server.supervisor:
                server.sync_sensor_bridge()
            server.start_configured_projects()
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
