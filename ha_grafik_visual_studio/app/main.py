"""Minimal local web shell for HA Grafik Visual Studio."""

import json
import logging
import math
import os
import re
from datetime import datetime, timedelta
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlparse
from uuid import uuid4
from threading import Lock, BoundedSemaphore

from widget_packages import MAX_ZIP_BYTES, list_packages, read_package_zip, validate_additive_update
from technic_cover import cover_position_command, cover_entry_writable
from device_actions import device_command
from input_widgets import input_target, input_command, INPUT_ATTRIBUTES
from widget_actions import action_command, action_catalog
from technic_light import light_request, dimmer_commands
from universal_color import universal_color_command
from climate_controls import climate_command
from technic_temperature import temperature_request, temperature_command, history_plan, history_series
from material_history import material_history_plan, material_history_data
from material_actions import material_action
from energy_history import energy_history_plan, energy_history_data
from energy_statistics import energy_statistics_plan, energy_statistics_catalog, energy_statistics_data
from tool_packages import list_tool_packages, read_tool_package_zip
from package_catalog import catalog_packages, package_download
from color_favorites import favorites, is_admin
from meteored import meteored_document
from landlord_notification import notification_command
from project_library import ProjectLibrary, Conflict, revision, MAX_ARCHIVE, LOCK as PROJECT_LOCK
from ha_session import SharedHA, HAUnavailable
from entity_usage import find_usage
from page_sources import COMMANDS as PAGE_SOURCE_COMMANDS, source_catalog
from access_rights import Access, Denied, ACTION_PATHS, READ_POSTS, entity_references
import access_rights
from runtime_control import RuntimeControl, EVENT as RUNTIME_EVENT

LOG = logging.getLogger("ha-grafik-visual-studio")
APP_VERSION = "0.1.323"
PORT = int(os.environ.get("HA_GRAFIK_INGRESS_PORT", "8098"))
DATA_DIR = Path(os.environ.get("HA_GRAFIK_DATA", "/data"))
APP_DIR = Path(__file__).resolve().parent
WEB_DIR = APP_DIR / "web"
if not WEB_DIR.is_dir():
    WEB_DIR = APP_DIR.parent / "web"
PROJECT_FILE = DATA_DIR / "project.json"
PROJECTS_DIR = DATA_DIR / "projects"
WIDGET_PACKAGES_DIR = DATA_DIR / "widget_packages"
WIDGET_PACKAGE_LOCK = Lock()
TOOL_PACKAGES_DIR = DATA_DIR / "tool_packages"
TOOL_PACKAGE_LOCK = Lock()
WWW_CANDIDATES = (
    Path("/homeassistant/www/studio"),
    Path("/homeassistant_config/www/studio"),
    Path("/config/www/studio"),
)
if os.environ.get("HA_GRAFIK_WWW_DIR"):
    WWW_DIR = Path(os.environ["HA_GRAFIK_WWW_DIR"])
else:
    WWW_DIR = next((candidate for candidate in WWW_CANDIDATES if candidate.parent.parent.is_dir()), WWW_CANDIDATES[0])
MAX_BODY = 1_000_000
MAX_OBJECT_BYTES = 20_000_000
DEFAULT_PROJECT_ID = "main"
HOME_ASSISTANT_WS_URL = "ws://supervisor/core/websocket"
ENTITY_ID_PATTERN = re.compile(r"^[a-z][a-z0-9_]*\.[a-z0-9_]+$")

DEFAULT_PROJECT = {
    "schemaVersion": 2,
    "name": "Mein Zuhause",
    "currentPageId": "page-1",
    "pages": [{
        "id": "page-1",
        "name": "main",
        "visible": True,
        "page": {"preset": "desktop", "width": 1920, "height": 1080, "background": "#202124", "backgroundMode": "tile"},
        "widgets": [],
    }],
}


HomeAssistantAPIError = HAUnavailable
HA_SESSION = SharedHA(event_handlers={RUNTIME_EVENT: lambda event: RUNTIME_CONTROL.receive(event)})
HA_WATCHERS = BoundedSemaphore(64)


def project_widgets(project):
    """Walk project widgets including owned tab surfaces."""
    pending = list(project.get("widgets", []))
    for page in project.get("pages", []):
        pending.extend(page.get("widgets", []))
    while pending:
        widget = pending.pop()
        if not isinstance(widget, dict):
            continue
        yield widget
        for surface in widget.get("tabSurfaces", []) or []:
            if isinstance(surface, dict):
                pending.extend(surface.get("widgets", []))


def home_assistant_commands(commands, selected=None):
    """Use the shared authenticated session; cached get_states, no action retries."""
    return HA_SESSION.commands(commands) if selected is None else HA_SESSION.commands(commands, selected=selected)


def remote_project(ident):
    if not isinstance(ident, str) or not access_rights.ID.fullmatch(ident):
        return None
    path = PROJECTS_DIR / (ident + ".json")
    if not path.exists() and ident == DEFAULT_PROJECT_ID:
        path = PROJECT_FILE
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


RUNTIME_CONTROL = RuntimeControl(DATA_DIR / "runtime-control.json", home_assistant_commands,
    remote_project, lambda: access_rights.load(DATA_DIR / "access-rights.json"), lambda: HA_SESSION.ready,
    generation=lambda: HA_SESSION.connections)


def load_calendar_events(entity_ids, start, end):
    """Read complete events for a bounded range, without exposing auth/context data."""
    if not entity_ids or len(entity_ids) > 20 or any(not re.fullmatch(r"calendar\.[a-z0-9_]+", entity) for entity in entity_ids):
        raise ValueError("Ungültige Kalenderauswahl.")
    try:
        first, last = (datetime.fromisoformat(value.replace("Z", "+00:00")) for value in (start, end))
        if first.utcoffset() is None or last.utcoffset() is None or not timedelta(0) < last - first <= timedelta(days=400):
            raise ValueError()
    except (ValueError, TypeError, AttributeError) as error:
        raise ValueError("Ungültiger Kalenderzeitraum (maximal 400 Tage, mit Zeitzone).") from error
    ids = list(dict.fromkeys(entity_ids))
    result = home_assistant_commands([{
        "type": "call_service", "domain": "calendar", "service": "get_events",
        "target": {"entity_id": ids}, "service_data": {"start_date_time": start, "end_date_time": end},
        "return_response": True,
    }])[0]
    response = result.get("response") if isinstance(result, dict) else None
    if not isinstance(response, dict):
        raise HomeAssistantAPIError("Home Assistant hat keine Kalenderdaten geliefert.")
    calendars = {}
    for entity in ids:
        source = response.get(entity)
        entries = source.get("events") if isinstance(source, dict) else None
        if not isinstance(entries, list):
            raise HomeAssistantAPIError(f"Keine Terminliste für {entity} verfügbar.")
        calendars[entity] = [{key: value for key, value in item.items() if key in ("summary", "start", "end", "location", "description") and isinstance(value, str)} for item in entries if isinstance(item, dict)]
    return calendars


def load_weather_forecasts(entity_ids, forecast_type):
    """Read bounded forecast response data through the fixed HA weather service."""
    if forecast_type not in {"daily", "hourly"} or not entity_ids or len(entity_ids) > 10 or any(not re.fullmatch(r"weather\.[a-z0-9_]+", entity) for entity in entity_ids):
        raise ValueError("Ungültige Wetterauswahl oder Vorhersageart.")
    ids = list(dict.fromkeys(entity_ids))
    result = home_assistant_commands([{"type": "call_service", "domain": "weather", "service": "get_forecasts", "target": {"entity_id": ids}, "service_data": {"type": forecast_type}, "return_response": True}])[0]
    response = result.get("response") if isinstance(result, dict) else None
    if not isinstance(response, dict):
        raise HomeAssistantAPIError("Home Assistant hat keine Wettervorhersage geliefert.")
    forecasts = {}
    for entity in ids:
        source = response.get(entity)
        rows = source.get("forecast") if isinstance(source, dict) else None
        if not isinstance(rows, list):
            raise HomeAssistantAPIError("Die gewählte Wetterentität unterstützt diese Vorhersage nicht.")
        forecasts[entity] = [{key: value for key, value in row.items() if key in {"datetime", "condition", "temperature", "templow", "precipitation", "precipitation_probability", "cloud_coverage"} and ((isinstance(value, str) and len(value) <= 300) or (isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)))} for row in rows[:288] if isinstance(row, dict)]
    return forecasts


