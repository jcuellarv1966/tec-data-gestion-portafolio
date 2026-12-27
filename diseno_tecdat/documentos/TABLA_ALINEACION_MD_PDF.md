# Tabla de Alineación MD → PDF — Cambios de Código Integrados

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 27 de diciembre de 2026  
**Estado:** Documentación lista para commit y push a GitHub  
**Alcance:** Cambios de código en `app/` (8 archivos, +596/-233 líneas) alineados con documentos MD y PDF en `diseno_tecdat/`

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
| Estado de serie | `serieReal: SerieHistorica \| null` | `resultadoSerie: { clave, serie } \| null` | Detección de cambio de símbolo/rango |
| Indicador de carga | No existía | `cargandoSerie` + spinner + badge "Cargando histórico…" | Usuario sabe que se está cargando |
| Fuente de datos en gráfico | No mostrada | Badge verde "Real · Proveedor (N pts)" o ámbar "Referencia local" | Transparencia de origen de datos |
| `pointer-events` | `pointer-events="all"` | `pointerEvents="all"` | Corrección de sintaxis React |
| Cálculo de velas | `v.yLow - 4`, `v.yHigh - v.yLow` | `Math.min(v.yHigh, v.yLow) - 4`, `Math.max(1, Math.abs(...) + 8)` | Evita renderizado roto en velas invertidas |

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

## 6. Estado Final de PDFs Generados (27/12/2026)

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

**Fin del documento · Tec Data · v1.0 · 27 de diciembre de 2026**
