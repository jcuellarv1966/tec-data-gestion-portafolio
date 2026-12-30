# Tabla de Alineación MD → PDF — Cambios de Código Integrados

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 27 de diciembre de 2026  
**Versión:** v2 · `S8_EXT3` (`T8.23–T8.30`)  
**Estado:** Documentación lista para commit y push a GitHub · PDFs `S8_EXT3` pendientes de regeneración por el coordinador  
**Alcance:** Cambios de código en `app/` y `tools/` alineados con documentos MD y PDF en `diseno_tecdat/` (`S8_EXT2` + `S8_EXT3`)

---

## 1. Resumen Ejecutivo de Cambios de Código

| # | Archivo modificado | Líneas +/- | Cambio principal | RF/RNF afectados | Estado |
|---|-------------------|------------|------------------|------------------|--------|
| 1 | `app/vite.config.ts` | +244/-13 | Middlewares dev `/api/nasdaq-history` y `/api/alpha-history`, caché en memoria (`/api/quote` 30 s, `/api/nasdaq-history` 2–5 min, `/api/alpha-history` 30 min–6 h, `/api/twelve-history` 5 min), circuit breakers Twelve/Alpha | RNF-03, RF-11 | ✅ Implementado |
| 2 | `app/api/twelve-history/[symbol].ts` | +2/-2 | Intervalo `'1wk'` → `'1week'` en `INTERVALS_PERMITIDOS` (evita degradación de `5A` a `1day`) y bloqueo de `..` en `symbol` | RF-02, RNF-03 | ✅ Implementado (`a4920ff`) |
| 3 | `app/api/yahoo/[symbol].ts` | +7/-6 | User-Agent Chrome 131, `AbortSignal.timeout(8000)` y `Cache-Control` solo cuando `upstream.ok` (no cachea 429) | RNF-03 | ✅ Implementado (`a4920ff`) |
| 4 | `app/api/nasdaq-history/[symbol].ts` | +181/-0 *(nuevo)* | Proxy Nasdaq Market Data (`1D`–`5A`, sin clave API); 200 OK local, 502 en IP cloud Vercel | RF-02, RNF-03 | ✅ Nuevo (`a4920ff`) |
| 5 | `app/api/alpha-history/[symbol].ts` | *(nuevo)* | Proxy Alpha Vantage OHLC (`1D`/`1S`/`1M`/`1A`/`5A`, detección `Note`/`Information` → `429`, caché memoria + CDN `s-maxage=3600`) | RF-02, RNF-03 | ✅ Nuevo (local) |
| 6 | `app/api/prices.ts` | `1f32d44` + fix | Fix `ReferenceError` (`ahora`→`Date.now()`), fix `BTCUSDT`, TradingView `america`/`futures`, Finnhub/Twelve directo (sin self-fetch a `VERCEL_URL`) | RF-01, RF-10, RNF-03 | ✅ **14/14 `live`** |
| 7 | `app/api/market-update.ts` | actualizado | Soporta `GET` (Vercel Cron) y `POST`, auth fail-closed `timingSafeEqual`, persistencia real en Supabase `quotes` (centavos `BIGINT`) si existe `SUPABASE_SERVICE_ROLE_KEY` | RNF-01, RNF-03, RNF-05 | ✅ Implementado (local) |
| 8 | `app/src/hooks/useLiveMarketData.ts` | actualizado | Carga paralela 4 grupos, `liveSubscribers`, `Number.isFinite()`, fix `BTCUSDT`, `LIVE_CACHE_VERSION = '2026-12-27-v2'` y `limpiarCacheMercado()` | RF-01, RF-10, RF-11, RNF-03 | ✅ Implementado |
| 9 | `app/src/hooks/useHistoricalData.ts` | actualizado | `NASDAQ_PROXIES`, `ALPHA_PROXIES`, `obtenerSerieConRespaldo()` (Binance → Nasdaq → Yahoo → Alpha Vantage → Twelve), circuit breakers `429`/`503`, `limpiarCacheHistoricos()`, 4 dec. si `< 1` | RF-02, RNF-03 | ✅ Implementado |
| 10 | `app/src/components/pages/DetalleActivo.tsx` | actualizado | Estado atómico `resultadoSerie`, spinner + badge de fuente, limpieza `activoEnVivoLocal`, fix `height` negativo en velas, `pointerEvents="all"`, `aria-label` interpolado | RF-02 | ✅ Implementado (`a4920ff`) |
| 11 | `app/src/components/pages/Mercado.tsx` | actualizado | Lotes concurrentes de 4, fix `fill` SVG y botón **«Limpiar caché»** junto a «Refrescar APIs» | RF-01, RF-10, RNF-03 | ✅ Implementado |
| 12 | `app/src/components/pages/NuevoMovimiento.tsx` | actualizado | Carga `holdings` y filtra activos con `cantidad > 0` al elegir `Venta` | RF-08 | ✅ Implementado (`a4920ff`) |

**Verificación real ejecutada (27/12/2026):**

