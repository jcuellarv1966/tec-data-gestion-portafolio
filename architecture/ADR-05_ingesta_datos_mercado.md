# ADR-05 · Estrategia de ingesta de datos de mercado

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se debe definir cómo se obtienen, normalizan y almacenan las cotizaciones de mercado de 14 activos, con mecanismo de respaldo y estado de conexión visible.

## 2. Decisión
Se adoptan los siguientes proveedores y estrategia de ingesta:

| Proveedor | Activos | Acceso | Uso previsto |
|---|---|---|---|
| Binance WebSocket | BTC/USDT | Sin clave | Tick en tiempo real |
| Gold Price API | XAU, XAG, Cu, BTC, ETH | Sin clave, CORS | Metales y cobre |
| Twelve Data | Acciones, ETFs, forex, cripto, materias primas | Clave | Cotizaciones e histórico OHLC |
| Alpha Vantage | WTI, índices, fundamentales | Clave | Petróleo y datos complementarios |

## 3. Estrategia de ingesta
- **UPSERT en `quotes`** por `(asset_id, timestamp)`.
- **Fallback determinista** cuando falla el proveedor (flag `is_simulated`).
- **pg_cron cada 15 min** para sincronización automática.
- **Caché y rate limiting** en Edge Functions.
- **Estado de conexión visible** por proveedor (RF-11).
- **Modo simulación señalado** cuando no hay licencia comercial vigente.

## 4. Reglas de fallback
- Si `allow_fallback=false` y un proveedor falla → `status="error"`, `ok=false`, **nunca fallback** (gemini.md §2.3).
- La serie determinista es **fallback explícito, nunca verdad contable** (invariante I-07).
- Sin licencia comercial vigente, no hay datos en vivo para clientes (invariante I-11).

## 5. Consecuencias
- R1: el plan gratuito de Twelve Data no puede usarse para mostrar datos a clientes; debe contratarse plan business antes del Sprint 4.
- La latencia o caída de APIs se mitiga con caché, reintentos, fallback determinista y estado visible (R2).

## 6. Relación con otros ADR
- ADR-02: las Edge Functions ejecutan la ingesta en la capa 2.
- ADR-03: la tabla `quotes` almacena los datos ingestaos.
- ADR-06: las claves de proveedor se almacenan como project secrets, nunca en el cliente.

## 7. Decisión de extensión `S8_EXT3` — Históricos resilientes y caché compartida (27/12/2026 · `T8.23–T8.26`)

**Contexto:** tras `S8_EXT2` persistían `502` de Nasdaq desde IP cloud de Vercel, cuotas agotadas de Twelve Data (`800` créditos/día) y Alpha Vantage (`25` req/día) por visitante, y ~20+ errores de API en la primera carga de `/mercado`.

**Decisión:**

| Componente | Decisión | Detalle |
|---|---|---|
| Proxy Finnhub candles | `app/api/finnhub-history/[symbol].ts` + middleware `/api/finnhub-history` en `app/vite.config.ts` | `/stock/candle` por rango (`1D`=15min, `1S`=60min, `1M`=D, `1A`=D, `5A`=W); caché memoria 5 min + CDN `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`; circuit breaker servidor ante `403`/`429` → `503 unavailable` |
| Cascada y breakers cliente | `app/src/hooks/useHistoricalData.ts` | Finnhub primera fuente para acciones/ETFs y `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO); `finnhubBlockedUntil` y `nasdaqBlockedUntil` (5 min ante `502`/`503`); `histFailAt` 15 s → 60 s; `limpiarCacheHistoricos()` reinicia ambos breakers |
| Caché compartida Supabase | `tools/010_market_history_cache.sql` + `app/src/lib/historyCacheServer.ts` | Tabla `market_history_cache`, clave `provider\|símbolo\|rango`, payload `jsonb`, TTL 6 h; RLS SELECT público (`anon`/`authenticated`) y escritura **solo** con `SUPABASE_SERVICE_ROLE_KEY` (upsert `merge-duplicates`); degradación silenciosa si falta tabla o clave |
| Proxies históricos | `app/api/{alpha,twelve,nasdaq,finnhub}-history/[symbol].ts` | Lean primero la caché compartida y guardan el payload tras respuesta válida; import ESM con extensión `.js` (`../../src/lib/historyCacheServer.js`) para compatibilidad con Node26 de Vercel Functions |

**Cascada resultante:**
- `BTC`/`XAU` → Binance.
- Índices y materias primas → Finnhub proxy → Nasdaq proxy → Yahoo → Alpha → Twelve.
- Acciones → Finnhub → Nasdaq → Yahoo → Alpha → Twelve.

**Consecuencias y limitaciones:**
- La caché compartida evita consumir cuota de Alpha Vantage (25 req/día) y Twelve Data (800 créditos/día) por cada visitante; verificación: `/api/alpha-history/USO?range=1M` **200 real**, `/api/nasdaq-history/SPY?range=1M` **200 real** en Preview, `/api/twelve-history/USO` **429** (cuota diaria ya agotada).
- Los breakers reducen los errores de API en primera carga de **~20+ a 8**, acotando `Nasdaq 502` y `Finnhub 503` a 2 del primer lote paralelo.
- **Limitación del plan Finnhub:** la clave actual no incluye `/stock/candle` (`403 You don't have access to this resource`); hoy `/api/finnhub-history` devuelve `503 unavailable` y actúa únicamente como cortocircuito, **sin entregar velas** hasta mejorar el plan.
- **Activación pendiente:** ejecutar `tools/010_market_history_cache.sql` en Supabase y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel; sin ambos, la caché compartida degrada silenciosamente (ADR-06 §7).
- RNF-11 (licencia comercial Twelve Data) y el resto de bloqueos de go-live se mantienen sin cambios.

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19 (extensión `S8_EXT3`: 2026-12-27)  
**Checkpoint:** Gate E (Sprint 0) — Cerrado