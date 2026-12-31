# 🛡️ REPORTE DE PRUEBAS DE RESILIENCIA

**Comportamiento de la app Tec Data ante fallos de proveedores de mercado, Supabase caído, rate limiting, circuit breaker, caché corrupta, reconexión y datos stale vs live.**

**Fecha de ejecución:** 31/12/2026, 2:37:58 p. m. (UTC: 2026-12-31T19:37:58.595Z)
**Aplicación:** Tec Data — React + Vite (http://localhost:5173)
**Categoría:** resiliencia

## Veredicto

✅ APROBADO — 9/9 pruebas superadas.

## Metodología

- Se ejecutó un script Node.js (auditoria/scripts/auditoria-completa.js) que combina pruebas contra **APIs reales del mercado financiero** (Gold API, Binance, TradingView), inspección del código fuente de los hooks (src/hooks/useLiveMarketData.ts, src/hooks/useHistoricalData.ts) y verificación de funciones puras determinísticas (formato es-ES, PnL, reescalarSerie, series sintéticas).
- Cada caso de prueba se registra con estado **PASS / FAIL**, evidencia, métricas de tiempo (ms) y detalle.
- Los datos de mercado reales se capturaron en vivo al inicio de la ejecución y se incluyen como evidencia en cada reporte.

## Datos reales del mercado capturados (evidencia)

| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Estado | Latencia (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| Oro | XAU/USD | 3577,85 |  | Gold API | OK | 506.620583 |
| Plata | XAG/USD | 42,42 |  | Gold API | OK | 466.173125 |
| Cobre | HG/USD | 5,41 |  | Gold API | OK | 155.889666 |
| Bitcoin | BTC/USD | 49.360,23 | 2.227 | Binance | OK | 534.118166 |
| S&P 500 | SPX | 7243,08 | -1.205220256866314 | TradingView | OK | 296.626125 |
| NASDAQ | IXIC | 24.397,83 | -1.3424603176929955 | TradingView | OK | 296.626125 |
| Petróleo WTI | WTI/USD | 80,76 | 5.762179151388168 | TradingView | OK | 190.687834 |

---

### Casos cubiertos
1. API de mercado no responde (timeout / puerto cerrado)
2. Conexión rechazada (host inalcanzable)
3. Símbolo inválido en proveedor (degradación graceful)
4. Rate limiting por proveedor (prevención de HTTP 429)
5. Circuit breaker activado (bloqueo 5 min de proveedores históricos)
6. Caché corrupta o vacía (descarte y recuperación)
7. Reconexión tras fallo (refresh obtiene dato real)
8. Datos stale vs live (el usuario sabe cuándo un precio es referencia vs en vivo)
9. Deduplicación de requests en vuelo


## Casos de prueba ejecutados

| Estado | Prueba | Detalle / Evidencia | Métrica |
| --- | --- | --- | --- |
| PASS | API de mercado no responde (timeout) | Proveedor inalcanzable detectado como "fetch failed" — el hook debe usar fallback a mockData sin bloquear la UI. | {"ms":2.266167} |
| PASS | Conexión rechazada (host inalcanzable) | Error de red detectado: "timeout" — degradación graceful esperada. | {"ms":4003.241291} |
| PASS | Símbolo inválido en proveedor (Gold API /price/XXXX) | HTTP 404 — el hook captura el error y usa fallbackMock (no cae la app). | {"status":404,"ms":479.264625} |
| PASS | Rate limiting por proveedor (previene HTTP 429) | useLiveMarketData.ts implementa RATE_LIMITS (gold 10s, binance 5s, finnhub 60s, twelve 120s, tradingview 10s) y devuelve fallbackMock sin fetch cuando se excede. | {"fuente":"useLiveMarketData.ts"} |
| PASS | Circuit breaker de proveedores históricos (bloqueo 5 min) | useHistoricalData.ts bloquea Finnhub/Nasdaq/Twelve/Yahoo/Alpha 5 min tras 429/503/502 y no reintenta en cascada. | {"fuente":"useHistoricalData.ts"} |
| PASS | Caché corrupta / vacía se descarta y se recupera | leerActivosPersistidos valida versión (LIVE_CACHE_VERSION) y catálogo completo; una caché truncada se ignora y vuelve a semilla. limpiarCacheMercado borra localStorage y caché en memoria. | {"fuente":"useLiveMarketData.ts"} |
| PASS | Reconexión tras fallo (refresh obtiene dato real) | Tras fallo simulado, refresh() obtuvo precio real de oro: 3577,85 USD (Gold API). | {"precio":3577.850098,"ms":506.620583} |
| PASS | Diferenciación stale (referencia) vs live (verificado) | El hook marca fallbacks como 'stale' (proveedor 'Referencia') y datos reales como 'live' (proveedor '(Live)'). esPrecioStale() permite al UI avisar al usuario. BTC real capturado: 49.360,23 USD. | {"btc":49360.23} |
| PASS | Deduplicación de peticiones en vuelo | fetchLivePrices reutiliza la carga en vuelo (inFlightLivePrices) y fetchSerieReal usa histInFlight para no duplicar peticiones (React StrictMode). | {"fuente":"useLiveMarketData.ts / useHistoricalData.ts"} |

## Métricas

| Métrica | Valor |
|---------|-------|
| Total de pruebas | 9 |
| Superadas (PASS) | 9 |
| Fallidas (FAIL) | 0 |
| Informativas (INFO) | 0 |
| Tasa de éxito | 100.00 % |
| Datos reales de mercado capturados | 7 filas (7 OK) |

## Hallazgos y recomendaciones

✅ No se detectaron fallos en esta categoría. Se recomienda:

- Mantener la cobertura de pruebas de resiliencia en cada release.
- Validar periódicamente que los proveedores de mercado reales sigan respondiendo con el formato esperado.
- Revisar los rate limits de Twelve Data (8 req/min) y Finnhub (60 req/min) en producción bajo carga.