| Prueba | Resultado |
|--------|-----------|
| `GET /api/prices` (en vivo) | **HTTP 200 · 14/14 `live` · `stale: []`** |
| `GET /api/alpha-history/AAPL?range=1M` | **HTTP 200 · 23 pts · `Alpha Vantage` · cache hit** |
| `/api/market-update` (`GET` unauth / auth / `DELETE`) | **`401` / `200 observed_only` (`14` quotes) / `405`** |
| Playwright `/mercado` (1.ª `(Live)` / 14/14 `(Live)`) | **187–329 ms** / **812–956 ms** · 14/14 sparklines |
| Matriz `DetalleActivo` (`1D`–`5A` × 5 activos, local) | **25/25 `Real · <proveedor>`** · 46 velas sin errores SVG |
| `Vitest` · `tsc --noEmit` · `npm run build` | **15/15 (147 passed · 5 skipped · 0 failed)** · **0 err** en tocados · **1,10 s** |

---

## 2. Matriz de Alineación MD → PDF

| # | Documento MD | Ruta MD | PDF contraparte | Estado MD | Estado PDF | Acción requerida | Prioridad |
|---|-------------|---------|-----------------|-----------|------------|------------------|-----------|
| 1 | `DOCUMENTOS_CONSOLIDADO.md` | `diseno_tecdat/` | — (índice) | ✅ Actualizado (27/12) | — | Índice §15 sincronizado | — |
| 2 | `TABLA_ALINEACION_MD_PDF.md` | `diseno_tecdat/documentos/` | `TABLA_ALINEACION_MD_PDF.pdf` | ✅ Actualizado (27/12) | ✅ Generado | Matriz completa tabulada | Alta |
| 3 | `Sprint0_Acta_Execucion.md` | `diseno_tecdat/` | `Sprint0_Ejecucion_y_Cierre_Gate_E.pdf` | ✅ Actualizado | ✅ Regenerado | Alineado 27/12 | Media |
| 4 | `GO_LIVE_CHECKLIST_actualizado.md` | `diseno_tecdat/documentos/` | `GO_LIVE_CHECKLIST.pdf` | ✅ Actualizado (v1.4) | ✅ Regenerado | Verificaciones 35–42 | Alta |
| 5 | `GO_LIVE_CHECKLIST.md` | `diseno_tecdat/documentos/` | `GO_LIVE_CHECKLIST.pdf` | ℹ️ Histórico | ✅ Cubierto por v1.4 | Fuente canónica: `_actualizado.md` | Baja |
| 6 | `Sprint6_Acta_Execucion.md` | `diseno_tecdat/documentos/` | `Sprint6_Ejecucion_y_Cierre.pdf` | ✅ Actualizado (27/12) | ✅ Regenerado | Incluye §13 (`T8.17`, `T8.22`) | Media |
| 7 | `Sprint7_Acta_Execucion_actualizado.md` | `diseno_tecdat/documentos/` | `Sprint7_Acta_Execucion.pdf` | ✅ Actualizado (v1.4) | ✅ Regenerado | Incluye §14 `S8_EXT2` (`T8.11–T8.22`) | Media |
| 8 | `Sprint8_Acta_Execucion.md` | `diseno_tecdat/documentos/` | `Sprint8_Acta_Execucion.pdf` | ✅ Actualizado (v1.2) | ✅ Regenerado | Incluye §6 `S8_EXT2` (`T8.11–T8.22`) | Alta |
| 9 | `ACTA_LICENCIA_TWELVE_DATA.md` | `diseno_tecdat/documentos/licencias/` | `Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf` | ✅ Actualizado | ✅ Regenerado | Alineado 27/12 | Media |
| 10 | `architecture/task_plan.md` | `architecture/` | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | ✅ Actualizado (§25) | ✅ Regenerado | Incluye `S8_EXT2` (`T8.11–T8.22`) | Alta |
| 11 | `architecture/progress.md` | `architecture/` | — (bitácora) | ✅ Actualizado (filas 95–98) | — | Trazabilidad completa | Alta |
| 12 | `architecture/21_sprint6_ejecucion.md` | `architecture/` | — | ✅ Actualizado (`EJECUTADO`) | — | Incluye §11 (`T8.17`, `T8.22`) | Media |
| 13 | `architecture/22_sprint7_ejecucion.md` | `architecture/` | — | ✅ Actualizado (`EJECUTADO`) | — | Incluye §12 `S8_EXT2` | Media |
| 14 | `Ciclo_de_Sprints_TecData.pdf` | raíz / `documentos/` | `Ciclo_de_Sprints_TecData.pdf` | — | ✅ Regenerado | Incluye `S8_EXT2` (`T8.11–T8.22`) | Alta |
| 15 | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | raíz / `documentos/` | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | — | ✅ Regenerado | Incluye `S8_EXT2` en §9.2 | Alta |
| 16 | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | `diseno_tecdat/documentos/` | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | — | ✅ Regenerado | §10: ingesta `quotes` + filtro `Venta` | Media |
| 17 | `Logica_de_Negocios_y_Reglas_TecData.pdf` | `diseno_tecdat/documentos/` | `Logica_de_Negocios_y_Reglas_TecData.pdf` | — | ✅ Regenerado | §9: cascada `Alpha Vantage` + caché v2 + `Venta` | Media |

