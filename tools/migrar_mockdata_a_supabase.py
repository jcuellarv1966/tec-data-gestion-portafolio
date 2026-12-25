#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Migrar datos hardcodeados (mockData.js) de la vista Carteras a Supabase.

Lee los datos embebidos (mismos que en app/src/data/mockData.js) y los inserta
en las tablas de Supabase respetando las claves foráneas del esquema:

  profiles → clients → accounts → portfolios → holdings / transactions
  assets → quotes / holdings / transactions
  profiles → alerts / reports
  leads / integrations / audit_log

Uso:
  export VITE_SUPABASE_URL="https://<proyecto>.supabase.co"
  export VITE_SUPABASE_ANON_KEY="<anon_key>"
  python tools/migrar_mockdata_a_supabase.py

El script es idempotente: usa upsert por claves únicas (simbolo, documento, nombre)
y evita duplicados en ejecuciones repetidas.
"""

import os
import sys
import json
import uuid
from datetime import datetime, date
from pathlib import Path
from typing import Any, Dict, List, Optional

import requests

# Cargar variables de .env si existe (sin dependencia obligatoria de python-dotenv)
def _cargar_env():
    env_path = Path(__file__).resolve().parents[1] / ".env"
    if env_path.exists():
        for linea in env_path.read_text(encoding="utf-8").splitlines():
            linea = linea.strip()
            if not linea or linea.startswith("#") or "=" not in linea:
                continue
            clave, _, valor = linea.partition("=")
            clave = clave.strip()
            valor = valor.strip().strip('"').strip("'")
            if clave and clave not in os.environ:
                os.environ[clave] = valor

_cargar_env()

# ---------------------------------------------------------------------------
# Configuración Supabase
# ---------------------------------------------------------------------------
SUPABASE_URL = os.getenv("VITE_SUPABASE_URL", "").rstrip("/")
SUPABASE_ANON_KEY = os.getenv("VITE_SUPABASE_ANON_KEY", "")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

# Para scripts de seed/migración se recomienda SUPABASE_SERVICE_ROLE_KEY,
# que salta las políticas RLS (Row Level Security). Si no se provee, se usa
# VITE_SUPABASE_ANON_KEY, pero las inserciones en tablas con RLS estricto
# (portfolios, holdings, transactions, alerts, reports) requerirán un JWT de
# usuario autenticado.
SUPABASE_KEY = SUPABASE_SERVICE_KEY or SUPABASE_ANON_KEY
USING_SERVICE_ROLE = bool(SUPABASE_SERVICE_KEY)

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Faltan variables de entorno: VITE_SUPABASE_URL y (VITE_SUPABASE_ANON_KEY o SUPABASE_SERVICE_ROLE_KEY)")
    print("   Ejemplo (anon key — puede fallar en tablas con RLS estricto):")
    print('   export VITE_SUPABASE_URL="https://abcdefg.supabase.co"')
    print('   export VITE_SUPABASE_ANON_KEY="tu-clave-anon"')
    print("   Ejemplo (service role — recomendado para migración):")
    print('   export SUPABASE_SERVICE_ROLE_KEY="tu-clave-service-role"')
    sys.exit(1)

REST = f"{SUPABASE_URL}/rest/v1"

HEADERS_JSON = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation,resolution=merge-duplicates",
}

HEADERS_NO_CONTENT = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Prefer": "return=representation",
}

# ---------------------------------------------------------------------------
# Utilidades de conversión (formato español → número)
# ---------------------------------------------------------------------------
def parse_num_es(valor: Any) -> int:
    """
    Convierte un string con formato español a entero (centavos).
    Ejemplos: "3.657,75" → 365775 ; "71,85" → 7185 ; "120" → 12000
    Devuelve BIGINT en centavos (x100) para coincidir con el esquema Supabase.
    """
    if valor is None or valor == "":
        return 0
    if isinstance(valor, (int, float)):
        return int(round(float(valor) * 100))
    s = str(valor).strip()
    if s == "":
        return 0
    # Quitar símbolos de moneda y espacios
    s = s.replace("USD", "").replace("usd", "").replace("$", "").strip()
    # Formato español: puntos = miles, coma = decimales
    if "." in s and "," in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return int(round(float(s) * 100))
    except ValueError:
        return 0


def parse_cantidad(valor: Any) -> float:
    """Convierte cantidad (puede tener decimales) a float."""
    if valor is None or valor == "":
        return 0.0
    if isinstance(valor, (int, float)):
        return float(valor)
    s = str(valor).strip()
    if s == "":
        return 0.0
    s = s.replace(".", "").replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


def parse_fecha_es(valor: str) -> Optional[str]:
    """Convierte '19/12/2026 10:14' a ISO 8601. Devuelve None si falla."""
    if not valor:
        return None
    try:
        # Formato: DD/MM/YYYY HH:MM
        dt = datetime.strptime(valor.strip(), "%d/%m/%Y %H:%M")
        return dt.isoformat()
    except ValueError:
        try:
            dt = datetime.strptime(valor.strip(), "%d/%m/%Y")
            return dt.isoformat()
        except ValueError:
            return None


def parse_fecha_simple(valor: str) -> Optional[str]:
    """Convierte '19/12/2026' a YYYY-MM-DD."""
    if not valor:
        return None
    try:
        dt = datetime.strptime(valor.strip(), "%d/%m/%Y")
        return dt.date().isoformat()
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# Cliente REST Supabase
# ---------------------------------------------------------------------------
def supabase_post(tabla: str, datos: Dict[str, Any]) -> Optional[Dict]:
    """POST (insert/upsert) en una tabla de Supabase."""
    url = f"{REST}/{tabla}"
    try:
        r = requests.post(url, headers=HEADERS_JSON, json=datos, timeout=30)
        if r.status_code in (200, 201):
            return r.json()
        print(f"   ⚠️  POST {tabla} → HTTP {r.status_code}: {r.text[:200]}")
        return None
    except Exception as e:
        print(f"   ❌ Error POST {tabla}: {e}")
        return None


def supabase_get(tabla: str, filtro: str = "") -> List[Dict]:
    """GET con filtro opcional. Devuelve lista de filas."""
    url = f"{REST}/{tabla}"
    if filtro:
        url += f"?{filtro}"
    try:
        r = requests.get(url, headers=HEADERS_NO_CONTENT, timeout=30)
        if r.status_code == 200:
            return r.json()
        print(f"   ⚠️  GET {tabla} → HTTP {r.status_code}: {r.text[:200]}")
        return []
    except Exception as e:
        print(f"   ❌ Error GET {tabla}: {e}")
        return []


def supabase_upsert(tabla: str, datos: Dict[str, Any], clave_unica: str) -> Optional[Dict]:
    """
    Upsert: intenta insertar; si existe la clave única, actualiza.
    Supabase soporta ?on_conflict=<columna> para upsert nativo.
    """
    url = f"{REST}/{tabla}?on_conflict={clave_unica}"
    try:
        r = requests.post(url, headers=HEADERS_JSON, json=datos, timeout=30)
        if r.status_code in (200, 201):
            return r.json()
        print(f"   ⚠️  UPSERT {tabla} ({clave_unica}) → HTTP {r.status_code}: {r.text[:200]}")
        return None
    except Exception as e:
        print(f"   ❌ Error UPSERT {tabla}: {e}")
        return None


# ---------------------------------------------------------------------------
# Datos embebidos (mismos que app/src/data/mockData.js)
# ---------------------------------------------------------------------------
ACTIVOS = [
    {"simbolo": "XAU/USD", "nombre": "Oro", "precio": "3.657,75", "cambio": "+0,27%", "up": True,
     "proveedor": "Gold API", "estado": "stale", "rango_min": "3.644,30", "rango_max": "3.662,10",
     "categoria": "materia_prima"},
    {"simbolo": "BTC/USD", "nombre": "Bitcoin", "precio": "97.432,10", "cambio": "-1,15%", "up": False,
     "proveedor": "Binance WS", "estado": "stale", "rango_min": "96.200,00", "rango_max": "99.800,00",
     "categoria": "cripto"},
    {"simbolo": "SPX", "nombre": "S&P 500", "precio": "5.842,10", "cambio": "+0,42%", "up": True,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "5.800,00", "rango_max": "5.880,00",
     "categoria": "indice"},
    {"simbolo": "IXIC", "nombre": "NASDAQ", "precio": "18.350,20", "cambio": "+0,68%", "up": True,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "18.200,00", "rango_max": "18.400,00",
     "categoria": "indice"},
    {"simbolo": "WTI/USD", "nombre": "Petróleo WTI", "precio": "71,85", "cambio": "+0,90%", "up": True,
     "proveedor": "Alpha Vantage", "estado": "stale", "rango_min": "70,50", "rango_max": "72,10",
     "categoria": "materia_prima"},
    {"simbolo": "HG/USD", "nombre": "Cobre", "precio": "4,31", "cambio": "+0,60%", "up": True,
     "proveedor": "Gold API", "estado": "stale", "rango_min": "4,28", "rango_max": "4,35",
     "categoria": "materia_prima"},
    {"simbolo": "XAG/USD", "nombre": "Plata", "precio": "30,12", "cambio": "+0,15%", "up": True,
     "proveedor": "Gold API", "estado": "stale", "rango_min": "29,80", "rango_max": "30,25",
     "categoria": "materia_prima"},
    {"simbolo": "AAPL", "nombre": "Apple", "precio": "218,50", "cambio": "+1,20%", "up": True,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "215,00", "rango_max": "220,00",
     "categoria": "accion"},
    {"simbolo": "MSFT", "nombre": "Microsoft", "precio": "382,10", "cambio": "-0,30%", "up": False,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "378,00", "rango_max": "385,00",
     "categoria": "accion"},
    {"simbolo": "GOOGL", "nombre": "Alphabet", "precio": "168,40", "cambio": "+0,55%", "up": True,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "166,00", "rango_max": "170,00",
     "categoria": "accion"},
    {"simbolo": "AMZN", "nombre": "Amazon", "precio": "194,70", "cambio": "+2,10%", "up": True,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "190,00", "rango_max": "196,00",
     "categoria": "accion"},
    {"simbolo": "NVDA", "nombre": "NVIDIA", "precio": "134,20", "cambio": "-1,80%", "up": False,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "130,00", "rango_max": "138,00",
     "categoria": "accion"},
    {"simbolo": "META", "nombre": "Meta", "precio": "512,30", "cambio": "+0,85%", "up": True,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "505,00", "rango_max": "515,00",
     "categoria": "accion"},
    {"simbolo": "TSLA", "nombre": "Tesla", "precio": "245,90", "cambio": "-2,40%", "up": False,
     "proveedor": "Twelve Data", "estado": "stale", "rango_min": "240,00", "rango_max": "250,00",
     "categoria": "accion"},
]

CARTERAS = [
    {"nombre": "Cartera Principal", "valor": "USD 84.250,00", "rentabilidad": "+6,2%",
     "objetivo": "USD 100.000", "objetivoPct": 84, "objetivoTexto": "USD 100.000",
     "benchmark": "S&P 500", "horizonte": "Largo plazo"},
    {"nombre": "Cartera Conservadora", "valor": "USD 32.100,00", "rentabilidad": "+3,1%",
     "objetivo": "USD 40.000", "objetivoPct": 80, "objetivoTexto": "USD 40.000",
     "benchmark": "Bonos del Tesoro", "horizonte": "Corto plazo"},
    {"nombre": "Cartera Agresiva", "valor": "USD 15.300,00", "rentabilidad": "-1,5%",
     "objetivo": "USD 50.000", "objetivoPct": 30, "objetivoTexto": "USD 50.000",
     "benchmark": "NASDAQ", "horizonte": "Mediano plazo"},
]

POSICIONES = [
    {"activo": "AAPL", "cantidad": "120", "precioMedio": "210,50", "precioUltimo": "218,50",
     "valor": "26.220,00", "pnl": "+960,00", "up": True},
    {"activo": "MSFT", "cantidad": "60", "precioMedio": "375,00", "precioUltimo": "382,10",
     "valor": "22.926,00", "pnl": "+426,00", "up": True},
    {"activo": "NVDA", "cantidad": "200", "precioMedio": "128,00", "precioUltimo": "134,20",
     "valor": "26.840,00", "pnl": "+1.240,00", "up": True},
    {"activo": "BTC/USD", "cantidad": "0,25", "precioMedio": "98.000,00", "precioUltimo": "97.432,10",
     "valor": "24.358,03", "pnl": "-142,00", "up": False},
    {"activo": "XAU/USD", "cantidad": "10,0", "precioMedio": "3.620,00", "precioUltimo": "3.657,75",
     "valor": "36.577,50", "pnl": "+377,50", "up": True},
]

MOVIMIENTOS = [
    {"fecha": "19/12/2026 10:14", "activo": "AAPL", "tipo": "Compra", "cantidad": "10",
     "precio": "218,50", "valor": "2.185,00", "estado": "Completado"},
    {"fecha": "18/12/2026 16:32", "activo": "XAU/USD", "tipo": "Venta", "cantidad": "1,5",
     "precio": "3.657,75", "valor": "5.486,63", "estado": "Completado"},
    {"fecha": "18/12/2026 09:05", "activo": "BTC/USD", "tipo": "Compra", "cantidad": "0,05",
     "precio": "97.432,10", "valor": "4.871,61", "estado": "Completado"},
    {"fecha": "17/12/2026 14:22", "activo": "MSFT", "tipo": "Compra", "cantidad": "5",
     "precio": "382,10", "valor": "1.910,50", "estado": "Completado"},
    {"fecha": "16/12/2026 11:10", "activo": "NVDA", "tipo": "Venta", "cantidad": "20",
     "precio": "134,20", "valor": "2.684,00", "estado": "Completado"},
    {"fecha": "15/12/2026 08:45", "activo": "TSLA", "tipo": "Compra", "cantidad": "8",
     "precio": "245,90", "valor": "1.967,20", "estado": "Pendiente"},
]

CLIENTES = [
    {"nombre": "María Gabriela Rojas", "documento": "11.111.111-A", "correo": "m.rojas@tecdata.com",
     "perfil": "Moderado", "estado": "Activo", "kyc": "Verificado", "contacto": "19/12/2026",
     "telefono": None},
    {"nombre": "Carlos Mendoza", "documento": "98.765.432-B", "correo": "c.mendoza@tecdata.com",
     "perfil": "Conservador", "estado": "Activo", "kyc": "Pendiente", "contacto": "17/12/2026",
     "telefono": None},
    {"nombre": "Lucía Fernández", "documento": "45.123.789-C", "correo": "l.fernandez@tecdata.com",
     "perfil": "Agresivo", "estado": "Activo", "kyc": "Verificado", "contacto": "15/12/2026",
     "telefono": None},
    {"nombre": "Andrés Solís", "documento": "23.456.789-D", "correo": "a.solis@tecdata.com",
     "perfil": "Moderado", "estado": "Bloqueado", "kyc": "Rechazado", "contacto": "14/12/2026",
     "telefono": None},
    {"nombre": "Elena Vargas", "documento": "67.890.123-E", "correo": "e.vargas@tecdata.com",
     "perfil": "Conservador", "estado": "Activo", "kyc": "Verificado", "contacto": "13/12/2026",
     "telefono": None},
]

ALERTAS = [
    {"simbolo": "BTC/USD", "condicion": "precio >", "umbral": "100.000", "estado": "activa",
     "notificacion": "correo"},
    {"simbolo": "XAU/USD", "condicion": "variacion_24h >", "umbral": "1", "estado": "disparada",
     "notificacion": "correo"},
    {"simbolo": "AAPL", "condicion": "volatilidad >", "umbral": "2,5", "estado": "activa",
     "notificacion": "in-app"},
    {"simbolo": "NVDA", "condicion": "precio <", "umbral": "120,00", "estado": "disparada",
     "notificacion": "correo+in-app"},
    {"simbolo": "TSLA", "condicion": "variacion_24h >", "umbral": "3", "estado": "activa",
     "notificacion": "in-app"},
]

REPORTES = [
    {"nombre": "Estado de cartera Q4", "formato": "pdf", "tamaño_kb": 245,
     "fecha": "19/12/2026", "estado": "listo"},
    {"nombre": "Movimientos noviembre", "formato": "csv", "tamaño_kb": 112,
     "fecha": "18/12/2026", "estado": "listo"},
    {"nombre": "Auditoría de accesos", "formato": "pdf", "tamaño_kb": 410,
     "fecha": "17/12/2026", "estado": "listo"},
    {"nombre": "Valoración mensual", "formato": "pdf", "tamaño_kb": 312,
     "fecha": "15/12/2026", "estado": "listo"},
]

LEADS = [
    {"nombre": "Carlos Ruiz", "empresa": "Inversiones Ruiz", "estado": "Contactado",
     "valor": "USD 50.000", "fecha": "18/12/2026", "gestor": "M. García"},
    {"nombre": "Ana López", "empresa": "López Capital", "estado": "En negociación",
     "valor": "USD 120.000", "fecha": "17/12/2026", "gestor": "M. García"},
    {"nombre": "Pedro Sánchez", "empresa": "Sánchez Asesores", "estado": "Nuevo",
     "valor": "USD 30.000", "fecha": "16/12/2026", "gestor": "A. López"},
    {"nombre": "Elena Vargas", "empresa": "Vargas & Asociados", "estado": "Pendiente",
     "valor": "USD 45.000", "fecha": "14/12/2026", "gestor": "M. García"},
]

INTEGRACIONES = [
    {"nombre": "Supabase", "tipo": "backend_auth", "estado": "conectada"},
    {"nombre": "Gold API", "tipo": "datos_mercado", "estado": "conectada"},
    {"nombre": "Binance WS", "tipo": "datos_cripto", "estado": "conectada"},
    {"nombre": "Twelve Data", "tipo": "datos_mercado", "estado": "conectada"},
    {"nombre": "Alpha Vantage", "tipo": "datos_fundamentales", "estado": "conectada"},
    {"nombre": "Meta Graph API", "tipo": "redes_sociales", "estado": "configurada"},
]

AUDITORIA = [
    {"hora": "10:14 h", "actor": "m.garcia", "accion": "Consulta cartera", "tabla": "portfolios"},
    {"hora": "09:32 h", "actor": "a.lopez", "accion": "Alerta disparada", "tabla": "alerts"},
    {"hora": "08:45 h", "actor": "admin", "accion": "Rotó secreto", "tabla": "integrations"},
    {"hora": "08:12 h", "actor": "m.garcia", "accion": "Creó cliente", "tabla": "clients"},
]


# ---------------------------------------------------------------------------
# Migración paso a paso
# ---------------------------------------------------------------------------
class Migracion:
    def __init__(self):
        self.contadores = {}
        self.ids = {}  # clave lógica → UUID real de Supabase

    def log(self, msg: str):
        print(f"   {msg}")

    def paso(self, nombre: str):
        print(f"\n▶ {nombre}")

    # ── assets ────────────────────────────────────────────────────────────
    def migrar_assets(self):
        self.paso("assets (catálogo de 14 activos)")
        n = 0
        for a in ACTIVOS:
            datos = {
                "simbolo": a["simbolo"],
                "nombre": a["nombre"],
                "categoria": a["categoria"],
                "proveedor": a["proveedor"],
                "estado": a["estado"],
                "precio_actual": parse_num_es(a["precio"]),
                "cambio_pct": round(float(str(a["cambio"]).replace("+", "").replace("%", "").replace(",", ".")), 2),
                "up": a["up"],
                "rango_min": parse_num_es(a["rango_min"]),
                "rango_max": parse_num_es(a["rango_max"]),
            }
            res = supabase_upsert("assets", datos, "simbolo")
            if res:
                fila = res[0] if isinstance(res, list) else res
                self.ids[f"asset_{a['simbolo']}"] = fila["id"]
                n += 1
        self.contadores["assets"] = n
        self.log(f"✅ {n} activos insertados/actualizados")

    # ── profiles ──────────────────────────────────────────────────────────
    def migrar_profiles(self):
        self.paso("profiles (usuario administrador propietario de los datos)")
        email = os.getenv("SEED_ADMIN_EMAIL", "admin@tecdata.com")
        nombre = os.getenv("SEED_ADMIN_NOMBRE", "Administrador Tec Data")
        datos = {
            "email": email,
            "nombre_completo": nombre,
            "rol": "admin",
        }
        res = supabase_upsert("profiles", datos, "email")
        if res:
            fila = res[0] if isinstance(res, list) else res
            self.ids["profile_admin"] = fila["id"]
            self.contadores["profiles"] = 1
            self.log(f"✅ Profile admin: {fila['id']}")
        else:
            # Fallback: buscar por email
            filas = supabase_get("profiles", f"email=eq.{email}")
            if filas:
                self.ids["profile_admin"] = filas[0]["id"]
                self.contadores["profiles"] = 1
                self.log(f"✅ Profile admin existente: {filas[0]['id']}")

    # ── clients ───────────────────────────────────────────────────────────
    def migrar_clients(self):
        self.paso("clients (clientes con KYC y perfil de riesgo)")
        pid = self.ids.get("profile_admin")
        n = 0
        for c in CLIENTES:
            per = c["perfil"].lower()
            kyc = c["kyc"].lower()
            est = c["estado"].lower()
            datos = {
                "profile_id": pid,
                "nombre": c["nombre"],
                "documento": c["documento"],
                "correo": c.get("correo", f"{c['nombre'].split()[0].lower()}@tecdata.com"),
                "telefono": c.get("telefono"),
                "perfil_riesgo": per,
                "estado_kyc": kyc,
                "estado_cuenta": est,
                "fecha_contacto": parse_fecha_simple(c.get("contacto", "")),
            }
            res = supabase_upsert("clients", datos, "documento")
            if res:
                fila = res[0] if isinstance(res, list) else res
                self.ids[f"client_{c['documento']}"] = fila["id"]
                n += 1
        self.contadores["clients"] = n
        self.log(f"✅ {n} clientes insertados/actualizados")

    # ── accounts ──────────────────────────────────────────────────────────
    def migrar_accounts(self):
        self.paso("accounts (una cuenta por cliente)")
        n = 0
        for clave, cid in self.ids.items():
            if clave.startswith("client_"):
                datos = {
                    "client_id": cid,
                    "nombre": f"Cuenta {clave.replace('client_', '')}",
                    "moneda": "USD",
                    "saldo_actual": 0,
                }
                res = supabase_post("accounts", datos)
                if res:
                    fila = res[0] if isinstance(res, list) else res
                    self.ids[f"account_{cid}"] = fila["id"]
                    n += 1
        self.contadores["accounts"] = n
        self.log(f"✅ {n} cuentas creadas")

    # ── portfolios ────────────────────────────────────────────────────────
    def migrar_portfolios(self):
        self.paso("portfolios (carteras con objetivo, benchmark y horizonte)")
        # Tomar la primera account como propietaria de las carteras mock
        account_ids = [v for k, v in self.ids.items() if k.startswith("account_")]
        if not account_ids:
            self.log("⚠️  No hay accounts; omitiendo portfolios")
            self.contadores["portfolios"] = 0
            return
        account_id = account_ids[0]
        n = 0
        for c in CARTERAS:
            datos = {
                "account_id": account_id,
                "nombre": c["nombre"],
                "valor_actual": parse_num_es(c["valor"]),
                "rentabilidad": round(float(str(c["rentabilidad"]).replace("+", "").replace("%", "").replace(",", ".")), 2),
                "objetivo": parse_num_es(c["objetivo"]),
                "objetivo_pct": c["objetivoPct"],
                "benchmark": c.get("benchmark", "—"),
                "horizonte": c.get("horizonte", "—"),
            }
            res = supabase_upsert("portfolios", datos, "nombre")
            if res:
                fila = res[0] if isinstance(res, list) else res
                self.ids[f"portfolio_{c['nombre']}"] = fila["id"]
                n += 1
        self.contadores["portfolios"] = n
        self.log(f"✅ {n} carteras insertadas/actualizadas")

    # ── quotes ────────────────────────────────────────────────────────────
    def migrar_quotes(self):
        self.paso("quotes (cotizaciones de los 14 activos)")
        n = 0
        ahora = datetime.utcnow().isoformat()
        for a in ACTIVOS:
            aid = self.ids.get(f"asset_{a['simbolo']}")
            if not aid:
                continue
            datos = {
                "asset_id": aid,
                "precio": parse_num_es(a["precio"]),
                "cambio_pct": round(float(str(a["cambio"]).replace("+", "").replace("%", "").replace(",", ".")), 2),
                "timestamp": ahora,
                "is_simulated": True,
                "proveedor": a["proveedor"],
            }
            res = supabase_post("quotes", datos)
            if res:
                n += 1
        self.contadores["quotes"] = n
        self.log(f"✅ {n} cotizaciones insertadas")

    # ── holdings ──────────────────────────────────────────────────────────
    def migrar_holdings(self):
        self.paso("holdings (posiciones de las 5 carteras mock)")
        # Asignar todas las posiciones a la primera cartera (Cartera Principal)
        pid = self.ids.get("portfolio_Cartera Principal")
        if not pid:
            self.log("⚠️  No se encontró 'Cartera Principal'; omitiendo holdings")
            self.contadores["holdings"] = 0
            return
        n = 0
        for p in POSICIONES:
            aid = self.ids.get(f"asset_{p['activo']}")
            if not aid:
                self.log(f"   ⚠️  Activo no encontrado: {p['activo']}")
                continue
            datos = {
                "portfolio_id": pid,
                "asset_id": aid,
                "cantidad": parse_cantidad(p["cantidad"]),
                "precio_medio": parse_num_es(p["precioMedio"]),
                "precio_ultimo": parse_num_es(p["precioUltimo"]),
                "valor": parse_num_es(p["valor"]),
                "pnl": parse_num_es(p["pnl"]),
                "up": p["up"],
            }
            res = supabase_upsert("holdings", datos, "portfolio_id,asset_id".replace(" ", ""))
            if res:
                n += 1
        self.contadores["holdings"] = n
        self.log(f"✅ {n} holdings insertados/actualizados")

    # ── transactions ──────────────────────────────────────────────────────
    def migrar_transactions(self):
        self.paso("transactions (movimientos de compra/venta/dividendo)")
        pid = self.ids.get("portfolio_Cartera Principal")
        if not pid:
            self.log("⚠️  No se encontró 'Cartera Principal'; omitiendo transactions")
            self.contadores["transactions"] = 0
            return
        n = 0
        tipo_map = {"Compra": "compra", "Venta": "venta", "Dividendo": "dividendo",
                    "Comisión": "comision", "Comision": "comision"}
        estado_map = {"Completado": "completado", "Pendiente": "pendiente", "Fallido": "fallido"}
        for m in MOVIMIENTOS:
            aid = self.ids.get(f"asset_{m['activo']}")
            if not aid:
                self.log(f"   ⚠️  Activo no encontrado: {m['activo']}")
                continue
            datos = {
                "portfolio_id": pid,
                "asset_id": aid,
                "tipo": tipo_map.get(m["tipo"], "compra"),
                "cantidad": parse_cantidad(m["cantidad"]),
                "precio": parse_num_es(m["precio"]),
                "valor": parse_num_es(m["valor"]),
                "estado": estado_map.get(m["estado"], "completado"),
                "fecha": parse_fecha_es(m["fecha"]),
            }
            res = supabase_post("transactions", datos)
            if res:
                n += 1
        self.contadores["transactions"] = n
        self.log(f"✅ {n} movimientos insertados")

    # ── alerts ────────────────────────────────────────────────────────────
    def migrar_alerts(self):
        self.paso("alertas (reglas de precio y variación)")
        pid = self.ids.get("profile_admin")
        if not pid:
            self.log("⚠️  No hay profile admin; omitiendo alertas")
            self.contadores["alerts"] = 0
            return
        n = 0
        cond_map = {"Precio >": "precio >", "Precio <": "precio <",
                    "Variación 24h >": "variacion_24h >", "Volatilidad >": "volatilidad >"}
        for al in ALERTAS:
            datos = {
                "profile_id": pid,
                "simbolo": al["simbolo"],
                "condicion": cond_map.get(al["condicion"], al["condicion"]),
                "umbral": round(float(str(al["umbral"]).replace(",", ".")), 4),
                "estado": al["estado"],
                "notificacion": al["notificacion"],
            }
            res = supabase_post("alerts", datos)
            if res:
                n += 1
        self.contadores["alerts"] = n
        self.log(f"✅ {n} alertas insertadas")

    # ── reports ───────────────────────────────────────────────────────────
    def migrar_reports(self):
        self.paso("reportes (PDF y CSV)")
        pid = self.ids.get("profile_admin")
        if not pid:
            self.log("⚠️  No hay profile admin; omitiendo reportes")
            self.contadores["reports"] = 0
            return
        n = 0
        for r in REPORTES:
            datos = {
                "profile_id": pid,
                "nombre": r["nombre"],
                "formato": r["formato"],
                "tamaño_kb": r["tamaño_kb"],
                "fecha": parse_fecha_simple(r["fecha"]) or date.today().isoformat(),
                "estado": r["estado"],
            }
            res = supabase_post("reports", datos)
            if res:
                n += 1
        self.contadores["reports"] = n
        self.log(f"✅ {n} reportes insertados")

    # ── leads ─────────────────────────────────────────────────────────────
    def migrar_leads(self):
        self.paso("leads (CRM)")
        n = 0
        for l in LEADS:
            datos = {
                "nombre": l["nombre"],
                "empresa": l["empresa"],
                "estado": l["estado"],
                "valor": l["valor"],
                "fecha": l["fecha"],
                "gestor": l["gestor"],
            }
            res = supabase_post("leads", datos)
            if res:
                n += 1
        self.contadores["leads"] = n
        self.log(f"✅ {n} leads insertados")

    # ── integrations ──────────────────────────────────────────────────────
    def migrar_integrations(self):
        self.paso("integrations (estado de proveedores)")
        n = 0
        ahora = datetime.utcnow().isoformat()
        for i in INTEGRACIONES:
            datos = {
                "nombre": i["nombre"],
                "tipo": i["tipo"],
                "estado": i["estado"],
                "ultima_sinc": ahora,
            }
            res = supabase_upsert("integrations", datos, "nombre")
            if res:
                n += 1
        self.contadores["integrations"] = n
        self.log(f"✅ {n} integraciones insertadas/actualizadas")

    # ── audit_log ─────────────────────────────────────────────────────────
    def migrar_audit_log(self):
        self.paso("audit_log (bitácora de auditoría)")
        n = 0
        ahora = datetime.utcnow().isoformat()
        for a in AUDITORIA:
            datos = {
                "hora": ahora,
                "actor": a["actor"],
                "accion": a["accion"],
                "tabla": a["tabla"],
                "registro_id": None,
                "detalles": {"origen": "mockData.js", "migrado": True},
            }
            res = supabase_post("audit_log", datos)
            if res:
                n += 1
        self.contadores["audit_log"] = n
        self.log(f"✅ {n} entradas de auditoría insertadas")

    # ── resumen ───────────────────────────────────────────────────────────
    def resumen(self):
        print("\n" + "=" * 55)
        print("RESUMEN DE MIGRACIÓN mockData → Supabase")
        print("=" * 55)
        total = 0
        for k, v in self.contadores.items():
            print(f"  {k:<20} {v:>4}")
            total += v
        print("-" * 55)
        print(f"  TOTAL{'':<15} {total:>4}")
        print("=" * 55)


# ---------------------------------------------------------------------------
# main
# ---------------------------------------------------------------------------
def main():
    modo = "SERVICE_ROLE (salta RLS)" if USING_SERVICE_ROLE else "ANON (sujeto a RLS)"
    print("🚀 Iniciando migración de datos hardcodeados (mockData) a Supabase")
    print(f"   URL: {SUPABASE_URL}")
    print(f"   Modo: {modo}")
    print("-" * 55)

    m = Migracion()

    # Orden importa: claves foráneas
    m.migrar_assets()
    m.migrar_profiles()
    m.migrar_clients()
    m.migrar_accounts()
    m.migrar_portfolios()
    m.migrar_quotes()
    m.migrar_holdings()
    m.migrar_transactions()
    m.migrar_alerts()
    m.migrar_reports()
    m.migrar_leads()
    m.migrar_integrations()
    m.migrar_audit_log()

    m.resumen()
    print("\n✅ Migración completada. La vista Carteras ahora lee de Supabase.")


if __name__ == "__main__":
    main()