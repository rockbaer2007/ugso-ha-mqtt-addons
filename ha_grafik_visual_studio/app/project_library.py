"""Portable, data-only project archives and revision-checked local history."""

import copy
import hashlib
import io
import json
import re
import shutil
import stat
from base64 import b64decode
from widget_packages import read_package_zip
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath
from threading import RLock
from uuid import uuid4
from zipfile import ZipFile, ZIP_DEFLATED, BadZipFile
from urllib.parse import unquote

LOCK = RLock()
MAX_ARCHIVE = 50_000_000
MAX_EXPANDED = 100_000_000
MAX_PROJECT = 1_000_000
MAX_VERSIONS = 30
ID = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$")
ENTITY = re.compile(r"\b[a-z][a-z0-9_]*\.[a-z0-9_]+\b")
MEDIA = re.compile(r"/local/studio/[^\s\"'<>?\)#;]+")


def resource_urls(text):
    if text.startswith('/local/studio/') and not any(char in text for char in '\"\'<>\n'):
        return [text.split('?', 1)[0].split('#', 1)[0]]
    quoted = re.findall(r'''["'](/local/studio/[^"'<>?\#]+)["']''', text)
    return quoted or [match[0] for match in MEDIA.finditer(text)]


def encoded(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def revision(project):
    return hashlib.sha256(encoded(project)).hexdigest() if project is not None else "missing"


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for item in value.values():
            yield from strings(item)
    elif isinstance(value, list):
        for item in value:
            yield from strings(item)


def rewrite(value, mapping):
    if isinstance(value, dict):
        return {key: rewrite(item, mapping) for key, item in value.items()}
    if isinstance(value, list):
        return [rewrite(item, mapping) for item in value]
    if isinstance(value, str):
        if value in mapping:
            return mapping[value]
        for source in sorted(resource_urls(value), key=len, reverse=True):
            if source in mapping:
                value = value.replace(source, mapping[source])
        return value
    return value


def entities(project):
    found = set()
    def walk(value, key=""):
        if isinstance(value, dict):
            for name, item in value.items():
                walk(item, name)
        elif isinstance(value, list):
            for item in value:
                walk(item, key)
        elif isinstance(value, str) and ("entity" in key.lower() or key in {"animationSource"}):
            found.update(ENTITY.findall(value))
    walk(project)
    return sorted(found)


def safe_name(name):
    path = PurePosixPath(name)
    if not name or "\\" in name or ":" in name or name.startswith("/") or any(part in {"", ".", ".."} for part in name.split("/")):
        raise ValueError("Invalid archive path")
    return path


def atomic(path, body):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + "." + uuid4().hex + ".tmp")
    try:
        temporary.write_bytes(body)
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


def package_archive(package):
    manifest = copy.deepcopy(package)
    icons = {}
    for item in [manifest, *manifest.get("widgets", [])]:
        value = item.pop("iconData", None)
        if value and item.get("icon"):
            icons[item["icon"]] = b64decode(value.split(",", 1)[1], validate=True)
    result = io.BytesIO()
    with ZipFile(result, "w", ZIP_DEFLATED) as archive:
        archive.writestr("manifest.json", encoded(manifest))
        for name, body in icons.items():
            archive.writestr(name, body)
    body = result.getvalue()
    read_package_zip(body)
    return body


class Conflict(ValueError):
    pass


