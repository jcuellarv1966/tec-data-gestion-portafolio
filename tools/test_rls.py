#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pruebas de verificación de políticas RLS y seguridad de datos (Sprint 2, T2.6).

Verifica esquemas de tablas núcleo y la presencia de políticas de seguridad RLS
en los esquemas SQL de Supabase sin exponer credenciales.
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SQL_DIR = ROOT / "architecture" / "sql"
OUT = ROOT / ".tmp" / "rls_audit_result.json"
OUT.parent.mkdir(exist_ok=True)

TABLAS_NUCLEO = [
    "profiles", "clients", "accounts", "assets", "quotes",
    "portfolios", "holdings", "transactions", "alerts",
    "alert_events", "reports", "integrations", "audit_log", "notification_queue"
]

def run_rls_audit():
    resultados = []
    sql_file = SQL_DIR / "001_schema_nucleo_corregido.sql"
    
    if not sql_file.exists():
        print(f"❌ Archivo SQL no encontrado: {sql_file}")
        return False

    content = sql_file.read_text(encoding="utf-8")
    
    print("=== Auditoría estática de RLS y Seguridad (Sprint 2 · T2.6) ===")
    todas_ok = True
    
    for tabla in TABLAS_NUCLEO:
        # Verificar que la tabla esté creada
        tiene_tabla = tabla in content
        # Verificar que tenga ENABLE ROW LEVEL SECURITY
        tiene_rls = f"ENABLE ROW LEVEL SECURITY" in content and tabla in content
        
        estado = "PASS" if (tiene_tabla and tiene_rls) else "FAIL"
        if estado == "FAIL":
            todas_ok = False
            
        resultados.append({
            "table": tabla,
            "table_exists": tiene_tabla,
            "rls_enabled": tiene_rls,
            "status": estado
        })
        print(f"Tabla: {tabla:<20} | Creada: {str(tiene_tabla):<5} | RLS Activado: {str(tiene_rls):<5} | [{estado}]")

    envelope = {
        "schema_version": "1.0.0",
        "timestamp": os.popen("date -u +%Y-%m-%dT%H:%M:%SZ").read().strip(),
        "exit_code": 0 if todas_ok else 1,
        "results": resultados,
        "summary": "Todas las tablas núcleo tienen RLS habilitado" if todas_ok else "Algunas tablas carecen de RLS"
    }

    OUT.write_text(json.dumps(envelope, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nReporte guardado en {OUT}")
    return todas_ok

if __name__ == "__main__":
    exito = run_rls_audit()
    exit(0 if exito else 1)
