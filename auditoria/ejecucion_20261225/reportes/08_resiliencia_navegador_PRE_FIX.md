# 🧪 RESILIENCIA EN NAVEGADOR REAL (PLAYWRIGHT / CHROMIUM)

Ejecutado: 2026-12-25T10:43:43.990Z · Objetivo: comprobar degradación graceful en el DOM real ante fallos y latencia de proveedores.

> **Arnés de prueba:** `ProtectedRoute` exige sesión en localStorage para montar `/mercado`. Se inyecta una sesión sintética de prueba (JWT no válido contra Supabase, sin credenciales reales) únicamente para exercisear el flujo client-side de cotizaciones; las llamadas a Supabase no forman parte de esta prueba.

| Escenario | Layout | Interceptadas | Filas/Tarjetas | (Live) | Fallback | ms | PageErrors | Veredicto |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Producción · carga normal con datos reales | tabla (build anterior) | 0 | 14 | 2 | 12 | 5247 |  | true |
| Producción · bloqueo total de 6 proveedores (fallback completo) | tabla (build anterior) | 2 | 14 | 0 | 14 | 5249 |  | true |
| Producción · JSON malformado en Gold API | tabla (build anterior) | 1 | 14 | 0 | 14 | 5180 |  | true |
| Producción · HTTP 429 (rate limit) en Binance | tabla (build anterior) | 1 | 14 | 1 | 13 | 5231 |  | true |
| Producción · proveedor Gold API con latencia > timeout (8s) | tabla (build anterior) | 1 | 14 | 0 | 14 | 5621 |  | true |
| Local (Vite) · carga normal con datos reales | tarjetas (build actual) | 0 | 14 | 14 | 0 | 4636 |  | true |

## Detalle de errores de consola y red

### Producción · carga normal con datos reales
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): ninguno
- Fallos de red a proveedores: 0
- Precios visibles (muestra): XAU/USD Oro 3636,99 +0,27% Gold API (Live) live, BTC/USD Bitcoin 50.588,69 +4,64% Binance WS (Live) live, SPX S&P 500 5.842,10 +0,42% Twelve Data live

### Producción · bloqueo total de 6 proveedores (fallback completo)
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: net::ERR_FAILED | Failed to load resource: net::ERR_FAILED
- Fallos de red a proveedores: 2
- Precios visibles (muestra): XAU/USD Oro 3.657,75 +0,27% Gold API live, BTC/USD Bitcoin 97.432,10 -1,15% Binance WS live, SPX S&P 500 5.842,10 +0,42% Twelve Data live

### Producción · JSON malformado en Gold API
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): ninguno
- Fallos de red a proveedores: 0
- Precios visibles (muestra): XAU/USD Oro 3.657,75 +0,27% Gold API live, BTC/USD Bitcoin 97.432,10 -1,15% Binance WS live, SPX S&P 500 5.842,10 +0,42% Twelve Data live

### Producción · HTTP 429 (rate limit) en Binance
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Fallos de red a proveedores: 0
- Precios visibles (muestra): XAU/USD Oro 3636,99 +0,27% Gold API (Live) live, BTC/USD Bitcoin 97.432,10 -1,15% Binance WS live, SPX S&P 500 5.842,10 +0,42% Twelve Data live

### Producción · proveedor Gold API con latencia > timeout (8s)
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): ninguno
- Fallos de red a proveedores: 0
- Precios visibles (muestra): XAU/USD Oro 3.657,75 +0,27% Gold API live, BTC/USD Bitcoin 97.432,10 -1,15% Binance WS live, SPX S&P 500 5.842,10 +0,42% Twelve Data live

### Local (Vite) · carga normal con datos reales
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 403 () | Failed to load resource: the server responded with a status of 401 () | Failed to load resource: the server responded with a status of 403 ()
- Fallos de red a proveedores: 0
- Precios visibles (muestra): live 3636,99 +0,78% Oro Gold API (Live) +1.45% Últ. sync: 5:43:41 AM, live 50.573,81 +4,65% Bitcoin Binance WS (Live) -16.51% Últ. sync: 5:43:41 AM, live 7430,93 +0,71% S&P 500 TradingView (Live) +1.83% Últ. sync: 5:43:41 AM

## Veredicto

6/6 escenarios superados: ✅ **La UI degrada graceful sin errores no controlados ni pantallas vacías.**