class ProjectLibrary:
    def __init__(self, data, www, validator):
        self.data, self.www, self.validator = Path(data), Path(www), validator
        self.projects = self.data / "projects"
        self.history = self.data / "project_versions"

    def path(self, project_id):
        if not isinstance(project_id, str) or not ID.fullmatch(project_id):
            raise ValueError("Invalid project ID")
        return self.projects / (project_id + ".json")

    def read(self, project_id):
        path = self.path(project_id)
        return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else None

    def validate(self, project):
        if not self.validator(project) or len(encoded(project)) > MAX_PROJECT:
            raise ValueError("Invalid or oversized project")

    def snapshot(self, project_id, project, reason):
        self.validate(project)
        folder = self.history / project_id
        digest = revision(project)
        existing = self.versions(project_id)
        if existing and existing[0]["revision"] == digest:
            return
        stamp = datetime.now(timezone.utc).isoformat()
        document = {"id": uuid4().hex, "created": stamp, "reason": reason, "revision": digest, "project": project}
        path = folder / (document["id"] + ".json")
        atomic(path, encoded(document))
        return path

    def versions(self, project_id):
        self.path(project_id)
        result = []
        for path in (self.history / project_id).glob("*.json"):
            item = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(item, dict) or item.get('id') != path.stem or not re.fullmatch(r'[a-f0-9]{32}', path.stem) or item.get('revision') != revision(item.get('project')):
                raise ValueError('Corrupt project version')
            result.append(item)
        return sorted(result, key=lambda item: (item["created"], item["id"]), reverse=True)

    def save(self, project_id, project, expected=None, reason="save"):
        self.validate(project)
        with LOCK:
            before = self.read(project_id)
            if expected is not None and revision(before) != expected:
                raise Conflict("Project changed in another editor. Reload or import a copy.")
            if before == project:
                return revision(project)
            if before is not None:
                self.snapshot(project_id, before, "before-" + reason)
            snapshot = self.snapshot(project_id, project, reason)
            try:
                atomic(self.path(project_id), encoded(project))
            except Exception:
                if snapshot:
                    snapshot.unlink(missing_ok=True)
                raise
            for item in self.versions(project_id)[MAX_VERSIONS:]:
                (self.history / project_id / (item["id"] + ".json")).unlink(missing_ok=True)
            return revision(project)

    def delete(self, project_id, expected):
        with LOCK:
            before = self.read(project_id)
            if before is None or expected != revision(before):
                raise Conflict("Project changed or was deleted")
            self.snapshot(project_id, before, "before-delete")
            self.path(project_id).unlink()

    def get_version(self, project_id, version_id):
        return next((item for item in self.versions(project_id) if item["id"] == version_id), None)

    def export(self, project_id, packages, include_media=True, draft=None):
        with LOCK:
            project = self.read(project_id) if draft is None else draft
            if project is None:
                raise ValueError("Project not found")
            self.validate(project)
        body = io.BytesIO()
        inventory, missing = [], []
        resources = sorted({url for text in strings(project) for url in resource_urls(text)})
        total = 0
        with ZipFile(body, "w", ZIP_DEFLATED) as archive:
            archive.writestr("project.json", encoded(project))
            for source in resources:
                relative = str(safe_name(unquote(source.removeprefix("/local/studio/"))))
                path = (self.www / relative).resolve()
                if self.www.resolve() not in path.parents or path.is_symlink() or not path.is_file():
                    missing.append(source)
                    continue
                if path.stat().st_size > 20_000_000:
                    raise ValueError("Resource exceeds 20 MB")
                data = path.read_bytes()
                total += len(data)
                if total > MAX_EXPANDED - MAX_PROJECT:
                    raise ValueError("Project resources exceed archive limit")
                name = "media/" + relative
                inventory.append({"source": source, "path": name, "size": len(data), "sha256": hashlib.sha256(data).hexdigest(), "included": include_media})
                if include_media:
                    archive.writestr(name, data)
            used = set()
            for text in strings(project):
                if "/" in text:
                    used.add(text.split("/", 1)[0])
            dependencies = []
            for package in packages:
                if package["id"] not in used:
                    continue
                packed = package_archive(package)
                name = "packages/" + package["id"] + ".wg"
                total += len(packed)
                if total > MAX_EXPANDED - MAX_PROJECT:
                    raise ValueError("Project archive is too large")
                archive.writestr(name, packed)
                dependencies.append({"id": package["id"], "version": package["version"], "license": package.get("license", ""), "name": package.get("name", package["id"]), "path": name, "sha256": hashlib.sha256(packed).hexdigest()})
            manifest = {"format": "ugso-grafik-project", "version": 1, "studio": "0.1.309", "projectSha256": revision(project), "resources": inventory, "missingResources": missing, "packages": dependencies, "entities": entities(project)}
            archive.writestr("manifest.json", encoded(manifest))
        if body.tell() > MAX_ARCHIVE:
            raise ValueError("Archive exceeds 50 MB")
        return body.getvalue()

    def inspect(self, body, packages):
        if not 0 < len(body) <= MAX_ARCHIVE:
            raise ValueError("Archive must be between 1 byte and 50 MB")
        try:
            with ZipFile(io.BytesIO(body)) as archive:
                items = archive.infolist()
                if len(items) > 1002 or len({item.filename for item in items}) != len(items) or sum(item.file_size for item in items) > MAX_EXPANDED:
                    raise ValueError("Archive limits or duplicate entries")
                for item in items:
                    safe_name(item.filename)
                    if stat.S_ISLNK(item.external_attr >> 16) or item.flag_bits & 1:
                        raise ValueError("Symlinks and encrypted entries are not supported")
                if archive.getinfo("manifest.json").file_size > MAX_PROJECT or archive.getinfo("project.json").file_size > MAX_PROJECT:
                    raise ValueError("Oversized manifest or project")
                manifest = json.loads(archive.read("manifest.json"))
                project = json.loads(archive.read("project.json"))
                self.validate(project)
                if not isinstance(manifest, dict) or not isinstance(manifest.get('resources'), list) or not isinstance(manifest.get('packages'), list) or not isinstance(manifest.get('missingResources'), list) or len(manifest['resources']) > 1000 or len(manifest['packages']) > 100 or any(not isinstance(value, str) or not value.startswith('/local/studio/') for value in manifest['missingResources']):
                    raise ValueError("Invalid project manifest")
                if manifest.get("format") != "ugso-grafik-project" or manifest.get("version") != 1 or manifest.get("projectSha256") != revision(project):
                    raise ValueError("Unsupported project archive or checksum mismatch")
                allowed = {"manifest.json", "project.json"}
                sources, media, missing = set(), {}, list(manifest.get("missingResources", []))
                for entry in manifest["resources"]:
                    if not isinstance(entry, dict) or type(entry.get('included')) is not bool or not isinstance(entry.get('source'), str):
                        raise ValueError("Invalid resource manifest")
                    relative = str(safe_name(entry["path"]))
                    if not relative.startswith("media/") or unquote(entry["source"]) != "/local/studio/" + relative[6:] or entry["source"] in sources:
                        raise ValueError("Invalid resource manifest")
                    sources.add(entry["source"])
                    if entry["included"]:
                        allowed.add(relative)
                        info = archive.getinfo(relative)
                        if info.file_size > 20_000_000 or info.file_size != entry["size"]:
                            raise ValueError("Invalid resource size")
                        data = archive.read(relative)
                        if hashlib.sha256(data).hexdigest() != entry["sha256"]:
                            raise ValueError("Resource checksum mismatch")
                        media[entry["source"]] = (relative[6:], data)
                    elif not (self.www / relative[6:]).is_file():
                        missing.append(entry["source"])
                installed = {item["id"]: item for item in packages}
                dependencies, package_data = [], {}
                for item in manifest.get("packages", []):
                    name = str(safe_name(item["path"]))
                    if name != "packages/" + item["id"] + ".wg" or item["id"] in package_data or archive.getinfo(name).file_size > 2_000_000:
                        raise ValueError("Invalid package entry")
                    packed = archive.read(name)
                    if hashlib.sha256(packed).hexdigest() != item["sha256"]:
                        raise ValueError("Package checksum mismatch")
                    checked = read_package_zip(packed)
                    if checked["id"] != item["id"] or checked["version"] != item["version"]:
                        raise ValueError("Package identity mismatch")
                    package_data[item["id"]] = checked
                    allowed.add(name)
                    dependencies.append({**item, "installed": installed.get(item["id"], {}).get("version"), "ready": installed.get(item["id"], {}).get("version") == item["version"]})
                if set(archive.namelist()) != allowed:
                    raise ValueError("Unexpected archive files")
                for text in strings(project):
                    for source in resource_urls(text):
                        relative = str(safe_name(unquote(source.removeprefix('/local/studio/'))))
                        target = (self.www / relative).resolve()
                        if self.www.resolve() not in target.parents:
                            raise ValueError('Resource outside Studio directory')
                        if source not in sources and not target.is_file():
                            missing.append(source)
                return {"project": project, "resources": media, "missingResources": sorted(set(missing)), "packages": dependencies, "packageData": package_data, "entities": entities(project), "sha256": hashlib.sha256(body).hexdigest()}
        except (BadZipFile, KeyError, TypeError, AttributeError, UnicodeError, json.JSONDecodeError, RuntimeError) as error:
            raise ValueError("Invalid project archive") from error

    def import_copy(self, inspected, name, mapping, acknowledge=False, install_packages=False):
        if any(not item["ready"] and (item["installed"] or not install_packages) for item in inspected["packages"]):
            raise ValueError("Install the matching widget packages before importing")
        if inspected["missingResources"] and not acknowledge:
            raise ValueError("Missing resources require explicit acknowledgement")
        if not isinstance(mapping, dict) or set(mapping) - set(inspected["entities"]) or any(not ENTITY.fullmatch(value) for value in mapping.values()):
            raise ValueError("Invalid entity mapping")
        if not isinstance(name, str) or not name.strip() or len(name) > 100:
            raise ValueError("Invalid project name")
        for path in self.projects.glob('*.json'):
            existing = json.loads(path.read_text(encoding='utf-8'))
            if str(existing.get('name', '')).casefold() == name.strip().casefold():
                raise Conflict('Project name already exists; choose a different name')
        project_id = "import-" + uuid4().hex
        folder = self.www / "imports" / project_id
        remapping = dict(mapping)
        installed_paths = []
        try:
            for package in inspected["packages"]:
                if not package["ready"]:
                    target = self.data / "widget_packages" / (package["id"] + ".json")
                    if target.exists():
                        raise Conflict("Widget package changed after preview")
                    atomic(target, encoded(inspected["packageData"][package["id"]]))
                    installed_paths.append(target)
            for source, (relative, data) in inspected["resources"].items():
                destination = folder / relative
                atomic(destination, data)
                remapping[source] = "/local/studio/imports/" + project_id + "/" + relative
            project = rewrite(copy.deepcopy(inspected["project"]), remapping)
            project["name"] = name.strip()
            self.save(project_id, project, "missing", "import")
            return {"id": project_id, "revision": revision(project)}
        except Exception:
            if folder.exists() and folder.resolve().is_relative_to((self.www / 'imports').resolve()):
                shutil.rmtree(folder)
            for path in installed_paths:
                path.unlink(missing_ok=True)
            raise
