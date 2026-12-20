#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Validador de contratos JSON (Fase A, SOP antes que código).

Valida que los archivos JSON en .tmp/ cumplan con los esquemas definidos en
gemini.md §2 (Envelope v1.0.0, ToolRunResult v1.0.0).

No imprime secretos. Escribe .tmp/validar_contratos_result.json con el Envelope.
Exit codes: 0=ok, 1=fallo de validación, 2=error de archivo o red, 3=permiso rojo.
"""
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TMP = ROOT / ".tmp"
OUT = TMP / "validar_contratos_result.json"
SCHEMA_VERSION = "1.0.0"
TIMEOUT = 8

# Esquemas requeridos (claves obligatorias por tipo de documento)
REQUIRED_KEYS = {
    "envelope": ["schema_version", "request_id", "produced_at", "source", "phase", "ok", "data", "errors", "warnings", "checksum_sha256"],
    "tool_run_result": ["schema_version", "tool", "exit_code", "started_at", "finished_at", "duration_ms", "inputs_hash", "outputs_hash", "artifacts"],
}

EXIT_CODES = {0: "éxito", 1: "fallo de validación/datos", 2: "fallo de conexión/credenciales", 3: "bloqueo de permiso (Nivel Rojo)"}


def sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _ms(started):
    return int((datetime.now(timezone.utc) - started).total_seconds() * 1000)


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8")), None
    except (FileNotFoundError, json.JSONDecodeError, OSError) as exc:
        return None, str(exc)


def validate_envelope(data):
    """Valida que un documento cumpla con el Envelope v1.0.0 (gemini.md §2.1)."""
    errores = []
    for key in REQUIRED_KEYS["envelope"]:
        if key not in data:
            errores.append(f"clave faltante: {key}")
    if data.get("schema_version") != SCHEMA_VERSION:
        errores.append(f"schema_version debe ser {SCHEMA_VERSION}")
    if not isinstance(data.get("errors"), list):
        errores.append("errors no es lista")
    if not isinstance(data.get("warnings"), list):
        errores.append("warnings no es lista")
    if not isinstance(data.get("ok"), bool):
        errores.append("ok no es booleano")
    if data.get("checksum_sha256") and len(data["checksum_sha256"]) != 64:
        errores.append("checksum_sha256 no tiene 64 caracteres hex")
    return errores


def validate_tool_run_result(data):
    """Valida que un documento cumpla con ToolRunResult (gemini.md §2.5)."""
    errores = []
    for key in REQUIRED_KEYS["tool_run_result"]:
        if key not in data:
            errores.append(f"clave faltante: {key}")
    if data.get("schema_version") != SCHEMA_VERSION:
        errores.append(f"schema_version debe ser {SCHEMA_VERSION}")
    exit_code = data.get("exit_code")
    if not isinstance(exit_code, int):
        errores.append("exit_code no es entero")
    elif exit_code not in [0, 1, 2, 3]:
        errores.append(f"exit_code fuera de rango: {exit_code}")
    return errores


def detect_document_type(data):
    """Detecta el tipo de documento basado en sus claves."""
    if "tool" in data and "exit_code" in data and "artifacts" in data:
        return "tool_run_result"
    if "request_id" in data and "checksum_sha256" in data:
        return "envelope"
    return "desconocido"


def main():
    started = datetime.now(timezone.utc)
    TMP.mkdir(parents=True, exist_ok=True)

    # Buscar archivos JSON en .tmp/
    json_files = sorted(TMP.glob("*.json"))
    resultados = []
    todos_ok = True

    for json_file in json_files:
        data, error = load_json(json_file)
        if error:
            resultados.append({
                "archivo": str(json_file.relative_to(ROOT)),
                "tipo": "desconocido",
                "valido": False,
                "errores": [f"no se pudo leer: {error}"],
            })
            todos_ok = False
            continue

        tipo = detect_document_type(data)
        if tipo == "desconocido":
            resultados.append({
                "archivo": str(json_file.relative_to(ROOT)),
                "tipo": tipo,
                "valido": False,
                "errores": ["tipo de documento no reconocido"],
            })
            todos_ok = False
            continue

        if tipo == "envelope":
            errores = validate_envelope(data)
        elif tipo == "tool_run_result":
            errores = validate_tool_run_result(data)
        else:
            errores = ["tipo no soportado"]

        valido = len(errores) == 0
        if not valido:
            todos_ok = False

        resultados.append({
            "archivo": str(json_file.relative_to(ROOT)),
            "tipo": tipo,
            "valido": valido,
            "errores": errores,
        })

    exit_code = 0 if todos_ok else 1

    data = {
        "archivos_evaluados": len(resultados),
        "validos": sum(1 for r in resultados if r["valido"]),
        "invalidos": sum(1 for r in resultados if not r["valido"]),
        "detalle": resultados,
    }

    envelope = {
        "schema_version": SCHEMA_VERSION,
        "request_id": started.strftime("%Y%m%dT%H%M%SZ") + "-validar-contratos",
        "produced_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "source": "validar_contratos",
        "phase": "A",
        "ok": todos_ok,
        "data": data,
        "errors": [{"code": r["archivo"], "message": "; ".join(r["errores"])} for r in resultados if not r["valido"]],
        "warnings": [],
        "exit_code": exit_code,
    }
    canonical = json.dumps(data, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    envelope["checksum_sha256"] = sha256_hex(canonical)

    OUT.write_text(json.dumps(envelope, sort_keys=True, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")

    print("Fase A · Validación de contratos JSON")
    print("archivo                          tipo              válido  errores")
    for r in resultados:
        err_count = len(r["errores"])
        print(f"{r['archivo']:<30} {r['tipo']:<17} {str(r['valido']):<7} {err_count}")
    print(f"exit_code={exit_code} artefacto={OUT.relative_to(ROOT)}")
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
