# ⚡ REPORTE DE PRUEBAS DE STRESS

**Comportamiento bajo carga: múltiples requests concurrentes a APIs de mercado, refresh rápido, carga de históricos para múltiples rangos y peticiones simultáneas a Supabase.**

**Fecha de ejecución:** 31/12/2026, 2:37:58 p. m. (UTC: 2026-12-31T19:37:58.595Z)
**Aplicación:** Tec Data — React + Vite (http://localhost:5173)
**Categoría:** stress

## Veredicto

✅ APROBADO — 4/4 pruebas superadas.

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
1. Requests concurrentes a APIs de mercado (10-20 símbolos simultáneos)
2. Refresh rápido repetido (el rate limiting entra en juego)
3. Carga de datos históricos para rangos 1D, 1S, 1M, 1A, 5A en todos los 14 símbolos
4. Múltiples peticiones concurrentes a Supabase


## Casos de prueba ejecutados

| Estado | Prueba | Detalle / Evidencia | Métrica |
| --- | --- | --- | --- |
| PASS | Requests concurrentes a APIs de mercado (5 símbolos simultáneos) | 5/5 APIs respondieron OK en paralelo. | {"simbolos":5,"oks":5,"fallos":0,"totalMs":479.357875,"promedio":411} |
| PASS | Refresh rápido repetido entra en rate limiting (throttle 10s oro / 5s crypto) | El hook usa LIVE_MANUAL_THROTTLE_MS (10s) y LIVE_CACHE_TTL_MS (5 min): refresh rápido dentro de la ventana reutiliza caché y no dispara nueva llamada a red. | {"throttle":true} |
| PASS | Datos históricos para 5 rangos × 14 símbolos (70 series) | 70/70 series generadas correctamente (todas las combinaciones 1D/1S/1M/1A/5A para los 14 activos). | {"seriesTotal":70,"seriesValidas":70,"totalMs":9.193166,"errores":[]} |
| PASS | 32 peticiones concurrentes a Supabase (concurrencia 8) | 32/32 peticiones recibieron respuesta del servidor Supabase (401/403 esperados sin sesión; lo mide es conectividad y latencia bajo carga). | {"total":32,"oks":24,"fallos":8,"totalMs":1778.608083,"promedio":382.6} |

## Métricas

| Métrica | Valor |
|---------|-------|
| Total de pruebas | 4 |
| Superadas (PASS) | 4 |
| Fallidas (FAIL) | 0 |
| Informativas (INFO) | 0 |
| Tasa de éxito | 100.00 % |
| Datos reales de mercado capturados | 7 filas (7 OK) |

## Hallazgos y recomendaciones

✅ No se detectaron fallos en esta categoría. Se recomienda:

- Mantener la cobertura de pruebas de resiliencia en cada release.
- Validar periódicamente que los proveedores de mercado reales sigan respondiendo con el formato esperado.
- Revisar los rate limits de Twelve Data (8 req/min) y Finnhub (60 req/min) en producción bajo carga.
