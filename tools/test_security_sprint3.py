#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pruebas unitarias de aislamiento de roles y auditoría (Sprint 3, T3.1 / T3.2).

Valida estáticamente que los triggers de auditoría y las funciones de aislamiento
de roles estén correctamente declaradas en las migraciones SQL.
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SQL_DIR = ROOT / "architecture" / "sql"
OUT = ROOT / ".tmp" / "sprint3_security_audit.json"
OUT.parent.mkdir(exist_ok=True)

def run_sprint3_tests():
    migration_file = SQL_DIR / "003_trigger_audit_rls.sql"
    
    if not migration_file.exists():
        print(f"❌ Migración no encontrada: {migration_file}")
        return False

    content = migration_file.read_text(encoding="utf-8")
    
    print("=== Pruebas de Seguridad y Auditoría (Sprint 3 · T3.1 / T3.2) ===")
    
    checks = [
        ("Función registrar_auditoria_cambios", "CREATE OR REPLACE FUNCTION registrar_auditoria_cambios"),
        ("Trigger portfolios", "trg_audit_portfolios"),
        ("Trigger transactions", "trg_audit_transactions"),
        ("Trigger clients", "trg_audit_clients"),
        ("Trigger alerts", "trg_audit_alerts"),
        ("Seguridad SECURITY DEFINER", "SECURITY DEFINER"),
    ]
    
    resultados = []
    todas_ok = True
    
    for nombre, patron in checks:
        encontrado = patron in content
        estado = "PASS" if encontrado else "FAIL"
        if not encontrado:
            todas_ok = False
        resultados.append({"check": nombre, "pattern": patron, "status": estado})
        print(f"Validación: {nombre:<40} | [{estado}]")

    envelope = {
        "schema_version": "1.0.0",
        "timestamp": os.popen("date -u +%Y-%m-%dT%H:%M:%SZ").read().strip(),
        "exit_code": 0 if todas_ok else 1,
        "results": resultados,
        "summary": "Todas las validaciones de seguridad del Sprint 3 pasaron" if todas_ok else "Faltan componentes de seguridad"
    }

    OUT.write_text(json.dumps(envelope, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nReporte de seguridad guardado en {OUT}")
    return todas_ok

if __name__ == "__main__":
    exito = run_sprint3_tests()
    exit(0 if exito else 1)
