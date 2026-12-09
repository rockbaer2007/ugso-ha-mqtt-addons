"""Exercise the actual runtime with isolated HA boundaries and no network."""
import asyncio
from copy import deepcopy
from datetime import datetime, timezone
from importlib import import_module
import sys
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import AsyncMock, patch


def module(name, **values):
    result = ModuleType(name)
    result.__dict__.update(values)
    return result


class Coordinator:
    def __init__(self, hass, *args, **kwargs):
        self.hass = hass

    def async_set_updated_data(self, data):
        self.data = data


class Store:
    data = None
    actions = None

    def __init__(self, *args):
        self.single = str(args[-1]).endswith(".single_actions")

    async def async_load(self):
        return deepcopy(Store.actions if self.single else Store.data)

    async def async_save(self, value):
        if self.single:
            Store.actions = deepcopy(value)
        else:
            Store.data = deepcopy(value)


class RuntimeTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        from custom_components.weihnachtssteuerung.engine import DEFAULTS
        self.now = datetime(2026, 12, 1, 17, tzinfo=timezone.utc)
        self.registry = SimpleNamespace(async_get=lambda entity_id: None)
        modules = {
            "homeassistant": module("homeassistant"),
            "homeassistant.const": module("homeassistant.const", EVENT_HOMEASSISTANT_STARTED="started", STATE_UNAVAILABLE="unavailable", STATE_UNKNOWN="unknown"),
            "homeassistant.core": module("homeassistant.core", callback=lambda fn: fn),
            "homeassistant.helpers": module("homeassistant.helpers"),
            "homeassistant.helpers.entity_registry": module("homeassistant.helpers.entity_registry", async_get=lambda hass: self.registry),
            "homeassistant.helpers.event": module("homeassistant.helpers.event", async_track_state_change_event=lambda *a, **kw: lambda: None, async_track_time_change=lambda *a, **kw: lambda: None),
            "homeassistant.helpers.storage": module("homeassistant.helpers.storage", Store=Store),
            "homeassistant.helpers.update_coordinator": module("homeassistant.helpers.update_coordinator", DataUpdateCoordinator=Coordinator),
            "homeassistant.util": module("homeassistant.util"),
            "homeassistant.util.dt": module("homeassistant.util.dt", now=lambda: self.now),
        }
        self.modules = patch.dict(sys.modules, modules)
        self.modules.start()
        sys.modules.pop("custom_components.weihnachtssteuerung.runtime", None)
        runtime = import_module("custom_components.weihnachtssteuerung.runtime")
        self.state = "off"
        self.hass = SimpleNamespace(
            states=SimpleNamespace(get=lambda entity: SimpleNamespace(state=self.state)),
            services=SimpleNamespace(async_call=AsyncMock()), config=SimpleNamespace(language="de"), is_running=True)
        channel = {"entity_id": "input_boolean.demo", "mode": "period", "on_time": "16:00", "off_time": "23:00", "holidays": []}
        self.entry = SimpleNamespace(entry_id="isolated-test", data=DEFAULTS | {"channels": [channel]}, options={})
        Store.data = None
        Store.actions = None
        self.runtime = runtime.ChristmasRuntime(self.hass, self.entry)
        await self.runtime.async_load()

    async def asyncTearDown(self):
        sys.modules.pop("custom_components.weihnachtssteuerung.runtime", None)
        self.modules.stop()

    async def test_change_only_and_scheduled_off(self):
        await self.runtime._async_tick(None)
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 1)
        self.assertEqual(self.hass.services.async_call.await_args.args[:2], ("input_boolean", "turn_on"))
        self.now = self.now.replace(hour=23)
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 2)
        self.assertEqual(self.hass.services.async_call.await_args.args[:2], ("input_boolean", "turn_off"))

    async def test_pause_is_persistent_and_does_not_touch_target(self):
        await self.runtime.async_enable(0, False)
        self.hass.services.async_call.assert_not_awaited()
        replacement = type(self.runtime)(self.hass, self.entry)
        await replacement.async_load()
        self.assertFalse(replacement.is_enabled(0))
        await replacement.async_enable(0, True)
        self.hass.services.async_call.assert_awaited_once()

    async def test_unavailable_then_recovery_and_service_error_retry(self):
        self.state = "unavailable"
        await self.runtime._async_tick(None)
        self.hass.services.async_call.assert_not_awaited()
        self.assertIn(0, self.runtime.errors)
        self.state = "off"
        self.hass.services.async_call.side_effect = RuntimeError("synthetic failure")
        await self.runtime._async_tick(None)
        self.assertNotIn(0, self.runtime.desired)
        self.hass.services.async_call.side_effect = None
        await self.runtime._async_tick(None)
        self.assertNotIn(0, self.runtime.errors)

    async def test_recursive_target_is_rejected(self):
        self.registry.async_get = lambda entity: SimpleNamespace(platform="weihnachtssteuerung")
        await self.runtime._async_tick(None)
        self.hass.services.async_call.assert_not_awaited()
        self.assertIn(0, self.runtime.errors)

    async def test_five_channels_are_independent(self):
        template = self.runtime.channels[0]
        self.runtime.channels = [template | {"entity_id": f"input_boolean.demo_{n}", "mode": "period" if n % 2 == 0 else "holidays", "holidays": ["christmas"]} for n in range(5)]
        await self.runtime._async_tick(None)
        calls = self.hass.services.async_call.await_args_list
        self.assertEqual(len(calls), 5)
        self.assertEqual([c.args[1] for c in calls], ["turn_on", "turn_off", "turn_on", "turn_off", "turn_on"])
        self.assertEqual(len({c.args[2]["entity_id"] for c in calls}), 5)

    def singles(self, actions=None):
        self.runtime.channels = [{} for _ in range(5)]
        self.runtime.single_controls[0] = {"actions": actions or [{"entity_id": "switch.kerzen_aus", "time": "22:00", "action": "turn_on"}]}
        self.now = self.now.replace(hour=22)
        self.state = "on"

    async def test_daily_ir_sends_while_already_on_and_no_duplicate_tick(self):
        self.singles()
        await self.runtime._async_tick(None)
        await self.runtime._async_tick(None)
        self.hass.services.async_call.assert_awaited_once_with("switch", "turn_on", {"entity_id": "switch.kerzen_aus"}, blocking=True)
        self.now = self.now.replace(day=2)
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 2)

    async def test_unload_waits_for_inflight_action_and_skips_following_slots(self):
        self.singles([{"entity_id": "switch.one", "time": "22:00", "action": "turn_on"},
                      {"entity_id": "switch.two", "time": "22:00", "action": "turn_off"}])
        started, finish = asyncio.Event(), asyncio.Event()
        async def service(*args, **kwargs):
            started.set()
            await finish.wait()
        self.hass.services.async_call.side_effect = service
        tick = asyncio.create_task(self.runtime._async_tick(None))
        await started.wait()
        stop = asyncio.create_task(self.runtime.async_stop())
        await asyncio.sleep(0)
        self.assertFalse(stop.done())
        finish.set()
        await asyncio.gather(tick, stop)
        self.assertEqual(self.hass.services.async_call.await_count, 1)
        self.assertEqual(Store.actions["0:0"]["status"], "sent")
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 1)

    async def test_restart_in_same_minute_does_not_repeat_and_pause_store_survives(self):
        self.singles()
        self.entry.options = {"channels": self.runtime.channels, "single_controls": self.runtime.single_controls}
        await self.runtime._async_tick(None)
        await self.runtime.async_enable(0, False)
        replacement = type(self.runtime)(self.hass, self.entry)
        await replacement.async_load()
        replacement.single_controls[0]["actions"][0]["time"] = "22:00:00"
        await replacement._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 1)
        self.assertEqual(replacement.enabled, {"0": False})

    async def test_two_independent_actions_and_daily_outside_season(self):
        self.singles([{"entity_id": "switch.one", "time": "22:00", "action": "turn_on"},
                      {"entity_id": "light.two", "time": "22:01", "action": "turn_off"}])
        self.now = self.now.replace(month=7)
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 1)
        self.now = self.now.replace(minute=1)
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_args.args[:2], ("light", "turn_off"))

    async def test_no_catchup_or_automatic_reset_and_pause_leaves_target_untouched(self):
        self.singles()
        self.now = self.now.replace(hour=21)
        await self.runtime._async_tick(None)
        self.now = self.now.replace(hour=22)
        await self.runtime.async_enable(5, False)
        self.hass.services.async_call.assert_not_awaited()
        self.now = self.now.replace(minute=1)
        await self.runtime.async_enable(5, True)
        self.hass.services.async_call.assert_not_awaited()

    async def test_service_error_is_recorded_without_blind_ir_retry(self):
        self.singles()
        self.hass.services.async_call.side_effect = RuntimeError("synthetic failure")
        await self.runtime._async_tick(None)
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 1)
        self.assertEqual(Store.actions["0:0"]["status"], "error")

    async def test_unavailable_recursive_and_storage_failure_do_not_send(self):
        self.singles()
        self.state = "unavailable"
        await self.runtime._async_tick(None)
        self.hass.services.async_call.assert_not_awaited()
        self.assertEqual(Store.actions["0:0"]["status"], "error")
        self.now = self.now.replace(day=2)
        self.state = "on"
        self.registry.async_get = lambda entity: SimpleNamespace(platform="weihnachtssteuerung")
        await self.runtime._async_tick(None)
        self.hass.services.async_call.assert_not_awaited()
        self.now = self.now.replace(day=3)
        self.runtime.action_store.async_save = AsyncMock(side_effect=OSError("synthetic storage failure"))
        await self.runtime._async_tick(None)
        self.hass.services.async_call.assert_not_awaited()

    async def test_all_eight_slots_execute_independently_with_existing_five(self):
        action = {"entity_id": "switch.ir", "time": "17:00", "action": "turn_on"}
        self.runtime.single_controls = [{"actions": [action, action | {"action": "turn_off"}]} for _ in range(4)]
        await self.runtime._async_tick(None)
        self.assertEqual(self.hass.services.async_call.await_count, 9)
