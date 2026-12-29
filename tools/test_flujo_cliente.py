import os
import uuid
from supabase import create_client

url = os.environ.get("VITE_SUPABASE_URL")
key = os.environ.get("VITE_SUPABASE_ANON_KEY")
supabase = create_client(url, key)

# 1. Simular creación de cliente (como hace el componente)
client_name = "Cliente Prueba Flujo"
client_insert = supabase.table("clients").insert({
    "nombre": client_name,
    "correo": "testflujo@tecdata.com",
    "documento": "12345678",
    "estado_kyc": "pendiente",
    "estado_cuenta": "activo"
}).select("id").single().execute()

client_id = client_insert.data['id']
print(f"✅ Cliente creado con ID: {client_id}")

# 2. Simular creación de cuenta (lo que ahora hace NuevoCliente.tsx)
account_insert = supabase.table("accounts").insert({
    "client_id": client_id,
    "nombre": f"Cuenta Principal - {client_name}"
}).execute()

print("✅ Cuenta asociada creada.")

# 3. Verificar que NuevaCartera.tsx pueda ver esta cuenta
accounts = supabase.table("accounts").select("id, nombre, client_id").eq("client_id", client_id).execute()
print(f"🔍 Cuentas encontradas para el cliente: {accounts.data}")

if len(accounts.data) > 0:
    print("🚀 ÉXITO: El selector en 'Nueva Cartera' ahora mostrará datos.")
else:
    print("❌ ERROR: No se encuentran las cuentas.")
