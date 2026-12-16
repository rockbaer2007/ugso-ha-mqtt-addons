"""Reviewed entity and shared-block template options; never execute templates here."""
import json
import re
import yaml
from ha_templates import dumped, insertion

SHARED_OPTIONS = ('triggers', 'trigger', 'conditions', 'condition', 'actions', 'action', 'variables', 'trigger_variables')


def validate_options(domain, config, shared, previous=None):
    def tagged(value, path=()):
        if isinstance(value, dict):
            if '$haTag' in value:
                return {(path, json.dumps(value, sort_keys=True))}
            return set().union(*(tagged(v, (*path, k)) for k, v in value.items()), set())
        if isinstance(value, list):
            return set().union(*(tagged(v, (*path, i)) for i, v in enumerate(value)), set())
        return set()
    if tagged(shared)-tagged(previous or {}):
        raise ValueError('Shared include/secret tags must remain unchanged')
    for key, value in (previous or {}).items():
        if tagged(value) and shared.get(key) != value:
            raise ValueError('Shared fields containing include/secret tags are read-only')
    if domain == 'sensor' and config.get('last_reset') is not None and config.get('state_class') != 'total':
        raise ValueError('last_reset requires state_class: total')
    if domain != 'binary_sensor' and any(k in config for k in ('delay_on', 'delay_off')):
        raise ValueError('delay_on/delay_off require binary_sensor')
    for key in ('device_class', 'state_class'):
        if isinstance(config.get(key), str) and ('{{' in config[key] or '{%' in config[key]):
            raise ValueError(key + ' must be a fixed value, not a template')
    if 'attributes' in config and not isinstance(config['attributes'], (dict, str)):
        raise ValueError('attributes must be a mapping or dictionary template')
    for key in ('variables', 'trigger_variables'):
        if key in shared and not isinstance(shared[key], dict):
            raise ValueError(key + ' must be a mapping')
        if isinstance(shared.get(key), dict) and any(not isinstance(k, str) or not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]*', k) for k in shared[key]):
            raise ValueError(key + ': invalid variable name')
    for plural, singular in [('triggers', 'trigger'), ('conditions', 'condition'), ('actions', 'action')]:
        if plural in shared and singular in shared and (previous is None or shared != previous):
            raise ValueError('Use only one of ' + plural + '/' + singular)
        for key in (plural, singular):
            if key in shared and not isinstance(shared[key], (list, dict, str)):
                raise ValueError(key + ': invalid structure')
    if (shared.get('actions', shared.get('action')) or shared.get('trigger_variables') or shared.get('conditions', shared.get('condition'))) and not shared.get('triggers', shared.get('trigger')):
        if previous is None or shared != previous:
            raise ValueError('Shared actions/conditions/trigger_variables require triggers')


def mapping_edits(text, node, before, after):
    """Return source-range edits; preserve unchanged keys/comments and sibling nodes."""
    if not isinstance(node, yaml.MappingNode) or node.flow_style:
        raise ValueError('Shared block requires a block-style mapping')
    known = {k.value: (k, v) for k, v in node.value}
    edits = []
    for field, value in after.items():
        if field in before and value == before[field]:
            continue
        if field in known:
            k, v = known[field]
            edits.extend(node_edits(text, v, before[field], value))
        else:
            addition = '\n'.join(' '*node.start_mark.column+line for line in dumped({field: value}).splitlines())+'\n'
            position, addition = insertion(text, node.end_mark, addition)
            edits.append((position, position, addition))
    for field in set(before)-set(after):
        k, v = known[field]
        start = text.rfind('\n', 0, k.start_mark.index)+1
        end = v.end_mark.index
        line = text.rfind('\n', 0, end)+1
        end = line if not text[line:end].strip() else (text.find('\n', end)+1 or len(text))
        comments = ''.join(line+'\n' for line in text[start:end].splitlines() if line.lstrip().startswith('#'))
        edits.append((start, end, comments))
    return edits


def node_edits(text, node, before, after):
    if before == after:
        return []
    if isinstance(before, dict) and isinstance(after, dict) and isinstance(node, yaml.MappingNode) and not node.flow_style:
        return mapping_edits(text, node, before, after)
    if isinstance(before, list) and isinstance(after, list) and isinstance(node, yaml.SequenceNode) and not node.flow_style and len(before) == len(after):
        return [edit for child, old, new in zip(node.value, before, after) for edit in node_edits(text, child, old, new)]
    # A changed scalar stays a scalar; JSON quoting avoids YAML implicit type changes.
    # Changed collection shapes use valid flow YAML; untouched sibling ranges stay exact.
    replacement = json.dumps(after, ensure_ascii=False)
    if node.end_mark.line > node.start_mark.line:
        replacement += '\n'+' '*node.end_mark.column
    return [(node.start_mark.index, node.end_mark.index, replacement)]
