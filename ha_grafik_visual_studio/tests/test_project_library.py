import io
import json
import sys
import tempfile
import threading
from http.server import ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile, ZIP_DEFLATED

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from project_library import ProjectLibrary, Conflict, revision, encoded
from main import Handler
import main


def project(name='Original', value=1):
    return {'schemaVersion': 2, 'name': name, 'settings': {'autoSave': False, 'custom': 'keep'}, 'currentPageId': 'one', 'pages': [{'id': 'one', 'name': 'First', 'visible': True, 'page': {'width': 1200}, 'widgets': [{'id': 'sensor-1', 'type': 'sensor', 'entityId': 'sensor.power', 'state': value, 'backgroundImage': '/local/studio/photo.png'}]}]}


class ProjectLibraryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        self.lib = ProjectLibrary(root / 'data', root / 'www', Handler.valid_project)
        self.lib.www.mkdir()
        (self.lib.www / 'photo.png').write_bytes(b'original media')
        self.lib.save('main', project(), 'missing', 'create')

    def inspect(self, body=None):
        return self.lib.inspect(body or self.lib.export('main', []), [])

    def repack(self, body, update):
        with ZipFile(io.BytesIO(body)) as archive:
            files = {name: archive.read(name) for name in archive.namelist()}
        update(files)
        out = io.BytesIO()
        with ZipFile(out, 'w', ZIP_DEFLATED) as archive:
            for name, value in files.items():
                archive.writestr(name, value)
        return out.getvalue()

    def test_roundtrip_preserves_project_and_imports_separate_resources(self):
        original = self.lib.read('main')
        result = self.lib.import_copy(self.inspect(), 'Copy', {'sensor.power': 'sensor.other'})
        imported = self.lib.read(result['id'])
        widget = imported['pages'][0]['widgets'][0]
        self.assertEqual(widget['entityId'], 'sensor.other')
        self.assertTrue(widget['backgroundImage'].startswith('/local/studio/imports/'))
        path = self.lib.www / widget['backgroundImage'].removeprefix('/local/studio/')
        self.assertEqual(path.read_bytes(), b'original media')
        self.assertEqual(self.lib.read('main'), original)
        self.assertEqual(imported['settings'], original['settings'])

    def test_project_styles_roundtrip_and_industrial_fields_preserved(self):
        value = project()
        value['styleTemplates'] = {'version': 1, 'defaultId': 'main-style', 'templates': [{'id': 'main-style', 'name': 'My style', 'values': {'textColor': '#112233', 'radius': 12}}]}
        value['pages'][0]['widgets'][0]['styleTemplate'] = {'enabled': True, 'source': 'project', 'id': '', 'overrides': {'textColor': None, 'radius': 0}}
        value['pages'][0]['widgets'].append({'id': 'industrial', 'type': 'ugso.industrial/gauge-poti', 'width': 64, 'height': 64, 'industrialBackgroundEnabled': True, 'industrialBackgroundColor': '#123456'})
        self.lib.save('main', value, revision(self.lib.read('main')), 'styles')
        original = self.lib.read('main')
        copied = self.lib.import_copy(self.inspect(), 'Styled copy', {})
        restored = self.lib.read(copied['id'])
        self.assertEqual(restored['styleTemplates'], original['styleTemplates'])
        self.assertEqual(restored['pages'][0]['widgets'][0]['styleTemplate'], original['pages'][0]['widgets'][0]['styleTemplate'])
        self.assertEqual(restored['pages'][0]['widgets'][1], original['pages'][0]['widgets'][1])
        self.assertEqual(self.lib.read('main'), original)

    def test_media_free_export_requires_ack_on_other_installation(self):
        body = self.lib.export('main', [], False)
        (self.lib.www / 'photo.png').unlink()
        inspected = self.inspect(body)
        self.assertEqual(inspected['missingResources'], ['/local/studio/photo.png'])
        with self.assertRaises(ValueError):
            self.lib.import_copy(inspected, 'Copy', {})
        self.lib.import_copy(inspected, 'Copy', {}, True)

    def test_missing_export_resource_is_reported(self):
        (self.lib.www / 'photo.png').unlink()
        self.assertEqual(self.inspect()['missingResources'], ['/local/studio/photo.png'])

    def test_checksum_rejects_tampered_media(self):
        body = self.repack(self.lib.export('main', []), lambda files: files.update({'media/photo.png': b'changed! media'}))
        with self.assertRaisesRegex(ValueError, 'checksum'):
            self.inspect(body)

    def test_checksum_rejects_tampered_project(self):
        body = self.repack(self.lib.export('main', []), lambda files: files.update({'project.json': encoded(project('tampered'))}))
        with self.assertRaisesRegex(ValueError, 'checksum'):
            self.inspect(body)

    def test_zip_slip_and_unexpected_files_rejected(self):
        for name in ['../bad', '/bad', 'media/../bad', 'media\\bad', 'unexpected.js']:
            with self.subTest(name=name):
                body = self.repack(self.lib.export('main', []), lambda files: files.update({name: b'bad'}))
                with self.assertRaises(ValueError):
                    self.inspect(body)

    def test_export_cannot_read_outside_www(self):
        outside = self.lib.www.parent / 'secret.txt'
        outside.write_text('secret')
        draft = project()
        draft['pages'][0]['widgets'][0]['backgroundImage'] = '/local/studio/../secret.txt'
        with self.assertRaises(ValueError):
            self.lib.export('main', [], draft=draft)

    def test_conflict_does_not_change_project(self):
        before = self.lib.read('main')
        expected = revision(before)
        self.lib.save('main', project(value=2), expected)
        with self.assertRaises(Conflict):
            self.lib.save('main', project(value=3), expected)
        self.assertEqual(self.lib.read('main')['pages'][0]['widgets'][0]['state'], 2)

    def test_unchanged_save_creates_no_version(self):
        count = len(self.lib.versions('main'))
        self.lib.save('main', project(), revision(project()))
        self.assertEqual(len(self.lib.versions('main')), count)

    def test_legacy_baseline_and_restore(self):
        self.lib.path('legacy').write_bytes(encoded(project('Legacy')))
        self.lib.save('legacy', project('Legacy', 2), revision(project('Legacy')))
        baseline = next(v for v in self.lib.versions('legacy') if v['reason'] == 'before-save')
        self.lib.save('legacy', baseline['project'], revision(self.lib.read('legacy')), 'restore')
        self.assertEqual(self.lib.read('legacy'), project('Legacy'))
        self.assertEqual(self.lib.read('main'), project())

    def test_delete_is_recoverable(self):
        self.lib.delete('main', revision(project()))
        self.assertIsNone(self.lib.read('main'))
        baseline = self.lib.versions('main')[0]
        self.lib.save('main', baseline['project'], 'missing', 'restore')
        self.assertEqual(self.lib.read('main'), project())

    def test_retention_and_history_stay_per_project(self):
        for value in range(35):
            self.lib.save('main', project(value=value), revision(self.lib.read('main')))
        self.assertEqual(len(self.lib.versions('main')), 30)
        self.lib.save('other', project('Other'), 'missing')
        self.assertEqual(len(self.lib.versions('other')), 1)

    def test_snapshot_failure_leaves_original_untouched(self):
        before = self.lib.path('main').read_bytes()
        with patch.object(self.lib, 'snapshot', side_effect=OSError('disk full')):
            with self.assertRaises(OSError):
                self.lib.save('main', project(value=3), revision(project()))
        self.assertEqual(self.lib.path('main').read_bytes(), before)

    def test_failed_project_commit_removes_import_media(self):
        with patch.object(self.lib, 'save', side_effect=OSError('disk full')):
            with self.assertRaises(OSError):
                self.lib.import_copy(self.inspect(), 'Copy', {})
        self.assertFalse(list((self.lib.www / 'imports').glob('*')))
        self.assertEqual(self.lib.read('main'), project())

    def test_space_and_encoded_media_names(self):
        for name in ['photo space.png', 'photo%20space.png']:
            (self.lib.www / 'photo space.png').write_bytes(b'with space')
            draft = project()
            draft['pages'][0]['widgets'][0]['backgroundImage'] = '/local/studio/' + name
            data = self.inspect(self.lib.export('main', [], draft=draft))
            self.assertEqual(len(data['resources']), 1)

    def test_invalid_mapping_and_name_rejected_before_writing(self):
        for mapping in [{'sensor.unknown': 'sensor.other'}, {'sensor.power': '../bad'}]:
            with self.assertRaises(ValueError):
                self.lib.import_copy(self.inspect(), 'Copy', mapping)
        with self.assertRaises(ValueError):
            self.lib.import_copy(self.inspect(), '', {})

    def test_archive_duplicate_rejected(self):
        body = io.BytesIO(self.lib.export('main', []))
        with ZipFile(body, 'a') as archive:
            archive.writestr('project.json', encoded(project()))
        with self.assertRaises(ValueError):
            self.inspect(body.getvalue())

    def test_real_bundled_package_roundtrip_and_explicit_install(self):
        from widget_packages import read_package_zip
        root = Path(__file__).resolve().parents[1] / 'packages'
        paths = list(root.rglob('*.wg')) + list(root.rglob('*.wg.zip'))
        if not paths:
            self.fail('Bundled package fixture missing')
        package = read_package_zip(paths[0].read_bytes())
        draft = project()
        draft['pages'][0]['widgets'][0]['type'] = package['widgets'][0]['type']
        body = self.lib.export('main', [package], draft=draft)
        inspected = self.lib.inspect(body, [])
        self.assertEqual(len(inspected['packages']), 1)
        with self.assertRaises(ValueError):
            self.lib.import_copy(inspected, 'Copy', {})
        self.lib.import_copy(inspected, 'Copy', {}, install_packages=True)
        installed = self.lib.data / 'widget_packages' / (package['id'] + '.json')
        self.assertEqual(json.loads(installed.read_text())['version'], package['version'])

    def test_existing_package_version_is_not_overwritten(self):
        from widget_packages import read_package_zip
        root = Path(__file__).resolve().parents[1] / 'packages'
        package = read_package_zip(next(root.rglob('*.wg')).read_bytes())
        draft = project(); draft['pages'][0]['widgets'][0]['type'] = package['widgets'][0]['type']
        body = self.lib.export('main', [package], draft=draft)
        installed = json.loads(json.dumps(package)); installed['version'] = '99.0.0'
        inspected = self.lib.inspect(body, [installed])
        with self.assertRaises(ValueError):
            self.lib.import_copy(inspected, 'Copy', {}, install_packages=True)
        self.assertEqual(self.lib.read('main'), project())

    def test_invalid_manifest_shape_is_rejected(self):
        for manifest in [[], {'resources':'bad'}, None]:
            body = self.repack(self.lib.export('main', []), lambda files: files.update({'manifest.json': encoded(manifest)}))
            with self.assertRaises(ValueError):
                self.inspect(body)

    def test_nonfinite_numbers_are_rejected(self):
        with self.assertRaises(ValueError):
            self.lib.save('main', project(value=float('nan')), revision(project()))
        self.assertEqual(self.lib.read('main'), project())

    def test_failed_commit_does_not_leave_false_saved_version(self):
        from project_library import atomic
        count = len(self.lib.versions('main'))
        def guarded(path, body):
            if path == self.lib.path('main'):
                raise OSError('disk full')
            return atomic(path, body)
        with patch('project_library.atomic', side_effect=guarded):
            with self.assertRaises(OSError):
                self.lib.save('main', project(value=5), revision(project()))
        self.assertEqual(self.lib.read('main'), project())
        self.assertEqual(len(self.lib.versions('main')), count)


class ProjectLibraryHTTPTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.patches = patch.multiple(main, DATA_DIR=root, PROJECTS_DIR=root/'projects', WWW_DIR=root/'www', PROJECT_FILE=root/'project.json', WIDGET_PACKAGES_DIR=root/'widget_packages')
        self.patches.start()
        self.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f'http://127.0.0.1:{self.server.server_port}'
        self.addCleanup(self.cleanup)

    def cleanup(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.patches.stop()
        self.tmp.cleanup()

    def call(self, path, method='GET', value=None, headers=None):
        body = encoded(value) if isinstance(value, dict) else value
        try:
            with urlopen(Request(self.base+path, data=body, method=method, headers={'Content-Type':'application/json', **(headers or {})})) as response:
                raw = response.read()
                return response.status, json.loads(raw) if response.headers.get('Content-Type','').startswith('application/json') else raw, response.headers
        except HTTPError as error:
            return error.code, error.read(), error.headers

    def test_api_roundtrip_restore_and_stale_save(self):
        code, original, headers = self.call('/api/project')
        self.assertEqual(code, 200)
        digest = headers['X-Project-Revision']
        changed = json.loads(json.dumps(original)); changed['name'] = 'Changed'
        self.assertEqual(self.call('/api/project', 'PUT', changed)[0], 428)
        code, saved, _ = self.call('/api/project','PUT',changed,{'X-Project-Revision':digest})
        self.assertEqual(code,200)
        self.assertEqual(self.call('/api/project','PUT',original,{'X-Project-Revision':digest})[0],409)
        code, history, _ = self.call('/api/project-library?action=history')
        self.assertEqual(code,200)
        version = next(item for item in history['versions'] if item['revision']==digest)
        code, _, _ = self.call('/api/project-library?action=restore','POST',{'version':version['id'],'revision':saved['revision']})
        self.assertEqual(code,200)
        self.assertEqual(self.call('/api/project')[1],original)
        code, archive, _ = self.call('/api/project-library?action=export')
        self.assertEqual(code,200)
        code, preview, _ = self.call('/api/project-library?action=preview','POST',archive)
        self.assertEqual(code,200)
        code, imported, _ = self.call('/api/project-library?action=import','POST',{'token':preview['token'],'sha256':preview['sha256'],'name':'Imported','mapping':{}})
        self.assertEqual(code,201)
        self.assertNotEqual(imported['id'],'main')
        self.assertEqual(self.call('/api/project')[1],original)

    def test_deleted_project_history_and_restore(self):
        self.call('/api/project')
        code, new, _ = self.call('/api/projects','POST',{'name':'Disposable'})
        self.assertEqual(code,201)
        code,state,_ = self.call('/api/project-library?action=state&project='+new['id'])
        self.assertEqual(self.call('/api/projects/'+new['id'],'DELETE',headers={'X-Project-Revision':state['revision']})[0],200)
        self.assertIn(new['id'],[p['id'] for p in self.call('/api/project-library?action=deleted')[1]['projects']])
        history = self.call('/api/project-library?action=history&project='+new['id'])[1]
        self.assertEqual(self.call('/api/project-library?action=restore&project='+new['id'],'POST',{'version':history['versions'][0]['id'],'revision':'missing'})[0],200)


if __name__ == '__main__':
    unittest.main()
