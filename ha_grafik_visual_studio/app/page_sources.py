"""Read-only, bounded registry metadata for the page generator."""
import re

COMMANDS = [
    "config/entity_registry/list", "config/device_registry/list",
    "config/area_registry/list", "config/floor_registry/list",
    "config/label_registry/list", "get_states",
]
ENTITY = re.compile(r"[a-z][a-z0-9_]*\.[a-z0-9_]+")


def source_catalog(responses):
    if not isinstance(responses, (list, tuple)) or len(responses) != 6:
        raise ValueError("Invalid registry response")
    if any(not isinstance(rows, list) or len(rows) > 100000 for rows in responses):
        raise ValueError("Invalid or oversized registry")

    def text(value, limit=255):
        return value[:limit] if isinstance(value, str) else None

    def rows(entries, fields, labels=False):
        result = []
        for entry in entries:
            if not isinstance(entry, dict):
                continue
            row = {key: text(entry.get(key)) for key in fields}
            if labels:
                row["labels"] = list(dict.fromkeys(
                    item for item in entry.get("labels", [])[:128]
                    if isinstance(item, str) and len(item) <= 255
                )) if isinstance(entry.get("labels"), list) else []
            result.append(row)
        return result

    entities, devices, areas, floors, labels, states = responses
    clean_states = []
    for entry in states:
        if not isinstance(entry, dict) or not ENTITY.fullmatch(str(entry.get("entity_id", ""))):
            continue
        attrs = entry.get("attributes") or {}
        attrs = attrs if isinstance(attrs, dict) else {}
        modes = attrs.get("supported_color_modes")
        clean_states.append({
            "entity_id": entry["entity_id"], "state": text(entry.get("state"), 1000),
            "attributes": {
                "friendly_name": text(attrs.get("friendly_name")),
                "unit_of_measurement": text(attrs.get("unit_of_measurement"), 64),
                "icon": text(attrs.get("icon"), 100),
                "device_class": text(attrs.get("device_class"), 64),
                "supported_color_modes": [text(mode, 32) for mode in modes[:20] if isinstance(mode, str)] if isinstance(modes, list) else [],
            },
        })
    return {
        "entities": rows(entities, ["entity_id", "name", "original_name", "name_by_user", "device_id", "area_id", "disabled_by", "hidden_by", "entity_category"], True),
        "devices": rows(devices, ["id", "name", "name_by_user", "area_id", "disabled_by"], True),
        "areas": rows(areas, ["area_id", "name", "floor_id"], True),
        "floors": rows(floors, ["floor_id", "name"]),
        "labels": rows(labels, ["label_id", "name"]),
        "states": clean_states,
    }
