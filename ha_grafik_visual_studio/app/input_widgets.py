"""Typed, single-helper input commands. Never dispatch before validating HA metadata."""
import math
import re
from datetime import date, time, datetime
from decimal import Decimal

INPUT_ATTRIBUTES = {"min", "max", "step", "mode", "has_date", "has_time"}


def input_target(request):
    if not isinstance(request, dict) or request.get("input_type") not in {"text", "number", "time", "date", "datetime"}:
        raise ValueError("Invalid input type")
    entity = request.get("entity_id")
    if not isinstance(entity, str) or not re.fullmatch(r"(?:input_number|input_text|input_datetime)\.[a-z0-9_]+", entity):
        raise ValueError("Input requires an explicitly selected HA helper")
    return entity


def input_command(request, entry):
    entity = input_target(request)
    if not isinstance(entry, dict) or entry.get("entity_id") != entity or entry.get("state") in {None, "unknown", "unavailable"}:
        raise ValueError("Input helper unavailable")
    kind, value = request["input_type"], request.get("value")
    domain = entity.split(".")[0]
    attrs = entry.get("attributes") or {}
    if not isinstance(attrs, dict):
        raise ValueError("Invalid helper metadata")
    service, data = "set_value", {"value": value}
    if kind == "text":
        if domain != "input_text" or not isinstance(value, str) or len(value) > 255:
            raise ValueError("Invalid text helper value")
        minimum, maximum = attrs.get("min", 0), attrs.get("max", 255)
        if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) for v in (minimum, maximum)) or not 0 <= minimum <= maximum <= 255 or not minimum <= len(value) <= maximum:
            raise ValueError("Text length outside helper limits")
    elif kind == "number":
        if domain != "input_number" or isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
            raise ValueError("Invalid numeric helper value")
        minimum, maximum, step = (attrs.get(key) for key in ("min", "max", "step"))
        if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) for v in (minimum, maximum, step)) or step <= 0 or not minimum <= value <= maximum:
            raise ValueError("Number outside helper limits")
        lattice = (Decimal(str(value)) - Decimal(str(minimum))) / Decimal(str(step))
        if abs(lattice - lattice.to_integral_value()) > Decimal('0.00000001'):
            raise ValueError("Number does not match helper step")
    else:
        flags = {"date": (True, False), "time": (False, True), "datetime": (True, True)}[kind]
        if domain != "input_datetime" or attrs.get("has_date") is not flags[0] or attrs.get("has_time") is not flags[1] or not isinstance(value, str):
            raise ValueError("Date/time input does not match helper capabilities")
        patterns = {"date": r"\d{4}-\d{2}-\d{2}", "time": r"\d{2}:\d{2}(?::\d{2})?", "datetime": r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?"}
        if not re.fullmatch(patterns[kind], value):
            raise ValueError("Invalid local date/time")
        try:
            parsed = {"date": date.fromisoformat, "time": time.fromisoformat, "datetime": datetime.fromisoformat}[kind](value)
        except ValueError:
            raise ValueError("Invalid local date/time") from None
        service = "set_datetime"
        data = {kind: parsed.isoformat(sep=" ") if kind == "datetime" else parsed.isoformat()}
    return {"type": "call_service", "domain": domain, "service": service, "target": {"entity_id": entity}, "service_data": data}
