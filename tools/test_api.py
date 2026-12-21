#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Handshake determinista de conectividad (Fase T, SOP architecture/T_handshake.md).

No imprime secretos. Escribe .tmp/test_api_result.json con el Envelope de gemini.md §2.1.
Exit codes: 0=ok, 1=payload/limite, 2=credencial o red, 3=permiso rojo.
"""
import hashlib
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env"
TMP = ROOT / ".tmp"
OUT = TMP / "test_api_result.json"
SCHEMA_VERSION = "1.0.0"
TIMEOUT = 8

REQUIRED = {
    "supabase": ["SUPABASE_URL", "SUPABASE_ANON_KEY"],
    "twelve_data": ["TWELVE_DATA_API_KEY"],
    "alpha_vantage": ["ALPHA_VANTAGE_API_KEY"],
    "gold_api": [],
    "binance": [],
}


def load_env():
    values = {}
    if ENV_FILE.exists():
        for raw in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            values[key.strip()] = value.strip().strip('"').strip("'")
    for key in set(values) | set(REQUIRED["supabase"]) | set(REQUIRED["twelve_data"]) | set(REQUIRED["alpha_vantage"]):
        if key in os.environ:
            values[key] = os.environ[key]
    return values


def fingerprint(value):
    return hashlib.sha256(value.encode("utf-8")).hexdigest()[:8] if value else None


def http_get(url, headers=None):
    req = urllib.request.Request(url, headers=headers or {}, method="GET")
    started = datetime.now(timezone.utc)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            return resp.status, body, _ms(started)
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode("utf-8", errors="replace"), _ms(started)
    except Exception as exc:  # URLError, timeout, etc.
        return None, "network_error: " + type(exc).__name__, _ms(started)


def _ms(started):
    return int((datetime.now(timezone.utc) - started).total_seconds() * 1000)


def parse_json(body):
    try:
        return json.loads(body)
    except (ValueError, TypeError):
        return None


def check_supabase(env):
    url = env.get("SUPABASE_URL", "").rstrip("/")
    keys = REQUIRED["supabase"]
    present = all(env.get(k) for k in keys)
    entry = _base("supabase", keys, env)
    if not present or not url:
        entry.update(status="skipped", message="missing_credentials")
        return entry
    headers = {"apikey": env.get("SUPABASE_ANON_KEY", "")}
    jwt = env.get("SUPABASE_JWT")
    if jwt:
        headers["Authorization"] = f"Bearer {jwt}"
    status, body, ms = http_get(url + "/auth/v1/health", headers=headers)
    entry.update(latency_ms=ms, http_status=status)
    if status == 200:
        entry.update(status="ok", message="auth_health_ok")
    else:
        entry.update(status="fail", message="auth_health_unexpected")
    return entry


def check_twelve(env):
    key_name = REQUIRED["twelve_data"][0]
    entry = _base("twelve_data", [key_name], env)
    if not env.get(key_name):
        entry.update(status="skipped", message="missing_credentials")
        return entry
    params = urllib.parse.urlencode({"symbol": "AAPL", "apikey": env[key_name]})
    status, body, ms = http_get("https://api.twelvedata.com/quote?" + params)
    payload = parse_json(body)
    entry.update(latency_ms=ms, http_status=status)
    if status == 200 and payload and payload.get("status") != "error":
        entry.update(status="ok", message="quote_shape_ok")
    elif payload and payload.get("status") == "error":
        entry.update(status="fail", message="api_error: " + str(payload.get("message", "unknown"))[:80])
    else:
        entry.update(status="fail", message="unexpected_response")
    return entry


def check_alpha(env):
    key_name = REQUIRED["alpha_vantage"][0]
    entry = _base("alpha_vantage", [key_name], env)
    if not env.get(key_name):
        entry.update(status="skipped", message="missing_credentials")
        return entry
    params = urllib.parse.urlencode({
        "function": "GLOBAL_QUOTE", "symbol": "IBM", "apikey": env[key_name]
    })
    status, body, ms = http_get("https://www.alphavantage.co/query?" + params)
    payload = parse_json(body) or {}
    entry.update(latency_ms=ms, http_status=status)
    if "Global Quote" in payload:
        entry.update(status="ok", message="global_quote_ok")
    elif "Note" in payload or "Information" in payload:
        entry.update(status="fail", message="rate_limit")
    else:
        entry.update(status="fail", message="unexpected_response")
    return entry


def check_gold(env):
    entry = _base("gold_api", [], env)
    status, body, ms = http_get("https://api.gold-api.com/price/XAU")
    payload = parse_json(body)
    entry.update(latency_ms=ms, http_status=status)
    if status == 200 and payload and "price" in payload:
        entry.update(status="ok", message="xau_price_ok", sample_price=str(payload["price"]))
    else:
        entry.update(status="fail", message="unexpected_response")
    return entry


def check_binance(env):
    entry = _base("binance", [], env)
    status, body, ms = http_get("https://api.binance.com/api/v3/ping")
    entry.update(latency_ms=ms, http_status=status)
    if status == 200 and parse_json(body) is not None:
        entry.update(status="ok", message="rest_ping_ok")
    else:
        entry.update(status="fail", message="unexpected_response")
    return entry


def _base(service, keys, env):
    return {
        "service": service,
        "keys": keys,
        "presente": all(env.get(k) for k in keys) if keys else True,
        "fingerprints": {k: fingerprint(env.get(k, "")) for k in keys},
        "status": "pending",
        "http_status": None,
        "latency_ms": None,
        "message": "",
    }


def main():
    started = datetime.now(timezone.utc)
    env = load_env()
    checks = [
        check_supabase(env),
        check_twelve(env),
        check_alpha(env),
        check_gold(env),
        check_binance(env),
    ]

    failed = [c for c in checks if c["status"] == "fail"]
    skipped = [c for c in checks if c["status"] == "skipped"]
    ok = not failed and not skipped

    if skipped or any("network_error" in c["message"] for c in failed):
        exit_code = 2
    elif failed:
        exit_code = 1
    else:
        exit_code = 0

    data = {"checks": checks, "summary": {
        "ok": sum(c["status"] == "ok" for c in checks),
        "fail": len(failed),
        "skipped": len(skipped),
    }}
    envelope = {
        "schema_version": SCHEMA_VERSION,
        "request_id": started.strftime("%Y%m%dT%H%M%SZ") + "-test-api",
        "produced_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "source": "test_api",
        "phase": "T",
        "ok": ok,
        "data": data,
        "errors": [{"code": c["service"], "message": c["message"]} for c in failed],
        "warnings": [{"code": c["service"], "message": c["message"]} for c in skipped],
        "exit_code": exit_code,
    }
    canonical = json.dumps(data, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    envelope["checksum_sha256"] = hashlib.sha256(canonical.encode("utf-8")).hexdigest()

    TMP.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(envelope, sort_keys=True, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")

    print("Fase T · Handshake de conectividad")
    print("servicio          estado     http   ms    detalle")
    for c in checks:
        print(f"{c['service']:<17} {c['status']:<10} {str(c['http_status'] or '-'):<5} {str(c['latency_ms'] or '-'):<5} {c['message']}")
    print(f"exit_code={exit_code} artefacto={OUT.relative_to(ROOT)}")
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
