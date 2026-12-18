"""One server-owned HA connection; no credentials or raw attributes in notifications."""
import copy
import json
import os
import threading
import time
from collections import deque


class HAUnavailable(RuntimeError):
    pass


class SharedHA:
    def __init__(self, connect=None, token=None, url="ws://supervisor/core/websocket", event_handlers=None):
        self.connect = connect
        self.token = token or (lambda: os.environ.get("SUPERVISOR_TOKEN"))
        self.url = url
        self.cv = threading.Condition(threading.RLock())
        self.stop_event = threading.Event()
        self.thread = None
        self.socket = None
        self.ready = False
        self.status = "disconnected"
        self.states = {}
        self.pending = {}
        self.serial = 0
        self.cursor = 0
        self.events = deque(maxlen=1024)
        self.connections = 0
        self.tombstones = {}
        self.event_handlers = dict(event_handlers or {})

    def start(self):
        with self.cv:
            if self.thread is None:
                self.thread = threading.Thread(target=self._run, daemon=True, name="grafik-ha-session")
                self.thread.start()

    def stop(self):
        self.stop_event.set()
        with self.cv:
            connection = self.socket
        if connection:
            connection.close()
        if self.thread:
            self.thread.join(timeout=3)

    def _notify(self, entity=None):
        self.cursor += 1
        self.events.append((self.cursor, entity))
        self.cv.notify_all()

    def _status(self, status, ready=False):
        with self.cv:
            changed = (self.status, self.ready) != (status, ready) or (not ready and bool(self.states))
            self.status, self.ready = status, ready
            if not ready:
                self.states = {}
                self.tombstones = {}
            if changed:
                self._notify()

    def _send(self, specification):
        with self.cv:
            if self.socket is None:
                raise HAUnavailable("Home Assistant disconnected")
            self.serial += 1
            identifier = self.serial
            payload = {"type": specification} if isinstance(specification, str) else dict(specification)
            payload["id"] = identifier
            self.pending[identifier] = None
            try:
                self.socket.send(json.dumps(payload))
            except Exception:
                self.pending.pop(identifier, None)
                raise HAUnavailable("Home Assistant send failed") from None
            return identifier

    def _receive(self):
        message = json.loads(self.socket.recv())
        if not isinstance(message, dict):
            raise HAUnavailable("Invalid HA response")
        with self.cv:
            if message.get("type") in {"result", "pong"} and message.get("id") in self.pending:
                self.pending[message["id"]] = message
                self.cv.notify_all()
            elif message.get("type") == "event":
                event = message.get("event", {})
                data = event.get("data", {})
                if event.get("event_type") == "state_changed" and isinstance(data, dict):
                    entity = data.get("entity_id")
                    value = data.get("new_state")
                    if isinstance(entity, str):
                        if value is None:
                            self.states.pop(entity, None)
                            if not self.ready:
                                self.tombstones[entity] = event.get("time_fired", "")
                        elif isinstance(value, dict):
                            self.states[entity] = value
                        self._notify(entity)
                elif event.get("event_type") == "homeassistant_stop":
                    raise HAUnavailable("Home Assistant stopping")
        if message.get("type") == "event":
            event = message.get("event", {})
            handler = self.event_handlers.get(event.get("event_type"))
            if handler:
                handler(event)
        return message

    @staticmethod
    def _result(message):
        if message.get("type") == "pong":
            return None
        if not message.get("success"):
            # Do not expose HA error payloads, tokens, templates or service data.
            raise HAUnavailable("Home Assistant command rejected")
        return message.get("result")

    def _bootstrap_request(self, specification):
        identifier = self._send(specification)
        deadline = time.monotonic() + 12
        try:
            while not self.stop_event.is_set():
                if time.monotonic() > deadline:
                    raise HAUnavailable("HA initialization timed out")
                self._receive()
                with self.cv:
                    if self.pending[identifier] is not None:
                        return self._result(self.pending[identifier])
            raise HAUnavailable("Connection stopped")
        finally:
            with self.cv:
                self.pending.pop(identifier, None)

    def _run(self):
        try:
            import websocket
        except ImportError:
            self._status("dependency_missing")
            return
        delay = 1
        while not self.stop_event.is_set():
            connection = None
            try:
                token = self.token()
                if not token:
                    self._status("unconfigured")
                    self.stop_event.wait(5)
                    continue
                self._status("connecting")
                connect = self.connect or websocket.create_connection
                connection = connect(self.url, timeout=12, suppress_origin=True, http_no_proxy=["supervisor"])
                connection.settimeout(12)
                if json.loads(connection.recv()).get("type") != "auth_required":
                    raise HAUnavailable("HA authentication unavailable")
                connection.send(json.dumps({"type":"auth", "access_token":token}))
                if json.loads(connection.recv()).get("type") != "auth_ok":
                    self._status("authentication_failed")
                    raise HAUnavailable("HA authentication failed")
                with self.cv:
                    self.socket = connection
                    self.connections += 1
                self._status("starting")
                self._bootstrap_request({"type":"subscribe_events", "event_type":"state_changed"})
                self._bootstrap_request({"type":"subscribe_events", "event_type":"homeassistant_stop"})
                for event_type in self.event_handlers:
                    self._bootstrap_request({"type": "subscribe_events", "event_type": event_type})
                while True:
                    config = self._bootstrap_request("get_config")
                    if isinstance(config, dict) and str(config.get("state", "")).lower() == "running":
                        break
                    if self.stop_event.wait(1):
                        raise HAUnavailable("Connection stopped")
                rows = self._bootstrap_request("get_states")
                if not isinstance(rows, list):
                    raise HAUnavailable("HA state snapshot unavailable")
                with self.cv:
                    # State events consumed while receiving the snapshot may be newer.
                    current = self.states
                    self.states = {row["entity_id"]:row for row in rows if isinstance(row, dict) and isinstance(row.get("entity_id"), str)}
                    for entity, value in current.items():
                        if value.get("last_updated", "") > self.states.get(entity, {}).get("last_updated", ""):
                            self.states[entity] = value
                    for entity, stamp in self.tombstones.items():
                        if stamp >= self.states.get(entity, {}).get("last_updated", ""):
                            self.states.pop(entity, None)
                self._status("ready", True)
                delay = 1
                connection.settimeout(5)
                last_message = time.monotonic()
                while not self.stop_event.is_set():
                    try:
                        self._receive()
                        last_message = time.monotonic()
                    except websocket.WebSocketTimeoutException:
                        if time.monotonic() - last_message >= 20:
                            connection.settimeout(10)
                            self._bootstrap_request("ping")
                            connection.settimeout(5)
                            last_message = time.monotonic()
            except Exception:
                with self.cv:
                    status = "authentication_failed" if self.status == "authentication_failed" else "disconnected"
                self._status(status)
            finally:
                with self.cv:
                    self.socket = None
                    for identifier in self.pending:
                        self.pending[identifier] = {"success":False}
                    self.cv.notify_all()
                if connection:
                    try:
                        connection.close()
                    except Exception:
                        pass
            self.stop_event.wait(delay)
            delay = min(30, delay * 2)
        self._status("disconnected")

    def commands(self, specifications, timeout=12, selected=None):
        self.start()
        write = any((item if isinstance(item, str) else item.get("type")) in {"call_service", "fire_event", "execute_script"} for item in specifications)
        deadline = time.monotonic() + timeout
        with self.cv:
            if write and not self.ready:
                raise HAUnavailable("Home Assistant not ready; action not queued")
            if not self.cv.wait_for(lambda:self.ready or self.stop_event.is_set(), timeout=timeout) or not self.ready:
                raise HAUnavailable("Home Assistant not ready")
        results = []
        for specification in specifications:
            with self.cv:
                if not self.ready:
                    raise HAUnavailable("Home Assistant disconnected")
                if specification == "get_states":
                    if selected is None:
                        rows = list(self.states.values())
                    else:
                        rows = []
                        for entity, names in selected.items():
                            if entity not in self.states:
                                continue
                            entry = self.states[entity]
                            row = {key:entry.get(key) for key in ('entity_id','state','last_changed','last_updated')}
                            attributes = entry.get('attributes') or {}
                            row['attributes'] = {name:attributes[name] for name in names if name in attributes} if isinstance(attributes,dict) else {}
                            rows.append(row)
                    results.append(copy.deepcopy(rows))
                    continue
                if len(self.pending) >= 128:
                    raise HAUnavailable("Too many HA requests")
                identifier = self._send(specification)
            try:
                with self.cv:
                    if not self.cv.wait_for(lambda:self.pending.get(identifier) is not None, timeout=max(0,deadline-time.monotonic())):
                        raise HAUnavailable("HA command timed out; action not retried")
                    results.append(self._result(self.pending[identifier]))
            finally:
                with self.cv:
                    self.pending.pop(identifier, None)
        return results

    def updates(self, cursor, entities, timeout=20):
        self.start()
        selected = set(entities)
        with self.cv:
            def changed():
                return cursor > self.cursor or (self.events and cursor < self.events[0][0]-1) or any(seq > cursor and (entity is None or entity in selected) for seq,entity in self.events)
            self.cv.wait_for(changed, timeout=timeout)
            reset = cursor == 0 or cursor > self.cursor or bool(self.events and cursor < self.events[0][0]-1)
            return {"cursor":self.cursor,"ready":self.ready,"status":self.status,"connections":self.connections,"reset":reset,
                    "changed":sorted({entity for seq,entity in self.events if seq > cursor and entity in selected})}