def load_home_assistant_dashboards():
    """Expose only dashboard titles and paths, never panel configuration or tokens."""
    panels = home_assistant_commands(["get_panels"])[0]
    if not isinstance(panels, dict):
        raise HomeAssistantAPIError("Ungültige Home-Assistant-Dashboardantwort.")
    return {"dashboards": [
        {"title": panel.get("title") if isinstance(panel.get("title"), str) and panel["title"] else path, "path": "/" + path}
        for path, panel in panels.items()
        if isinstance(panel, dict) and panel.get("component_name") == "lovelace"
        and re.fullmatch(r"[a-zA-Z0-9_-]+", path)
    ]}


def load_home_assistant_entities():
    """Read entity registry, device registry, and current states via Supervisor."""
    entity_entries, device_entries, state_entries = home_assistant_commands(
        ["config/entity_registry/list", "config/device_registry/list", "get_states"]
    )
    entities = [
        {key: entry[key] for key in ("entity_id", "name", "name_by_user", "original_name", "device_id", "disabled_by") if key in entry}
        for entry in entity_entries if isinstance(entry, dict)
    ]
    devices = [
        {key: entry[key] for key in ("id", "name", "name_by_user", "model", "manufacturer") if key in entry}
        for entry in device_entries if isinstance(entry, dict)
    ]
    states = [
        {"entity_id": entry["entity_id"], "state": entry.get("state"),
         "attributes": {"friendly_name": entry.get("attributes", {}).get("friendly_name")}}
        for entry in state_entries if isinstance(entry, dict) and "entity_id" in entry
    ]
    return {"entities": entities, "devices": devices, "states": states}


def load_home_assistant_states(entity_ids, selected_attributes=None):
    """Read only the requested states without fetching the registries."""
    requested = set(entity_ids)
    selection = {entity:(selected_attributes or {}).get(entity, []) for entity in requested}
    (state_entries,) = home_assistant_commands(["get_states"], selected=selection)
    result = []
    for entry in (state_entries or []):
        if not isinstance(entry, dict) or entry.get("entity_id") not in requested:
            continue
        state = {key: entry.get(key) for key in ("entity_id", "state", "last_changed", "last_updated")}
        names = (selected_attributes or {}).get(entry["entity_id"], [])
        attributes = entry.get("attributes") or {}
        if names and isinstance(attributes, dict):
            state["attributes"] = {name: attributes[name] for name in names if name in attributes}
        result.append(state)
    return result


def selected_state_attributes(entity_ids, values):
    if len(values) > 100:
        raise ValueError("Ungültige Attributauswahl.")
    selected = {}
    for value in values:
        entity_id, separator, name = value.partition("|")
        if not separator or entity_id not in entity_ids or not name or len(name) > 128 or any(ord(char) < 32 for char in name):
            raise ValueError("Ungültige Attributauswahl.")
        selected.setdefault(entity_id, set()).add(name)
    return selected


def set_home_assistant_switch(entity_id, enabled):
    """Control one explicitly selected switch-like entity, never arbitrary services."""
    if not isinstance(entity_id, str) or not ENTITY_ID_PATTERN.fullmatch(entity_id) or entity_id.split(".", 1)[0] not in {"switch", "light", "input_boolean"}:
        raise ValueError("Diese Entität unterstützt die Schaltersteuerung nicht.")
    if not isinstance(enabled, bool):
        raise ValueError("Ungültiger Schaltzustand.")
    domain = entity_id.split(".", 1)[0]
    home_assistant_commands([{
        "type": "call_service", "domain": domain,
        "service": "turn_on" if enabled else "turn_off",
        "target": {"entity_id": entity_id},
    }])


def set_home_assistant_helper_value(entity_id, value):
    """Write only to an explicitly selected numeric or text helper."""
    if not isinstance(entity_id, str) or not ENTITY_ID_PATTERN.fullmatch(entity_id):
        raise ValueError("Ungültige Home-Assistant-Entität.")
    domain = entity_id.split(".", 1)[0]
    if domain == "input_number":
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
            raise ValueError("Der Zahlenhelfer benötigt einen endlichen Zahlenwert.")
    elif domain == "input_text":
        if not isinstance(value, str) or len(value) > 255:
            raise ValueError("Der Texthelfer benötigt höchstens 255 Zeichen.")
    else:
        raise ValueError("Nur input_number und input_text können hier beschrieben werden.")
    home_assistant_commands([{
        "type": "call_service", "domain": domain, "service": "set_value",
        "target": {"entity_id": entity_id}, "service_data": {"value": value},
    }])


def set_industrial_value(entity_id, value):
    """Write an explicitly configured Industrial numeric output."""
    if not isinstance(entity_id, str) or not re.fullmatch(r"(?:number|input_number)\.[a-z0-9_]+", entity_id):
        raise ValueError("Industrie-Ausgang benötigt eine number/input_number-Entität.")
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError("Industrie-Ausgang benötigt einen endlichen Zahlenwert.")
    home_assistant_commands([{"type": "call_service", "domain": entity_id.split(".", 1)[0], "service": "set_value", "target": {"entity_id": entity_id}, "service_data": {"value": value}}])


def set_home_assistant_select_option(entity_id, value):
    """Select only an existing option of an explicitly chosen HA select."""
    if not isinstance(entity_id, str) or not re.fullmatch(r"(?:select|input_select)\.[a-z0-9_]+", entity_id):
        raise ValueError("Diese Entität unterstützt keine Optionsauswahl.")
    if not isinstance(value, str) or len(value) > 1024:
        raise ValueError("Ungültige Auswahloption.")
    states = load_home_assistant_states([entity_id], {entity_id: {"options"}})
    entry = next((item for item in states if item["entity_id"] == entity_id), None)
    options = entry.get("attributes", {}).get("options") if entry else None
    if not entry or entry.get("state") in {"unknown", "unavailable"} or not isinstance(options, list) or value not in options:
        raise ValueError("Die Option ist für diese Entität nicht verfügbar.")
    home_assistant_commands([{
        "type": "call_service", "domain": entity_id.split(".", 1)[0], "service": "select_option",
        "target": {"entity_id": entity_id}, "service_data": {"option": value},
    }])


MIME_TYPES = {".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml"}
FILE_MIME_TYPES = {
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".gif": "image/gif", ".bmp": "image/bmp", ".ico": "image/x-icon",
    ".json": "application/json", ".js": "text/javascript", ".css": "text/css", ".xml": "application/xml", ".yaml": "text/yaml", ".yml": "text/yaml",
    ".txt": "text/plain", ".md": "text/markdown", ".csv": "text/csv", ".log": "text/plain",
    ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".flac": "audio/flac",
    ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".mkv": "video/x-matroska",
}
PROJECT_ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")


def access_checked(method):
    """One gate for every API verb, including future routes (deny by default)."""
    def checked(self):
        try:
            if self.authorize_request():
                method(self)
        except Denied as error:
            self.close_connection = True
            self.send_json(HTTPStatus.FORBIDDEN, {"error": str(error), "code": "access_denied"})
        except (OSError, ValueError, TypeError, KeyError, HomeAssistantAPIError):
            self.close_connection = True
            self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Access verification unavailable", "code": "access_unavailable"})
    return checked


