"""Register separate Home Assistant sidebar panels for editor and runtime."""

from pathlib import Path

try:
    import probatio as vol
except ImportError:  # Older supported HA installations.
    import voluptuous as vol
from homeassistant.components import panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.exceptions import ServiceValidationError

DOMAIN = "ha_grafik_visual_studio"
URL_BASE = f"/api/{DOMAIN}"
PANEL_JS = Path(__file__).parent / "www" / "panel.js"
CONFIG_SCHEMA = vol.Schema(
    {DOMAIN: vol.Any(None, vol.Schema({}))},
    extra=vol.ALLOW_EXTRA,
)


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Register the panel module and both sidebar entries."""
    if DOMAIN in hass.data:
        return True
    async def runtime_command(call):
        # Preserve HA's authentic context; never accept an actor in user data.
        if call.data["command"] == "show_page" and not call.data.get("page_id"):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="missing_page")
        if call.data["command"] == "message" and not call.data.get("message"):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="missing_message")
        hass.bus.async_fire("ugso_grafik_runtime_command", dict(call.data), context=call.context)

    async_register_admin_service(hass, DOMAIN, "runtime_command", runtime_command,
        schema=vol.Schema({
            vol.Required("studio_id"): vol.All(str, vol.Match(r"^[a-f0-9]{32}$")),
            vol.Required("project_id"): vol.All(str, vol.Match(r"^[a-z0-9][a-z0-9-]{0,63}$")),
            vol.Required("browser_id"): vol.All(str, vol.Match(r"^[a-zA-Z0-9_-]{1,128}$")),
            vol.Required("command"): vol.In(["show_page", "refresh", "reload", "message"]),
            vol.Optional("page_id"): vol.All(str, vol.Length(min=1, max=128)),
            vol.Optional("message"): vol.All(str, vol.Length(min=1, max=500)),
            vol.Optional("duration", default=5): vol.All(int, vol.Range(min=3, max=30)),
        }))
    if not hass.data.get(DOMAIN + "_static"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(URL_BASE, str(PANEL_JS.parent), False)]
        )
        hass.data[DOMAIN + "_static"] = True

    for name, title, icon, path in (
        ("ha-grafik-editor", "HA Grafik Editor", "mdi:vector-square-edit", "/editor"),
        ("ha-grafik-runtime", "HA Grafik Runtime", "mdi:monitor-dashboard", "/runtime"),
    ):
        await panel_custom.async_register_panel(
            hass,
            webcomponent_name="ha-grafik-ingress-panel-v0311",
            frontend_url_path=name,
            module_url=f"{URL_BASE}/panel.js?v=0.1.311",
            sidebar_title=title,
            sidebar_icon=icon,
            require_admin=True,
            config={"addon_suffix": "_ha_grafik_visual_studio", "path": path},
        )

    hass.data[DOMAIN] = {"yaml": DOMAIN in config}
    return True


async def async_setup_entry(hass: HomeAssistant, entry) -> bool:
    """UI setup uses the same server-owned service and existing panels."""
    return await async_setup(hass, {})


async def async_unload_entry(hass: HomeAssistant, entry) -> bool:
    if not hass.data.get(DOMAIN, {}).get("yaml"):
        hass.services.async_remove(DOMAIN, "runtime_command")
        from homeassistant.components import frontend
        frontend.async_remove_panel(hass, "ha-grafik-editor")
        frontend.async_remove_panel(hass, "ha-grafik-runtime")
        hass.data.pop(DOMAIN, None)
    return True
