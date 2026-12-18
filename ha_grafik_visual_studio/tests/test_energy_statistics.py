import sys
import json
import unittest
from unittest.mock import patch
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from datetime import datetime, timedelta, timezone
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from energy_statistics import energy_statistics_plan, energy_statistics_catalog, energy_statistics_data


class EnergyStatisticsTests(unittest.TestCase):
    def setUp(self):
        self.start = datetime(2026, 12, 17, tzinfo=timezone.utc)
        self.end = self.start + timedelta(days=1, minutes=45)
        self.request = {'statistic_ids': ['sensor.energy', 'external:energy'], 'start': self.start.isoformat(), 'end': self.end.isoformat()}
        self.metadata = [{'statistic_id': ident, 'has_sum': True, 'statistics_unit_of_measurement': unit, 'display_unit_of_measurement': 'MWh'} for ident, unit in [('sensor.energy', 'Wh'), ('external:energy', 'kWh')]]

    def test_native_command_has_only_changes_and_explicit_units(self):
        command, start, end = energy_statistics_plan(self.request, self.end)
        self.assertEqual(command['type'], 'recorder/statistics_during_period')
        self.assertEqual(command['units'], {'energy': 'kWh'})
        self.assertEqual(command['types'], ['change'])
        self.assertEqual(command['period'], 'hour')
        self.assertEqual(end, self.end.replace(minute=0))
        self.assertEqual(command['statistic_ids'][1], 'external:energy')

    def test_no_write_arbitrary_commands_or_unbounded_requests(self):
        for bad in [{**self.request, 'type': 'recorder/clear_statistics'}, {**self.request, 'statistic_ids': []},
                    {**self.request, 'statistic_ids': ['bad/url']}, {**self.request, 'statistic_ids': ['sensor.a']*9},
                    {**self.request, 'start': '2020-01-01T00:00:00Z'}, {**self.request, 'start': '2026-12-17'},
                    {**self.request, 'statistic_ids': 'sensor.energy'}]:
            with self.assertRaises(ValueError):
                energy_statistics_plan(bad, self.end)

    def test_catalog_filters_non_energy_and_non_sum(self):
        rows = self.metadata + [{'statistic_id': 'sensor.temperature', 'has_sum': False, 'unit_of_measurement': '°C'},
                                {'statistic_id': 'sensor.money', 'has_sum': True, 'unit_of_measurement': 'EUR'}]
        self.assertEqual(len(energy_statistics_catalog(rows)), 2)
        with self.assertRaises(ValueError):
            energy_statistics_data(['sensor.money'], rows, {}, self.start, self.end)

    def test_native_2026_metadata_uses_stored_not_display_unit_and_accepts_legacy(self):
        self.assertEqual([row['unit'] for row in energy_statistics_catalog(self.metadata)], ['Wh', 'kWh'])
        base = {'statistic_id': 'sensor.energy', 'has_sum': True}
        self.assertEqual(energy_statistics_catalog([{**base, 'unit_of_measurement': 'kWh'}])[0]['unit'], 'kWh')
        for unit in [None, [], 'W', 'EUR']:
            self.assertEqual(energy_statistics_catalog([{**base, 'statistics_unit_of_measurement': unit, 'display_unit_of_measurement': 'kWh'}]), [])

    def test_native_deltas_are_not_differentiated_or_converted_twice(self):
        x = self.start.timestamp()*1000
        raw = {'sensor.energy': [{'start': x, 'end': x+3600000, 'change': 2.5},
                                 {'start': x+3600000, 'end': x+7200000, 'change': 0},
                                 {'start': x+7200000, 'end': x+10800000, 'change': None}]}
        result = energy_statistics_data(['sensor.energy'], self.metadata, raw, self.start, self.end)
        self.assertEqual([p['y'] for p in result['series']['sensor.energy']], [2.5, 0, None])
        self.assertEqual(result['unit'], 'kWh')

    def test_bad_intervals_duplicates_and_oversized_results_rejected(self):
        x = self.start.timestamp()*1000
        row = {'start': x, 'end': x+3600000, 'change': 2}
        for rows in [[row, row], [{**row, 'end': x+1}], [row]*9001]:
            with self.assertRaises(ValueError):
                energy_statistics_data(['sensor.energy'], self.metadata, {'sensor.energy': rows}, self.start, self.end)

    def test_utc_completed_hour_with_offset_and_empty_data(self):
        request = {**self.request, 'end': '2026-12-18T02:45:00+05:30'}
        _, start, end = energy_statistics_plan(request, self.end)
        self.assertEqual(end.hour, 21)
        self.assertEqual(end.minute, 0)
        self.assertEqual(energy_statistics_data(['sensor.energy'], self.metadata, {}, start, end)['series']['sensor.energy'], [])

    def test_http_reads_native_metadata_before_bounded_statistics_and_never_writes(self):
        from test_states import APP
        server = ThreadingHTTPServer(('127.0.0.1', 0), APP.Handler)
        thread = Thread(target=server.serve_forever, daemon=True); thread.start()
        def send(body):
            return urlopen(Request(f'http://127.0.0.1:{server.server_port}/api/energy-statistics',
                                   data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'}))
        try:
            with patch.object(APP, 'home_assistant_commands', side_effect=[[self.metadata], [{}]]) as calls:
                with send(self.request) as response:
                    self.assertEqual(json.load(response)['unit'], 'kWh')
                self.assertEqual(calls.call_count, 2)
                self.assertEqual(calls.call_args_list[0].args[0][0]['type'], 'recorder/get_statistics_metadata')
                self.assertEqual(calls.call_args_list[1].args[0][0]['type'], 'recorder/statistics_during_period')
            with patch.object(APP, 'home_assistant_commands', return_value=[[]]) as calls:
                with self.assertRaises(HTTPError) as error: send(self.request)
                self.assertEqual(error.exception.code, 400)
                self.assertEqual(calls.call_count, 1)
            with patch.object(APP, 'home_assistant_commands') as calls:
                with self.assertRaises(HTTPError) as error: send({**self.request, 'type': 'recorder/clear_statistics'})
                self.assertEqual(error.exception.code, 400); calls.assert_not_called()
            with patch.object(APP, 'home_assistant_commands', return_value=[self.metadata]) as calls:
                with send({'catalog': True}) as response: self.assertEqual(len(json.load(response)['statistics']), 2)
                self.assertEqual(calls.call_args.args[0], [{'type': 'recorder/list_statistic_ids', 'statistic_type': 'sum'}])
            with patch.object(APP, 'home_assistant_commands', side_effect=APP.HomeAssistantAPIError('private')):
                with self.assertRaises(HTTPError) as error: send(self.request)
                self.assertEqual(error.exception.code, 503); self.assertNotIn('private', error.exception.read().decode())
        finally:
            server.shutdown(); server.server_close(); thread.join()


if __name__ == '__main__':
    unittest.main()
