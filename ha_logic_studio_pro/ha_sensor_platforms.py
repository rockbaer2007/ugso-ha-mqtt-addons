"""Validation for reviewed, identity-preserving YAML sensor platform edits."""
import math
import re

SENSOR_PLATFORMS = ('integration', 'derivative', 'statistics', 'filter', 'min_max', 'history_stats')


def validate_sensor(config):
    platform = config.get('platform')
    if platform not in SENSOR_PLATFORMS:
        raise ValueError('Unsupported sensor platform')

    def entity(value, domains=None):
        if not isinstance(value, str) or not re.fullmatch(r'[a-z_]+\.[a-z0-9_]+', value) or domains and value.split('.')[0] not in domains:
            raise ValueError(platform + ': valid source entity required')

    def integer(key, minimum=0, maximum=None):
        if key in config and (type(config[key]) is not int or config[key] < minimum or maximum is not None and config[key] > maximum):
            raise ValueError(platform + ': invalid integer ' + key)

    def choice(key, values):
        if key in config and config[key] not in values:
            raise ValueError(platform + ': invalid ' + key)

    def duration(value):
        # HA accepts mappings, seconds, HH:MM[:SS] and duration templates.
        if isinstance(value, str):
            if '{{' in value or '{%' in value or re.fullmatch(r'\d+:\d{2}(?::\d{2}(?:\.\d+)?)?', value):
                return
            try:
                value = float(value)
            except ValueError:
                raise ValueError(platform + ': invalid duration') from None
        if isinstance(value, dict):
            if not value or any(k not in ('days', 'hours', 'minutes', 'seconds', 'milliseconds') for k in value):
                raise ValueError(platform + ': invalid duration mapping')
            for part in value.values():
                duration(part)
            return
        if type(value) not in (int, float) or not math.isfinite(value) or value < 0:
            raise ValueError(platform + ': duration must be nonnegative')

    if platform in ('integration', 'derivative'):
        entity(config.get('source'), ('sensor',))
        integer('round')
        choice('unit_time', ('s', 'min', 'h', 'd'))
        choice('unit_prefix', ('k', 'M', 'G', 'T') if platform == 'integration' else ('n', 'µ', 'm', 'k', 'M', 'G', 'T'))
        for key in ('max_sub_interval', 'time_window'):
            if key in config:
                duration(config[key])
        if platform == 'integration':
            choice('method', ('left', 'right', 'trapezoidal'))
    elif platform == 'statistics':
        entity(config.get('entity_id'), ('sensor', 'binary_sensor'))
        if not isinstance(config.get('state_characteristic'), str) or not config['state_characteristic']:
            raise ValueError('statistics: state_characteristic required')
        if 'sampling_size' not in config and 'max_age' not in config:
            raise ValueError('statistics: sampling_size or max_age required')
        integer('sampling_size', 1)
        integer('precision')
        integer('percentile', 1, 99)
        if 'max_age' in config:
            duration(config['max_age'])
    elif platform == 'min_max':
        values = config.get('entity_ids')
        values = [values] if isinstance(values, str) else values
        if not isinstance(values, list) or not values:
            raise ValueError('min_max: entity_ids required')
        for value in values:
            entity(value, ('sensor',))
        choice('type', ('min', 'max', 'last', 'mean', 'median', 'range', 'sum'))
        integer('round_digits')
    elif platform == 'filter':
        entity(config.get('entity_id'), ('sensor',))
        filters = config.get('filters')
        if not isinstance(filters, list) or not filters or any(not isinstance(f, dict) or not isinstance(f.get('filter'), str) or not f['filter'] for f in filters):
            raise ValueError('filter: nonempty filter chain required')
        integer('precision')
    else:
        entity(config.get('entity_id'))
        state = config.get('state')
        if not isinstance(state, str) and not (isinstance(state, list) and state and all(isinstance(s, str) for s in state)):
            raise ValueError('history_stats: state must be text or a nonempty text list')
        choice('type', ('time', 'ratio', 'count'))
        if sum(key in config for key in ('start', 'end', 'duration')) != 2:
            raise ValueError('history_stats: provide exactly two of start, end and duration')
        for key in ('duration', 'min_state_duration'):
            if key in config:
                duration(config[key])
