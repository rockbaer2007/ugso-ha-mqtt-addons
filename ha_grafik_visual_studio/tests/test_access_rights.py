import copy
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from unittest.mock import patch
from urllib.request import Request, urlopen
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
import main
from access_rights import Access, Denied, ACTION_PATHS, administrator, identity, load, save, digest, validate
from project_library import revision

USER = {"id": "reader", "is_active": True, "group_ids": ["system-users"]}
ADMIN = {"id": "admin", "is_active": True, "is_owner": True, "group_ids": []}


def rule(role="view", page="", subject="user:reader", targets=None, project="main"):
    return {"project": project, "page": page, "subject": subject, "role": role, "writeEntities": targets or []}


def policy(*rules):
    return {"version": 1, "enabled": True, "rules": list(rules)}


def project():
    return {"schemaVersion": 2, "name": "Preserve", "settings": {"autoSave": False, "custom": "keep"}, "currentPageId": "public", "pages": [
        {"id": "public", "name": "Public", "visible": True, "page": {"width": 1200}, "widgets": [{"id": "one", "type": "switch", "entityId": "switch.allowed", "styleTemplate": {"overrides": {"radius": 0, "textColor": None}}, "industrialBackgroundColor": "#abcdef"}]},
        {"id": "private", "name": "Secret", "visible": True, "page": {"width": 1200}, "widgets": [{"id": "two", "type": "text", "entityId": "sensor.private", "text": "CONFIDENTIAL"}]}]}