class Handler(BaseHTTPRequestHandler):
    server_version = f"HAGrafikVisualStudio/{APP_VERSION}"

    def access_user(self):
        peer, user_id = self.client_address[0], self.headers.get("X-Remote-User-Id")
        if peer != "172.30.32.2" or not user_id:
            return None
        return access_rights.identity(peer, user_id, home_assistant_commands(["config/auth/list"])[0])

    def authorize_request(self):
        if hasattr(self, "_access_body"):
            del self._access_body
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/")
        if not path.startswith("/api/"):
            return True
        query = parse_qs(parsed.query)
        self.access = Access(access_rights.load(PROJECTS_DIR.parent / "access-rights.json"), None)
        if path.startswith(("/api/access/", "/api/runtime-control")) or self.access.policy["enabled"]:
            try:
                self.access = Access(self.access.policy, self.access_user())
            except HomeAssistantAPIError:
                if self.access.policy["enabled"] or path != "/api/access/session":
                    raise
        if path.startswith("/api/runtime-control"):
            return self.runtime_control_request(path)
        if path == "/api/access/session" and self.command == "GET":
            ident = query.get("project", [self.headers.get("X-Studio-Project", DEFAULT_PROJECT_ID)])[0]
            project = self.read_project(ident) or {}
            self.send_json(200, {"enabled": self.access.policy["enabled"], "admin": access_rights.administrator(self.access.user),
                "editor": self.access.whole_editor(ident, project), "projectRole": self.access.grant(ident)[0],
                "pages": {p["id"]: self.access.grant(ident, p["id"])[0] for p in project.get("pages", []) if self.access.grant(ident, p["id"])[0] > 0}})
            return False
        if path == "/api/access/policy":
            if not access_rights.administrator(self.access.user):
                raise Denied("HA administrator and trusted Ingress required")
            if self.command == "GET":
                users = home_assistant_commands(["config/auth/list"])[0]
                self.send_json(200, {"policy": self.access.policy, "revision": access_rights.digest(self.access.policy),
                    "users": [{"id": u["id"], "name": u.get("name", u["id"]), "groups": u.get("group_ids", [])} for u in users if u.get("is_active")]})
            elif self.command == "PUT":
                request = self.read_request_json()
                if request is not None:
                    try:
                        version = access_rights.save(PROJECTS_DIR.parent / "access-rights.json", request.get("policy"), request.get("revision"))
                        self.send_json(200, {"revision": version})
                    except ValueError as error:
                        self.send_json(409, {"error": str(error)})
            else:
                raise Denied("Unsupported policy operation")
            return False
        if self.access.unrestricted:
            return True
        if not self.access.user:
            raise Denied("Active HA user and trusted Ingress required")
        ident = query.get("project", [self.headers.get("X-Studio-Project", DEFAULT_PROJECT_ID)])[0]
        page_id = self.headers.get("X-Studio-Page", "")
        if path == "/api/projects" and self.command == "GET":
            self.send_json(200, [p for p in self.list_projects() if self.access.grant(p["id"])[0] >= 1 and any(self.access.grant(p["id"], page.get("id", ""))[0] >= 1 for page in (self.read_project(p["id"]) or {}).get("pages", []))])
            return False
        self.access.require(ident)
        project = self.read_project(ident)
        if project is None:
            raise Denied("Project unavailable")
        if path == "/api/project" and self.command == "GET":
            visible = self.access.project_view(ident, project)
            self.send_bytes(200, json.dumps(visible, ensure_ascii=False).encode(), "application/json; charset=utf-8", {"X-Project-Revision": revision(project)})
            return False
        if path == "/api/project" and self.command == "PUT":
            # The save path rechecks permissions under the same project lock as the write.
            return True
        if path == "/api/project-library":
            if query.get("action", ["state"])[0] not in {"state", "history", "version", "export", "restore"} or not self.access.whole_editor(ident, project):
                raise Denied("Project library requires editor access to every page")
            if query.get("action", ["state"])[0] in {"history", "version", "restore"}:
                with PROJECT_LOCK:
                    if any(not self.access.whole_editor(ident, item["project"]) for item in self.library().versions(ident)):
                        raise Denied("Historical page permissions prevent access to these versions")
            return True
        if self.command == "GET" and path in {"/api/ha-status", "/api/viewer", "/api/widget-packages", "/api/tool-packages"}:
            return True
        if self.command == "GET" and path == "/api/entities":
            allowed = entity_references(self.access.project_view(ident, project).get("pages", []))
            data = load_home_assistant_entities()
            data["entities"] = [entry for entry in data["entities"] if entry.get("entity_id") in allowed]
            devices = {entry.get("device_id") for entry in data["entities"]}
            data["devices"] = [entry for entry in data["devices"] if entry.get("id") in devices]
            data["states"] = [entry for entry in data["states"] if entry.get("entity_id") in allowed]
            self.send_json(200, data)
            return False
        if self.command == "GET" and path == "/api/action-targets":
            allowed = entity_references(self.access.project_view(ident, project).get("pages", []))
            entries, services = home_assistant_commands(["get_states", "get_services"])
            self.send_json(200, action_catalog([entry for entry in entries if entry.get("entity_id") in allowed][:5000], services))
            return False
        if self.command == "GET" and path in {"/api/states", "/api/source-attributes", "/api/calendar-events", "/api/weather-forecasts"}:
            visible = self.access.project_view(ident, project)
            requested = set(query.get("entity_id", []))
            if not requested or not requested <= entity_references(visible.get("pages", [])):
                raise Denied("Entity is not assigned to an accessible page")
            return True
        if self.command == "POST" and path in READ_POSTS:
            body = self.read_request_json()
            if body is None:
                return False
            self._access_body = body
            if body.get("catalog"):
                raise Denied("Statistics catalogue requires an administrator")
            requested = entity_references(body)
            if not requested and path != "/api/ha-updates" or not requested <= entity_references(self.access.project_view(ident, project).get("pages", [])):
                raise Denied("Source is not assigned to an accessible page")
            return True
        if self.command == "POST" and path in ACTION_PATHS:
            self.access.require(ident, page_id, 2)
            page = next((p for p in project.get("pages", []) if p.get("id") == page_id), None)
            if page is None:
                raise Denied("Saved page context required")
            body = self.read_request_json()
            if body is None:
                return False
            self._access_body = body
            targets = entity_references({key: body.get(key) for key in ("entity_id", "entityId", "power_entity", "brightness_entity")})
            if not targets or not targets <= self.access.grant(ident, page_id)[1] or not targets <= entity_references(page):
                raise Denied("Action target not permitted on this page")
            if path == "/api/widget-action":
                configured = [action for widget in project_widgets({"pages": [page]}) if widget.get("haActionEnabled") and not widget.get("readOnly") and widget.get("interaction") != "read-only" for action in (widget.get("haActions") or {}).values() if isinstance(action, dict)]
                candidate = {k: v for k, v in body.items() if k != "confirmed"}
                if candidate not in configured:
                    raise Denied("Only unchanged, saved widget actions may be executed")
            return True
        # Global files, packages, creation/deletion, discovery and usage search are admin-only.
        raise Denied("This operation requires a HA administrator")

    def log_message(self, fmt, *args):
        LOG.info("%s - %s", self.address_string(), fmt % args)

    def runtime_control_request(self, path):
        if not self.access.user:
            raise Denied("Active HA user and trusted Ingress required")
        operation = path.removeprefix("/api/runtime-control").strip("/")
        try:
            if not operation:
                if not access_rights.administrator(self.access.user):
                    raise Denied("HA administrator required")
                if self.command == "GET":
                    value = RUNTIME_CONTROL.overview()
                elif self.command == "PUT":
                    data = self.read_request_json()
                    if data is None:
                        return False
                    value = RUNTIME_CONTROL.enable(data.get("enabled"), data.get("revision"))
                else:
                    raise Denied("Unsupported runtime operation")
            elif operation == "session" and self.command == "GET":
                ident = self.headers.get("X-Studio-Project", DEFAULT_PROJECT_ID)
                page = self.headers.get("X-Studio-Page", "")
                if not RUNTIME_CONTROL.allowed(self.access.user, ident, page):
                    raise Denied("Runtime view unavailable")
                value = RUNTIME_CONTROL.config()
            elif operation in {"register", "poll", "ack", "unregister"} and self.command == "POST":
                data = self.read_request_json()
                if data is None:
                    return False
                if operation == "register":
                    value = RUNTIME_CONTROL.register(self.access.user, data)
                else:
                    value = RUNTIME_CONTROL.request(self.access.user, operation, data)
            else:
                raise Denied("Unsupported runtime operation")
            self.send_json(200, value)
        except ValueError as error:
            self.send_json(409, {"error": str(error)})
        return False

    def send_bytes(self, status, body, content_type, headers=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status, value):
        self.send_bytes(status, json.dumps(value, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    @classmethod
    def library(cls):
        return ProjectLibrary(PROJECTS_DIR.parent, WWW_DIR, cls.valid_project)

    def project_library_request(self, write=False):
        query = parse_qs(urlparse(self.path).query)
        action = query.get("action", ["state"])[0]
        project_id = query.get("project", [DEFAULT_PROJECT_ID])[0]
        library = self.library()
        try:
            self.ensure_projects()
            if not write:
                with PROJECT_LOCK:
                    project = library.read(project_id)
                    if action == "state":
                        if project is None:
                            raise ValueError("Project not found")
                        self.send_json(HTTPStatus.OK, {"project": project, "revision": revision(project)})
                    elif action == "history":
                        rows = [{key: value for key, value in item.items() if key != "project"} for item in library.versions(project_id)]
                        self.send_json(HTTPStatus.OK, {"versions": rows, "revision": revision(project), "retention": 30})
                    elif action == "version":
                        item = library.get_version(project_id, query.get("version", [""])[0])
                        if item is None:
                            raise ValueError("Version not found")
                        self.send_json(HTTPStatus.OK, item)
                    elif action == "deleted":
                        rows = []
                        for folder in library.history.glob("*"):
                            if folder.is_dir() and self.valid_project_id(folder.name) and library.read(folder.name) is None:
                                versions = library.versions(folder.name)
                                if versions:
                                    rows.append({"id": folder.name, "name": versions[0]["project"].get("name", folder.name)})
                        self.send_json(HTTPStatus.OK, {"projects": rows})
                    elif action == "export":
                        body = library.export(project_id, list_packages(WIDGET_PACKAGES_DIR), query.get("media", ["1"])[0] != "0")
                        self.send_bytes(HTTPStatus.OK, body, "application/zip", {"Content-Disposition": f'attachment; filename="{project_id}.gvsp.zip"'})
                    else:
                        raise ValueError("Unknown action")
                return
            if action == "preview":
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= MAX_ARCHIVE:
                    raise ValueError("Archive must not exceed 50 MB")
                body = self.rfile.read(length)
                inspected = library.inspect(body, list_packages(WIDGET_PACKAGES_DIR))
                token = uuid4().hex
                folder = DATA_DIR / "project_imports"
                folder.mkdir(parents=True, exist_ok=True)
                previews = sorted(folder.glob("*.zip"), key=lambda path: path.stat().st_mtime)
                for path in previews[:-9]:
                    path.unlink()
                (folder / (token + ".zip")).write_bytes(body)
                self.send_json(HTTPStatus.OK, {"token": token, "name": inspected["project"].get("name", "Import"), "types": sorted({widget.get("type", "") for widget in project_widgets(inspected["project"])}), "entities": inspected["entities"], "packages": inspected["packages"], "resources": len(inspected["resources"]), "missingResources": inspected["missingResources"], "sha256": inspected["sha256"]})
                return
            if self.headers.get('Content-Type', '').split(';', 1)[0].strip().lower() != 'application/json':
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {'error': 'JSON request required'})
                return
            request = self.read_request_json()
            if request is None:
                return
            if action == "export":
                body = library.export(project_id, list_packages(WIDGET_PACKAGES_DIR), request.get("includeMedia", True) is True, request.get("project"))
                self.send_bytes(HTTPStatus.OK, body, "application/zip")
            elif action == "import":
                token = request.get("token", "")
                if not re.fullmatch(r"[a-f0-9]{32}", token):
                    raise ValueError("Invalid preview token")
                path = DATA_DIR / "project_imports" / (token + ".zip")
                inspected = library.inspect(path.read_bytes(), list_packages(WIDGET_PACKAGES_DIR))
                if request.get("sha256") != inspected["sha256"]:
                    raise Conflict("Preview changed")
                with WIDGET_PACKAGE_LOCK, PROJECT_LOCK:
                    inspected = library.inspect(path.read_bytes(), list_packages(WIDGET_PACKAGES_DIR))
                    result = library.import_copy(inspected, request.get("name"), request.get("mapping", {}), request.get("acknowledgeMissing") is True, request.get("installPackages") is True)
                path.unlink(missing_ok=True)
                self.send_json(HTTPStatus.CREATED, result)
            elif action == "restore":
                item = library.get_version(project_id, request.get("version"))
                if item is None or "revision" not in request:
                    raise ValueError("Version and current revision are required")
                result = library.save(project_id, item["project"], request["revision"], "restore")
                self.send_json(HTTPStatus.OK, {"revision": result})
            else:
                raise ValueError("Unknown action")
        except Conflict as error:
            self.send_json(HTTPStatus.CONFLICT, {"error": str(error)})
        except (ValueError, OSError) as error:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})

    def color_favorites_request(self, write=False):
        try:
            user_id = self.headers.get("X-Remote-User-Id")
            if self.client_address[0] != "172.30.32.2" or not user_id:
                self.send_json(HTTPStatus.FORBIDDEN, {"error": "Gemeinsame Favoriten benötigen einen HA-Admin und einen aktuellen Ingress-Aufruf."})
                return
            users = home_assistant_commands(["config/auth/list"])[0]
            if not is_admin(self.client_address[0], user_id, users):
                self.send_json(HTTPStatus.FORBIDDEN, {"error": "Favoriten sind nur für HA-Admins verfügbar."})
                return
            request = self.read_request_json() if write else None
            if write and request is None:
                return
            self.send_json(HTTPStatus.OK, {"favorites": favorites(DATA_DIR / "color-favorites.json", request)})
        except HomeAssistantAPIError:
            self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "HA-Adminprüfung momentan nicht verfügbar."})
        except ValueError:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültige Favoritendaten."})
        except OSError:
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Favoriten konnten nicht gespeichert werden."})

    @access_checked
    def do_GET(self):
        if urlparse(self.path).path == "/api/project-library":
            self.project_library_request()
            return
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        query = parse_qs(parsed.query)
        if path == "/api/color-favorites":
            self.color_favorites_request()
            return
        if path == "/health":
            self.send_json(HTTPStatus.OK, {"status": "ok", "app": "ha_grafik_visual_studio", "version": APP_VERSION})
            return
        if path == '/api/action-targets':
            try:
                entries, services = home_assistant_commands(['get_states', 'get_services'])
                self.send_json(HTTPStatus.OK, action_catalog((entries or [])[:5000], services or {}))
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {'error': 'HA actions unavailable'})
            return
        if path == "/api/viewer":
            groups = []
            user_id = self.headers.get("X-Remote-User-Id")
            if self.client_address[0] == "172.30.32.2" and user_id:
                try:
                    users = home_assistant_commands(["config/auth/list"])[0]
                    user = next((user for user in users if user.get("id") == user_id and user.get("is_active")), None)
                    if user:
                        groups = user.get("group_ids", [])
                except HomeAssistantAPIError:
                    pass  # Unknown viewer is never granted group visibility.
            self.send_json(HTTPStatus.OK, {"groups": groups})
            return
        if path == "/meteored-frame":
            try:
                body = meteored_document(query.get("widget_id", [""])[0])
                self.send_bytes(HTTPStatus.OK, body, "text/html; charset=utf-8", {"Content-Security-Policy": "sandbox allow-scripts"})
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            return
        if path == "/api/page-sources":
            try:
                self.send_json(HTTPStatus.OK, source_catalog(home_assistant_commands(PAGE_SOURCE_COMMANDS)))
            except (HomeAssistantAPIError, ValueError):
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Page source metadata unavailable"})
            return
        if path == "/api/entities":
            try:
                self.send_json(HTTPStatus.OK, load_home_assistant_entities())
            except HomeAssistantAPIError as error:
                LOG.warning("Home-Assistant-Entitäten konnten nicht geladen werden: %s", error)
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
            return
        if path == "/api/entity-usage":
            try:
                with PROJECT_LOCK:
                    result = find_usage(PROJECTS_DIR, query.get("entity_id", [""])[0], int(query.get("offset", ["0"])[0]), int(query.get("limit", ["100"])[0]))
                self.send_json(HTTPStatus.OK, result)
            except ValueError:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error":"Invalid entity search"})
            return
        if path == "/api/ha-status":
            self.send_json(HTTPStatus.OK, HA_SESSION.updates(0, [], timeout=0))
            return
        if path == "/api/dashboards":
            try:
                self.send_json(HTTPStatus.OK, load_home_assistant_dashboards())
            except HomeAssistantAPIError as error:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
            return
        if path == "/api/calendar-events":
            try:
                calendars = load_calendar_events(query.get("entity_id", []), query.get("start", [""])[0], query.get("end", [""])[0])
                self.send_json(HTTPStatus.OK, {"calendars": calendars})
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            except HomeAssistantAPIError as error:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
            return
        if path == "/api/weather-forecasts":
            try:
                self.send_json(HTTPStatus.OK, {"forecasts": load_weather_forecasts(query.get("entity_id", []), query.get("type", ["daily"])[0])})
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            except HomeAssistantAPIError as error:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
            return
        if path == "/api/states":
            entity_ids = query.get("entity_id", [])
            if not entity_ids or len(entity_ids) > 100 or any(not ENTITY_ID_PATTERN.fullmatch(entity_id) for entity_id in entity_ids):
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültige Entitätenauswahl."})
                return
            try:
                attributes = selected_state_attributes(entity_ids, query.get("attribute", []))
                self.send_json(HTTPStatus.OK, {"states": load_home_assistant_states(entity_ids, attributes)})
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            except HomeAssistantAPIError as error:
                LOG.warning("Home-Assistant-Zustände konnten nicht geladen werden: %s", error)
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
            return
        if path == "/api/source-attributes":
            entity_ids = query.get("entity_id", [])
            if not entity_ids or len(entity_ids) > 100 or any(not ENTITY_ID_PATTERN.fullmatch(value) for value in entity_ids):
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid source selection"})
                return
            try:
                (entries,) = home_assistant_commands(["get_states"])
                names = {entry['entity_id']: sorted(name for name in entry['attributes'] if isinstance(name, str) and 0 < len(name) <= 128 and not any(ord(char) < 32 for char in name))[:100] for entry in (entries or []) if isinstance(entry, dict) and entry.get('entity_id') in entity_ids and isinstance(entry.get('attributes'), dict)}
                self.send_json(HTTPStatus.OK, {"attributes": names})
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Source discovery unavailable"})
            return
        if path == "/api/projects":
            self.send_json(HTTPStatus.OK, self.list_projects())
            return
        if path == "/api/widget-packages":
            self.send_json(HTTPStatus.OK, {"packages": list_packages(WIDGET_PACKAGES_DIR)})
            return
        if path in {"/api/package-catalog", "/api/package-download"}:
            try:
                if path == "/api/package-catalog":
                    self.send_json(HTTPStatus.OK, catalog_packages())
                else:
                    body = package_download(query.get("url", [""])[0], query.get("kind", [""])[0], query.get("sha256", [""])[0])
                    self.send_bytes(HTTPStatus.OK, body, "application/zip")
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            except (OSError, TypeError, AttributeError):
                self.send_json(HTTPStatus.BAD_GATEWAY, {"error": "Katalog oder Download ist derzeit nicht erreichbar."})
            return
        if path == "/api/tool-packages":
            self.send_json(HTTPStatus.OK, {"packages": list_tool_packages(TOOL_PACKAGES_DIR)})
            return
        if path == "/api/objects":
            self.send_json(HTTPStatus.OK, self.list_objects(query.get("path", [""])[0], query.get("search", [""])[0]))
            return
        if path == "/api/object-file":
            self.send_object_file(query.get("path", [""])[0])
            return
        if path == "/api/project":
            project_id = query.get("project", [DEFAULT_PROJECT_ID])[0]
            project = self.read_project(project_id)
            if project is None:
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            self.send_bytes(HTTPStatus.OK, json.dumps(project, ensure_ascii=False).encode(), "application/json; charset=utf-8", {"X-Project-Revision": revision(project), "Cache-Control": "no-store"})
            return
        asset = "index.html" if path in ("/", "/editor", "/runtime") else path.lstrip("/")
        target = (WEB_DIR / asset).resolve()
        if WEB_DIR.resolve() not in target.parents and target != WEB_DIR.resolve():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        if not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        content_type = MIME_TYPES.get(target.suffix, "text/html; charset=utf-8" if target.suffix == ".html" else "application/octet-stream")
        self.send_bytes(HTTPStatus.OK, target.read_bytes(), content_type)

    @access_checked
    def do_PUT(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/project":
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        project_id = parse_qs(parsed.query).get("project", [DEFAULT_PROJECT_ID])[0]
        project = self.read_request_json()
        if project is None:
            return
        if not self.valid_project_id(project_id) or not self.valid_project(project):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültiges Projektformat."})
            return
        try:
            expected = self.headers.get("X-Project-Revision")
            if not expected:
                self.send_json(HTTPStatus.PRECONDITION_REQUIRED, {"error": "Reload the editor before saving (revision required)."})
                return
            with PROJECT_LOCK:
                if not self.access.unrestricted:
                    original = self.read_project(project_id)
                    if original is None:
                        raise Denied("Project unavailable")
                    project = self.access.merge_edit(project_id, original, project)
                digest = self.library().save(project_id, project, expected)
        except Conflict as error:
            self.send_json(HTTPStatus.CONFLICT, {"error": str(error)})
            return
        except (OSError, ValueError) as error:
            LOG.warning("Projekt konnte nicht gespeichert werden: %s", error)
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Projekt konnte nicht gespeichert werden."})
            return
        self.send_json(HTTPStatus.OK, {"saved": True, "revision": digest})

    @access_checked
    def do_POST(self):
        if urlparse(self.path).path == "/api/ha-updates":
            if self.headers.get("Content-Type", "").split(";", 1)[0] != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error":"JSON required"})
                return
            request = self.read_request_json()
            if request is None:
                return
            ids, cursor = request.get("entities"), request.get("cursor")
            if not isinstance(ids, list) or len(ids) > 1000 or any(not isinstance(value, str) or len(value) > 200 or not ENTITY_ID_PATTERN.fullmatch(value) for value in ids) or type(cursor) is not int or cursor < 0:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error":"Invalid subscription"})
                return
            if not HA_WATCHERS.acquire(blocking=False):
                self.send_json(HTTPStatus.TOO_MANY_REQUESTS, {"error":"Too many update listeners"})
                return
            try:
                self.send_json(HTTPStatus.OK, HA_SESSION.updates(cursor, ids))
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass  # Page changes/hidden tabs deliberately cancel long-poll requests.
            finally:
                HA_WATCHERS.release()
            return
        if urlparse(self.path).path == "/api/project-library":
            self.project_library_request(write=True)
            return
        parsed = urlparse(self.path)
        if parsed.path == "/api/landlord-notification":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                command = notification_command(request)
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Home Assistant hat die Nachricht nicht bestätigt."})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/color-favorites":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            self.color_favorites_request(write=True)
            return
        if parsed.path == "/api/widget-packages":
            self.install_widget_package()
            return
        if parsed.path == "/api/tool-packages":
            self.install_tool_package()
            return
        if parsed.path in ("/api/temperature", "/api/thermostat-history", "/api/material-history", "/api/energy-history", "/api/energy-statistics"):
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            request = self.read_request_json()
            if request is None: return
            try:
                if parsed.path == "/api/temperature":
                    temperature_request(request)
                    (entries,) = home_assistant_commands(["get_states"])
                    command = temperature_command(request, entries or [])
                    home_assistant_commands([command])
                    result = {"accepted": True}
                elif parsed.path == "/api/energy-statistics":
                    if isinstance(request, dict) and set(request) == {'catalog'} and request['catalog'] is True:
                        (metadata,) = home_assistant_commands([{'type': 'recorder/list_statistic_ids', 'statistic_type': 'sum'}])
                        result = {'statistics': energy_statistics_catalog(metadata)}
                    else:
                        command, start, end = energy_statistics_plan(request)
                        (metadata,) = home_assistant_commands([{'type': 'recorder/get_statistics_metadata', 'statistic_ids': command['statistic_ids']}])
                        # Validate metadata before the potentially larger statistics query.
                        energy_statistics_data(command['statistic_ids'], metadata, {}, start, end)
                        (raw,) = home_assistant_commands([command])
                        result = energy_statistics_data(command['statistic_ids'], metadata, raw, start, end)
                elif parsed.path == "/api/energy-history":
                    command, start, end = energy_history_plan(request)
                    (raw,) = home_assistant_commands([command])
                    result = energy_history_data(command["entity_ids"], raw, start, end, request.get('attributes'))
                elif parsed.path == "/api/material-history":
                    command, start, end = material_history_plan(request)
                    (raw,) = home_assistant_commands([command])
                    result = material_history_data(command["entity_ids"], raw, start, end)
                else:
                    command, start, end = history_plan(request)
                    (raw,) = home_assistant_commands([command])
                    result = history_series(request, raw, start, end)
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "HA-Anfrage fehlgeschlagen; Zustand erneut prüfen."})
                return
            self.send_json(HTTPStatus.OK, result)
            return
        if parsed.path == '/api/widget-action':
            if self.headers.get('Content-Type', '').split(';', 1)[0].strip().lower() != 'application/json':
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {'error': 'JSON request required'})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                entries, services = home_assistant_commands(['get_states', 'get_services'])
                command = action_command(request, entries or [], services or {})
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {'error': str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {'error': 'Action failed; check state before retrying'})
                return
            self.send_json(HTTPStatus.OK, {'accepted': True})
            return
        if parsed.path == '/api/device-control':
            if self.headers.get('Content-Type', '').split(';', 1)[0].strip().lower() != 'application/json':
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {'error': 'JSON request required'})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                (entries,) = home_assistant_commands(['get_states'])
                command = device_command(request, entries or [])
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {'error': str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {'error': 'Device action failed; check state before retrying'})
                return
            self.send_json(HTTPStatus.OK, {'accepted': True})
            return
        if parsed.path == '/api/material-value':
            if self.headers.get('Content-Type', '').split(';', 1)[0].strip().lower() != 'application/json':
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {'error': 'JSON-Anfrage erforderlich.'})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                (entries,) = home_assistant_commands(['get_states'])
                command = material_action(request, entries or [])
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {'error': str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {'error': 'Material-Aktion fehlgeschlagen; Zustand erneut prüfen.'})
                return
            self.send_json(HTTPStatus.OK, {'accepted': True})
            return
        if parsed.path == "/api/climate-control":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON request required"})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                (entries,) = home_assistant_commands(["get_states"])
                command = climate_command(request, entries or [])
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Climate action failed"})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/universal-color":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON request required"})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                (entries,) = home_assistant_commands(["get_states"])
                command = universal_color_command(request, entries or [])
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Color action failed"})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/light-dimmer":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                light_request(request)
                (entries,) = home_assistant_commands(["get_states"])
                commands = dimmer_commands(request, entries or [])
                # Validate the whole plan before any write. Separate entities are
                # sequential HA actions, so a provider failure may partially apply.
                for command in commands:
                    home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Lichtaktion fehlgeschlagen; Zustand erneut prüfen."})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/cover-position":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                command = cover_position_command(request)
                (entries,) = home_assistant_commands(["get_states"])
                entry = next((item for item in entries or [] if isinstance(item, dict) and item.get("entity_id") == request["entity_id"]), None)
                if not cover_entry_writable(entry):
                    raise ValueError("Rollo ist nicht verfügbar oder unterstützt keine Positionssteuerung.")
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Rolloaktion fehlgeschlagen."})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/switch":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            request = self.read_request_json()
            if request is None:
                return
            if not isinstance(request, dict):
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültiger Schaltbefehl."})
                return
            try:
                set_home_assistant_switch(request.get("entity_id"), request.get("enabled"))
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError as error:
                LOG.warning("Home-Assistant-Schaltaktion fehlgeschlagen: %s", error)
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/input-value":
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(415, {"error": "JSON required"})
                return
            request = self.read_request_json()
            if request is None:
                return
            try:
                entity = input_target(request)
                entries = load_home_assistant_states([entity], {entity: INPUT_ATTRIBUTES})
                command = input_command(request, next((e for e in entries if e.get("entity_id") == entity), None))
                home_assistant_commands([command])
            except ValueError as error:
                self.send_json(400, {"error": str(error)})
                return
            except HomeAssistantAPIError:
                self.send_json(503, {"error": "Input helper request failed"})
                return
            self.send_json(200, {"accepted": True})
            return
        if parsed.path in {"/api/helper-value", "/api/select-option", "/api/industrial-value"}:
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "JSON-Anfrage erforderlich."})
                return
            request = self.read_request_json()
            if request is None:
                return
            if not isinstance(request, dict):
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültiger Wertbefehl."})
                return
            try:
                writer = set_industrial_value if parsed.path == "/api/industrial-value" else set_home_assistant_select_option if parsed.path == "/api/select-option" else set_home_assistant_helper_value
                writer(request.get("entity_id"), request.get("value"))
            except ValueError as error:
                self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
                return
            except HomeAssistantAPIError as error:
                LOG.warning("Home-Assistant-Helferwert konnte nicht gesetzt werden: %s", error)
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
                return
            self.send_json(HTTPStatus.OK, {"accepted": True})
            return
        if parsed.path == "/api/files/folder":
            self.create_object_folder(parse_qs(parsed.query).get("path", [""])[0])
            return
        if parsed.path == "/api/files":
            self.save_uploaded_file(parse_qs(parsed.query).get("path", [""])[0])
            return
        if parsed.path != "/api/projects":
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        request = self.read_request_json()
        if request is None:
            return
        name = str(request.get("name", "Neues Projekt")).strip()[:100] or "Neues Projekt"
        source_id = request.get("source")
        project = self.read_project(source_id) if source_id else json.loads(json.dumps(DEFAULT_PROJECT))
        if project is None:
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Vorlageprojekt wurde nicht gefunden."})
            return
        project["name"] = name
        project_id = self.new_project_id(name)
        try:
            self.write_project(project_id, project)
        except OSError as error:
            LOG.warning("Projekt konnte nicht angelegt werden: %s", error)
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Projekt konnte nicht angelegt werden."})
            return
        self.send_json(HTTPStatus.CREATED, {"id": project_id, "name": name})

    def save_uploaded_file(self, relative_path):
        target = self.resolve_object_path(relative_path)
        if target is None or not target.name or target.name in (".", ".."):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültiger Dateipfad."})
            return
        if target.suffix.lower() not in FILE_MIME_TYPES:
            self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "Dieser Dateityp wird nicht unterstützt."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_OBJECT_BYTES:
            self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Datei ist leer oder größer als 20 MB."})
            return
        if not target.parent.is_dir():
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Zielordner wurde nicht gefunden."})
            return
        body = self.rfile.read(length)
        if len(body) != length:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Datei wurde nicht vollständig übertragen."})
            return
        try:
            with target.open("xb") as uploaded:
                uploaded.write(body)
        except FileExistsError:
            self.send_json(HTTPStatus.CONFLICT, {"error": "Eine Datei mit diesem Namen existiert bereits."})
            return
        except OSError as error:
            LOG.warning("Datei konnte nicht hochgeladen werden: %s", error)
            try:
                target.unlink(missing_ok=True)
            except OSError:
                pass
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Datei konnte nicht gespeichert werden."})
            return
        self.send_json(HTTPStatus.CREATED, {"uploaded": True, "path": target.relative_to(WWW_DIR.resolve()).as_posix()})

    def create_object_folder(self, relative_path):
        target = self.resolve_object_path(relative_path)
        if target is None or not target.name or not target.parent.is_dir():
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültiger Ordnername oder Zielpfad."})
            return
        try:
            target.mkdir()
        except FileExistsError:
            self.send_json(HTTPStatus.CONFLICT, {"error": "Ein Ordner oder eine Datei mit diesem Namen existiert bereits."})
            return
        except OSError as error:
            LOG.warning("Ordner konnte nicht erstellt werden: %s", error)
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Ordner konnte nicht erstellt werden."})
            return
        self.send_json(HTTPStatus.CREATED, {"created": True, "path": target.relative_to(WWW_DIR.resolve()).as_posix()})

    @access_checked
    def do_PATCH(self):
        path = urlparse(self.path).path
        project_id = path.removeprefix("/api/projects/")
        if not path.startswith("/api/projects/") or not self.valid_project_id(project_id):
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        request = self.read_request_json()
        if request is None:
            return
        project = self.read_project(project_id)
        if project is None:
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        project["name"] = str(request.get("name", project.get("name", ""))).strip()[:100] or "Unbenanntes Projekt"
        try:
            expected = self.headers.get("X-Project-Revision")
            if not expected:
                raise Conflict("Reload the project list before renaming")
            digest = self.library().save(project_id, project, expected, "rename")
        except (ValueError, OSError) as error:
            self.send_json(HTTPStatus.CONFLICT, {"error": str(error)})
            return
        self.send_json(HTTPStatus.OK, {"id": project_id, "name": project["name"], "revision": digest})

    @access_checked
    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/widget-packages/"):
            self.delete_widget_package(unquote(parsed.path.removeprefix("/api/widget-packages/")))
            return
        if parsed.path.startswith("/api/tool-packages/"):
            self.delete_tool_package(unquote(parsed.path.removeprefix("/api/tool-packages/")))
            return
        if parsed.path == "/api/files":
            self.delete_object_file(parse_qs(parsed.query).get("path", [""])[0])
            return
        path = parsed.path
        project_id = path.removeprefix("/api/projects/")
        if not path.startswith("/api/projects/") or not self.valid_project_id(project_id):
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        projects = self.list_projects()
        if len(projects) <= 1:
            self.send_json(HTTPStatus.CONFLICT, {"error": "Das letzte Projekt kann nicht gelöscht werden."})
            return
        project_file = self.project_path(project_id)
        if not project_file.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        try:
            self.library().delete(project_id, self.headers.get("X-Project-Revision"))
        except (ValueError, OSError) as error:
            self.send_json(HTTPStatus.CONFLICT, {"error": str(error)})
            return
        self.send_json(HTTPStatus.OK, {"deleted": True})

    def install_widget_package(self):
        if not self.headers.get("X-Package-Name", "").lower().endswith((".wg", ".wg.zip")):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Widget-Paket muss auf .wg oder .wg.zip enden."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if not 0 < length <= MAX_ZIP_BYTES:
            self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Widget-Paket ist leer oder größer als 2 MB."})
            return
        try:
            manifest = read_package_zip(self.rfile.read(length))
            self.check_expected_package(manifest)
        except ValueError as error:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            return
        WIDGET_PACKAGES_DIR.mkdir(parents=True, exist_ok=True)
        target = WIDGET_PACKAGES_DIR / (manifest["id"] + ".json")
        with WIDGET_PACKAGE_LOCK:
            updated = target.exists()
            try:
                if updated:
                    validate_additive_update(json.loads(target.read_text(encoding="utf-8")), manifest)
                temporary = target.with_suffix(".tmp")
                temporary.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
                temporary.replace(target)
            except ValueError as error:
                self.send_json(HTTPStatus.CONFLICT, {"error": str(error)})
                return
            except OSError:
                self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Widget-Paket konnte nicht gespeichert werden."})
                return
        self.send_json(HTTPStatus.OK if updated else HTTPStatus.CREATED, {"installed": manifest["id"], "updated": updated})

    def delete_widget_package(self, package_id):
        installed = next((item for item in list_packages(WIDGET_PACKAGES_DIR) if item["id"] == package_id), None)
        if installed is None:
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Widget-Paket wurde nicht gefunden."})
            return
        used_types = {widget["type"] for widget in installed["widgets"]}
        self.ensure_projects()
        for project_file in PROJECTS_DIR.glob("*.json"):
            project = self.read_project_file(project_file)
            if any(widget.get("type") in used_types for widget in project_widgets(project or {})):
                self.send_json(HTTPStatus.CONFLICT, {"error": "Paket wird in einem Projekt verwendet und kann nicht entfernt werden."})
                return
        try:
            (WIDGET_PACKAGES_DIR / (package_id + ".json")).unlink()
        except OSError:
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Widget-Paket konnte nicht entfernt werden."})
            return
        self.send_json(HTTPStatus.OK, {"deleted": package_id})

    def check_expected_package(self, manifest):
        expected_id = self.headers.get("X-Expected-Package-Id")
        expected_version = self.headers.get("X-Expected-Package-Version")
        if (expected_id or expected_version) and (manifest["id"] != expected_id or manifest["version"] != expected_version):
            raise ValueError("Paket-ID oder Version stimmt nicht mit dem Katalog überein.")

    def install_tool_package(self):
        if not self.headers.get("X-Package-Name", "").lower().endswith((".tp", ".tp.zip")):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Tool-Paket muss auf .tp oder .tp.zip enden."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if not 0 < length <= MAX_ZIP_BYTES:
            self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Tool-Paket ist leer oder größer als 2 MB."})
            return
        try:
            manifest = read_tool_package_zip(self.rfile.read(length))
            self.check_expected_package(manifest)
        except ValueError as error:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            return
        TOOL_PACKAGES_DIR.mkdir(parents=True, exist_ok=True)
        target = TOOL_PACKAGES_DIR / (manifest["id"] + ".json")
        with TOOL_PACKAGE_LOCK:
            updated = target.exists()
            if updated:
                existing = json.loads(target.read_text(encoding="utf-8"))
                if tuple(map(int, manifest["version"].split("."))) <= tuple(map(int, existing["version"].split("."))):
                    self.send_json(HTTPStatus.CONFLICT, {"error": "Tool-Paket ist bereits in dieser oder einer neueren Version installiert."})
                    return
            try:
                temporary = target.with_suffix(".tmp")
                temporary.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
                temporary.replace(target)
            except OSError:
                self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Tool-Paket konnte nicht gespeichert werden."})
                return
        self.send_json(HTTPStatus.OK if updated else HTTPStatus.CREATED, {"installed": manifest["id"], "updated": updated})

    def delete_tool_package(self, package_id):
        if not any(item["id"] == package_id for item in list_tool_packages(TOOL_PACKAGES_DIR)):
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Tool-Paket wurde nicht gefunden."})
            return
        try:
            (TOOL_PACKAGES_DIR / (package_id + ".json")).unlink()
        except OSError:
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Tool-Paket konnte nicht entfernt werden."})
            return
        self.send_json(HTTPStatus.OK, {"deleted": package_id})

    @staticmethod
    def valid_project_id(project_id):
        return isinstance(project_id, str) and PROJECT_ID_PATTERN.fullmatch(project_id) is not None

    @staticmethod
    def valid_project(project):
        if not isinstance(project, dict):
            return False
        if project.get("schemaVersion") == 1 and isinstance(project.get("widgets"), list):
            return True
        if project.get("schemaVersion") != 2 or not isinstance(project.get("pages"), list) or not project["pages"]:
            return False
        return all(
            isinstance(page, dict) and isinstance(page.get("id"), str) and isinstance(page.get("name"), str)
            and isinstance(page.get("page"), dict) and isinstance(page.get("widgets"), list)
            for page in project["pages"]
        ) and project.get("currentPageId") in {page["id"] for page in project["pages"]}

    @classmethod
    def project_path(cls, project_id):
        if not cls.valid_project_id(project_id):
            raise ValueError("Ungültige Projekt-ID")
        return PROJECTS_DIR / f"{project_id}.json"

    @staticmethod
    def new_project_id(name):
        slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40] or "projekt"
        return f"{slug}-{uuid4().hex[:8]}"

    @classmethod
    def write_project(cls, project_id, project):
        cls.library().save(project_id, project)

    @classmethod
    def ensure_projects(cls):
        PROJECTS_DIR.mkdir(parents=True, exist_ok=True)
        if any(cls.valid_project_id(path.stem) and path.is_file() for path in PROJECTS_DIR.glob("*.json")):
            return
        try:
            legacy = json.loads(PROJECT_FILE.read_text(encoding="utf-8"))
            project = legacy if cls.valid_project(legacy) else json.loads(json.dumps(DEFAULT_PROJECT))
        except (OSError, json.JSONDecodeError):
            project = json.loads(json.dumps(DEFAULT_PROJECT))
        cls.write_project(DEFAULT_PROJECT_ID, project)

    @classmethod
    def read_project(cls, project_id=DEFAULT_PROJECT_ID):
        if not cls.valid_project_id(project_id):
            return None
        cls.ensure_projects()
        try:
            project = json.loads(cls.project_path(project_id).read_text(encoding="utf-8"))
            return project if cls.valid_project(project) else None
        except (OSError, json.JSONDecodeError, ValueError):
            return None

    @classmethod
    def list_projects(cls):
        cls.ensure_projects()
        projects = []
        for path in PROJECTS_DIR.glob("*.json"):
            if not cls.valid_project_id(path.stem):
                continue
            project = cls.read_project_file(path)
            if project is not None:
                projects.append({"id": path.stem, "name": str(project.get("name", path.stem))})
        return sorted(projects, key=lambda item: item["name"].casefold())

    @classmethod
    def read_project_file(cls, path):
        try:
            project = json.loads(path.read_text(encoding="utf-8"))
            return project if cls.valid_project(project) else None
        except (OSError, json.JSONDecodeError):
            return None

    def read_request_json(self):
        if hasattr(self, "_access_body"):
            return self._access_body
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Anfrage ist leer oder zu groß."})
            return None
        try:
            value = json.loads(self.rfile.read(length))
            if not isinstance(value, dict):
                raise ValueError("JSON-Objekt erwartet")
            return value
        except (json.JSONDecodeError, ValueError):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Ungültige JSON-Anfrage."})
            return None

    @staticmethod
    def resolve_object_path(relative_path):
        relative = unquote(str(relative_path or "")).replace("\\", "/")
        if relative.startswith("/") or any(part in (".", "..") for part in relative.split("/")):
            return None
        root = WWW_DIR.resolve()
        target = (root / relative).resolve()
        try:
            target.relative_to(root)
        except ValueError:
            return None
        return target

    @classmethod
    def list_objects(cls, relative_path, search=""):
        search = str(search).strip().casefold()
        try:
            WWW_DIR.mkdir(parents=True, exist_ok=True)
        except OSError:
            return {"available": False, "checked": [str(WWW_DIR)], "path": relative_path or "", "folders": [], "files": [], "error": "Der Ordner /config/www/studio konnte nicht automatisch erstellt werden. Bitte den Ordner in Home Assistant erstellen und die Schreibrechte der Konfigurationseinbindung prüfen."}
        target = cls.resolve_object_path("" if search else relative_path)
        if target is None or not target.is_dir():
            return {"available": WWW_DIR.is_dir(), "checked": [str(path) for path in WWW_CANDIDATES], "path": relative_path or "", "folders": [], "files": []}
        folders, files = [], []
        try:
            def search_entries():
                for directory, subdirs, names in os.walk(target, followlinks=False):
                    subdirs[:] = [name for name in subdirs if not (Path(directory) / name).is_symlink()]
                    for name in names:
                        yield Path(directory) / name

            for entry in search_entries() if search else target.iterdir():
                resolved = entry.resolve()
                try:
                    resolved.relative_to(WWW_DIR.resolve())
                except ValueError:
                    continue
                relative = resolved.relative_to(WWW_DIR.resolve()).as_posix()
                if search and search not in relative.casefold():
                    continue
                if entry.is_dir():
                    folders.append({"name": entry.name, "path": relative})
                elif entry.is_file() and entry.suffix.lower() in FILE_MIME_TYPES and entry.stat().st_size <= MAX_OBJECT_BYTES:
                    files.append({"name": entry.name, "path": relative, "size": entry.stat().st_size, "mime": FILE_MIME_TYPES[entry.suffix.lower()], "url": f"api/object-file?path={quote(relative, safe='/')}"})
        except OSError:
            return {"available": False, "checked": [str(path) for path in WWW_CANDIDATES], "path": relative_path or "", "folders": [], "files": []}
        return {"available": True, "checked": [str(WWW_DIR)], "path": relative_path or "", "folders": sorted(folders, key=lambda item: item["name"].casefold()), "files": sorted(files, key=lambda item: item["name"].casefold())}

    def delete_object_file(self, relative_path):
        target = self.resolve_object_path(relative_path)
        if target is None or not target.is_file() or target.suffix.lower() not in FILE_MIME_TYPES:
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Datei wurde nicht gefunden."})
            return
        try:
            target.unlink()
        except OSError as error:
            LOG.warning("Datei konnte nicht gelöscht werden: %s", error)
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Datei konnte nicht gelöscht werden."})
            return
        self.send_json(HTTPStatus.OK, {"deleted": True, "path": relative_path})

    def send_object_file(self, relative_path):
        target = self.resolve_object_path(relative_path)
        if target is None or not target.is_file() or target.suffix.lower() not in FILE_MIME_TYPES:
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        try:
            if target.stat().st_size > MAX_OBJECT_BYTES:
                self.send_error(HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
                return
            body = target.read_bytes()
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", FILE_MIME_TYPES[target.suffix.lower()])
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'none'; sandbox")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO"))
    LOG.info("HA Grafik Visual Studio startet auf Port %s", PORT)
    HA_SESSION.start()
    try:
        ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
    finally:
        HA_SESSION.stop()
