"""Project only the explicitly added 0.1.313 row fields out of frozen contracts."""
from copy import deepcopy
import re

def previous_row_contract(widget):
    result = deepcopy(widget)
    for key in list(result['defaults']):
        if re.fullmatch(r'(prefix|suffix)\d+', key):
            assert result['defaults'].pop(key) == ''
    for group in result['propertyGroups']:
        group['fields'] = [f for f in group['fields'] if not re.fullmatch(r'(prefix|suffix)\d+', f['key'])]
        for field in group['fields']:
            if re.fullmatch(r'valueType\d+', field['key']) and 'text' in field.get('options', []):
                assert field['options'] == ['number', 'bool', 'text']
                field['options'] = ['number', 'bool']
    return result
