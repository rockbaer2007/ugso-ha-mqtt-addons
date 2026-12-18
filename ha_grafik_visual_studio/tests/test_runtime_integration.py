"""Exercise the optional HA service with isolated HA boundaries, not a live Core."""
import importlib.util
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, Mock, patch

try:
    import voluptuous
except ImportError:
    voluptuous = None


@unittest.skipUnless(voluptuous, "Optional integration schema test requires voluptuous")
class IntegrationTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.register = Mock()
        self.panels = AsyncMock()
        modules = {name: types.ModuleType(name) for name in [
            "homeassistant", "homeassistant.components", "homeassistant.components.panel_custom",
            "homeassistant.components.frontend", "homeassistant.components.http", "homeassistant.core",
            "homeassistant.helpers", "homeassistant.helpers.service", "homeassistant.exceptions"]}
        class ServiceValidationError(Exception):
            def __init__(self, **kwargs):
                super().__init__(kwargs.get("translation_key"))
        modules["homeassistant.exceptions"].ServiceValidationError = ServiceValidationError
        modules["homeassistant.components.panel_custom"].async_register_panel = self.panels
        modules["homeassistant.components.frontend"].async_remove_panel = Mock()
        modules["homeassistant.components.http"].StaticPathConfig = lambda *args: args
        modules["homeassistant.core"].HomeAssistant = object
        modules["homeassistant.helpers.service"].async_register_admin_service = self.register
        self.modules = patch.dict(sys.modules, modules)
        self.modules.start()
        self.addCleanup(self.modules.stop)
        path = Path(__file__).resolve().parents[1] / "custom_components/ha_grafik_visual_studio/__init__.py"
        spec = importlib.util.spec_from_file_location("runtime_integration_fixture", path)
        self.integration = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.integration)
        self.hass = types.SimpleNamespace(data={}, http=types.SimpleNamespace(async_register_static_paths=AsyncMock()),
            bus=types.SimpleNamespace(async_fire=Mock()), services=types.SimpleNamespace(async_remove=Mock()))

    async def test_native_admin_helper_and_authentic_context_are_preserved(self):
        await self.integration.async_setup(self.hass, {})
        args, kwargs = self.register.call_args
        self.assertEqual(args[1:3], ("ha_grafik_visual_studio", "runtime_command"))
        schema = kwargs["schema"]
        data = schema({"studio_id": "a" * 32, "project_id": "main", "browser_id": "all", "command": "refresh"})
        context = object()
        await args[3](types.SimpleNamespace(data=data, context=context))
        self.hass.bus.async_fire.assert_called_once_with("ugso_grafik_runtime_command", data, context=context)
        self.assertEqual(self.panels.await_count, 2)
        self.assertTrue(all(call.kwargs["module_url"].endswith("panel.js?v=0.1.311") for call in self.panels.call_args_list))
        self.assertTrue(all(call.kwargs["webcomponent_name"] == "ha-grafik-ingress-panel-v0311" for call in self.panels.call_args_list))

    async def test_schema_rejects_actor_urls_unknown_actions_and_unbounded_values(self):
        await self.integration.async_setup(self.hass, {})
        schema = self.register.call_args.kwargs["schema"]
        valid = {"studio_id": "a" * 32, "project_id": "main", "browser_id": "all", "command": "message", "message": "Hello"}
        for extra in [{"user_id": "admin"}, {"command": "switch"}, {"duration": 31}, {"message": "x" * 501}, {"studio_id": "https://example.test"}, {"project_id": "../other"}]:
            with self.subTest(extra=extra), self.assertRaises(Exception):
                schema({**valid, **extra})

    async def test_command_specific_required_fields_fail_before_event(self):
        await self.integration.async_setup(self.hass, {})
        handler = self.register.call_args.args[3]
        for command, reason in [("show_page", "missing_page"), ("message", "missing_message")]:
            with self.assertRaisesRegex(Exception, reason):
                await handler(types.SimpleNamespace(data={"command": command}, context=object()))
        self.hass.bus.async_fire.assert_not_called()

    async def test_yaml_setup_remains_idempotent_and_ui_unload_removes_only_its_service(self):
        await self.integration.async_setup(self.hass, {"ha_grafik_visual_studio": None})
        await self.integration.async_setup_entry(self.hass, object())
        self.assertEqual(self.register.call_count, 1)
        await self.integration.async_unload_entry(self.hass, object())
        self.hass.services.async_remove.assert_not_called()
        self.hass.data["ha_grafik_visual_studio"]["yaml"] = False
        await self.integration.async_unload_entry(self.hass, object())
        self.hass.services.async_remove.assert_called_once_with("ha_grafik_visual_studio", "runtime_command")
        await self.integration.async_setup_entry(self.hass, object())
        self.assertEqual(self.hass.http.async_register_static_paths.await_count, 1)
