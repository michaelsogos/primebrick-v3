#!/usr/bin/env python3
"""
glitchtip-translator — OTLP/JSON logs → Sentry-envelope bridge.

Lives in infrastructure, NEVER in the bricks: the bricks emit standard OTel
logs only (ratified constraint — zero vendor coupling in application code).
The otel-collector forwards error-class records (severity >= 17, filter
already in the pipeline) to this service with `encoding: json`; every record
is converted into a Sentry envelope and posted to GlitchTip's envelope
endpoint, which is what makes errors aggregate into Issues (grouping,
counts, regression workflow) instead of flat log rows.

Pure stdlib — the container image is stock python:3.12-alpine with this
file mounted from a configmap. Stateless; safe to restart any time.
"""
import gzip
import json
import os
import time
import uuid
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

GLITCHTIP_URL = os.environ.get(
    "GLITCHTIP_ENVELOPE_URL",
    "http://glitchtip-web.prime-infra-observability.svc.cluster.local/api/1/envelope/",
)
SENTRY_KEY = os.environ.get("GLITCHTIP_SENTRY_KEY", "")
LISTEN_PORT = int(os.environ.get("LISTEN_PORT", "8080"))

AUTH_HEADER = (
    f"Sentry sentry_version=7, sentry_key={SENTRY_KEY}, "
    "sentry_client=primebrick-otlp-translator/1.0"
)


def attr_map(attrs):
    """OTLP/JSON attributes: [{key, value: {stringValue|intValue|...}}] → flat dict."""
    out = {}
    for a in attrs or []:
        v = a.get("value") or {}
        for key in ("stringValue", "intValue", "doubleValue", "boolValue"):
            if key in v:
                out[a.get("key", "")] = v[key]
                break
        else:
            if "arrayValue" in v:
                out[a.get("key", "")] = json.dumps(v["arrayValue"])
    return out


def parse_node_frames(stack):
    """Node stack lines → sentry frames (caller-first order, crash frame last)."""
    frames = []
    for line in (stack or "").splitlines():
        line = line.strip()
        if not line.startswith("at "):
            continue
        fn = ""
        rest = line[3:]
        filename, lineno, colno = None, None, None
        if "(" in rest and rest.endswith(")"):
            fn, loc = rest.split("(", 1)
            fn = fn.strip() or ""
            loc = loc[:-1]
        else:
            loc = rest
        parts = loc.rsplit(":", 2)
        if len(parts) == 3 and parts[1].isdigit():
            filename = parts[0]
            lineno = int(parts[1])
            colno = int(parts[2]) if parts[2].isdigit() else None
        else:
            filename = loc
        frames.append({
            "filename": (filename or "")[-240:],
            "function": fn[:240],
            **({"lineno": lineno} if lineno else {}),
            **({"colno": colno} if colno else {}),
        })
    frames.reverse()
    return frames


def severity_to_level(sev):
    try:
        sev = int(sev or 0)
    except (TypeError, ValueError):
        sev = 0
    if sev >= 21:
        return "fatal"
    if sev >= 17:
        return "error"
    if sev >= 13:
        return "warning"
    return "info"


def build_event(rec, resource_attrs):
    attrs = attr_map(rec.get("attributes"))
    exc_type = attrs.get("exception.type")
    exc_msg = attrs.get("exception.message")
    exc_stack = attrs.get("exception.stacktrace")
    body = (rec.get("body") or {}).get("stringValue", "")

    event_id = uuid.uuid4().hex
    try:
        ts = int(rec.get("timeUnixNano", "0")) / 1e9
    except (TypeError, ValueError):
        ts = time.time()
    if ts <= 0:
        ts = time.time()

    service = resource_attrs.get("service.name", "unknown")
    trace_id = rec.get("traceId", "") or ""
    span_id = rec.get("spanId", "") or ""

    event = {
        "event_id": event_id,
        "platform": "node",
        "timestamp": ts,
        "level": severity_to_level(rec.get("severityNumber")),
        "logger": service,
        "message": body or exc_msg or "",
        "tags": {
            "service": service,
            "trace_id": trace_id,
            "span_id": span_id,
            "host": resource_attrs.get("host.name", ""),
            "service_instance": resource_attrs.get("service.instance.id", ""),
        },
        "sdk": {"name": "primebrick.otlp-translator", "version": "1.0.0"},
    }
    if exc_type:
        val = {
            "type": exc_type,
            "value": exc_msg or "",
        }
        frames = parse_node_frames(exc_stack)
        if frames:
            val["stacktrace"] = {"frames": frames}
        event["exception"] = {"values": [val]}
    return event_id, event


def post_envelope(event_id, event):
    payload = json.dumps(event, separators=(",", ":"))
    body = (
        json.dumps({"event_id": event_id}) + "\n"
        + json.dumps({"type": "event", "length": len(payload)}) + "\n"
        + payload
    ).encode("utf-8")
    req = urllib.request.Request(
        GLITCHTIP_URL,
        data=body,
        headers={
            "Content-Type": "application/x-sentry-envelope",
            "X-Sentry-Auth": AUTH_HEADER,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return resp.status


stats = {"requests": 0, "records": 0, "events": 0, "errors": 0}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):  # silence default access log noise
        pass

    def _send(self, code, obj):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/healthz":
            self._send(200, {"ok": True, **stats})
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self):
        if not self.path.startswith("/v1/logs"):
            self._send(404, {"error": "not found"})
            return
        stats["requests"] += 1
        try:
            raw = self.rfile.read(int(self.headers.get("Content-Length", "0")))
            if self.headers.get("Content-Encoding") == "gzip":
                raw = gzip.decompress(raw)
            payload = json.loads(raw.decode("utf-8"))
        except Exception as exc:  # malformed input: accept+drop, never retry-loop the collector
            print(f"[translator] malformed payload dropped: {exc}", flush=True)
            self._send(200, {"dropped": "malformed"})
            return

        sent = 0
        failed = 0
        for rl in payload.get("resourceLogs", []):
            resource_attrs = attr_map((rl.get("resource") or {}).get("attributes"))
            for sl in rl.get("scopeLogs", []):
                for rec in sl.get("logRecords", []):
                    stats["records"] += 1
                    try:
                        sev = int(rec.get("severityNumber", 0) or 0)
                    except (TypeError, ValueError):
                        sev = 0
                    attrs = attr_map(rec.get("attributes"))
                    if sev < 17 and "exception.type" not in attrs:
                        continue
                    try:
                        event_id, event = build_event(rec, resource_attrs)
                        post_envelope(event_id, event)
                        sent += 1
                        stats["events"] += 1
                    except Exception as exc:
                        failed += 1
                        stats["errors"] += 1
                        print(f"[translator] envelope post failed: {exc}", flush=True)
        if sent or failed:
            print(f"[translator] batch: {sent} envelopes posted, {failed} failed", flush=True)
        self._send(200, {"sent": sent, "failed": failed})


if __name__ == "__main__":
    if not SENTRY_KEY:
        print("[translator] WARNING: GLITCHTIP_SENTRY_KEY empty — posts will 403", flush=True)
    srv = ThreadingHTTPServer(("0.0.0.0", LISTEN_PORT), Handler)
    print(f"[translator] listening on :{LISTEN_PORT} -> {GLITCHTIP_URL}", flush=True)
    srv.serve_forever()
