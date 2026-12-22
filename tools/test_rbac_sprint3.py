#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pruebas unitarias de RBAC y Control de Acceso (Sprint 3, T3.4).

Valida estáticamente que las funciones RBAC y políticas RLS reforzadas
estén correctamente definidas en la migración SQL 004.
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SQL_DIR = ROOT / "architecture" / "sql"
OUT = ROOT / ".tmp" / "sprint3_rbac_audit.json"
OUT.parent.mkdir(exist_ok=True)

def run_rbac_tests():
    migration_file = SQL_DIR / "004_rbac_roles.sql"
    
    if not migration_file.exists():
        print(f"❌ Migración no encontrada: {migration_file}")
        return False

    content = migration_file.read_text(encoding="utf-8")
    
    print("=== Pruebas de RBAC y Permisos de Roles (Sprint 3 · T3.4) ===")
    
    checks = [
        ("Restricción check_rol_valido", "check_rol_valido"),
        ("Función es_analista_o_superior", "CREATE OR REPLACE FUNCTION es_analista_o_superior"),
        ("Función tiene_rol", "CREATE OR REPLACE FUNCTION tiene_rol"),
        ("Política portfolios SELECT", "portfolios_policy_select"),
        ("Política transactions SELECT", "transactions_policy_select"),
    ]
    
    resultados = []
    todas_ok = True
    
    for nombre, patron in checks:
        encontrado = patron in content
        estado = "PASS" if encontrado else "FAIL"
        if not encontrado:
            todas_ok = False
        resultados.append({"check": nombre, "pattern": patron, "status": estado})
        print(f"Validación RBAC: {nombre:<45} | [{estado}]")

    envelope = {
        "schema_version": "1.0.0",
        "timestamp": os.popen("date -u +%Y-%m-%dT%H:%M:%SZ").read().strip(),
        "exit_code": 0 if todas_ok else 1,
        "results": resultados,
        "summary": "Todas las validaciones RBAC del Sprint 3 pasaron" if todas_ok else "Faltan componentes RBAC"
    }

    OUT.write_text(json.dumps(envelope, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nReporte RBAC guardado en {OUT}")
    return todas_ok

if __name__ == "__main__":
    exito = run_rbac_tests()
    exit(0 if exito else 1)