---

## 3. Cambios de Código por Sprint

| Sprint | Tareas | Archivos de código cambiados | Documentación MD afectada | PDF afectado |
|--------|--------|------------------------------|--------------------------|--------------|
| S5 | T5.1–T5.7 | `useLiveMarketData.ts`, `useHistoricalData.ts`, `Carteras.tsx`, `NuevoMovimiento.tsx` | `architecture/task_plan.md` §18/§25 | `Plan_Trabajo_TecData_Gestion_Integral.pdf` |
| S6 | T6.1–T6.8 | `Mercado.tsx`, `DetalleActivo.tsx` | `architecture/21_sprint6_ejecucion.md`, `Sprint6_Acta_Execucion.md` | `Sprint6_Ejecucion_y_Cierre.pdf` |
| S7 / `S7_EXT` | T7.1–T7.17 | `vite.config.ts`, `twelve-history`, `yahoo`, `market-update.ts` | `architecture/22_sprint7_ejecucion.md`, `Sprint7_Acta_Execucion_actualizado.md` | `Sprint7_Acta_Execucion.pdf` |
| `S8_EXT` | T8.1–T8.10 | `Carteras.tsx`, `DetalleCartera.tsx`, SQL `008`/`009` | `Sprint8_Acta_Execucion.md`, `DOCUMENTOS_CONSOLIDADO.md` §13–§14 | `Sprint8_Acta_Execucion.pdf`, `Ciclo_de_Sprints_TecData.pdf` |
| `S8_EXT2` | T8.11–T8.22 | `nasdaq-history`, `alpha-history`, `prices.ts`, `market-update.ts`, `twelve-history`, `yahoo`, `vite.config.ts`, `useLiveMarketData.ts`, `useHistoricalData.ts`, `DetalleActivo.tsx`, `Mercado.tsx`, `NuevoMovimiento.tsx` | `Sprint8_Acta_Execucion.md` §6, `task_plan.md` §25, `progress.md`, `DOCUMENTOS_CONSOLIDADO.md` §15, `TABLA_ALINEACION_MD_PDF.md` | `Sprint8_Acta_Execucion.pdf`, `TABLA_ALINEACION_MD_PDF.pdf`, `Ciclo_de_Sprints_TecData.pdf`, `Plan_Trabajo_TecData_Gestion_Integral.pdf`, `Diseño_Base_de_Datos_Supabase_TecData.pdf`, `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| `S8_EXT3` | T8.23–T8.30 | `finnhub-history/[symbol].ts`, `vite.config.ts`, `useHistoricalData.ts`, `010_market_history_cache.sql`, `historyCacheServer.ts`, 4 proxies históricos, `Mercado.tsx`, `useLiveMarketData.ts`, 3 archivos de tests, `app/.env` | `Sprint8_Acta_Execucion.md` §7, `GO_LIVE_CHECKLIST_actualizado.md` §11, `TABLA_ALINEACION_MD_PDF.md` §9, `DOCUMENTOS_CONSOLIDADO.md` §16 | `Sprint8_Acta_Execucion.pdf`, `GO_LIVE_CHECKLIST.pdf`, `TABLA_ALINEACION_MD_PDF.pdf`, `Plan_Trabajo_TecData_Gestion_Integral.pdf`, `Ciclo_de_Sprints_TecData.pdf`, `Diseño_Base_de_Datos_Supabase_TecData.pdf`, `Logica_de_Negocios_y_Reglas_TecData.pdf`, `Compendio_Memoria_TecData_Etapa.pdf` |

---

## 4. Detalle de Cambios por Archivo de Código

### 4.1 `app/vite.config.ts`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Endpoints serverless | `/api/quote`, `/api/twelve-history`, `/api/provider-health` | + `/api/nasdaq-history` | Nuevo proveedor de datos históricos sin clave API |
| Caché quote | Sin caché | 30s en `quoteCache` | Menos llamadas a Finnhub/Twelve |
| Rate limit Twelve Data | Timeout 10s, sin bloqueo | Timeout 5s, bloqueo 5 min ante 429 | Evita agotamiento de cuota |
| Timeouts Finnhub/Twelve | 8s | 5s | Respuesta más rápida ante fallos |
| Headers Nasdaq | No existían | `HEADERS_NASDAQ` con User-Agent Chrome 131 | Compatibilidad con API Nasdaq |
| Funciones helper | No existían | `parseUsd`, `parseFechaMDY`, `bucketPoints` | Procesamiento de series Nasdaq |

### 4.2 `app/src/hooks/useLiveMarketData.ts`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Carga de precios | Secuencial: Gold → Binance → Acciones → TradingView | Paralela: 4 grupos en `Promise.allSettled` | UI se actualiza progresivamente, no espera a todos |
| Emisión de progreso | Solo al final | `emitirProgreso()` tras cada grupo exitoso | Usuario ve actualizaciones parciales |
| `liveSubscribers` | No existía | `Set` de callbacks para notificación reactiva | `DetalleActivo` y `Mercado` se actualizan sin recarga |
| Rate limits | Gold 10s, Binance 5s, TradingView 10s | 5s en fetch directo | Mayor frecuencia de actualización |
| Manejo de precios | `parseFloat(data.price)` | `Number(data?.price)` + `Number.isFinite()` | Mejor validación de datos nulos/inválidos |
| Activos manuales | Bloqueante en bucle `for` | `Promise.allSettled` sin bloquear UI | No retrasa precios de los 14 activos principales |

### 4.3 `app/src/hooks/useHistoricalData.ts`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Orden de fuentes | Binance → Twelve → Yahoo (secuencial) | Binance → Nasdaq → Yahoo → Twelve (paralelo con respaldo) | Menor latencia, menos dependencia de Twelve |
| Timeout | 10s | 6s | Fallo rápido, respaldo más rápido |
| Circuit breaker | No existía | `twelveBlockedUntil` / `yahooBlockedUntil` (5 min) | Evita agotar cuotas ante errores repetidos |
| Nasdaq proxy | No existía | `NASDAQ_PROXIES` (SPY, QQQ, SLV, CPER, USO) | Datos históricos para índices/materias sin clave Twelve |
| `proveedorHistorico` | No existía | Campo en `SerieHistorica` | Trazabilidad de origen de datos en gráfico |
| `reescalarSerie` | Decimales fijos 2 | `dec = precioVigente < 1 ? 4 : 2` | Mejor precisión para precios bajos (cobre, plata) |

### 4.4 `app/src/components/pages/DetalleActivo.tsx`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Tooltip | Incluía fecha en texto | Solo datos OHLC | Limpieza visual |
| Fecha | No se mostraba en gráfico | Al pie de línea vertical (`dd-mm-yy`) | Trazabilidad temporal mejorada |
| Navegación | Mantenía scroll | `window.scrollTo(0,0)` al seleccionar activo | UX coherente |
| aria-label | "Gráfico de [activo] en modo..." | "Gráfico de [activo]" | Simplificación accesibilidad |

### 4.5 `app/src/components/pages/Mercado.tsx`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Carga de históricas | Secuencial con pausa 350ms entre símbolos | Por lotes de 4 en paralelo con `Promise.all` | Carga ~4x más rápida de series históricas |
| Comentario | "Secuencial con pausa breve" | "Carga por lotes concurrentes (4 en paralelo)" | Documentación del nuevo comportamiento |

---

## 5. Tabla de Trazabilidad RF/RNF vs Cambios de Código

| ID | Requisito | Cambio de código | Archivo | Estado |
|----|-----------|------------------|---------|--------|
| RF-01 | 14 activos con tarjetas y sparkline | `useLiveMarketData.ts` carga paralela | `useLiveMarketData.ts` | ✅ Cumplido |
| RF-02 | Gráfico velas/líneas/puntos, rangos Día–5 años | `useHistoricalData.ts` `obtenerSerieConRespaldo`, `DetalleActivo.tsx` indicador de fuente | `useHistoricalData.ts`, `DetalleActivo.tsx` | ✅ Cumplido |
| RF-03 | Filtros por categoría | `Mercado.tsx` (sin cambios funcionales) | `Mercado.tsx` | ✅ Cumplido |
| RF-08 | Posiciones y movimientos | `NuevoMovimiento.tsx` ajustes | `NuevoMovimiento.tsx` | ✅ Cumplido |
| RF-10 | Precios con caché y fallback | `useLiveMarketData.ts` `liveSubscribers`, `precioCache` | `useLiveMarketData.ts` | ✅ Cumplido |
| RF-11 | Estado de fuentes y última sincronización | `useLiveMarketData.ts` emisión progresiva | `useLiveMarketData.ts` | ✅ Cumplido |
| RNF-03 | Cotizaciones < 5s | `vite.config.ts` timeouts 5s, `useHistoricalData.ts` 6s | `vite.config.ts`, `useHistoricalData.ts` | ✅ Cumplido |
| RNF-09 | Respaldo diario + PITR | No cambios de código (requiere Supabase Pro) | — | ⚠️ Pendiente (Nivel Rojo) |
| RNF-11 | Licencia comercial Twelve Data | `ACTA_LICENCIA_TWELVE_DATA.md` (documentación) | `diseno_tecdat/documentos/licencias/` | ⚠️ Bloquea go-live |

---

## 6. Estado de PDFs Generados tras `S8_EXT2` (27/12/2026 · previo a `S8_EXT3`)

| PDF | Origen | Script de generación | Estado |
|-----|--------|----------------------|--------|
| `GO_LIVE_CHECKLIST.pdf` | `GO_LIVE_CHECKLIST_actualizado.md` (v1.4) | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Regenerado |
| `Sprint7_Acta_Execucion.pdf` | `Sprint7_Acta_Execucion_actualizado.md` (v1.4) | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Regenerado |
| `Sprint0_Ejecucion_y_Cierre_Gate_E.pdf` | `Sprint0_Acta_Execucion.md` | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Regenerado |
| `Sprint6_Ejecucion_y_Cierre.pdf` | `Sprint6_Acta_Execucion.md` | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Regenerado |
| `Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf` | `ACTA_LICENCIA_TWELVE_DATA.md` | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Regenerado |
| `Sprint8_Acta_Execucion.pdf` | `Sprint8_Acta_Execucion.md` (`S8_EXT` + `S8_EXT2`) | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Regenerado |
| `TABLA_ALINEACION_MD_PDF.pdf` | `TABLA_ALINEACION_MD_PDF.md` | `diseno_tecdat/generar_pdfs_desde_md_actualizado.py` | ✅ Generado (nuevo) |
| `Plan_Trabajo_TecData_Gestion_Integral.pdf` | `recursos/generar_pdf.py` | `recursos/generar_pdf.py` | ✅ Regenerado (raíz + `documentos/`) |
| `Ciclo_de_Sprints_TecData.pdf` | `recursos/generar_ciclo_sprints.py` | `recursos/generar_ciclo_sprints.py` | ✅ Regenerado (raíz + `documentos/`) |
| `Diseño_Base_de_Datos_Supabase_TecData.pdf` | `diseno_tecdat/generar_bd_supabase.py` | `diseno_tecdat/generar_bd_supabase.py` | ✅ Regenerado |
| `Logica_de_Negocios_y_Reglas_TecData.pdf` | `diseno_tecdat/generar_logica_negocios.py` | `diseno_tecdat/generar_logica_negocios.py` | ✅ Regenerado |

---

## 7. Próximos Pasos para Commit y Push

| Paso | Acción | Comando | Responsable |
|------|--------|---------|-------------|
| 1 | `git add` de todos los archivos modificados y nuevos | `git add -A` | Desarrollador |
| 2 | `git commit` con mensaje descriptivo | `git commit -m "docs: alinear MD/PDF con cambios de código (S5-S8)"` | Desarrollador |
| 3 | `git push` a `origin/main` | `git push origin main` | Desarrollador (requiere credenciales GitHub) |
| 4 | Verificar despliegue en Vercel | `vercel --prod` o consola Vercel | DevOps |

---

## 8. Notas Finales

- Todos los documentos Markdown son la **fuente de verdad**. Los PDFs son representaciones derivadas.
- Los cambios de código están listos para commit (ver `git status`).
- El despliegue en Vercel ya está activo en `https://tec-data-gestion-portafolio-r1ym.vercel.app/`.
- El bloqueante RNF-11 (contrato Twelve Data) sigue pendiente para go-live definitivo.