class PolicyTests(unittest.TestCase):
    def test_identity_rejects_spoofed_headers_inactive_users_and_admin_name(self):
        self.assertIsNone(identity("127.0.0.1", "admin", [ADMIN]))
        self.assertIsNone(identity("172.30.32.2", "admin", [{**ADMIN, "is_active": False}]))
        self.assertFalse(administrator({**USER, "name": "Administrator"}))
        self.assertEqual(identity("172.30.32.2", "reader", [USER]), USER)

    def test_inheritance_personal_rules_denies_and_target_intersection(self):
        acl = Access(policy(rule("operate", subject="group:system-users", targets=["switch.allowed", "switch.other"]), rule("view", "private")), USER)
        self.assertEqual(acl.grant("main", "public"), (2, {"switch.allowed", "switch.other"}))
        self.assertEqual(acl.grant("main", "private"), (1, set()))
        acl = Access(policy(rule("edit", subject="group:system-users"), rule("deny")), USER)
        self.assertEqual(acl.grant("main")[0], 0)
        self.assertEqual(Access(policy(rule("view"), rule("edit", "public")), USER).grant("main", "public")[0], 1)

    def test_filtered_page_and_partial_edit_preserve_hidden_data_and_housing(self):
        original = project()
        acl = Access(policy(rule("edit"), rule("deny", "private")), USER)
        visible = acl.project_view("main", original)
        self.assertEqual(len(visible["pages"]), 1)
        visible["pages"][0]["widgets"][0]["name"] = "Changed"
        merged = acl.merge_edit("main", original, visible)
        self.assertEqual(merged["pages"][1], original["pages"][1])
        self.assertEqual(merged["pages"][0]["widgets"][0]["styleTemplate"], original["pages"][0]["widgets"][0]["styleTemplate"])
        self.assertEqual(original, project())
        visible["settings"]["custom"] = "forged"
        with self.assertRaises(Denied):
            acl.merge_edit("main", original, visible)

    def test_atomic_revision_guard_backup_and_corruption_fail_closed(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "access-rights.json"
            default = load(path)
            self.assertFalse(default["enabled"])
            save(path, policy(rule()), digest(default))
            before = path.read_bytes()
            with self.assertRaises(ValueError):
                save(path, default, digest(default))
            self.assertEqual(path.read_bytes(), before)
            save(path, policy(rule("operate")), digest(load(path)))
            self.assertEqual(len(list((path.parent / "access-history").glob("*.json"))), 1)
            path.write_text("broken")
            with self.assertRaises(ValueError):
                load(path)

    def test_strict_schema_rejects_ambiguous_permissions(self):
        for value in [policy(rule(), rule()), {**policy(), "enabled": "true"}, {**policy(), "version": True}, policy(rule(targets=["*"])), policy({**rule(), "role": []}), policy({**rule(), "writeEntities": [{}]})]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                validate(value)

    def test_legacy_projects_need_admin_migration_before_protected_page_editing(self):
        legacy = {"schemaVersion": 1, "widgets": [{"id": "one", "entityId": "sensor.private"}]}
        acl = Access(policy(rule("edit")), USER)
        self.assertFalse(acl.whole_editor("main", legacy))
        with self.assertRaises(Denied):
            acl.project_view("main", legacy)
        self.assertTrue(Access(policy(), ADMIN).whole_editor("main", legacy))


class AccessHTTPTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        for name, value in {"DATA_DIR": self.root, "PROJECTS_DIR": self.root / "projects", "PROJECT_FILE": self.root / "project.json", "WWW_DIR": self.root / "www"}.items():
            patcher = patch.object(main, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)
        main.PROJECTS_DIR.mkdir()
        (main.PROJECTS_DIR / "main.json").write_text(json.dumps(project()))
        (main.PROJECTS_DIR / "other.json").write_text(json.dumps(project()))
        self.set_policy(policy(rule("view"), rule("deny", "private")))
        self.user = USER
        self.identity_patch = patch.object(main.Handler, "access_user", lambda handler: self.user)
        self.identity_patch.start()
        self.addCleanup(self.identity_patch.stop)
        self.calls = []
        def commands(commands, selected=None):
            self.calls.extend(commands)
            return [[{"entity_id": "switch.allowed", "state": "off", "attributes": {}}] if cmd == "get_states" else {} for cmd in commands]
        self.ha = patch.object(main, "home_assistant_commands", commands)
        self.ha.start()
        self.addCleanup(self.ha.stop)
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), main.Handler)
        self.server.daemon_threads = True
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.stop)

    def stop(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def set_policy(self, value):
        (self.root / "access-rights.json").write_text(json.dumps(value))

    def request(self, path, method="GET", body=None, headers=None):
        headers = {"Content-Type": "application/json", "X-Studio-Project": "main", "X-Studio-Page": "public", **(headers or {})}
        req = Request(f"http://127.0.0.1:{self.server.server_port}{path}", data=json.dumps(body).encode() if body is not None else None, headers=headers, method=method)
        try:
            response = urlopen(req, timeout=5)
        except HTTPError as error:
            response = error
        return response.status, json.loads(response.read()), response.headers

    def test_project_list_and_document_hide_denied_pages_and_projects(self):
        status, rows, _ = self.request("/api/projects")
        self.assertEqual(status, 200)
        self.assertEqual([row["id"] for row in rows], ["main"])
        status, value, headers = self.request("/api/project")
        self.assertEqual(status, 200)
        self.assertNotIn("CONFIDENTIAL", json.dumps(value))
        self.assertEqual(headers["X-Project-Revision"], revision(project()))
        self.assertEqual(self.request("/api/project?project=other")[0], 403)

    def test_project_picker_works_without_access_to_default_project(self):
        self.set_policy(policy(rule(project="other")))
        self.assertEqual([row["id"] for row in self.request("/api/projects")[1]], ["other"])

    def test_direct_and_new_api_routes_fail_closed(self):
        for path, method, body in [("/api/entity-usage?entity_id=sensor.private", "GET", None), ("/api/project-library?action=export", "GET", None), ("/api/project-library?action=version", "GET", None), ("/api/objects", "GET", None), ("/api/projects/main", "DELETE", None), ("/api/projects/main", "PATCH", {"name": "forged"}), ("/api/projects", "POST", {"name": "forged"}), ("/api/future", "POST", {})]:
            with self.subTest(path=path, method=method):
                self.assertEqual(self.request(path, method, body)[0], 403)
        self.assertEqual(self.calls, [])

    def test_viewer_cannot_act_and_target_tampering_is_denied_before_ha(self):
        for path in ACTION_PATHS:
            self.assertEqual(self.request(path, "POST", {"entity_id": "switch.allowed", "enabled": True})[0], 403)
        self.set_policy(policy(rule("operate", targets=["switch.allowed"]), rule("deny", "private")))
        self.assertEqual(self.request("/api/switch", "POST", {"entity_id": "switch.other", "enabled": True})[0], 403)
        self.assertEqual(self.request("/api/switch", "POST", {"entity_id": "switch.allowed", "enabled": True}, {"X-Studio-Page": "private"})[0], 403)
        self.assertEqual(self.calls, [])
        self.assertEqual(self.request("/api/switch", "POST", {"entity_id": "switch.allowed", "enabled": True})[0], 200)
        self.assertTrue(any(isinstance(cmd, dict) and cmd.get("type") == "call_service" for cmd in self.calls))

    def test_entities_must_also_exist_on_saved_page(self):
        self.set_policy(policy(rule("operate", targets=["switch.other"])))
        self.assertEqual(self.request("/api/switch", "POST", {"entity_id": "switch.other", "enabled": True})[0], 403)
        self.assertEqual(self.calls, [])

    def test_scoped_entity_catalog_cannot_reveal_hidden_sources_or_devices(self):
        with patch.object(main, "load_home_assistant_entities", return_value={"entities": [{"entity_id": "switch.allowed", "device_id": "good"}, {"entity_id": "sensor.private", "device_id": "bad"}], "devices": [{"id": "good"}, {"id": "bad"}], "states": [{"entity_id": "switch.allowed"}, {"entity_id": "sensor.private"}]}):
            status, data, _ = self.request("/api/entities")
        self.assertEqual(status, 200)
        self.assertNotIn("private", json.dumps(data))
        self.assertEqual(data["devices"], [{"id": "good"}])

    def test_widget_action_cannot_remove_saved_confirmation_or_change_variables(self):
        value = project()
        action = {"kind": "script", "entityId": "script.allowed", "confirm": True, "variables": {"level": 1}}
        value["pages"][0]["widgets"].append({"id": "action", "type": "button", "haActionEnabled": True, "haActions": {"tap": action}})
        (main.PROJECTS_DIR / "main.json").write_text(json.dumps(value))
        self.set_policy(policy(rule("operate", targets=["script.allowed"])))
        for body in [{**action, "confirm": False}, {**action, "confirmed": True, "variables": {"level": 2}}, {**action, "kind": "script_stop"}]:
            self.assertEqual(self.request("/api/widget-action", "POST", body)[0], 403)
        self.assertEqual(self.calls, [])

    def test_historical_denied_page_prevents_snapshot_disclosure_after_page_removal(self):
        original = project()
        changed = copy.deepcopy(original)
        changed["pages"] = changed["pages"][:1]
        main.Handler.library().save("main", changed, revision(original))
        self.set_policy(policy(rule("edit"), rule("deny", "private")))
        self.assertEqual(self.request("/api/project-library?action=history")[0], 403)

    def test_legacy_public_flag_is_not_a_permission_grant(self):
        value = project()
        value["settings"]["public"] = True
        (main.PROJECTS_DIR / "main.json").write_text(json.dumps(value))
        self.set_policy(policy())
        self.assertEqual(self.request("/api/project")[0], 403)

    def test_permission_change_requires_fresh_revision_and_keeps_old_policy(self):
        self.user = ADMIN
        _, data, _ = self.request("/api/access/policy")
        self.assertEqual(self.request("/api/access/policy", "PUT", {"policy": policy(rule("operate")), "revision": data["revision"]})[0], 200)
        self.assertEqual(self.request("/api/access/policy", "PUT", {"policy": policy(rule("edit")), "revision": data["revision"]})[0], 409)
        self.assertEqual(load(self.root / "access-rights.json")["rules"][0]["role"], "operate")

    def test_auth_failure_is_closed_when_enabled_but_offline_legacy_editor_still_loads(self):
        with patch.object(main.Handler, "access_user", side_effect=main.HAUnavailable("offline")):
            self.assertEqual(self.request("/api/project")[0], 503)
            self.set_policy({"version": 1, "enabled": False, "rules": []})
            self.assertEqual(self.request("/api/access/session")[0], 200)
            self.assertEqual(self.request("/api/project")[0], 200)

    def test_live_and_historical_read_queries_are_page_scoped(self):
        self.assertEqual(self.request("/api/states?entity_id=sensor.private")[0], 403)
        self.assertEqual(self.request("/api/ha-updates", "POST", {"entities": ["sensor.private"], "cursor": 0})[0], 403)
        self.assertEqual(self.request("/api/energy-statistics", "POST", {"statistic_ids": ["sensor.private"], "start": "2026-01-01", "end": "2026-01-02"})[0], 403)
        self.assertEqual(self.request("/api/energy-statistics", "POST", {"catalog": True})[0], 403)
        self.assertEqual(self.calls, [])
        self.assertEqual(self.request("/api/states?entity_id=switch.allowed")[0], 200)

    def test_partial_save_preserves_hidden_pages_and_revision_conflicts(self):
        self.set_policy(policy(rule("edit"), rule("deny", "private")))
        _, visible, headers = self.request("/api/project")
        visible["pages"][0]["name"] = "Edited"
        head = {"X-Project-Revision": headers["X-Project-Revision"]}
        self.assertEqual(self.request("/api/project", "PUT", visible, head)[0], 200)
        actual = main.Handler.read_project("main")
        self.assertEqual(actual["pages"][1], project()["pages"][1])
        self.assertEqual(actual["settings"], project()["settings"])
        self.assertEqual(self.request("/api/project", "PUT", visible, head)[0], 409)

    def test_view_only_page_cannot_be_modified(self):
        _, value, headers = self.request("/api/project")
        value["pages"][0]["name"] = "forged"
        self.assertEqual(self.request("/api/project", "PUT", value, {"X-Project-Revision": headers["X-Project-Revision"]})[0], 403)
        self.assertEqual(main.Handler.read_project("main"), project())

    def test_policy_is_admin_only_and_never_part_of_project_export(self):
        self.assertEqual(self.request("/api/access/policy")[0], 403)
        self.assertEqual(self.request("/api/access/policy", "PUT", {"policy": policy(), "revision": "fake"})[0], 403)
        self.user = ADMIN
        self.assertEqual(self.request("/api/access/policy")[0], 200)
        self.assertNotIn("access-rights", json.dumps(self.request("/api/project")[1]))

    def test_anonymous_direct_peer_and_corrupt_policy_never_fall_back(self):
        self.user = None
        self.assertEqual(self.request("/api/project")[0], 403)
        self.user = USER
        (self.root / "access-rights.json").write_text("corrupt")
        self.assertEqual(self.request("/api/project")[0], 503)

    def test_real_identity_check_rejects_forged_remote_header(self):
        self.identity_patch.stop()
        self.assertEqual(self.request("/api/project", headers={"X-Remote-User-Id": "admin"})[0], 403)
        self.assertEqual(self.calls, [])

    def test_legacy_off_preserves_existing_access_and_admin_recovery(self):
        self.set_policy({"version": 1, "enabled": False, "rules": []})
        self.user = None
        self.assertEqual(self.request("/api/project")[1], project())
        self.user = ADMIN
        self.set_policy(policy())
        self.assertEqual(self.request("/api/project")[1], project())


if __name__ == "__main__":
    unittest.main()
