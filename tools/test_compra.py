import os
import json
from supabase import create_client

# Configuración básica para conexión a Supabase
url = os.environ.get("VITE_SUPABASE_URL")
key = os.environ.get("VITE_SUPABASE_ANON_KEY")

if not url or not key:
    print("Error: Credenciales de Supabase no configuradas en el entorno")
    exit(1)

supabase = create_client(url, key)

# 1. Obtener una cartera del usuario actual (o la primera disponible para testing)
response = supabase.table("portfolios").select("*").limit(1).execute()
if not response.data:
    print("Error: No se encontraron carteras para el usuario de prueba.")
    exit(1)

portfolio = response.data[0]
print(f"Cartera seleccionada: {portfolio['nombre']} (ID: {portfolio['id']})")

# 2. Simular compra (Insertar en transactions)
tx_data = {
    "portfolio_id": portfolio['id'],
    "simbolo": "ANT",
    "tipo": "Compra",
    "cantidad": 10,
    "precio": 150.00,
    "total": 1500.00,
    "fecha": "2026-12-28T21:00:00Z"
}

print("Ejecutando simulación de compra de 10 ANT...")
tx_resp = supabase.table("transactions").insert(tx_data).execute()

if tx_resp.data:
    print("✅ Transacción registrada con éxito.")
    # Verificar trigger de auditoría
    audit_resp = supabase.table("audit_log").select("*").eq("tabla", "transactions").order("created_at", desc=True).limit(1).execute()
    if audit_resp.data:
        print(f"✅ Trigger de auditoría verificado: {audit_resp.data[0]['accion']}")
    else:
        print("⚠️ No se encontró registro en audit_log.")
else:
    print(f"⚠️ Error al registrar transacción: {tx_resp.error}")
