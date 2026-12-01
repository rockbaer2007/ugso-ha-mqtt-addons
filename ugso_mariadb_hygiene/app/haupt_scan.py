"""Bounded, resumable MariaDB main analysis; only the App checkpoint is written.

Each Recorder SELECT uses an indexed primary-key range and LIMIT, never a full
table GROUP BY or OFFSET. Initial upper IDs exclude subsequent inserts. This is
an observation over time, not a transaction snapshot of a changing Recorder.
"""
import json
import logging
import sqlite3
import time

import datenbank
import lastschutz

BLOCK = 5000
LOCAL_BLOCK = 1000
TABLES = {'states': ('state_id', 'last_updated_ts'),
          'statistics': ('id', 'start_ts'),
          'statistics_short_term': ('id', 'start_ts'),
          'events': ('event_id', 'time_fired_ts'),
          'state_attributes': ('attributes_id', None),
          'event_data': ('data_id', None)}
_LOG = logging.getLogger('haupt_scan')


def pruefen():
    if grenzen := lastschutz.AKTIV.get():
        grenzen.pruefen()


class HauptScan:
    def __init__(self, ha, pfad, jetzt, abschnitte, fortschritt):
        self.ha = ha
        self.fortschritt = fortschritt
        self.local = sqlite3.connect(pfad + '.haupt.scan')
        try:
            self.local.executescript('''
                CREATE TABLE IF NOT EXISTS scan (key TEXT PRIMARY KEY, value TEXT);
                CREATE TABLE IF NOT EXISTS summen (
                    tabelle TEXT, gruppe TEXT, mid TEXT, tag TEXT, n INTEGER,
                    first_ts REAL, last_ts REAL, PRIMARY KEY(tabelle,gruppe));
            ''')
            fingerprint = json.dumps(['main-v1', datenbank.identitaet('mariadb'),
                ha.execute('SELECT @@server_id').fetchone()[0],
                ha.execute('SELECT MAX(schema_version) FROM schema_changes').fetchone()[0],
                list(time.tzname)], sort_keys=True)
            maxima = {table: ha.execute(f'SELECT MAX({pk}) FROM {table}').fetchone()[0]
                      for table, (pk, _) in TABLES.items()}
            self.info = dict(self.local.execute('SELECT key,value FROM scan'))
            if (self.info.get('fingerprint') != fingerprint or self.info.get('complete') == '1'
                    or jetzt - float(self.info.get('started', '0')) > 86400
                    or any((maxima[table] if maxima[table] is not None else -1)
                           < int(self.info.get(table + '_upper', '-1')) for table in TABLES)):
                types = ha.execute('SELECT event_type_id,event_type FROM event_types').fetchall()
                with self.local:
                    self.local.execute('DELETE FROM summen')
                    self.local.execute('DELETE FROM scan')
                    self.info = {}
                    self._speichern(fingerprint=fingerprint, complete=0, started=jetzt,
                                    abschnitte=json.dumps(abschnitte), event_types=json.dumps(types),
                                    events_recent=0)
                    for table, upper in maxima.items():
                        self._speichern(**{table + '_upper': upper if upper is not None else -1,
                                          table + '_cursor': -1, table + '_done': 0,
                                          table + '_rows': 0, table + '_block': BLOCK})
            self.jetzt = float(self.info['started'])
            self.abschnitte = json.loads(self.info['abschnitte'])
            self.types = dict(json.loads(self.info['event_types']))
            self.resumed = any(int(self.info[table + '_rows']) for table in TABLES)
            _LOG.info('Hauptanalyse: %s, begrenzte ID-Pakete bis %d Zeilen',
                      'Prüfpunkt fortsetzen' if self.resumed else 'neuer Prüfpunkt', BLOCK)
        except BaseException:
            self.local.close()
            raise

    def _speichern(self, **values):
        self.local.executemany('INSERT OR REPLACE INTO scan VALUES (?,?)',
                               ((key, str(value)) for key, value in values.items()))
        self.info.update({key: str(value) for key, value in values.items()})

    def gruppen(self, table, tag_sql):
        pk, ts_col = TABLES[table]  # Identifiers come only from the fixed allowlist.
        upper = int(self.info[table + '_upper'])
        while self.info[table + '_done'] != '1':
            pruefen()
            cursor = int(self.info[table + '_cursor'])
            size = int(self.info[table + '_block'])
            self.fortschritt.update(schritt=f'{table}: ID-Pakete ({cursor}/{upper})',
                                   zeilen=int(self.info[table + '_rows']))
            mid = ('NULL' if ts_col is None else
                   'event_type_id' if table == 'events' else 'metadata_id')
            day_sql = tag_sql(ts_col, self.abschnitte) if ts_col else 'NULL'
            sql = (f'SELECT {pk},{mid},{day_sql},{ts_col or "NULL"} '
                   f'FROM {table} WHERE {pk}>? AND {pk}<=? ORDER BY {pk} LIMIT ?')
            try:
                rows = self.ha.execute(sql, (cursor, upper, size)).fetchall()
            except sqlite3.DatabaseError as exc:
                if '(error 1969)' not in str(exc):
                    raise
                # Retry only on the next explicit run with a fresh connection.
                # No partial streaming result or cursor is committed.
                with self.local:
                    self._speichern(**{table + '_block': max(100, size // 2)})
                raise lastschutz.AnalyseGestoppt(
                    f'Hauptanalyse: Zeitlimit bei {table}, Prüfpunkt erhalten. '
                    'Mit „Analyse starten“ in kleineren Paketen fortsetzen.') from None
            pruefen()
            if not rows:
                with self.local:
                    self._speichern(**{table + '_done': 1})
                break
            groups, recent = {}, 0
            for _rid, mid, day, ts in rows:
                if table == 'events':
                    if ts is not None and ts >= self.jetzt - 7 * 86400:
                        recent += 1
                    # Preserve the old inner JOIN semantics, but count ALL
                    # recent events, including those without a type, above.
                    if mid not in self.types:
                        continue
                    mid = self.types[mid]
                day = int(day) if day is not None else None
                key = (mid, day)
                if key not in groups:
                    groups[key] = [0, None, None]
                agg = groups[key]
                agg[0] += 1
                if ts is not None:
                    agg[1] = ts if agg[1] is None else min(agg[1], ts)
                    agg[2] = ts if agg[2] is None else max(agg[2], ts)
            pruefen()
            # Aggregates and source cursor share one local transaction, so an
            # interrupted page can never duplicate or skip counts on resume.
            with self.local:
                self.local.executemany('''INSERT INTO summen VALUES (?,?,?,?,?,?,?)
                    ON CONFLICT(tabelle,gruppe) DO UPDATE SET n=n+excluded.n,
                    first_ts=CASE WHEN first_ts IS NULL THEN excluded.first_ts
                        WHEN excluded.first_ts IS NULL THEN first_ts ELSE MIN(first_ts,excluded.first_ts) END,
                    last_ts=CASE WHEN last_ts IS NULL THEN excluded.last_ts
                        WHEN excluded.last_ts IS NULL THEN last_ts ELSE MAX(last_ts,excluded.last_ts) END''',
                    ((table, json.dumps([mid, day]), json.dumps(mid), json.dumps(day), *agg)
                     for (mid, day), agg in groups.items()))
                self._speichern(**{table + '_cursor': rows[-1][0],
                                  table + '_rows': int(self.info[table + '_rows']) + len(rows),
                                  'events_recent': int(self.info['events_recent']) + recent})
            self.fortschritt['zeilen'] = int(self.info[table + '_rows'])
            if int(self.info[table + '_rows']) % (20 * BLOCK) < len(rows):
                _LOG.info('Hauptanalyse %s: %s Zeilen gelesen, Prüfpunkt ID %s/%s',
                          table, self.info[table + '_rows'], rows[-1][0], upper)
        result, cursor = [], 0
        while True:
            pruefen()
            rows = self.local.execute('''SELECT rowid,mid,tag,n,first_ts,last_ts FROM summen
                WHERE tabelle=? AND rowid>? ORDER BY rowid LIMIT ?''',
                (table, cursor, LOCAL_BLOCK)).fetchall()
            if not rows:
                break
            for rid, mid, day, n, first, last in rows:
                item = (json.loads(mid), json.loads(day), n)
                result.append(item if table == 'events' else (*item, first, last))
            cursor = rows[-1][0]
        return result

    def anzahl(self, table):
        return sum(row[2] for row in self.gruppen(table, None))

    def fertig(self):
        """Called only after the complete main cache has been atomically replaced."""
        with self.local:
            self._speichern(complete=1)

    def close(self):
        self.local.close()
