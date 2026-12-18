import json
import unittest
from unittest.mock import patch
from urllib.request import urlopen
from urllib.error import HTTPError
from http.server import ThreadingHTTPServer
from threading import Thread
from test_states import APP
from page_sources import source_catalog, COMMANDS


class PageSourceTests(unittest.TestCase):
    def test_only_required_metadata_and_primitive_capabilities_are_exposed(self):
        private = {"secret": "never return", "connections": [["mac", "private"]], "configuration_url": "private"}
        responses = [
            [{"entity_id": "sensor.test", "device_id": "dev", "area_id": "room", "labels": ["label"], **private}],
            [{"id": "dev", "area_id": "room", "labels": ["label"], **private}],
            [{"area_id": "room", "name": "Room", "floor_id": "ground", "labels": ["label"], **private}],
            [{"floor_id": "ground", "name": "Ground", **private}],
            [{"label_id": "label", "name": "Label", **private}],
            [{"entity_id": "sensor.test", "state": "0", "context": private, "attributes": {"friendly_name": "Test", "unit_of_measurement": "W", "supported_color_modes": ["rgb"], **private}}],
        ]
        result = source_catalog(responses)
        self.assertNotIn("never return", json.dumps(result))
        self.assertNotIn("configuration_url", json.dumps(result))
        self.assertEqual(result["states"][0]["state"], "0")
        self.assertEqual(result["areas"][0]["floor_id"], "ground")

    def test_malformed_registry_responses_rejected(self):
        for value in [None, [], [None]*6, [[]]*5, [[{}]*100001]+[[]]*5]:
            with self.assertRaises(ValueError):
                source_catalog(value)

    def test_malformed_entries_and_nonprimitive_attributes_do_not_escape(self):
        responses = [[None], [None], [None], [None], [None], [
            {"entity_id": "sensor.good", "state": "unavailable", "attributes": {"friendly_name": {"private": "secret"}, "icon": ["wrong"]}},
            {"entity_id": "../bad", "attributes": {}},
        ]]
        result = source_catalog(responses)
        self.assertEqual(len(result["states"]), 1)
        self.assertIsNone(result["states"][0]["attributes"]["friendly_name"])

    def test_endpoint_uses_only_read_commands_and_handles_failure(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), APP.Handler)
        thread = Thread(target=server.serve_forever, daemon=True);thread.start()
        try:
            with patch.object(APP, "home_assistant_commands", return_value=[[]]*6) as commands:
                with urlopen(f"http://127.0.0.1:{server.server_port}/api/page-sources") as response:
                    self.assertEqual(response.status, 200)
                    self.assertEqual(json.load(response)["areas"], [])
                commands.assert_called_once_with(COMMANDS)
                self.assertTrue(all(command.endswith("/list") or command == "get_states" for command in COMMANDS))
            with patch.object(APP, "home_assistant_commands", side_effect=APP.HomeAssistantAPIError("private failure")):
                with self.assertRaises(HTTPError) as raised:
                    urlopen(f"http://127.0.0.1:{server.server_port}/api/page-sources")
                self.assertEqual(raised.exception.code, 503)
                self.assertNotIn("private failure", raised.exception.read().decode())
        finally:
            server.shutdown();server.server_close();thread.join()
