"""Owner-scoped, bounded project history; never writes Home Assistant files."""
import json
from pathlib import Path
import re


class ProjectVersions:
    history_limit = 30

    def history_root(self, user):
        return self.root / 'project-versions' / self.path(user).stem

    def highest_project_id(self, user):
        # A deleted project's ID must not be assigned to an unrelated new project.
        root = self.history_root(user)
        ids = [int(key) for key, _ in (self.read(user).get('tree') or {}).get('projects', [])]
        if root.exists():
            ids.extend(int(path.name) for path in root.iterdir() if re.fullmatch(r'[0-9]{1,15}', path.name))
        return max(ids, default=0)

    def record_versions(self, user, old, result):
        before = dict((old.get('tree') or {}).get('projects', []))
        after = dict(result['tree']['projects'])
        for project_id in before.keys() | after.keys():
            if before.get(project_id) == after.get(project_id):
                continue
            directory = self.history_root(user) / project_id
            directory.mkdir(parents=True, exist_ok=True)
            entries = []
            if project_id in before and not any(directory.glob('*.json')):
                entries.append((old['revision'], old.get('saved_at'), 'baseline', before[project_id]))
            entries.append((result['revision'], result['saved_at'],
                            'saved' if project_id in after else 'deleted', after.get(project_id, before.get(project_id))))
            for revision, timestamp, reason, project in entries:
                path = directory / f'{revision:012d}.json'
                temporary = path.with_suffix('.tmp')
                temporary.write_text(json.dumps({'revision': revision, 'saved_at': timestamp,
                                                'reason': reason, 'project': project}, ensure_ascii=False), encoding='utf-8')
                temporary.replace(path)

    def prune_versions(self, user):
        root = self.history_root(user)
        if root.exists():
            for directory in root.iterdir():
                for path in sorted(directory.glob('*.json'))[:-self.history_limit]:
                    path.unlink()

    def versions(self, user, project_id='', revision=None):
        if project_id and not re.fullmatch(r'[0-9]{1,15}', project_id):
            raise ValueError('Invalid project ID')
        if revision is not None and (not project_id or not re.fullmatch(r'[0-9]{1,12}', revision)):
            raise ValueError('Invalid version')
        with self.lock:
            saved = self.read(user)
            root = self.history_root(user)
            files = sorted((root / project_id).glob('*.json')) if project_id else sorted(root.glob('*/*.json'))
            items = []
            for path in files:
                if revision is not None and int(path.stem) != int(revision):
                    continue
                item = json.loads(path.read_text(encoding='utf-8'))
                if item['revision'] > saved['revision']:
                    continue  # Interrupted commit: do not advertise uncommitted versions.
                if revision is not None:
                    return item
                items.append({key: value for key, value in item.items() if key != 'project'} |
                             {'id': path.parent.name, 'name': item['project']['name'], 'type': item['project']['type']})
            if revision is not None:
                raise ValueError('Version not found')
            return {'items': sorted(items, key=lambda value: value['revision'], reverse=True),
                    'limit': self.history_limit, 'revision': saved['revision']}
