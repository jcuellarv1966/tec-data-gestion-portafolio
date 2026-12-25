# 🧪 RESILIENCIA EN NAVEGADOR REAL (PLAYWRIGHT / CHROMIUM)

Ejecutado: 2026-12-25T11:13:46.943Z · Objetivo: comprobar degradación graceful en el DOM real ante fallos y latencia de proveedores.

> **Arnés de prueba:** `ProtectedRoute` exige sesión en localStorage para montar `/mercado`. Se inyecta una sesión sintética de prueba (JWT no válido contra Supabase, sin credenciales reales) únicamente para exercisear el flujo client-side de cotizaciones; las llamadas a Supabase no forman parte de esta prueba.

| Escenario | Layout | Interceptadas | Filas/Tarjetas | (Live) | Fallback | ms | PageErrors | Veredicto |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Producción · carga normal con datos reales | tarjetas (build actual) | 0 | 14 | 14 | 0 | 5179 |  | true |
| Producción · bloqueo total de 6 proveedores (fallback completo) | tarjetas (build actual) | 17 | 14 | 0 | 14 | 5063 |  | true |
| Producción · JSON malformado en Gold API | tarjetas (build actual) | 3 | 14 | 11 | 3 | 5051 |  | true |
| Producción · HTTP 429 (rate limit) en Binance | tarjetas (build actual) | 3 | 14 | 13 | 1 | 5088 |  | true |
| Producción · proveedor Gold API con latencia > timeout (8s) | tarjetas (build actual) | 3 | 14 | 0 | 14 | 5150 |  | true |
| Local (Vite) · carga normal con datos reales | tarjetas (build actual) | 0 | 14 | 14 | 0 | 4614 |  | true |

## Detalle de errores de consola y red

### Producción · carga normal con datos reales
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 403 () | Failed to load resource: the server responded with a status of 401 () | Failed to load resource: the server responded with a status of 403 ()
- Fallos de red a proveedores: 0
- Precios visibles (muestra): live 3636,99 +0,78% Oro Gold API (Live) +1.46% Últ. sync: 6:13:18 AM, live 50.229,90 +4,12% Bitcoin Binance WS (Live) -17.08% Últ. sync: 6:13:18 AM, live 7430,93 +0,71% S&P 500 TradingView (Live) +3.45% Últ. sync: 6:13:18 AM

### Producción · bloqueo total de 6 proveedores (fallback completo)
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: net::ERR_FAILED | Failed to load resource: net::ERR_FAILED | Failed to load resource: net::ERR_FAILED
- Fallos de red a proveedores: 17
- Precios visibles (muestra): stale · referencia 3.657,75 +0,27% Oro Gold API (referencia) +0.00% Últ. sync: 6:13:22 AM, stale · referencia 97.432,10 -1,15% Bitcoin Binance WS (referencia) -1.33% Últ. sync: 6:13, stale · referencia 5.842,10 +0,42% S&P 500 Twelve Data (referencia) +1.83% Últ. sync: 6:13

### Producción · JSON malformado en Gold API
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 401 () | Failed to load resource: the server responded with a status of 403 () | Failed to load resource: the server responded with a status of 403 ()
- Fallos de red a proveedores: 0
- Precios visibles (muestra): stale · referencia 3.657,75 +0,78% Oro Gold API (referencia) +1.46% Últ. sync: 6:13:28 AM, live 50.227,09 +4,11% Bitcoin Binance WS (Live) -17.09% Últ. sync: 6:13:28 AM, live 7430,93 +0,71% S&P 500 TradingView (Live) +3.45% Últ. sync: 6:13:28 AM

### Producción · HTTP 429 (rate limit) en Binance
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 429 (Too Many Requests) | Failed to load resource: the server responded with a status of 429 (Too Many Requests) | Failed to load resource: the server responded with a status of 403 ()
- Fallos de red a proveedores: 0
- Precios visibles (muestra): live 3636,99 +0,78% Oro Gold API (Live) -2.25% Últ. sync: 6:13:34 AM, stale · referencia 97.432,10 -1,15% Bitcoin Binance WS (referencia) -1.33% Últ. sync: 6:13, live 7430,93 +0,71% S&P 500 TradingView (Live) +1.83% Últ. sync: 6:13:34 AM

### Producción · proveedor Gold API con latencia > timeout (8s)
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 403 () | Failed to load resource: the server responded with a status of 403 () | Failed to load resource: the server responded with a status of 403 ()
- Fallos de red a proveedores: 0
- Precios visibles (muestra): stale · referencia 3.657,75 +0,27% Oro Gold API (referencia) +1.46% Últ. sync: Hace un mom, stale · referencia 97.432,10 -1,15% Bitcoin Binance WS (referencia) -17.15% Últ. sync: Hac, stale · referencia 5.842,10 +0,42% S&P 500 Twelve Data (referencia) +3.45% Últ. sync: Hace

### Local (Vite) · carga normal con datos reales
- Navegación: OK
- Errores JS no capturados: ninguno
- Errores de consola (máx. 3): Failed to load resource: the server responded with a status of 401 () | Failed to load resource: the server responded with a status of 403 () | Failed to load resource: the server responded with a status of 401 ()
- Fallos de red a proveedores: 0
- Precios visibles (muestra): live 3636,99 +0,78% Oro Gold API (Live) +1.46% Últ. sync: 6:13:44 AM, live 50.148,98 +3,96% Bitcoin Binance WS (Live) -17.22% Últ. sync: 6:13:44 AM, live 7430,93 +0,71% S&P 500 TradingView (Live) +1.83% Últ. sync: 6:13:44 AM

## Veredicto

6/6 escenarios superados: ✅ **La UI degrada graceful sin errores no controlados ni pantallas vacías.**
