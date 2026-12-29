import os
import uuid
from supabase import create_client

url = os.environ.get("VITE_SUPABASE_URL")
key = os.environ.get("VITE_SUPABASE_ANON_KEY")
supabase = create_client(url, key)

# 1. Crear un Cliente
cliente_id = str(uuid.uuid4())
client_data = {"id": cliente_id, "nombre": "Usuario de Prueba", "email": "test@tecdata.com"}
print(f"Creando cliente: {client_data}")
supabase.table("clients").insert(client_data).execute()

# 2. Crear una Cartera para ese cliente
cartera_id = str(uuid.uuid4())
portfolio_data = {
    "id": cartera_id,
    "client_id": cliente_id,
    "nombre": "Cartera de Prueba",
    "moneda": "USD",
    "objetivo": "Growth",
    "horizonte": "5 años"
}
print(f"Creando cartera: {portfolio_data}")
supabase.table("portfolios").insert(portfolio_data).execute()

print("✅ Datos de prueba inicializados correctamente.")
