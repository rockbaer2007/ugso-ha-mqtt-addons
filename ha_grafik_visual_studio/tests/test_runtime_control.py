import copy
import json
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
from runtime_control import RuntimeControl, EVENT
from access_rights import Denied

ADMIN = {"id": "admin", "is_active": True, "is_owner": True, "group_ids": []}
READER = {"id": "reader", "is_active": True, "group_ids": ["system-users"]}


class RuntimeTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.now, self.online, self.generation = 1800000000, True, 1
        self.document = {"pages": [{"id": "one", "visible": True}, {"id": "two", "visible": True}, {"id": "hidden", "visible": False}], "settings": {"keep": "unchanged"}}
        self.policy = {"version": 1, "enabled": False, "rules": []}
        self.manager = RuntimeControl(Path(self.directory.name) / "runtime-control.json", lambda _: [[ADMIN, READER]],
            lambda project: copy.deepcopy(self.document) if project == "main" else None,
            lambda: self.policy, lambda: self.online, lambda: self.now, lambda: self.generation)
        self.manager.enable(True, self.manager.overview()["revision"])

    def register(self, browser="browser", user=READER):
        return self.manager.register(user, {"browser_id": browser, "project_id": "main", "page_id": "one", "name": "My tablet"})

    def event(self, **data):
        return {"event_type": EVENT, "context": {"id": "native-context", "user_id": "admin"},
                "time_fired": datetime.fromtimestamp(self.now, timezone.utc).isoformat(),
                "data": {"studio_id": self.manager.config()["studio_id"], "project_id": "main", "browser_id": "browser", "command": "show_page", "page_id": "two", **data}}

    def test_default_disabled_and_revision_backup_do_not_touch_projects(self):
        path = Path(self.directory.name) / "new.json"
        fresh = RuntimeControl(path, None, None, None, lambda: True)
        self.assertFalse(fresh.config()["enabled"])
        before = copy.deepcopy(self.document)
        with self.assertRaises(ValueError):
            self.manager.enable(False, "outdated")
        self.assertTrue(list((path.parent / "runtime-control-history").glob("*.json")))
        self.assertEqual(self.document, before)
        self.assertNotIn("token", json.dumps(self.manager.overview()))

    def test_targeted_page_delivery_ack_and_duplicate_suppression(self):
        session = self.register()
        other = self.register("other")
        event = self.event()
        self.assertEqual(self.manager.dispatch(event), 1)
        self.assertEqual(self.manager.dispatch(event), 0)
        result = self.manager.request(READER, "poll", session)["command"]
        self.assertEqual(result["page_id"], "two")
        self.assertEqual(result["remaining_ms"], 10000)
        self.assertIsNone(self.manager.request(READER, "poll", other)["command"])
        self.manager.request(READER, "ack", {**session, "id": result["id"], "status": "applied", "page_id": "two"})
        self.assertIsNone(self.manager.request(READER, "poll", session)["command"])
        self.assertEqual(self.manager.overview()["results"][-1]["status"], "applied")

    def test_hidden_unknown_and_revoked_pages_are_not_exposed(self):
        session = self.register()
        for page in ["hidden", "missing", "../../etc"]:
            self.assertEqual(self.manager.dispatch(self.event(page_id=page)), 0)
        self.assertEqual(self.manager.dispatch(self.event()), 1)
        self.policy = {"version": 1, "enabled": True, "rules": [
            {"project": "main", "page": "", "subject": "user:reader", "role": "view", "writeEntities": []},
            {"project": "main", "page": "two", "subject": "user:reader", "role": "deny", "writeEntities": []}]}
        self.assertIsNone(self.manager.request(READER, "poll", session)["command"])
        self.assertEqual(self.manager.overview()["results"][-1]["status"], "denied")

    def test_no_offline_replay_stale_tabs_or_restart_queue(self):
        self.register()
        self.now += 5
        self.assertEqual(self.manager.dispatch(self.event()), 0)
        session = self.register()
        self.assertEqual(self.manager.dispatch(self.event(command="refresh")), 1)
        self.generation += 1
        with self.assertRaises(Denied):
            self.manager.request(READER, "poll", session)
        self.assertFalse(self.manager.overview()["clients"])
        self.online = False
        with self.assertRaises(ValueError):
            self.register()

    def test_expiry_and_no_replacement_of_unacknowledged_commands(self):
        session = self.register()
        event = self.event()
        self.assertEqual(self.manager.dispatch(event), 1)
        self.assertEqual(self.manager.dispatch(self.event(command="reload")), 0)
        self.now += 11
        self.assertIsNone(self.manager.request(READER, "poll", session)["command"])
        self.assertEqual(self.manager.overview()["results"][-1]["status"], "expired")
        with self.assertRaises(ValueError):
            self.manager.dispatch(event)

    def test_rejects_nonadmin_actor_even_with_forged_payload(self):
        self.register()
        event = self.event()
        event["context"]["user_id"] = "reader"
        with self.assertRaises(Denied):
            self.manager.dispatch(event)
        event = self.event(user_id="admin")
        with self.assertRaises(ValueError):
            self.manager.dispatch(event)
        event = self.event()
        event["context"]["user_id"] = None  # Native automation context.
        self.assertEqual(self.manager.dispatch(event), 1)

    def test_session_secret_identity_and_revocation(self):
        session = self.register()
        with self.assertRaises(ValueError):
            self.manager.request(READER, "poll", {**session, "browser_id": []})
        with self.assertRaises(Denied):
            self.manager.request(ADMIN, "poll", session)
        with self.assertRaises(Denied):
            self.manager.request(READER, "poll", {**session, "token": "forged"})
        with self.assertRaises(Denied):
            self.register(user=ADMIN)
        self.manager.enable(False, self.manager.overview()["revision"])
        with self.assertRaises(Denied):
            self.manager.request(READER, "poll", session)

    def test_all_is_limited_to_the_selected_project_and_installation(self):
        self.register()
        self.register("second")
        self.assertEqual(self.manager.dispatch(self.event(browser_id="all", studio_id="another")), 0)
        self.assertEqual(self.manager.dispatch(self.event(browser_id="all", project_id="other")), 0)
        self.assertEqual(self.manager.dispatch(self.event(browser_id="all")), 2)

    def test_message_is_bounded_and_not_in_result_log(self):
        session = self.register()
        self.assertEqual(self.manager.dispatch(self.event(command="message", message="<b>Plain text</b>", duration=3)), 1)
        command = self.manager.request(READER, "poll", session)["command"]
        self.manager.request(READER, "ack", {**session, "id": command["id"], "status": "busy"})
        self.assertNotIn("Plain text", json.dumps(self.manager.overview()))
        for value in ["", "x" * 501, None]:
            with self.assertRaises(ValueError):
                self.manager.dispatch(self.event(command="message", message=value))


if __name__ == "__main__":
    unittest.main()
