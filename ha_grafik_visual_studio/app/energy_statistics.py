"""Bounded, read-only native HA long-term energy statistics (no SQL)."""
import math
import re
from datetime import datetime, timezone

from energy_history import energy_history_plan

UNITS = {'Wh': .001, 'kWh': 1, 'MWh': 1000}


def statistic_id(value):
    return isinstance(value, str) and len(value) <= 255 and re.fullmatch(r'[a-z0-9_]+[.:][a-z0-9_]+', value) is not None


def energy_statistics_plan(request, now=None):
    if not isinstance(request, dict) or set(request) != {'statistic_ids', 'start', 'end'}:
        raise ValueError('statistic_ids, start und end erforderlich.')
    ids = request['statistic_ids']
    if not isinstance(ids, list) or not 1 <= len(ids) <= 8 or any(not statistic_id(i) for i in ids):
        raise ValueError('Eine bis acht gültige Statistik-IDs auswählen.')
    # Reuse the Recorder date bounds without treating external IDs as state entities.
    _, start, end = energy_history_plan({**{k: request[k] for k in ('start', 'end')}, 'entity_ids': ['sensor.energy']}, now)
    end = end.astimezone(timezone.utc).replace(minute=0, second=0, microsecond=0)
    if end <= start:
        raise ValueError('Noch keine vollständige Statistikstunde im Zeitraum.')
    return {'type': 'recorder/statistics_during_period', 'statistic_ids': list(dict.fromkeys(ids)),
            'start_time': start.isoformat(), 'end_time': end.isoformat(), 'period': 'hour',
            'types': ['change'], 'units': {'energy': 'kWh'}}, start, end


def energy_statistics_catalog(raw):
    if not isinstance(raw, list) or len(raw) > 50000:
        raise ValueError('Ungültiger HA-Statistikkatalog.')
    result = []
    for row in raw:
        if not isinstance(row, dict) or not statistic_id(row.get('statistic_id')) or row.get('has_sum') is not True:
            continue
        # Native Recorder responses distinguish stored and current display units.
        # Accept the older metadata shape, but never validate energy by display unit alone.
        unit = row.get('statistics_unit_of_measurement', row.get('unit_of_measurement'))
        if not isinstance(unit, str) or unit not in UNITS:
            continue
        result.append({'statistic_id': row['statistic_id'], 'name': str(row.get('name') or row['statistic_id'])[:255], 'unit': unit})
    return result


def energy_statistics_data(ids, metadata, raw, start, end):
    catalog = {row['statistic_id']: row for row in energy_statistics_catalog(metadata)}
    if any(i not in catalog for i in ids):
        raise ValueError('Nur vorhandene Energie-Langzeitstatistiken mit Summe und Wh/kWh/MWh auswählen.')
    if not isinstance(raw, dict):
        raise ValueError('Ungültige HA-Statistikantwort.')
    result = {'series': {}, 'start': start.isoformat(), 'end': end.isoformat(), 'unit': 'kWh', 'source': 'ha-statistics'}
    for ident in ids:
        rows = raw.get(ident, [])
        if not isinstance(rows, list) or len(rows) > 9000:
            raise ValueError('Zu viele Statistikwerte; Zeitraum verkürzen.')
        points = []
        seen = set()
        for row in rows:
            if not isinstance(row, dict):
                raise ValueError('Ungültiger Statistikwert.')
            x, stop = row.get('start'), row.get('end')
            if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) for v in (x, stop)) or stop - x != 3600000 or x in seen:
                raise ValueError('Ungültiges Statistikintervall.')
            seen.add(x)
            if x < start.timestamp()*1000 or stop > end.timestamp()*1000:
                continue
            value = row.get('change')
            # HA performs the requested conversion, including a different display unit.
            value = value if isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value) else None
            points.append({'x': x, 'end': stop, 'y': value if value is None or math.isfinite(value) else None})
        result['series'][ident] = sorted(points, key=lambda p: p['x'])
    return result
