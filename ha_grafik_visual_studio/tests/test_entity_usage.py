import json
import sys
import tempfile
import unittest
from pathlib import Path
from urllib.parse import parse_qs,urlsplit

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
from entity_usage import find_usage


class UsageTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        project={'name':'House','settings':{'entityId':'sensor.test'},'pages':[{'id':'one','name':'Room','widgets':[
            {'id':'first','name':'Value','type':'number','entityId':'sensor.test','description':'sensor.test_2 sensor.testing'},
            {'id':'tabs','type':'tabs','tabSurfaces':[{'widgets':[{'id':'nested','type':'text','content':"{{ states('sensor.test') }}"}]}]}]}]}
        (self.root/'main.json').write_text(json.dumps(project))
        (self.root/'second.json').write_text(json.dumps({'name':'Garden','widgets':[{'id':'legacy','entityId':'sensor.test'}]}))

    def test_project_page_widget_fields_and_nested_tab_links(self):
        data=find_usage(self.root,'sensor.test')
        self.assertEqual(data['total'],4)
        nested=next(row for row in data['results'] if row['widget_id']=='nested')
        self.assertEqual(nested['kind'],'text')
        query=parse_qs(urlsplit(nested['href']).query)
        self.assertEqual(query['widget'],['nested'])
        self.assertEqual(json.loads(query['focusTabs'][0]),[{'ownerId':'tabs','index':0}])
        self.assertEqual(nested['project_name'],'House')
        self.assertEqual(nested['page_name'],'Room')
        self.assertNotIn('content',nested)

    def test_exact_token_no_prefix_matches(self):
        self.assertEqual(find_usage(self.root,'sensor.tes')['total'],0)
        self.assertEqual(find_usage(self.root,'sensor.test_2')['total'],1)

    def test_pagination_and_no_writes(self):
        before={file.name:file.read_bytes() for file in self.root.iterdir()}
        first=find_usage(self.root,'sensor.test',limit=2)
        second=find_usage(self.root,'sensor.test',offset=2,limit=2)
        self.assertEqual(len(first['results']),2)
        self.assertEqual(len(second['results']),2)
        self.assertEqual(before,{file.name:file.read_bytes() for file in self.root.iterdir()})

    def test_invalid_queries(self):
        for entity in ['../main','sensor.test*','test','sensor.test\n']:
            with self.assertRaises(ValueError):find_usage(self.root,entity)
        with self.assertRaises(ValueError):find_usage(self.root,'sensor.test',offset=-1)

    def test_malformed_project_reported_history_excluded(self):
        (self.root/'bad.json').write_text('broken')
        history=self.root/'history';history.mkdir();(history/'ignored.json').write_text('{"entityId":"sensor.test"}')
        data=find_usage(self.root,'sensor.test')
        self.assertEqual(data['total'],4)
        self.assertEqual(data['skipped'],['bad'])


if __name__=='__main__':unittest.main()
