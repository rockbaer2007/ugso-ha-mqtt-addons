"""Read-only Recorder access; local application caches remain SQLite.

The opaque target 'mariadb' never contains credentials. Only this module reads
database options. MariaDB sessions are read-only as well as using a SELECT-only
account; writes continue through Home Assistant's Recorder task queue.
"""
import json
import hashlib
import os
import re
import sqlite3
import time
import lastschutz
from contextlib import contextmanager
from contextvars import ContextVar
from decimal import Decimal
from datetime import datetime
from functools import wraps
from urllib.parse import quote

_FIXED = ContextVar('ugso_database_options', default=None)


@contextmanager
def feste_optionen(options):
    token = _FIXED.set(dict(options))
    try:
        yield
    finally:
        _FIXED.reset(token)


def feste_verbindung(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        with feste_optionen(optionen()):
            return fn(*args, **kwargs)
    return wrapped


def optionen():
    if _FIXED.get() is not None:
        return dict(_FIXED.get())
    try:
        with open(os.path.join(os.environ.get('DBH_DATA', '/data'), 'options.json'), encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def ziel(opt):
    return 'mariadb' if opt.get('db_typ', 'mariadb') == 'mariadb' else opt.get('db_pfad', '/homeassistant/home-assistant_v2.db')


def vorhanden(target):
    return target == 'mariadb' or bool(target and os.path.isfile(target))


def public_options(opt):
    return {k: v for k, v in opt.items() if k not in {'db_passwort'}}


def identitaet(target):
    opt = optionen()
    name = [target] if target != 'mariadb' else [target, opt.get('db_host','core-mariadb'), int(opt.get('db_port',3306)), opt.get('db_name','homeassistant')]
    return hashlib.sha256(json.dumps(name).encode()).hexdigest()


def schutzdaten():
    opt = optionen()
    if opt.get('db_typ','mariadb') != 'mariadb':
        return {}
    con = oeffne('mariadb')
    try:
        return {'erwartete_db': con.schema, 'erwarteter_server': int(con.execute('SELECT @@server_id').fetchone()[0]),
                'erwarteter_host': opt.get('db_host','core-mariadb'), 'erwarteter_port': int(opt.get('db_port',3306))}
    finally:
        con.close()


def _ende(text, start):
    """Matching parenthesis, respecting SQL string literals."""
    depth, quoted, i = 1, None, start
    while i < len(text):
        c = text[i]
        if quoted:
            if c == quoted:
                if i + 1 < len(text) and text[i + 1] == quoted:
                    i += 2
                    continue
                quoted = None
        elif c in "'\"`":
            quoted = c
        elif c == '(':
            depth += 1
        elif c == ')':
            depth -= 1
            if not depth:
                return i
        i += 1
    raise ValueError('Unbalanced SQL expression')


def sql_mariadb(sql):
    """Translate the bounded SQL subset used by the inherited read queries.

    Integer buckets must truncate, not use MariaDB's rounding integer CAST.
    Quoted strings (including JSON paths) and parameter values stay separate.
    PIPES_AS_CONCAT is enabled only on this connection for existing || queries.
    """
    out, i = [], 0
    while i < len(sql):
        c = sql[i]
        if c in "'\"`":
            end = i + 1
            while end < len(sql):
                if sql[end] == c:
                    if end + 1 < len(sql) and sql[end + 1] == c:
                        end += 2
                        continue
                    end += 1
                    break
                end += 1
            out.append(sql[i:end].replace('%', '%%'))
            i = end
            continue
        match = re.match(r'(CAST|json_extract)\s*\(', sql[i:], re.I) if i == 0 or not (sql[i-1].isalnum() or sql[i-1] == '_') else None
        if match:
            start = i + match.end()
            end = _ende(sql, start)
            inner = sql[start:end]
            if match[1].lower() == 'cast':
                cast = re.fullmatch(r'(.*)\s+AS\s+(INTEGER|REAL|BLOB)', inner, re.I | re.S)
                if cast:
                    expr = sql_mariadb(cast[1])
                    typ = cast[2].upper()
                    out.append(f'TRUNCATE({expr}, 0)' if typ == 'INTEGER' else f'CAST({expr} AS {"DOUBLE" if typ == "REAL" else "BINARY"})')
                else:
                    out.append('CAST(' + sql_mariadb(inner) + ')')
            else:
                # SQLite json_extract returns unquoted scalar strings.
                out.append('NULLIF(JSON_UNQUOTE(JSON_EXTRACT(' + sql_mariadb(inner) + ")), 'null')")
            i = end + 1
            continue
        out.append('%s' if c == '?' else '%%' if c == '%' else c)
        i += 1
    return ''.join(out)


class Ergebnis:
    def __init__(self, rows):
        self.rows = [tuple(float(v) if isinstance(v, Decimal) else v for v in r) for r in rows]
        self.index = 0

    def fetchone(self):
        if self.index == len(self.rows):
            return None
        row = self.rows[self.index]
        self.index += 1
        return row

    def fetchall(self):
        rows = self.rows[self.index:]
        self.index = len(self.rows)
        return rows

    def __iter__(self):
        return iter(self.fetchall())


class StreamErgebnis:
    """Attribute scans may contain millions of rows; do not buffer them all."""
    def __init__(self, cursor):
        self.cursor = cursor
        self.start = time.monotonic()

    def fetchone(self):
        if lastschutz.AKTIV.get():
            lastschutz.AKTIV.get().pruefen()
        try:
            row = self.cursor.fetchone()
        except Exception as exc:
            code = exc.args[0] if exc.args and isinstance(exc.args[0], int) else 0
            raise sqlite3.DatabaseError(f'MariaDB query failed (error {code}); no Recorder data was changed.') from None
        if row is None:
            self.close()
            return None
        # SQLite returns Recorder DATETIME columns as text. Keep that contract
        # for MariaDB too, including schema_changes.changed in JSON snapshots.
        return tuple(v.isoformat(sep=' ') if isinstance(v, datetime)
                     else float(v) if isinstance(v, Decimal) else v for v in row)

    def fetchall(self):
        return list(self)

    def __iter__(self):
        while self.cursor is not None:
            row = self.fetchone()
            if row is None:
                break
            yield row

    def close(self):
        if self.cursor is not None:
            self.cursor.close()
            self.cursor = None
            grenzen = lastschutz.AKTIV.get()
            if grenzen:
                grenzen.pause = min(30, max(grenzen.pause, 2 * (time.monotonic() - self.start)))


RECORDER_TABELLEN = frozenset({
    'states', 'states_meta', 'state_attributes', 'events', 'event_data', 'event_types',
    'statistics', 'statistics_meta', 'statistics_short_term', 'statistics_runs',
    'recorder_runs', 'schema_changes', 'migration_changes',
})


def verbindungsstatus(target):
    """Distinguish login from missing Recorder tables; never initialize a database."""
    backend = 'mariadb' if target == 'mariadb' else 'sqlite'
    con = oeffne(target)
    try:
        con.execute('SELECT 1').fetchone()
        query = ("SELECT table_name FROM information_schema.tables WHERE table_schema=DATABASE() AND table_type='BASE TABLE'"
                 if backend == 'mariadb' else "SELECT name FROM sqlite_master WHERE type='table'")
        missing = sorted(RECORDER_TABELLEN - {row[0] for row in con.execute(query).fetchall()})
        schema, entries = None, 0
        if not missing:
            entries = con.execute('SELECT COUNT(*) FROM schema_changes').fetchone()[0]
            row = con.execute('SELECT schema_version FROM schema_changes ORDER BY change_id DESC LIMIT 1').fetchone()
            schema = int(row[0]) if row and row[0] is not None else None
        ready = not missing and schema is not None
        return {'ok': ready, 'connected': True, 'schema_ready': ready,
                'backend': backend, 'schema': schema, 'schema_entries': entries,
                'fehlende_tabellen': missing, 'read_only': True}
    finally:
        con.close()


class MariaDB:
    dialect = 'mariadb'

    def __init__(self, opt):
        import pymysql
        kw = dict(host=opt.get('db_host', 'core-mariadb'), port=int(opt.get('db_port', 3306)),
                  user=opt.get('db_benutzer', ''), password=opt.get('db_passwort', ''),
                  database=opt.get('db_name', 'homeassistant'), charset='utf8mb4',
                  connect_timeout=10, read_timeout=120, write_timeout=15, autocommit=False)
        if opt.get('db_tls_ca'):
            kw.update(ssl_ca=opt['db_tls_ca'], ssl_verify_cert=True, ssl_verify_identity=True)
        if lastschutz.AKTIV.get():
            kw['read_timeout'] = 15
        self.schema = kw['database']
        self.con = None
        self.active = None
        try:
            self.con = pymysql.connect(**kw)
            grenzen = lastschutz.AKTIV.get()
            if grenzen:
                grenzen.verbindungen.append(self.con)
            with self.con.cursor() as cur:
                cur.execute("SET SESSION sql_mode = CONCAT_WS(',', @@sql_mode, 'PIPES_AS_CONCAT', 'ONLY_FULL_GROUP_BY')")
                cur.execute('SET SESSION max_statement_time = ' + ('5' if grenzen else '120'))
                cur.execute('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED')
                cur.execute('SET SESSION TRANSACTION READ ONLY')
        except Exception:
            if self.con:
                self.con.close()
            raise sqlite3.DatabaseError('MariaDB connection failed; check host, credentials, database and TLS configuration.') from None

    def execute(self, sql, params=()):
        import pymysql
        if not re.match(r'^\s*SELECT\b', sql, re.I):
            raise sqlite3.DatabaseError('Recorder analysis accepts SELECT queries only.')
        grenzen = lastschutz.AKTIV.get()
        if grenzen:
            grenzen.vor_abfrage()
        start = time.monotonic()
        try:
            if self.active:
                self.active.close()
            cur = self.con.cursor(pymysql.cursors.SSCursor)
            cur.execute(sql_mariadb(sql), params)
            self.active = StreamErgebnis(cur)
            return self.active
        except Exception as exc:
            code = exc.args[0] if exc.args and isinstance(exc.args[0], int) else 0
            raise sqlite3.DatabaseError(f'MariaDB query failed (error {code}); no Recorder data was changed.') from None
        finally:
            if grenzen:
                grenzen.pause = min(30, max(0.5, 2 * (time.monotonic() - start)))

    def close(self):
        try:
            if self.con.open:
                if self.active:
                    self.active.close()
                self.con.rollback()
        finally:
            self.abort()

    def abort(self):
        """Close a read-only scan without draining an unfinished result."""
        try:
            if self.con.open:
                self.con.close()
        finally:
            # PyMySQL 1.x destructors otherwise drain the now closed socket.
            # Invalidate only results of this discarded connection; never read
            # outstanding rows or alter the Recorder during cancellation.
            result = self.con._result
            if result is not None:
                result.unbuffered_active = False
            if self.active is not None and self.active.cursor is not None:
                cursor = self.active.cursor
                if cursor._result is not None:
                    cursor._result.unbuffered_active = False
                cursor.connection = None
                self.active.cursor = None
            self.active = None

    def tables(self):
        return {r[0] for r in self.execute('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?', (self.schema,))}

    def columns(self, table):
        return {r[0] for r in self.execute('SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?', (self.schema, table))}

    def sizes(self):
        return {name: {'daten': int(data or 0), 'indizes': int(idx or 0), 'index': {}, 'geschaetzt': True}
                for name, data, idx in self.execute('SELECT TABLE_NAME, DATA_LENGTH, INDEX_LENGTH FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?', (self.schema,))}

    def field_sizes(self, table):
        fixed = {'tinyint':1,'smallint':2,'mediumint':3,'int':4,'bigint':8,'float':4,'double':8,'datetime':8,'timestamp':4,'date':3}
        return {name:fixed.get(typ) for name,typ in self.execute('SELECT COLUMN_NAME, DATA_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?', (self.schema,table))}


def oeffne(target):
    if target == 'mariadb':
        return MariaDB(optionen())
    con = sqlite3.connect(f'file:{quote(str(target), safe="/:")}?mode=ro', uri=True, timeout=60)
    con.execute('PRAGMA query_only = 1')
    return con


def groesse(target):
    con = oeffne(target)
    try:
        if target == 'mariadb':
            return sum(v['daten'] + v['indizes'] for v in con.sizes().values())
        page = con.execute('PRAGMA page_size').fetchone()[0]
        free = con.execute('PRAGMA freelist_count').fetchone()[0]
        return max(os.path.getsize(target) - page * free, 0)
    finally:
        con.close()
