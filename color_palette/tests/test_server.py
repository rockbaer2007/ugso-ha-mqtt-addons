"""HTTP request handling against BytesIO, without sockets or an HA installation."""
import importlib.util
import io
import json
from pathlib import Path
import unittest

import yaml

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("palette_server", ROOT / "server.py")
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)


def request(path, method="GET"):
    class Socket:
        def makefile(self, *args, **kwargs):
            return io.BytesIO(f"{method} {path} HTTP/1.0\r\n\r\n".encode())

        def sendall(self, value):
            output.write(value)

    class Handler(server.PaletteHandler):
        def log_message(self, *args):
            pass

    output = io.BytesIO()
    Handler(Socket(), ("unit-test", 0), object())
    header, _, body = output.getvalue().partition(b"\r\n\r\n")
    return header.decode(), body


class AppTests(unittest.TestCase):
    def test_ingress_relative_assets_are_served_with_correct_types(self):
        for path, mime in [("/", "text/html"), ("/app.js", "text/javascript"), ("/main.js", "text/javascript"), ("/style.css", "text/css"), ("/palette.json?x=1", "application/json")]:
            with self.subTest(path=path):
                headers, body = request(path)
                self.assertIn("200 OK", headers)
                self.assertIn(mime, headers)
                self.assertTrue(body)
                self.assertIn("nosniff", headers)
                self.assertIn("script-src 'self'", headers)
        self.assertIn(b'./main.js', request("/")[1])
        self.assertNotIn(b'src="/', request("/")[1])

    def test_private_paths_directory_listing_and_traversal_are_not_served(self):
        for path in ("/server.py", "/../server.py", "/%2e%2e/server.py", "/.git/config", "/web/", "/missing"):
            self.assertIn("404", request(path)[0], path)
        self.assertIn("501", request("/", "POST")[0])

    def test_health_and_head_have_no_side_effects(self):
        headers, body = request("/health")
        self.assertIn("200 OK", headers)
        self.assertEqual(json.loads(body), {"status": "ok", "version": "0.1.0"})
        self.assertEqual(request("/health", "HEAD")[1], b"")
        self.assertEqual(request("/palette.json", "HEAD")[1], b"")

    def test_package_has_no_config_mapping_or_ha_api_and_versions_match(self):
        config = yaml.safe_load((ROOT / "config.yaml").read_text(encoding="utf-8"))
        repository = yaml.safe_load((ROOT.parent / "repository.yaml").read_text(encoding="utf-8"))
        self.assertTrue(config["ingress"])
        self.assertFalse(config["homeassistant_api"])
        self.assertFalse(config["hassio_api"])
        self.assertNotIn("map", config)
        self.assertEqual(config["ports"], {})
        self.assertEqual(config["arch"], ["aarch64", "amd64"])
        self.assertEqual(config["version"], server.VERSION)
        self.assertEqual(config["version"], json.loads((ROOT / "package.json").read_text())["version"])
        self.assertIn('USER 1000:1000', (ROOT / 'Dockerfile').read_text())
        self.assertEqual(repository["url"], 'https://github.com/rockbaer2007/ugso-ha-mqtt-addons')
        self.assertEqual(config["url"], 'https://github.com/rockbaer2007/ugso-ha-color-palette')


if __name__ == "__main__":
    unittest.main()
