# 🛡️ AUDITORÍA DE RESILIENCIA

## 4.1 Fallos de proveedores y degradación controlada

| Prueba | HTTP / Error | ms | JSON válido | Resultado | Expectativa |
| --- | --- | --- | --- | --- | --- |
| Símbolo inválido en proveedor real | 404 | 536.35 | true | FALLO_CONTROLADO | HTTP 4xx controlado → fallbackMock |
| Proveedor inalcanzable (puerto cerrado) | 0 | 3.41 | true | FALLO_CONTROLADO | Error de red → fallbackMock |
| Timeout de proveedor (>8s) | 0 | 8003.17 | true | FALLO_CONTROLADO | AbortSignal.timeout(8000) → fallbackMock |
| HTTP 429 (rate limit) | 429 | 7.32 | true | FALLO_CONTROLADO | Detectado → fallbackMock + throttle |
| HTTP 503 (caída proveedor) | 503 | 2.66 | true | FALLO_CONTROLADO | res.ok=false → fallbackMock |
| JSON malformado | 200 | 1.7 | false | FALLO_CONTROLADO | res.json() falla → catch → fallbackMock |
| Respuesta vacía / sin campo price | 200 | 1.57 | true | FALLO_CONTROLADO | data.price falsy → fallbackMock |
| Finnhub símbolo no cotizado (SPX) | 200 | 601.95 | true | FALLO_CONTROLADO | c=0 es falsy → fallbackMock (degradación) |
| Código: fallbackMock() | — | — | — | PRESENTE | Defensa implementada |
| Código: try/catch en fetchPrecioSimbolo | — | — | — | PRESENTE | Defensa implementada |
| Código: AbortSignal.timeout(8000) | — | — | — | PRESENTE | Defensa implementada |
| Código: Caché TTL | — | — | — | PRESENTE | Defensa implementada |
| Código: Rate limiting por proveedor | — | — | — | PRESENTE | Defensa implementada |
| Código: Deduplicación in-flight | — | — | — | PRESENTE | Defensa implementada |
| Código: Persistencia best-effort localStorage | — | — | — | PRESENTE | Defensa implementada |
| Código: Sync Supabase best-effort | — | — | — | PRESENTE | Defensa implementada |

**Controles superados: 16/16**

## 4.2 Endpoints propios — comportamiento y seguridad

| Ruta | Método | HTTP | Content-Type | HTML SPA | Cache-Control | Cuerpo (160 chars) |
| --- | --- | --- | --- | --- | --- | --- |
| /api/market-update | GET | 200 | text/html; charset=utf-8 | true | public, max-age=0, must-revalidate | <!DOCTYPE html> <html lang="es"> <head> <meta charset="UTF-8" /> <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <meta na |
| /api/market-update | POST | 405 |  | false | public, max-age=0, must-revalidate |  |
| /api/market-update | DELETE | 405 |  | false | public, max-age=0, must-revalidate |  |
| /api/market-webhook | GET | 200 | text/html; charset=utf-8 | true | public, max-age=0, must-revalidate | <!DOCTYPE html> <html lang="es"> <head> <meta charset="UTF-8" /> <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <meta na |
| /api/market-webhook | POST | 405 |  | false | public, max-age=0, must-revalidate |  |
| /api/market-webhook | POST | 405 |  | false | public, max-age=0, must-revalidate |  |
| /api/market-webhook | POST | 405 |  | false | public, max-age=0, must-revalidate |  |
| /api/yahoo/AAPL?range=1mo&interval=1d | GET | 200 | text/html; charset=utf-8 | true | public, max-age=0, must-revalidate | <!DOCTYPE html> <html lang="es"> <head> <meta charset="UTF-8" /> <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <meta na |
| /api/yahoo/AAPL%20%3B%20DROP%20TABLE | GET | 200 | text/html; charset=utf-8 | true | public, max-age=0, must-revalidate | <!DOCTYPE html> <html lang="es"> <head> <meta charset="UTF-8" /> <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <meta na |

## 4.3 Defensas verificadas en código

| Defensa | Estado |
| --- | --- |
| fallbackMock() | PRESENTE |
| try/catch en fetchPrecioSimbolo | PRESENTE |
| AbortSignal.timeout(8000) | PRESENTE |
| Caché TTL | PRESENTE |
| Rate limiting por proveedor | PRESENTE |
| Deduplicación in-flight | PRESENTE |
| Persistencia best-effort localStorage | PRESENTE |
| Sync Supabase best-effort | PRESENTE |

## 4.4 Pruebas unitarias del módulo de mercado (Vitest)

- `useLiveMarketData.test.ts` + `useHistoricalData.test.ts`: **24/24 pruebas superadas** (ejecutadas en esta sesión).
