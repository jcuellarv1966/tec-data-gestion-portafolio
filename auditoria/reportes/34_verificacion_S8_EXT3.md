# 34 · Verificación de resiliencia, caché compartida y catálogo dinámico (S8_EXT3)

**Fecha:** 27 de diciembre de 2026  
**Alcance:** Cambios de código `T8.23–T8.30` integrados en `S7` (RF-02/RNF-03/RNF-05), `S6` (RF-03) y `S5` (RF-01/RF-10)  
**Producción:** `https://tec-data-gestion-portafolio-r1ym.vercel.app` · `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`

---

## 1. Cambios de código verificados

| ID | Sprint origen | RF/RNF | Archivo(s) | Cambio | Estado |
|----|---------------|--------|------------|--------|--------|
| T8.23 | S7 | RF-02 · RNF-03 | `app/api/finnhub-history/[symbol].ts` *(nuevo)*, `app/vite.config.ts` | Proxy `/stock/candle` por rango, caché memoria 5 min + CDN `s-maxage=300`, breaker 403/429 → 503 | ✅ Desplegado (503 por plan sin velas) |
| T8.24 | S7 | RNF-03 | `app/src/hooks/useHistoricalData.ts` | Finnhub primero + `FINNHUB_PROXIES`, `finnhubBlockedUntil` y `nasdaqBlockedUntil` 5 min, `histFailAt` 15 s → 60 s | ✅ Verificado |
| T8.25 | S7 | RNF-03 · RNF-05 | `tools/010_market_history_cache.sql` *(nuevo)*, `app/src/lib/historyCacheServer.ts` *(nuevo)* | Tabla Supabase `market_history_cache`, TTL 6 h, SELECT público RLS, escritura solo `SUPABASE_SERVICE_ROLE_KEY`, degradación silenciosa | ⚠️ Pendiente activar SQL + service role |
| T8.26 | S7 | RNF-03 | `alpha-history`, `twelve-history`, `nasdaq-history`, `finnhub-history` | Lectura/escritura de caché compartida en los 4 proxies; import ESM `.js` para Node 26 | ✅ Build limpio |
| T8.27 | S6 | RF-03 | `app/src/components/pages/Mercado.tsx` | Filtro «Acciones» dinámico: incluye `ANT` y `SHOP` de Supabase | ✅ Verificado |
| T8.28 | S5 | RF-01 · RF-10 | `app/src/hooks/useLiveMarketData.ts` | `conCustoms()` conserva activos manuales/Supabase en cache hits y snapshots | ✅ Verificado |
| T8.29 | S7 | QA | `useHistoricalData.test.ts`, `historyCacheServer.test.ts`, `pages_sprint6_coverage.test.tsx` | +8 pruebas unitarias | ✅ 155 passed · 5 skipped |
| T8.30 | S7 | RNF-03 · RNF-05 | `app/.env`, Vercel Preview/Production | 6 variables en Preview, `ALPHA_VANTAGE_API_KEY` en `app/.env`, redeploy Preview y Production | ✅ Verificado |

---

## 2. Resultados de verificación

| Prueba | Comando / Endpoint | Resultado |
|--------|--------------------|-----------|
| Suite completa | `npx vitest run` | **16 archivos · 155 passed · 5 skipped** |
| Tipado de archivos nuevos/modificados | `npx tsc --noEmit` | **0 errores** en archivos tocados |
| Build serverless | `npx vercel build --yes --environment preview` | **Build completed successfully** |
| Cotización en vivo | `GET /api/quote/AAPL` (Production) | **200 · Finnhub · 345,67** |
| Histórico Alpha Vantage | `GET /api/alpha-history/USO?range=1M` | **200 · datos OHLC reales** |
| Histórico Nasdaq (Preview) | `GET /api/nasdaq-history/SPY?range=1M` | **200 · datos OHLC reales** |
| Histórico Twelve Data | `GET /api/twelve-history/USO?interval=1day&outputsize=30` | **429 · cuota diaria agotada (972/800 créditos)** |
| Proxy Finnhub candles | `GET /api/finnhub-history/AAPL?range=1M` | **503 `unavailable`** · upstream `403 You don't have access to this resource` |
| Panel `/mercado` (Producción) | Playwright · 14 semilla + 2 Supabase | **14/14 `(Live)`**; «Todos» = 16, «Acciones» = **9** |
| Activo ANT (Anthropic) | Playwright · pestaña «Acciones» | **`live 157,14 +7,27% · Twelve Data (Live)`** |
| Errores de red en 1.ª carga | Playwright · Producción | **8 errores de API** (antes ~20+): Nasdaq 502 y Finnhub 503 acotados a 2 del primer lote por breaker |
| Variables Preview | `vercel env ls --environment preview` | **6**: 5 Config + `ALPHA_VANTAGE_API_KEY` Secret |
| Variables Production | `vercel env ls --environment production` | **5 Config**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FINNHUB_API_KEY`, `TWELVE_DATA_API_KEY`, `ALPHA_VANTAGE_API_KEY` |

---

## 3. Hallazgos y pendientes

| # | Hallazgo | Impacto | Acción requerida |
|---|----------|---------|------------------|
| 1 | La clave Finnhub actual no incluye `/stock/candle` (`403`) | El proxy devuelve `503` y no entrega velas; el breaker evita repetir el fallo | Ampliar plan Finnhub o mantener cascada Nasdaq/Alpha/Twelve |
| 2 | `market_history_cache` aún no existe en Supabase ni está `SUPABASE_SERVICE_ROLE_KEY` en Vercel | La caché compartida degrada a `null`/`false`; no se ahorra cuota entre visitantes | Ejecutar `tools/010_market_history_cache.sql`, configurar el Secret y redesplegar |
| 3 | `VITE_FINNHUB_API_KEY` y `VITE_TWELVE_DATA_API_KEY` se embeben en el bundle | Exposición pública de claves de proveedor | Migrar a nombres sin prefijo `VITE_` y proxy serverless |
| 4 | Twelve Data agotó 972/800 créditos diarios | Históricos vía Twelve devuelven 429 hasta el reset diario | Activar caché compartida o subir de plan |

---

**Fin del documento · Tec Data · S8_EXT3 · 27/12/2026**
