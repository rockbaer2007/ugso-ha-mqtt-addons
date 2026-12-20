"""Server-owned, opt-in Ingress permissions. Never imported with a project."""
import copy
import hashlib
import json
import re
from threading import RLock

LOCK = RLock()
ENTITY = re.compile(r"^[a-z][a-z0-9_]*\.[a-z0-9_]+$")
ID = re.compile(r"^[a-zA-Z0-9_-]{1,128}$")
ROLES = {"deny": 0, "view": 1, "operate": 2, "edit": 3}
ACTION_PATHS = frozenset("/api/" + name for name in (
    "temperature", "widget-action", "device-control", "material-value", "climate-control",
    "universal-color", "light-dimmer", "cover-position", "switch", "helper-value",
    "select-option", "industrial-value", "input-value"))
READ_POSTS = frozenset("/api/" + name for name in (
    "ha-updates", "thermostat-history", "material-history", "energy-history", "energy-statistics"))


class Denied(Exception):
    pass


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def validate(value):
    if not isinstance(value, dict) or set(value) != {"version", "enabled", "rules"} or type(value["version"]) is not int or value["version"] != 1 or type(value["enabled"]) is not bool:
        raise ValueError("Invalid access policy")
    rules = value["rules"]
    if not isinstance(rules, list) or len(rules) > 500:
        raise ValueError("Invalid access rules")
    seen = set()
    for row in rules:
        if not isinstance(row, dict) or set(row) != {"project", "page", "subject", "role", "writeEntities"}:
            raise ValueError("Invalid access rule")
        if not isinstance(row["project"], str) or not ID.fullmatch(row["project"]) or not isinstance(row["page"], str) or (row["page"] and not ID.fullmatch(row["page"])):
            raise ValueError("Invalid project/page")
        subject = row["subject"]
        if not isinstance(subject, str) or not re.fullmatch(r"(?:user|group):[a-zA-Z0-9_-]{1,128}", subject) or not isinstance(row["role"], str) or row["role"] not in ROLES:
            raise ValueError("Invalid subject/role")
        entities = row["writeEntities"]
        if not isinstance(entities, list) or len(entities) > 200 or any(not isinstance(item, str) or not ENTITY.fullmatch(item) for item in entities) or len(set(entities)) != len(entities):
            raise ValueError("Invalid action targets")
        key = (row["project"], row["page"], subject)
        if key in seen:
            raise ValueError("Duplicate access rule")
        seen.add(key)
    return copy.deepcopy(value)


def load(path):
    if not path.exists():
        return {"version": 1, "enabled": False, "rules": []}
    # A corrupt policy never silently reverts to legacy access.
    return validate(json.loads(path.read_text(encoding="utf-8")))


def save(path, value, expected):
    value = validate(value)
    with LOCK:
        current = load(path)
        if digest(current) != expected:
            raise ValueError("Access policy changed; reload before saving")
        path.parent.mkdir(parents=True, exist_ok=True)
        raw = json.dumps(value, ensure_ascii=False, indent=2)
        if path.exists():
            backup = path.parent / "access-history"
            backup.mkdir(exist_ok=True)
            (backup / (digest(current) + ".json")).write_bytes(path.read_bytes())
        temporary = path.with_suffix(".tmp")
        temporary.write_text(raw, encoding="utf-8")
        temporary.replace(path)
    return digest(value)


def identity(peer, user_id, users):
    if peer != "172.30.32.2" or not user_id:
        return None
    return next((user for user in users if isinstance(user, dict) and user.get("id") == user_id and user.get("is_active")), None)


def administrator(user):
    return bool(user and user.get("is_active") and (user.get("is_owner") or "system-admin" in user.get("group_ids", [])))


class Access:
    def __init__(self, policy, user):
        self.policy, self.user = policy, user
        self.unrestricted = not policy["enabled"] or administrator(user)
        self.subjects = set() if not user else {"user:" + user["id"], *("group:" + group for group in user.get("group_ids", []))}

    def grant(self, project, page=""):
        if self.unrestricted:
            return 3, None
        def scope(page_id):
            rows = [r for r in self.policy["rules"] if r["project"] == project and r["page"] == page_id and r["subject"] in self.subjects]
            # Explicit user rules override group grants; any deny wins within a scope.
            personal = [r for r in rows if r["subject"].startswith("user:")]
            rows = personal or rows
            if not rows:
                return None
            if any(r["role"] == "deny" for r in rows):
                return 0, set()
            return max(ROLES[r["role"]] for r in rows), {e for r in rows if ROLES[r["role"]] >= 2 for e in r["writeEntities"]}
        base = scope("") or (0, set())
        local = scope(page) if page else None
        return (min(base[0], local[0]), base[1] & local[1]) if local else base

    def require(self, project, page="", level=1):
        if self.grant(project, page)[0] < level:
            raise Denied("Access denied / Zugriff verweigert / Accès refusé")

    def whole_editor(self, project_id, project):
        if not self.unrestricted and not project.get("pages"):
            return False  # Admins first migrate legacy single-surface projects by saving them.
        return self.grant(project_id)[0] >= 3 and all(self.grant(project_id, p.get("id", ""))[0] >= 3 for p in project.get("pages", []))

    def project_view(self, project_id, project):
        self.require(project_id)
        result = copy.deepcopy(project)
        if not self.unrestricted:
            result["pages"] = [p for p in result.get("pages", []) if self.grant(project_id, p.get("id", ""))[0] >= 1]
            if not result["pages"]:
                raise Denied("No accessible page")
            if result.get("currentPageId") not in {p["id"] for p in result["pages"]}:
                result["currentPageId"] = result["pages"][0]["id"]
        return result

    def merge_edit(self, project_id, original, incoming):
        if self.whole_editor(project_id, original):
            return incoming
        visible = self.project_view(project_id, original)
        old_meta = {k: v for k, v in visible.items() if k not in {"pages", "currentPageId"}}
        new_meta = {k: v for k, v in incoming.items() if k not in {"pages", "currentPageId"}}
        old_pages = {p["id"]: p for p in visible["pages"]}
        new_pages = {p["id"]: p for p in incoming.get("pages", [])}
        if old_meta != new_meta or list(old_pages) != list(new_pages):
            raise Denied("Project-wide editing requires editor access to every page")
        result = copy.deepcopy(original)
        for index, page in enumerate(result["pages"]):
            if page["id"] in new_pages and page != new_pages[page["id"]]:
                self.require(project_id, page["id"], 3)
                result["pages"][index] = new_pages[page["id"]]
        return result


def entity_references(value):
    """References in a saved, server-selected page (including owned tab surfaces)."""
    result = set()
    if isinstance(value, dict):
        for item in value.values():
            result.update(entity_references(item))
    elif isinstance(value, list):
        for item in value:
            result.update(entity_references(item))
    elif isinstance(value, str) and re.fullmatch(r"[a-z][a-z0-9_]*[.:][a-z0-9_]+", value):
        result.add(value)
    return result
