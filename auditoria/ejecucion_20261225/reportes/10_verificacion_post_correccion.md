# ✅ VERIFICACIÓN POST-CORRECCIÓN — 25/12/2026

**Despliegue:** `dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn` (producción · alias `https://tec-data-gestion-portafolio-r1ym.vercel.app`)
**Proyecto:** `jcuellars-projects/tec-data-gestion-portafolio-r1ym` (Root Directory `app`)
**Checklist:** excluir `/api/*` del rewrite · fail-closed en endpoints · marcar precios `stale` · redesplegar

## Antes vs Después

| Verificación | Antes (auditoría inicial) | Después (post-despliegue) |
|---|---|---|
| `/api/yahoo/AAPL?range=1mo&interval=1d` | `200 text/html` (SPA) | `429 application/json` (Yahoo limita IP; **contrato JSON restaurado**) |
| `/api/market-update` GET | `200 text/html` | `405 application/json` |
| `/api/market-update` POST sin token | `405` (función inexistente) | `401 application/json` (fail-closed) |
| `/api/market-webhook` GET | `200 text/html` | `405 application/json` |
| `/api/market-webhook` POST sin token | `405` (función inexistente) | `401 application/json` (fail-closed) |
| Cotizaciones `(Live)` en producción | **2 / 14** (layout tabla antiguo) | **14 / 14** (layout tarjetas actual) |
| Marcado de fallback | `estado: "live"` (engañoso) | `estado: "stale"` + badge `stale · referencia` + banner de aviso |
| Resiliencia navegador (Playwright) | 6/6 (sobre build antiguo) | **6/6** (sobre build corregido, 0 pageErrors) |
| Pruebas Vitest | 145/150 | **147/152** (0 fallidas, 5 omitidas) |

## Detalle de verificaciones en navegador real (producción)

| Escenario | Tarjetas | `(Live)` | Badges `stale` | Banner | PageErrors |
|---|---|---|---|---|---|
| Carga normal | 14 | 14 | 0 | No | 0 |
| Bloqueo total de 6 proveedores | 14 | 0 | 14 | Sí | 0 |
| JSON malformado en Gold API | 14 | 11 | 3 | Sí | 0 |
| HTTP 429 en Binance | 14 | 13 | 1 | Sí | 0 |
| Gold API con latencia > 8 s | 14 | 0 | 14 | Sí | 0 |

## Archivos modificados

| Archivo | Cambio |
|---|---|
| `vercel.json`, `app/vercel.json` | Rewrite explícito `/api/(.*)` → `/api/$1` + catch-all con lookahead negativo `/((?!api/).*)` |
| `app/api/market-update.ts` | Fail-closed (`CRON_SECRET` / `MARKET_UPDATE_SECRET`), respuesta honesta `observed_only`, corrección de JSDoc (`*/15` cortaba el comentario) |
| `app/api/market-webhook.ts` | Fail-closed (`MARKET_WEBHOOK_SECRET`), validación numérica de `price` |
| `app/src/hooks/useLiveMarketData.ts` | `estado: 'stale'` en semillas y `fallbackMock`, helper `esPrecioStale`, TradingView como fuente de `SPX`/`IXIC`/`WTI/USD` en `fetchPrecioSimbolo`, deduplicación de `consultarTradingView` |
| `app/src/data/mockData.js` | `estado: 'stale'` en todo el catálogo; `HG/USD` normalizado a 2 decimales (`4,31`) |
| `app/src/components/pages/Mercado.tsx` | Badge `stale · referencia` en ámbar + banner de aviso cuando existen precios de referencia |
| `app/src/components/pages/Dashboard.tsx` | Etiqueta `stale · referencia` destacada en tabla |
| `app/src/components/pages/DetalleActivo.tsx` | Badge `Referencia (stale)` cuando el activo no está en vivo |
| `app/src/hooks/useLiveMarketData.test.ts` | 2 pruebas nuevas: fallback `stale` y `SPX` vía TradingView |
| `app/package.json`, `app/package-lock.json` | `@vercel/node` y `@types/node` (devDependencies) para compilación limpia de Functions |

## Pendiente de configuración en Vercel (variables de entorno)

El despliegue es seguro por defecto (fail-closed), pero para activar las funciones con autorización se requiere:

1. `CRON_SECRET` (o `MARKET_UPDATE_SECRET`): Vercel inyecta automáticamente `Authorization: Bearer $CRON_SECRET` en los disparos del cron. Sin él, `/api/market-update` devuelve `401`.
2. `MARKET_WEBHOOK_SECRET`: secreto compartido con el proveedor del webhook. Sin él, `/api/market-webhook` devuelve `401`.
3. `VITE_TWELVE_DATA_API_KEY`: actualmente solo existe `TWELVE_DATA_API_KEY` (sin prefijo `VITE_`), por lo que el precio AAPL vía Twelve Data no se usa en el navegador (Finnhub ya cubre AAPL).

> **Nota de plan:** el cron original `0 */15 * * *` fue rechazado por el plan Hobby de Vercel (solo permite cron diario). Se ajustó a `0 6 * * *` (diario 06:00 UTC) para permitir el despliegue. Para restaurar cada 15 minutos se requiere upgrade a Pro.

## Evidencia

- Pre-corrección: `08_resiliencia_navegador_PRE_FIX.md`, `datos/resultado_resiliencia_navegador_PRE_FIX.json`
- Post-corrección: `08_resiliencia_navegador.md`, `datos/resultado_resiliencia_navegador.json`