---

---

## 9. Alineación `S8_EXT3` (27/12/2026 · `T8.23–T8.30`)

Continuación de `S8_EXT2` (`T8.11–T8.22`): resiliencia de históricos, caché compartida en Supabase, filtro dinámico de acciones y despliegue Production/Preview.

### 9.1. Archivos de código modificados / creados (`S8_EXT3`)

| # | Archivo | Tipo | Cambio principal | RF/RNF | Tarea |
|---|---------|------|------------------|--------|-------|
| 1 | `app/api/finnhub-history/[symbol].ts` | Nuevo | Proxy velas Finnhub `/stock/candle` (1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché memoria 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 → 503 | RF-02 · RNF-03 | T8.23 |
| 2 | `app/vite.config.ts` | Modificado | Middleware dev `/api/finnhub-history` | RF-02 · RNF-03 | T8.23 |
| 3 | `app/src/hooks/useHistoricalData.ts` | Modificado | Finnhub primera fuente + `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO), `finnhubBlockedUntil`/`nasdaqBlockedUntil` 5 min, `histFailAt` 15s→60s, `limpiarCacheHistoricos()` reinicia breakers | RNF-03 | T8.24 |
| 4 | `tools/010_market_history_cache.sql` | Nuevo | Tabla Supabase `market_history_cache` (clave `provider`/símbolo/rango, `jsonb`, RLS SELECT público, escritura solo `SUPABASE_SERVICE_ROLE_KEY` con upsert `merge-duplicates`, TTL 6 h) | RNF-03 · RNF-05 | T8.25 |
| 5 | `app/src/lib/historyCacheServer.ts` | Nuevo | Lectura/escritura de caché compartida con TTL 6 h y degradación silenciosa | RNF-03 · RNF-05 | T8.25 |
| 6 | `app/api/alpha-history/[symbol].ts` | Modificado | Lee/guarda caché compartida; import ESM con `.js` para Node26 | RNF-03 | T8.26 |
| 7 | `app/api/twelve-history/[symbol].ts` | Modificado | Lee/guarda caché compartida; import ESM con `.js` para Node26 | RNF-03 | T8.26 |
| 8 | `app/api/nasdaq-history/[symbol].ts` | Modificado | Lee/guarda caché compartida; import ESM con `.js` para Node26 | RNF-03 | T8.26 |
| 9 | `app/api/finnhub-history/[symbol].ts` | Ampliado | Lee/guarda caché compartida; import ESM con `.js` para Node26 | RNF-03 | T8.26 |
| 10 | `app/src/components/pages/Mercado.tsx` | Modificado | Filtro «Acciones» dinámico (`!simbolo.includes('/') && !['SPX','IXIC'].includes(simbolo)`), incluye ANT y SHOP de Supabase `assets` | RF-03 | T8.27 |
| 11 | `app/src/hooks/useLiveMarketData.ts` | Modificado | Helper `conCustoms()` preserva activos manuales/Supabase en cache hits y snapshots | RF-01 · RF-10 | T8.28 |
| 12 | `app/src/hooks/useHistoricalData.test.ts` | Modificado | +3 tests (cascada/breakers) | RNF-03 · QA | T8.29 |
| 13 | `app/src/lib/historyCacheServer.test.ts` | Nuevo | +4 tests (caché compartida) | RNF-03 · QA | T8.29 |
| 14 | `app/src/components/pages/pages_sprint6_coverage.test.tsx` | Modificado | +1 test (filtro «Acciones») | RF-03 · QA | T8.29 |
| 15 | `app/.env` | Modificado | `ALPHA_VANTAGE_API_KEY` añadida (no versionada) | Despliegue | T8.30 |

### 9.2. Matriz MD → PDF ampliada (`S8_EXT3`)

| # | Documento MD / fuente | Ruta | PDF contraparte | Cambio `S8_EXT3` | Estado tras regeneración |
|---|-----------------------|------|-----------------|------------------|--------------------------|
| 1 | `TABLA_ALINEACION_MD_PDF.md` (v2) | `diseno_tecdat/documentos/` | `TABLA_ALINEACION_MD_PDF.pdf` | §9: 15 archivos, matriz ampliada, mapa T8.23–T8.30 y verificación | ⏳ Pendiente regeneración |
| 2 | `Sprint8_Acta_Execucion.md` (v1.3) | `diseno_tecdat/documentos/` | `Sprint8_Acta_Execucion.pdf` | §7: tareas `T8.23–T8.30`, verificación y pendientes | ⏳ Pendiente regeneración |
| 3 | `GO_LIVE_CHECKLIST_actualizado.md` (v1.5) | `diseno_tecdat/documentos/` | `GO_LIVE_CHECKLIST.pdf` | §11: verificaciones 43–48 | ⏳ Pendiente regeneración |
| 4 | `architecture/task_plan.md` / `generar_pdfs_desde_md_actualizado.py` | `architecture/` · `diseno_tecdat/` | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | T8.23–T8.30, breakers 5 min, caché 6 h, filtro «Acciones» | ⏳ Pendiente regeneración |
| 5 | `architecture/progress.md` / `Ciclo de Sprints` | `architecture/` · raíz | `Ciclo_de_Sprints_TecData.pdf` | Bloque `S8_EXT3` (`T8.23–T8.30`, QA 155 passed) | ⏳ Pendiente regeneración |
| 6 | `generar_bd_supabase.py` + `tools/010_market_history_cache.sql` | `diseno_tecdat/` · `tools/` | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | §10: `market_history_cache`, RLS SELECT público, escritura service_role, TTL 6 h, activación pendiente | ⏳ Pendiente regeneración |
| 7 | `generar_logica_negocios.py` | `diseno_tecdat/` | `Logica_de_Negocios_y_Reglas_TecData.pdf` | §9: cascada con Finnhub primero, breakers 5 min, caché compartida 6 h, filtro «Acciones» y `conCustoms()` | ⏳ Pendiente regeneración |
| 8 | `Compendio de memoria / bitácora` | `architecture/` · raíz | `Compendio_Memoria_TecData_Etapa.pdf` | Registro de `S8_EXT3` (27/12/2026), limitación candles Finnhub y pendientes de activación | ⏳ Pendiente regeneración |
| 9 | `DOCUMENTOS_CONSOLIDADO.md` (v1.5) | `diseno_tecdat/` | — (índice) | §16: tabla `T8.23–T8.30` y documentos actualizados/pendientes | ✅ Actualizado |

### 9.3. Cambios por Sprint — mapa `T8.23–T8.30`

| Sprint | Tareas | ORF/RNF | Eje de cambio | Documento MD | PDF |
|--------|--------|---------|---------------|--------------|-----|
| S7 | T8.23 | RF-02 · RNF-03 | Proxy Finnhub candles + caché 5 min/CDN + breaker 403/429 → 503 | `Sprint8_Acta_Execucion.md` §7 · `GO_LIVE_CHECKLIST_actualizado.md` §11 (43) | `Sprint8_Acta_Execucion.pdf` · `GO_LIVE_CHECKLIST.pdf` |
| S7 | T8.24 | RNF-03 | Finnhub primera fuente + `FINNHUB_PROXIES` + breakers 5 min + `histFailAt` 60 s | `Sprint8_Acta_Execucion.md` §7 · `TABLA_ALINEACION_MD_PDF.md` §9 | `Sprint8_Acta_Execucion.pdf` · `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| S7 | T8.25 | RNF-03 · RNF-05 | `market_history_cache` (SQL 010 + `historyCacheServer.ts`, TTL 6 h, service_role) | `DOCUMENTOS_CONSOLIDADO.md` §16 · `TABLA_ALINEACION_MD_PDF.md` §9 | `Diseño_Base_de_Datos_Supabase_TecData.pdf` |
| S7 | T8.26 | RNF-03 | 4 proxies comparten caché; ESM `.js` para Node26 | `TABLA_ALINEACION_MD_PDF.md` §9.1 | `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| S6 | T8.27 | RF-03 | Filtro «Acciones» dinámico en `Mercado.tsx` (ANT, SHOP) | `Sprint8_Acta_Execucion.md` §7 · `GO_LIVE_CHECKLIST_actualizado.md` §11 (46) | `Sprint8_Acta_Execucion.pdf` · `GO_LIVE_CHECKLIST.pdf` |
| S5 | T8.28 | RF-01 · RF-10 | `conCustoms()` preserva activos manuales/Supabase | `GO_LIVE_CHECKLIST_actualizado.md` §11 (46) | `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| S7 | T8.29 | QA | +8 tests → 16 archivos, 155 passed \| 5 skipped | `Sprint8_Acta_Execucion.md` §7 · `TABLA_ALINEACION_MD_PDF.md` §9.4 | `Ciclo_de_Sprints_TecData.pdf` · `Compendio_Memoria_TecData_Etapa.pdf` |
| S7 | T8.30 | Despliegue | Preview 6 variables + `ALPHA_VANTAGE_API_KEY`; Production 2 deployments | `GO_LIVE_CHECKLIST_actualizado.md` §11 (47–48) | `GO_LIVE_CHECKLIST.pdf` · `Plan_Trabajo_TecData_Gestion_Integral.pdf` |

### 9.4. Verificación ejecutada (`S8_EXT3`, 27/12/2026)

| Verificación | Resultado |
|--------------|-----------|
| Producción (alias `https://tec-data-gestion-portafolio-r1ym.vercel.app`) | **14/14 `(Live)`**; «Todos» 16 y «Acciones» 9 con ANT `live 157,14 · Twelve Data (Live)` (incl. SHOP) |
| Contención de errores de API en primera carga | De **~20+** a **8** (breakers acotan 502/503 a 2 del primer lote) |
| `/api/alpha-history/USO?range=1M` | **HTTP 200** |
| `/api/nasdaq-history/SPY?range=1M` (Preview) | **HTTP 200** |
| `/api/twelve-history/USO` | **429** (cuota agotada; último eslabón de la cascada) |
| `/api/finnhub-history` | **503** por clave Finnhub sin acceso a candles (`403 You don't have access to this resource`); solo cortocircuita la cascada |
| Preview | 6 variables (5 Config + `ALPHA_VANTAGE_API_KEY` Secret); `ALPHA_VANTAGE_API_KEY` en `app/.env` |
| Despliegues Production | `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` · `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX` |
| `vercel build` · `tsc --noEmit` · `vitest` | **build limpio** · **0 errores** en tocados · **16 archivos, 155 passed \| 5 skipped** (+8 tests) |

**Pendientes de activación:** ejecutar `tools/010_market_history_cache.sql` y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel (sin ello la caché compartida degrada silenciosamente); clave Finnhub con acceso a `/stock/candle` para habilitar velas por esa fuente; contrato/factura Twelve Data (RNF-11).

---

## 10. Alineación `S9` — Sistema de Roles y Control de Acceso (RBAC) (29/12/2026)

Cambios de código implementados en Sprint 9 para el sistema de autenticación, roles y gestión de clientes.

### 10.1. Archivos de código modificados / creados (`S9`)

| # | Archivo | Tipo | Cambio principal | RF/RNF | Estado |
|---|---------|------|------------------|--------|--------|
| 1 | `app/src/hooks/useAuth.ts` | Modificado | Corrección bucle infinito: `useRef` para `user`/`session`, dependencias `[]` en `onAuthStateChange`, `ultimoUserIdConsultado` para evitar consultas repetidas al rol | RF-04 · RNF-02 · RNF-06 | ✅ Implementado |
| 2 | `app/src/components/pages/Register.tsx` | Modificado | Uso de RPC `registrar_cliente_completo` para crear `profiles`, `user_roles` y `clients` tras `signUp`; navegación directa a `/` (Dashboard) | RF-04 · RF-03 | ✅ Implementado |
| 3 | `app/src/components/pages/Login.tsx` | Modificado | Estado `redirecting` para ocultar aviso "Ya hay una sesión activa" y formulario tras login exitoso; navegación directa a `/`; eliminado `setSuccessMsg` intermedio | RF-04 · RF-03 | ✅ Implementado |
| 4 | `app/src/components/pages/Clientes.tsx` | Modificado | `eliminarCliente` usa Edge Function `eliminar-cliente-completo` (elimina de `user_roles`, `profiles`, `clients` y `auth.users` vía `service_role`) | RF-03 · RNF-06 | ✅ Implementado |
| 5 | `app/src/components/pages/NuevoCliente.tsx` | Modificado | Campo `password` agregado; usa Edge Function `crear-cliente-completo` para crear usuario completo (`auth.users` + `profiles` + `user_roles` + `clients`) | RF-04 · RF-03 | ✅ Implementado |
| 6 | `supabase/functions/registrar-cliente-completo/index.ts` | Nuevo | Edge Function RPC que inserta en `profiles`, `user_roles` y `clients` (SQL `SECURITY DEFINER` alternativa) | RF-04 · RF-03 | ✅ Desplegado |
| 7 | `supabase/functions/eliminar-cliente-completo/index.ts` | Nuevo | Edge Function con CORS fix que elimina de `user_roles`, `profiles`, `clients` y `auth.users` vía `SUPABASE_SERVICE_ROLE_KEY` | RF-03 · RNF-06 | ✅ Desplegado |
| 8 | `supabase/functions/crear-cliente-completo/index.ts` | Nuevo | Edge Function con `auth.admin.createUser` que crea usuario completo en `auth.users`, `profiles`, `user_roles` y `clients` | RF-04 · RF-03 | ✅ Desplegado |
| 9 | SQL: `registrar_cliente_completo` | Nuevo | Función PL/pgSQL `SECURITY DEFINER` para crear `profiles`, `user_roles` y `clients` tras registro | RF-04 · RF-03 | ✅ En BD |

### 10.2. Matriz MD → PDF para `S9`

| # | Documento MD / fuente | Ruta | PDF contraparte | Cambio `S9` | Estado tras actualización MD |
|---|-----------------------|------|-----------------|-------------|------------------------------|
| 1 | `TABLA_ALINEACION_MD_PDF.md` (v3) | `diseno_tecdat/documentos/` | `TABLA_ALINEACION_MD_PDF.pdf` | §10: 9 archivos, matriz MD→PDF, mapa de cambios S9 | ✅ Actualizado |
| 2 | `PLAN_TRABAJO_SISTEMA_ROLES.md` (v1.1.0) | `planes/roles_sistema/` | `PLAN_TRABAJO_SISTEMA_ROLES.pdf` | §9: tabla de cambios de código S9 | ⏳ Pendiente regeneración PDF |
| 3 | `CICLO_DE_SPRINTS_V11_CON_SPRINT9.md` (v1.1) | `planes/roles_sistema/` | `CICLO_DE_SPRINTS_V11_CON_SPRINT9.pdf` | §3: archivos S9, estado de ejecución | ⏳ Pendiente regeneración PDF |
| 4 | `architecture/25_sprint9_ejecucion.md` | `architecture/` | — (bitácora) | Estado de ejecución, tareas T9.1–T9.8 | ✅ Actualizado |
| 5 | `architecture/25_sprint9_planificacion.md` | `architecture/` | — (bitácora) | Estado de ejecución, tareas T9.1–T9.8 | ✅ Actualizado |
| 6 | `architecture/SOP_autenticacion_roles.md` | `architecture/` | — | Reglas de roles actualizadas con Edge Functions | ⏳ Pendiente actualización |
| 7 | `architecture/progress.md` | `architecture/` | — (bitácora) | Entrada S9 con cambios de código | ⏳ Pendiente actualización |

### 10.3. Verificación ejecutada (`S9`, 29/12/2026)

| Verificación | Resultado |
|--------------|-----------|
| `useAuth.ts` sin bucle infinito | ✅ `onAuthStateChange` con dependencias `[]`, `userRef`/`sessionRef` |
| `Register.tsx` con RPC `registrar_cliente_completo` | ✅ Crea `profiles`, `user_roles` y `clients` tras `signUp` |
| `Login.tsx` sin aviso "Ya hay una sesión activa" | ✅ Estado `redirecting` oculta formulario y aviso tras login |
| `Clientes.tsx` eliminación completa | ✅ Edge Function `eliminar-cliente-completo` con CORS fix desplegado |
| `NuevoCliente.tsx` con usuario completo | ✅ Edge Function `crear-cliente-completo` con `auth.admin.createUser` desplegado |
| `service_role` solo en Edge Functions | ✅ Invariante I-02 respetada (nunca en frontend) |
| `vite build` y `tsc --noEmit` | ⏳ Pendiente verificar tras cambios |

---

**Fin del documento · Tec Data · v3 · `S9` · 29 de diciembre de 2026**
