"""Enable the optional panels and HA runtime action without editing YAML."""
from homeassistant import config_entries

DOMAIN = "ha_grafik_visual_studio"


class ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="HA Grafik Visual Studio", data={})
        return self.async_show_form(step_id="user")
