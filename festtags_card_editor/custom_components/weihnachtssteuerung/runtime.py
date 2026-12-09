"""Minute scheduler, persistent pause switches and change-only service calls."""
import asyncio
from datetime import timedelta
import logging

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_change
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .catalog import COUNTRIES, REGIONS, event_dates, country_events, label, observances
from .engine import DEFAULTS, channel_status, next_single_time, parse_time, season, single_due

DOMAIN = "weihnachtssteuerung"
_LOGGER = logging.getLogger(__name__)


class ChristmasRuntime(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        super().__init__(hass, _LOGGER, name=DOMAIN, config_entry=entry)
        self.entry = entry
        self.config = DEFAULTS | entry.data | entry.options
        self.channels = (self.config["channels"] + [{} for _ in range(5)])[:5]
        self.single_controls = (self.config.get("single_controls", []) + [{} for _ in range(4)])[:4]
        # Separate store: the existing five pause flags and their storage format stay untouched.
        self.action_store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.single_actions")
        self.action_runs = {}
        self.store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}")
        self.enabled = {}
        self.desired = {}
        self.errors = {}
        self._unsubs = []
        self._lock = asyncio.Lock()
        self._closed = False
        self.async_set_updated_data({})

    async def async_load(self):
        self.enabled = await self.store.async_load() or {}
        self.action_runs = await self.action_store.async_load() or {}

    def is_configured(self, n):
        return bool(self.channels[n].get("entity_id")) if n < 5 else any(a.get("entity_id") for a in self.single_controls[n - 5].get("actions", []))

    def is_enabled(self, n):
        return self.is_configured(n) and self.enabled.get(str(n), True)

    async def async_enable(self, n, enabled):
        self.enabled[str(n)] = enabled
        await self.store.async_save(self.enabled)
        self.desired.pop(n, None)
        await self._async_tick(None)

    async def async_start(self):
        self._unsubs.append(async_track_time_change(self.hass, self._async_tick, second=0))
        targets = [c["entity_id"] for c in self.channels if c.get("entity_id")]
        if targets:
            self._unsubs.append(async_track_state_change_event(self.hass, targets, self._state_change))
        if self.hass.is_running:
            await self._async_tick(None)
        else:
            self._unsubs.append(self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, self._async_tick))

    @callback
    def _state_change(self, event):
        old = event.data.get("old_state")
        new = event.data.get("new_state")
        if new and new.state not in (STATE_UNKNOWN, STATE_UNAVAILABLE) and (
            old is None or old.state in (STATE_UNKNOWN, STATE_UNAVAILABLE)
        ):
            for n, channel in enumerate(self.channels):
                if channel.get("entity_id") == new.entity_id:
                    self.desired.pop(n, None)
            self.hass.async_create_task(self._async_tick(None))
        else:
            self.async_set_updated_data(self.data)

    async def _async_tick(self, event):
        async with self._lock:
            if self._closed:
                return
            now = dt_util.now()
            for n, channel in enumerate(self.channels):
                if self._closed:
                    break
                if not self.is_enabled(n):
                    continue
                desired, _ = channel_status(self.config, channel, now)
                registered = er.async_get(self.hass).async_get(channel["entity_id"])
                if registered and registered.platform == DOMAIN:
                    self.errors[n] = "Eigenes Steuerungsziel nicht erlaubt / recursive target rejected"
                    continue
                state = self.hass.states.get(channel["entity_id"])
                if state is None or state.state in (STATE_UNKNOWN, STATE_UNAVAILABLE):
                    self.errors[n] = "Entität nicht verfügbar / entity unavailable"
                    self.desired.pop(n, None)
                    continue
                if self.desired.get(n) is desired:
                    continue
                try:
                    domain = channel["entity_id"].split(".")[0]
                    await self.hass.services.async_call(domain, "turn_on" if desired else "turn_off",
                                                       {"entity_id": channel["entity_id"]}, blocking=True)
                except Exception as err:
                    self.errors[n] = str(err)
                    _LOGGER.warning("Christmas channel %s could not switch its configured target: %s", n + 1, err)
                else:
                    self.desired[n] = desired
                    self.errors.pop(n, None)
            await self._async_single_tick(now)
            self.async_set_updated_data({"updated": now.isoformat()})

    def _action_token(self, action, now):
        return {key: action[key] for key in ("entity_id", "action")} | {
            "time": parse_time(action["time"]).isoformat(timespec="minutes"), "date": now.date().isoformat()}

    def _attempted(self, key, action, now):
        token = self._action_token(action, now)
        return all(self.action_runs.get(key, {}).get(k) == v for k, v in token.items())

    async def _async_single_tick(self, now):
        for index, group in enumerate(self.single_controls):
            if not self.is_enabled(index + 5):
                continue
            for slot, action in enumerate(group.get("actions", [])):
                if self._closed:
                    return
                key = f"{index}:{slot}"
                if not single_due(action, now) or self._attempted(key, action, now):
                    continue
                # Claim before sending: reloads, state callbacks and the repeated DST hour cannot resend IR.
                self.action_runs[key] = self._action_token(action, now) | {"status": "attempted"}
                try:
                    await self.action_store.async_save(self.action_runs)
                except Exception:
                    self.action_runs.pop(key, None)
                    self.errors[index + 5] = "Einzelaktion nicht gesichert; nicht gesendet / action not saved; not sent"
                    continue
                self.errors.pop(index + 5, None)
                try:
                    entity_id = action["entity_id"]
                    registered = er.async_get(self.hass).async_get(entity_id)
                    if registered and registered.platform == DOMAIN:
                        raise ValueError("Eigenes Steuerungsziel nicht erlaubt / recursive target rejected")
                    state = self.hass.states.get(entity_id)
                    if state is None or state.state in (STATE_UNKNOWN, STATE_UNAVAILABLE):
                        raise ValueError("Entität nicht verfügbar / entity unavailable")
                    # Always call the selected service, including when HAIR already reports on/off.
                    await self.hass.services.async_call(entity_id.split(".")[0], action["action"],
                                                       {"entity_id": entity_id}, blocking=True)
                except Exception as err:
                    self.action_runs[key].update(status="error", error=str(err))
                    _LOGGER.warning("Single control %s action %s failed: %s", index + 6, slot + 1, err)
                else:
                    self.action_runs[key]["status"] = "sent"
                try:
                    await self.action_store.async_save(self.action_runs)
                except Exception:
                    _LOGGER.warning("Single-action result could not be saved; its prior claim remains")

    def close(self):
        self._closed = True
        for unsubscribe in self._unsubs:
            unsubscribe()
        self._unsubs.clear()

    async def async_stop(self):
        self.close()
        # A reload must wait for an in-flight call and its persisted result before loading the new runtime.
        async with self._lock:
            pass

    @property
    def language(self):
        return self.hass.config.language or "en"

    def names(self, day):
        return [label(key, self.language) for key in observances(day, self.config["country"], self.config["tradition"])]

    def next_holiday(self):
        today = dt_util.now().date()
        keys = country_events(self.config["country"], self.config["tradition"])
        days = [event_dates(y)[k] for y in (today.year, today.year + 1) for k in keys if event_dates(y)[k] > today]
        day = min(days)
        return day, self.names(day)

    def channel_info(self, n):
        if n >= 5:
            return self.single_info(n - 5)
        channel = self.channels[n]
        if not channel.get("entity_id"):
            return {"number": n + 1, "configured": False}
        now = dt_util.now()
        desired, transition = channel_status(self.config, channel, now)
        start, end, active = season(self.config | channel, now.date())
        entity = self.hass.states.get(channel["entity_id"])
        registry = er.async_get(self.hass)
        switch_id = registry.async_get_entity_id("switch", DOMAIN, f"{self.entry.entry_id}_channel_{n}")
        return {"number": n + 1, "configured": True, "name": channel.get("name") or (entity.name if entity else channel["entity_id"]),
                "entity_id": channel["entity_id"], "switch_entity": switch_id,
                "show_status_icon": channel.get("show_status_icon", False),
                "enabled": self.is_enabled(n), "mode": channel["mode"],
                "on_time": channel["on_time"], "off_time": channel["off_time"],
                "start": start.isoformat(), "end": end.isoformat(), "season_active": active,
                "holidays": [label(k, self.language) for k in channel.get("holidays", [])],
                "desired_on": desired, "state": entity.state if entity else STATE_UNAVAILABLE,
                "next_switch": transition.isoformat() if transition and self.is_enabled(n) else None,
                "error": self.errors.get(n)}

    def single_info(self, index):
        n = index + 5
        group, now = self.single_controls[index], dt_util.now()
        registry = er.async_get(self.hass)
        actions = []
        for slot, action in enumerate(group.get("actions", [])):
            if not action.get("entity_id"):
                continue
            entity = self.hass.states.get(action["entity_id"])
            key = f"{index}:{slot}"
            actions.append(action | {"number": slot + 1, "state": entity.state if entity else STATE_UNAVAILABLE,
                "last_run": self.action_runs.get(key),
                "next_switch": next_single_time(action, now, self._attempted(key, action, now)).isoformat() if self.is_enabled(n) else None})
        return {"number": n + 1, "configured": bool(actions), "mode": "single", "actions": actions,
                "name": group.get("name") or f"{'Steuerung' if self.language.startswith('de') else 'Control'} {n+1}",
                "enabled": self.is_enabled(n),
                "switch_entity": registry.async_get_entity_id("switch", DOMAIN, f"{self.entry.entry_id}_channel_{n}"),
                "next_switch": min((a["next_switch"] for a in actions if a["next_switch"]), default=None),
                "error": self.errors.get(n) or "; ".join(a["last_run"].get("error", "") for a in actions if a["last_run"] and a["last_run"].get("error"))}

    def overview(self):
        now = dt_util.now()
        start, end, active = season(self.config, now.date())
        country = COUNTRIES[self.config["country"]]
        lang = 0 if self.language.startswith("de") else 1
        advent = event_dates(now.year)["advent_1"]
        advent_week = min(4, (now.date() - advent).days // 7 + 1) if self.config["tradition"] != "julian" and advent <= now.date() <= event_dates(now.year)["christmas_eve"] else 0
        next_day, next_names = self.next_holiday()
        return {"christmas_control": True, "country": self.config["country"], "country_name": country[1 + lang],
                "region": REGIONS[self.config["region"]][lang], "tradition": self.config["tradition"],
                "names": self.names(now.date()), "season_start": start.isoformat(), "season_end": end.isoformat(),
                "season_active": active, "channels": [self.channel_info(n) for n in range(9)],
                "timezone": self.hass.config.time_zone,
                "event_ids": observances(now.date(), self.config["country"], self.config["tradition"]),
                "next_holiday_names": next_names, "next_holiday_date": next_day.isoformat(),
                "advent_week": advent_week,
                "image_folder": self.config.get("image_folder", "/local/weihnachtssteuerung/bilder"),
                "image_mapping": self.config.get("country_images", {}).get(self.config["country"], {}),
                "image_labels": {key: label(key, self.language) for key in self.config.get("country_images", {}).get(self.config["country"], {})},
                "images_enabled": self.config.get("show_images", False),
                "effects": self.config.get("effects", {}),
                "note": "Fest- und Brauchtumskalender; kein gesetzlicher Feiertagskalender."}
