"""Opt-in, short-lived runtime commands. No project writes or offline replay."""
import copy
import json
import queue
import secrets
import threading
import time
from collections import deque
from datetime import datetime, timezone
from uuid import uuid4

import access_rights

EVENT = "ugso_grafik_runtime_command"
COMMANDS = frozenset({"show_page", "refresh", "reload", "message"})
RESULTS = frozenset({"applied", "busy", "hidden", "expired", "denied", "failed"})


class RuntimeControl:
    def __init__(self, path, commands, project, policy, ready, clock=time.time, generation=lambda: 0):
        self.path, self.commands, self.project, self.policy = path, commands, project, policy
        self.ready, self.clock = ready, clock
        self.generation, self.connection_generation = generation, generation()
        self.lock = threading.RLock()
        self.clients, self.history = {}, deque(maxlen=100)
        self.inbox = queue.Queue(maxsize=32)
        self.worker = None
        self.seen = deque(maxlen=256)

    def config(self):
        with self.lock:
            if not self.path.exists():
                self._write({"version": 1, "enabled": False, "studio_id": uuid4().hex})
            value = json.loads(self.path.read_text(encoding="utf-8"))
            if set(value) != {"version", "enabled", "studio_id"} or value["version"] != 1 or type(value["enabled"]) is not bool or not isinstance(value["studio_id"], str) or len(value["studio_id"]) != 32:
                raise ValueError("Invalid runtime control configuration")
            return value

    def _write(self, value):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        temporary = self.path.with_suffix(".tmp")
        temporary.write_text(json.dumps(value, indent=2), encoding="utf-8")
        temporary.replace(self.path)

    def enable(self, enabled, expected):
        with self.lock:
            value = self.config()
            if type(enabled) is not bool or access_rights.digest(value) != expected:
                raise ValueError("Configuration changed; reload")
            backup = self.path.parent / "runtime-control-history"
            backup.mkdir(exist_ok=True)
            (backup / (access_rights.digest(value) + ".json")).write_bytes(self.path.read_bytes())
            value["enabled"] = enabled
            self._write(value)
            self.clients.clear()
            return self.overview()

    def overview(self):
        with self.lock:
            self._expire()
            config = self.config()
            return {"config": config, "revision": access_rights.digest(config),
                    "clients": [{key: value for key, value in item.items() if key in {"browser_id", "project_id", "page_id", "name", "seen"}} for item in self.clients.values()],
                    "results": list(self.history)}

    def _expire(self):
        now = self.clock()
        generation = self.generation()
        if generation != self.connection_generation or not self.ready():
            self.clients.clear()
            self.connection_generation = generation
        for key, client in list(self.clients.items()):
            if now - client["seen"] > 15:
                del self.clients[key]
        for client in self.clients.values():
            if client.get("pending") and now >= client["pending"]["expires"]:
                self._result(client, "expired")

    def allowed(self, user, project, page=""):
        access = access_rights.Access(self.policy(), user)
        document = self.project(project)
        if not user or not user.get("is_active") or not document or access.grant(project, page)[0] < 1:
            return False
        return not page or any(p.get("id") == page and p.get("visible", True) for p in document.get("pages", []))

    def register(self, user, data):
        with self.lock:
            self._expire()
            if not self.config()["enabled"] or not self.ready():
                raise ValueError("Runtime control disabled or HA not ready")
            browser, project, page = (data.get(key, "") for key in ("browser_id", "project_id", "page_id"))
            if not isinstance(browser, str) or not access_rights.ID.fullmatch(browser) or not isinstance(project, str) or not access_rights.ID.fullmatch(project) or not isinstance(page, str) or not self.allowed(user, project, page):
                raise access_rights.Denied("Runtime view unavailable")
            previous = self.clients.get(browser)
            if previous and previous["user"]["id"] != user["id"]:
                raise access_rights.Denied("Browser already registered")
            if not previous and len(self.clients) >= 32:
                raise ValueError("Runtime client limit reached")
            name = data.get("name", "Tablet")
            if not isinstance(name, str) or not 1 <= len(name.strip()) <= 80:
                raise ValueError("Invalid browser name")
            client = {"browser_id": browser, "project_id": project, "page_id": page,
                      "name": name.strip(), "user": copy.deepcopy(user), "token": secrets.token_urlsafe(32),
                      "seen": self.clock(), "pending": None}
            self.clients[browser] = client
            return {"token": client["token"], "browser_id": browser}

    def request(self, user, operation, data):
        with self.lock:
            self._expire()
            browser = data.get("browser_id", "")
            if not isinstance(browser, str):
                raise ValueError("Invalid browser ID")
            client = self.clients.get(browser)
            token = data.get("token")
            if not client or not isinstance(token, str) or not secrets.compare_digest(client["token"], token) or not user or client["user"]["id"] != user["id"]:
                raise access_rights.Denied("Unknown runtime session")
            if operation == "unregister":
                del self.clients[client["browser_id"]]
                return {"ok": True}
            if not self.ready() or not self.config()["enabled"] or not self.allowed(user, client["project_id"], data.get("page_id", client["page_id"])):
                del self.clients[client["browser_id"]]
                raise access_rights.Denied("Runtime permission withdrawn")
            client["user"] = copy.deepcopy(user)
            client["seen"] = self.clock()
            client["page_id"] = data.get("page_id", client["page_id"])
            if operation == "ack":
                pending = client.get("pending")
                if not pending or pending["id"] != data.get("id") or data.get("status") not in RESULTS:
                    raise ValueError("Unknown runtime result")
                self._result(client, data["status"])
                return {"ok": True}
            if operation != "poll":
                raise ValueError("Unknown runtime operation")
            pending = client.get("pending")
            if pending and not self.allowed(user, client["project_id"], pending.get("page_id", client["page_id"])):
                self._result(client, "denied")
                pending = None
            value = copy.deepcopy(pending)
            if value:
                value["remaining_ms"] = max(0, int((value["expires"] - self.clock()) * 1000))
            return {"command": value}

    def _result(self, client, status):
        pending = client["pending"]
        self.history.append({"id": pending["id"], "browser_id": client["browser_id"],
                             "project_id": client["project_id"], "command": pending["command"],
                             "status": status, "time": self.clock()})
        client["pending"] = None

    def receive(self, event):
        """Called by HA reader: never wait for RPC or acquire the manager lock."""
        if self.worker is None:
            self.worker = threading.Thread(target=self._work, daemon=True, name="grafik-runtime-control")
            self.worker.start()
        try:
            self.inbox.put_nowait(copy.deepcopy(event))
        except queue.Full:
            pass

    def _work(self):
        while True:
            event = self.inbox.get()
            try:
                self.dispatch(event)
            except Exception:
                # Never expose event messages, auth data or text to logs.
                pass
            finally:
                self.inbox.task_done()

    def dispatch(self, event):
        if not isinstance(event, dict) or event.get("event_type") != EVENT:
            raise ValueError("Invalid runtime event")
        fired = datetime.fromisoformat(event.get("time_fired", "").replace("Z", "+00:00"))
        if fired.tzinfo is None or not 0 <= self.clock() - fired.astimezone(timezone.utc).timestamp() < 10:
            raise ValueError("Expired runtime event")
        actor = event.get("context", {}).get("user_id")
        if actor:
            users = self.commands(["config/auth/list"])[0]
            if not access_rights.administrator(next((u for u in users if u.get("id") == actor), None)):
                raise access_rights.Denied("HA administrator required")
        data = event.get("data", {})
        if not isinstance(data, dict) or set(data) - {"studio_id", "project_id", "browser_id", "command", "page_id", "message", "duration"}:
            raise ValueError("Invalid runtime payload")
        command = data.get("command")
        if command not in COMMANDS:
            raise ValueError("Unknown runtime command")
        if command == "message" and (not isinstance(data.get("message"), str) or not 1 <= len(data["message"]) <= 500):
            raise ValueError("Invalid runtime message")
        duration = data.get("duration", 5)
        if type(duration) is not int or not 3 <= duration <= 30:
            raise ValueError("Invalid message duration")
        event_id = event.get("context", {}).get("id")
        if not isinstance(event_id, str) or not event_id or len(event_id) > 128:
            raise ValueError("Missing HA event context")
        with self.lock:
            config = self.config()
            if not self.ready() or not config["enabled"] or data.get("studio_id") != config["studio_id"]:
                return 0
            event_key = (event_id, event["time_fired"], access_rights.digest(data))
            if event_key in self.seen:
                return 0
            self.seen.append(event_key)
            self._expire()
            count = 0
            for client in self.clients.values():
                if client["project_id"] != data.get("project_id") or data.get("browser_id") not in {"all", client["browser_id"]} or self.clock() - client["seen"] > 4:
                    continue
                page = data.get("page_id", "") if command == "show_page" else client["page_id"]
                if not page or not self.allowed(client["user"], client["project_id"], page):
                    continue
                # Do not replace an unacknowledged command or retry a lost reload.
                if client["pending"]:
                    continue
                client["pending"] = {"id": uuid4().hex, "command": command,
                                     "expires": fired.timestamp() + 10, "page_id": page,
                                     "message": data.get("message", "") if command == "message" else "",
                                     "duration": duration}
                count += 1
            return count
