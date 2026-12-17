import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from server import ProjectStore


class ProjectVersionTests(unittest.TestCase):
    def tree(self, source='one', other='unchanged'):
        return {'folders': [['', 'Root']], 'projects': [
            ['1', {'name': 'Example', 'type': 'javascript', 'source': source, 'autostart': False}],
            ['2', {'name': 'Other', 'type': 'yaml', 'source': other}]]}

    def test_isolated_version_restores_one_project_and_keeps_all_others(self):
        with TemporaryDirectory() as root:
            store = ProjectStore(root)
            store.write('a', {'revision': 0, 'tree': self.tree()})
            store.write('a', {'revision': 1, 'tree': self.tree('two')})
            history = store.versions('a', '1')
            self.assertEqual([x['revision'] for x in history['items']], [2, 1])
            original = store.versions('a', '1', '1')['project']
            tree = self.tree('two', 'new other')
            tree['projects'][0][1] = original
            store.write('a', {'revision': 2, 'tree': tree})
            self.assertEqual(dict(store.read('a')['tree']['projects'])['2']['source'], 'new other')
            self.assertEqual(store.versions('a', '1', '2')['project']['source'], 'two')
            self.assertEqual(store.versions('b')['items'], [])
            with self.assertRaises(ValueError):
                store.versions('b', '1', '1')

    def test_migration_baseline_unchanged_saves_and_conflict(self):
        with TemporaryDirectory() as root:
            store = ProjectStore(root)
            Path(root).mkdir(exist_ok=True)
            store.path('a').write_text(json.dumps({'revision': 8, 'tree': self.tree(), 'owner': 'a'}))
            store.write('a', {'revision': 8, 'tree': self.tree('two')})
            self.assertEqual([x['revision'] for x in store.versions('a','1')['items']], [9,8])
            store.write('a', {'revision': 9, 'tree': self.tree('two')})
            self.assertEqual(len(store.versions('a','1')['items']), 2)
            self.assertIsNone(store.write('a', {'revision':9, 'tree':self.tree('conflict')}))
            self.assertEqual(len(store.versions('a','1')['items']), 2)

    def test_deletion_bounded_retention_and_input_validation(self):
        with TemporaryDirectory() as root:
            store = ProjectStore(root)
            for i in range(35):
                store.write('a', {'revision':i, 'tree':self.tree(str(i))})
            self.assertEqual(len(store.versions('a','1')['items']), 30)
            tree=self.tree();tree['projects']=tree['projects'][1:]
            store.write('a', {'revision':35, 'tree':tree})
            self.assertEqual(store.versions('a','1')['items'][0]['reason'], 'deleted')
            self.assertEqual(store.versions('a','1','36')['project']['source'], '34')
            self.assertEqual(store.highest_project_id('a'),2)
            store.write('a', {'revision':36,'tree':{'folders':[],'projects':[]}})
            self.assertEqual(ProjectStore(root).highest_project_id('a'),2)
            self.assertEqual(store.highest_project_id('other'),0)
            for project, version in [('../',None), ('1','../'), ('','1'), ('1','-1')]:
                with self.assertRaises(ValueError):store.versions('a',project,version)

    def test_failed_history_write_leaves_current_project_untouched(self):
        with TemporaryDirectory() as root:
            store=ProjectStore(root)
            store.write('a',{'revision':0,'tree':self.tree()})
            with patch.object(store,'record_versions',side_effect=OSError('full')):
                with self.assertRaises(OSError):store.write('a',{'revision':1,'tree':self.tree('lost')})
            self.assertEqual(store.read('a')['revision'],1)
            self.assertEqual(dict(store.read('a')['tree']['projects'])['1']['source'],'one')
