"""Read-only references in active saved Studio projects, including owned tabs."""
import json
import re
from urllib.parse import urlencode

ENTITY = re.compile(r"[a-z][a-z0-9_]*\.[a-z0-9_]+")


def find_usage(folder, entity, offset=0, limit=100):
    if not isinstance(entity, str) or not ENTITY.fullmatch(entity) or len(entity) > 200:
        raise ValueError("Invalid entity ID")
    if not 0 <= offset <= 10000 or not 1 <= limit <= 200:
        raise ValueError("Invalid result range")
    pattern = re.compile(r"(?<![a-zA-Z0-9_.])" + re.escape(entity) + r"(?![a-zA-Z0-9_.])")
    hits, skipped = [], []
    total, incomplete = 0, False

    def fields(value, path, context, depth=0):
        nonlocal total, incomplete
        if depth > 48:
            incomplete = True
            return
        if isinstance(value, dict):
            for key, item in value.items():
                fields(item, f"{path}.{key}" if path else key, context, depth+1)
        elif isinstance(value, list):
            for index, item in enumerate(value):
                fields(item, f"{path}[{index}]", context, depth+1)
        elif isinstance(value, str) and pattern.search(value):
            if offset <= total < offset+limit:
                kind = "binding" if "entity" in path.lower() or "Source" in path else "text"
                hits.append({**context,"path":path,"kind":kind})
            total += 1

    def widgets(rows, path, context, tabs=(), depth=0):
        nonlocal incomplete
        if depth > 16:
            incomplete = True
            return
        for index, widget in enumerate(rows if isinstance(rows, list) else []):
            if not isinstance(widget, dict):
                continue
            query = {"mode":"editor", "project":context["project_id"], "page":context["page_id"], "widget":widget.get("id", "")}
            if tabs:
                query["focusTabs"] = json.dumps(tabs, separators=(",", ":"))
            info = {**context,"widget_id":widget.get("id", ""),"widget_name":str(widget.get("name") or widget.get("title") or widget.get("type", ""))[:200],"href":"?"+urlencode(query)}
            widget_path = f"{path}[{index}]"
            fields({key:value for key,value in widget.items() if key != "tabSurfaces"}, widget_path, info)
            for tab_index, surface in enumerate(widget.get("tabSurfaces", []) or []):
                if isinstance(surface, dict):
                    own_path = f"{widget_path}.tabSurfaces[{tab_index}]"
                    fields({key:value for key,value in surface.items() if key != "widgets"}, own_path, info)
                    widgets(surface.get("widgets", []), own_path+".widgets", context, (*tabs,{"ownerId":widget.get("id", ""),"index":tab_index}), depth+1)

    files = sorted(folder.glob("*.json"))
    if len(files) > 1000:
        incomplete = True
    for path in files[:1000]:
        try:
            if not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,63}',path.stem) or path.is_symlink() or path.resolve().parent != folder.resolve() or path.stat().st_size > 1_000_000:
                raise ValueError("Invalid project file")
            project = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(project, dict):
                raise ValueError("Invalid project")
            context = {"project_id":path.stem,"project_name":str(project.get("name", path.stem))[:200],"page_id":"","page_name":"","widget_id":"","widget_name":"","href":"?"+urlencode({"mode":"editor","project":path.stem})}
            fields({key:value for key,value in project.items() if key not in {"pages","widgets"}}, "", context)
            if isinstance(project.get("widgets"), list):
                widgets(project["widgets"], "widgets", {**context,"page_id":"page-1"})
            for index, page in enumerate(project.get("pages", []) or []):
                if not isinstance(page, dict):
                    continue
                info = {**context,"page_id":page.get("id", ""),"page_name":str(page.get("name", ""))[:200]}
                info["href"] = "?"+urlencode({"mode":"editor","project":path.stem,"page":info["page_id"]})
                fields({key:value for key,value in page.items() if key != "widgets"}, f"pages[{index}]", info)
                widgets(page.get("widgets", []), f"pages[{index}].widgets", info)
        except (OSError, ValueError, TypeError, RecursionError):
            skipped.append(path.stem)
    return {"entity_id":entity,"results":hits,"total":total,"offset":offset,"limit":limit,"incomplete":incomplete,"skipped":skipped}
