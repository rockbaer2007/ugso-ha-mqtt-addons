from importlib import import_module
from io import BytesIO
import asyncio
import json
from pathlib import Path
import sys
import tempfile
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from aiohttp import web
from PIL import Image


def stub(name, **attributes):
    result = ModuleType(name)
    result.__dict__.update(attributes)
    return result


class ImageTests(unittest.TestCase):
    def test_saving_from_old_editor_preserves_single_actions_and_checks_their_targets(self):
        from custom_components.weihnachtssteuerung.engine import DEFAULTS
        actions = [{"actions": [{"entity_id": "switch.kerzen_aus", "time": "22:00", "action": "turn_on"}]}]
        entry = SimpleNamespace(domain="weihnachtssteuerung", entry_id="existing", data=DEFAULTS, options={"single_controls": actions})
        self.hass.config_entries = SimpleNamespace(async_get_entry=lambda key: entry, async_update_entry=Mock())
        self.hass.states = SimpleNamespace(get=lambda entity: SimpleNamespace(state="on"))
        payload = {"entry_id": "existing", "config": {k: v for k, v in DEFAULTS.items() if k != "single_controls"}}
        class Content:
            async def iter_chunked(self, size):
                yield json.dumps(payload).encode()
        class Request(dict):
            content = Content()
        request = Request(hass_user=SimpleNamespace(is_admin=True))
        view = self.editor.EditorView(self.hass)
        view.json = lambda data, status_code=200: (data, status_code)
        registry = SimpleNamespace(async_get=lambda entity: None)
        with patch.object(self.editor.er, "async_get", return_value=registry, create=True):
            self.assertEqual(asyncio.run(view.post(request))[1], 200)
            saved = self.hass.config_entries.async_update_entry.call_args.kwargs["options"]
            self.assertEqual(saved["single_controls"][0]["actions"][0], actions[0]["actions"][0])
            registry.async_get = lambda entity: SimpleNamespace(platform="weihnachtssteuerung")
            self.assertEqual(asyncio.run(view.post(request))[1], 400)
            self.assertEqual(self.hass.config_entries.async_update_entry.call_count, 1)

    def setUp(self):
        self.modules = patch.dict(sys.modules, {
            "homeassistant": stub("homeassistant"),
            "homeassistant.components": stub("homeassistant.components"),
            "homeassistant.components.http": stub("homeassistant.components.http", HomeAssistantView=object),
            "homeassistant.components.panel_custom": stub("homeassistant.components.panel_custom", async_register_panel=lambda *a, **kw: None),
            "homeassistant.helpers": stub("homeassistant.helpers"),
            "homeassistant.helpers.entity_registry": stub("homeassistant.helpers.entity_registry"),
        })
        self.modules.start()
        sys.modules.pop("custom_components.weihnachtssteuerung.editor", None)
        self.editor = import_module("custom_components.weihnachtssteuerung.editor")
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name)
        self.hass = SimpleNamespace(config=SimpleNamespace(path=lambda name: str(self.root / name)))
        content = BytesIO()
        Image.new("RGB", (4, 4), "blue").save(content, format="PNG")
        self.png = content.getvalue()

    def tearDown(self):
        self.temporary.cleanup()
        sys.modules.pop("custom_components.weihnachtssteuerung.editor", None)
        self.modules.stop()

    def test_safe_extension_and_no_overwrite(self):
        name = self.editor.save_image(self.hass, "/local/own", "sample.exe", self.png)
        self.assertEqual(name, "sample.png")
        again = self.editor.save_image(self.hass, "/local/own", "sample.png", self.png)
        self.assertEqual(again, "sample-2.png")
        self.assertEqual((self.root / "www/own/sample.png").read_bytes(), self.png)

    def test_entity_context_uses_entity_area_and_device_name(self):
        entry = SimpleNamespace(platform="light", device_id="device", area_id="entity_area")
        device = SimpleNamespace(area_id="device_area", name="Default device", name_by_user="Lichterkette")
        registry = SimpleNamespace(async_get=lambda entity_id: entry)
        devices = SimpleNamespace(async_get=lambda device_id: device)
        areas = SimpleNamespace(async_get_area=lambda area_id: SimpleNamespace(name=area_id))
        self.hass.states = SimpleNamespace(async_all=lambda domains: [SimpleNamespace(entity_id="light.baum", name="Weihnachtsbaum")])
        self.hass.config_entries = SimpleNamespace(async_entries=lambda domain: [])
        view = self.editor.EditorView(self.hass)
        view.json = lambda data: data
        with patch.object(self.editor.er, "async_get", return_value=registry, create=True), patch.dict(sys.modules, {
            "homeassistant.helpers.device_registry": stub("homeassistant.helpers.device_registry", async_get=lambda hass: devices),
            "homeassistant.helpers.area_registry": stub("homeassistant.helpers.area_registry", async_get=lambda hass: areas),
        }):
            result = asyncio.run(view.get({"hass_user": SimpleNamespace(is_admin=True)}))
            self.assertEqual(result["targets"], [{"entity_id": "light.baum", "name": "Weihnachtsbaum", "area": "entity_area", "device": "Lichterkette"}])
            entry.area_id = None
            result = asyncio.run(view.get({"hass_user": SimpleNamespace(is_admin=True)}))
            self.assertEqual(result["targets"][0]["area"], "device_area")

    def test_bad_content_and_path_are_rejected(self):
        with self.assertRaises(OSError):
            self.editor.save_image(self.hass, "/local/own", "image.png", b"not an image")
        with self.assertRaises(ValueError):
            self.editor.save_image(self.hass, "/local/../outside", "image.png", self.png)

    def test_animation_bytes_are_preserved(self):
        content = BytesIO()
        Image.new("RGB", (4, 4), "red").save(content, format="GIF", save_all=True,
            append_images=[Image.new("RGB", (4, 4), "blue")], duration=80, loop=0)
        data = content.getvalue()
        filename = self.editor.save_image(self.hass, "/local/own", "animation.gif", data)
        stored = self.root / "www/own" / filename
        self.assertEqual(stored.read_bytes(), data)
        with Image.open(stored) as image:
            self.assertEqual(image.n_frames, 2)

    def test_http_views_require_admin(self):
        for request in ({}, {"hass_user": SimpleNamespace(is_admin=False)}):
            with self.assertRaises(web.HTTPForbidden):
                self.editor.admin(request)
        self.editor.admin({"hass_user": SimpleNamespace(is_admin=True)})

    def test_distribution_contains_no_pictures(self):
        root = Path(__file__).resolve().parents[1]
        self.assertEqual([p for p in (root / "www").rglob("*") if p.suffix.lower() in {".png", ".jpg", ".svg", ".gif", ".webp"}], [])
