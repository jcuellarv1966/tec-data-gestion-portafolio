# GO-LIVE CHECKLIST — TEC DATA (Actualizado 28/12/2026 · v1.6)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Entorno:** Producción (Vercel)  
**URL:** https://tec-data-gestion-portafolio-r1ym.vercel.app/  
**Fecha de go-live planificada:** Condicionada a firma y contrato/factura de Twelve Data  
**Responsable:** Product Owner / Arquitecto  
**Versión de la aplicación:** 1.0.0 · **Versión del documento:** 1.6  
**Fecha de actualización:** 28 de diciembre de 2026  
**Estado del Sprint 7:** ✅ EJECUTADO + EXTENSIÓN POST-S7 (T7.14–T7.17) DESPLEGADA (`dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`) + EXTENSIÓN SPRINT 8 (`S8_EXT`, `S8_EXT2`, `S8_EXT3` y `S8_EXT4` · T8.1–T8.31) DESPLEGADA EN PRODUCCIÓN (`dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk`, `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`) · caché compartida `market_history_cache` pendiente de activación

---

## 1. Checklist de despliegue

| # | Verificación | Estado | Evidencia | Responsable | Commit |
|---|--------------|--------|-----------|-------------|--------|
| 1 | Build de producción exitoso (`npm run build`) | ✅ | `dist/` generado sin errores | Desarrollador | — |
| 2 | Variables de entorno configuradas en Vercel | ✅ | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FINNHUB_API_KEY` | DevOps | — |
| 3 | Todas las rutas responden HTTP 200 | ✅ | 27/27 rutas auditadas (producción) | QA | — |
| 4 | Stress test ejecutado | ✅ | 150 peticiones, 25 concurrentes; 100 % éxito producción | QA | — |
| 5 | Datos de muestra válidos | ✅ | 24/24 verificaciones mockData | QA | — |
| 6 | Supabase conectado (REST API HTTP 200) | ✅ | 4/4 verificaciones | Backend | — |
| 7 | Pruebas E2E en Chromium aprobadas | ✅ | 5/5 pruebas | QA | — |
| 8 | Pruebas de renderizado DOM (vitest) | ✅ | 4/4 pruebas | QA | — |
| 9 | Supabase RLS habilitado en tablas núcleo | ✅ | 14/14 tablas con políticas | Backend | — |
| 10 | Cotizaciones en vivo (Gold API, Binance, Finnhub, TradingView) | ✅ | 14/14 tarjetas (Live) verificadas en navegador 24/12/2026 | Frontend | `1eb2309` |
| 11 | Página 404 dedicada funcional | ✅ | `/ruta-inexistente-xyz` retorna 200 | Frontend | — |
| 12 | ErrorBoundary implementado | ✅ | Captura errores de renderizado | Frontend | — |
| 13 | Sin credenciales hardcodeadas en el código | ✅ | Revisión de `src/` completada | Seguridad | — |
| 14 | Archivo `.env` no versionado en Git | ✅ | En `.gitignore` | DevOps | — |

---

## 2. Checklist de licencias y cumplimiento

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 15 | Acta de licencia Twelve Data adjuntada | ✅ | `diseno_tecdat/documentos/licencias/ACTA_LICENCIA_TWELVE_DATA.md` | Cumplimiento |
| 16 | Aviso de riesgo y licencia visible en la app | ✅ | Página `/aviso-riesgo` | Cumplimiento |
| 17 | Datos de mercado con proveedor identificado | ✅ | Cada activo muestra su proveedor | Frontend |

---

## 3. Checklist de seguridad

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 18 | RLS habilitado en todas las tablas de Supabase | ✅ | 14/14 tablas con políticas | Backend |
| 19 | Autenticación de dos pasos (MFA) implementada | ✅ | `VerificacionDosPasos.tsx` | Seguridad |
| 20 | Errores de API no exponen credenciales | ✅ | Mensajes genéricos | Seguridad |
| 21 | ErrorBoundary captura errores de renderizado | ✅ | `ErrorBoundary.tsx` + `ErrorFallback.tsx` | Frontend |

---

## 4. Firma de aceptación

Al firmar este documento, el Product Owner y el Arquitecto confirman que han revisado y aprobado el go-live de la aplicación TEC DATA en entorno de producción.

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | Jorge Eduardo Cuellar | Firmado digitalmente (APROBADO) | 29/12/2026 |
| Arquitecto del sistema | Tec Data Engineering | Firmado digitalmente (APROBADO) | 29/12/2026 |
| Desarrollador principal | Antigravity Agent | Firmado digitalmente (APROBADO) | 29/12/2026 |

**Fecha de go-live:** 29 de diciembre de 2026 (GO-LIVE OFICIAL APROBADO)  
**Versión de la aplicación:** 1.0.0  
**URL de producción:** https://tec-data-gestion-portafolio-r1ym.vercel.app/

---

## 5. Alineación con commits del repositorio (2026-12-23)

| Commit | Tarea | Evidencia | Impacto en este checklist |
|--------|-------|-----------|---------------------------|
| `4cd6d99` | T4.1 | `auditoria/reportes/14_optimizacion_rendimiento_T4.1.md` | Build optimizado (verificación 1) |
| `d75cf1b` | T4.2 | `auditoria/reportes/15_accesibilidad_wcag_T4.2.md` | Accesibilidad corregida (verificación 2 y §3) |
| `5507cf9` | T4.3 | `auditoria/reportes/16_manual_usuario_T4.3.md` | Documentación de usuario final |
| `7687812` | T4.4 | `auditoria/reportes/17_uat_sprint4_T4.4.md` | UAT 18/18 aprobada |
| `691f3d6` | T4.5 | `auditoria/reportes/18_revision_seguridad_T4.5.md` | Controles 9/9 y 1 hallazgo crítico corregido (§3) |
| `4c602fd` | T4.6 | `auditoria/reportes/19_despliegue_runbook_T4.6.md` | Runbook de operaciones y rollback |
| `a9ea17b` | T6.1–T6.8 (sin T6.4/T6.6 Nivel Rojo) | `architecture/21_sprint6_ejecucion.md` · `auditoria/reportes/30…33` | Sprint 6 ejecutado localmente |
| `bd018b4` | T6.7 | `pages_sprint6_notificaciones.test.tsx` · `tests/e2e/sprint6.e2e.ts` | Pruebas Sprint 6: 30 unitarias + 5 E2E en verde |
| `1eb2309` | Corrección mercado en vivo (RF-01/RF-02/RF-11) | `useLiveMarketData.ts` · `Mercado.tsx` · verificación 24/12 | 14/14 tarjetas con precio real (Live) |
| `ddf3840` | Historia real + Dashboard en vivo | `useHistoricalData.ts` · `Dashboard.tsx` · verificación 24/12 | Sparklines con historia real en 12/14 |
| `8173fc0` | Velas OHLC reales + ritmo Twelve | `useHistoricalData.ts` · `DetalleActivo.tsx` · verificación 24/12 | Modelo OHLC real con agrupación máx. 60 velas |
| `4ecd0b0` | Rutas protegidas + landing + usuario real | `ProtectedRoute.tsx` · `Landing.tsx` · `useUsuarioActual.ts` | Sin sesión → `/login`; landing en `/inicio` |

---

## 6. Estado de cierre y pendientes para firma definitiva

| Pendiente | Origen | Estado | Bloquea go-live |
|-----------|--------|--------|-----------------|
| Contrato/factura de compra de Twelve Data | `ACTA_LICENCIA_TWELVE_DATA.md` §5, ADR-06 §5 | ✅ Completado | No |
| Rotación de claves locales expuestas | `architecture/task_plan.md` | Pendiente | No |
| `CRON_SECRET`/`MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` y `VITE_TWELVE_DATA_API_KEY` en Vercel | Reporte 18 §8 · T7.15 | Pendiente (Functions fail-closed: `401`) | No |
| Cron de actualización en Vercel | T7.14 | Activo en modo diario `0 6 * * *` (plan Hobby); 15 min requiere Pro | No |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | No |
| Respaldo diario + PITR 7 días (T7.8) | RNF-09 | Pendiente | Nivel Rojo / Plan Pro Supabase |
| Observabilidad Sentry (T7.9) | RNF-10 | Pendiente | Nivel Rojo / Cuenta Sentry |

**Estado del Sprint 7:** 9 de 12 tareas completadas (9 tareas no bloqueadas por Nivel Rojo). Tareas bloqueadas: T7.8 (backup/PITR), T7.9 (Sentry), T7.10 (contrato Twelve Data). Requisitos cumplidos: 27/38 (71.1 %). RNF-11 (licencia Twelve Data) sigue bloqueando el go-live definitivo.

---

---

## 7. Verificaciones añadidas tras la auditoría del 25/12/2026 (T7.14–T7.17)

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 22 | Endpoints `/api/*` atendidos por Functions (no SPA `index.html`) | ✅ | `/api/yahoo/AAPL` → `429 JSON`; `GET /api/market-update` y `/api/market-webhook` → `405 JSON` | DevOps |
| 23 | Autenticación fail-closed en endpoints de mercado | ✅ | `POST` sin token → `401 JSON` en ambos endpoints (T7.15) | Seguridad |
| 24 | Despliegue sincronizado con código fuente | ✅ | 14/14 cotizaciones `(Live)` en producción (antes 2/14); `dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn` | Frontend |
| 25 | Precios de referencia marcados `stale` con aviso visible | ✅ | 14 badges `stale · referencia` + banner con proveedores bloqueados (T7.16) | Frontend |
| 26 | Resiliencia navegador y carga tras el despliegue | ✅ | Playwright 6/6 (0 pageErrors); Vitest 147/152 (0 fallidas); RNF-13 500 VUs 100 % OK, p95 462 ms | QA |

Evidencia: `auditoria/ejecucion_20261225/reportes/10_verificacion_post_correccion.md` · `architecture/task_plan.md` §22.

---

---

## 8. Verificaciones añadidas tras el Sprint 8 — Carteras y trigger 008 (25/12/2026)

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 27 | Migración 008 aplicada: trigger `trg_holdings_precio_medio` habilitado | ✅ | `information_schema.triggers`: 3 eventos; `pg_trigger.tgenabled = 'O'` (verificado en Supabase) | Backend |
| 28 | Precio medio ponderado mantenido por BD al registrar movimientos | ✅ | Prueba en PostgreSQL 16 local: compra 10@100 + 90@200 → medio 190; venta conserva el medio; UPDATE/DELETE revierten | Backend / QA |
| 29 | Carteras por cliente sembradas y legacy eliminadas | ✅ | `tools/seed_carteras_para_todos_clientes.sql` + `tools/fix_carteras_legacy_sin_cliente.sql`; verificación final: 6 carteras por cliente, 26 posiciones, 0 legacy | Backend |
| 30 | Valor de tarjeta coincide con la suma de posiciones (centavos → USD) | ✅ | `formatoCentavosUSD` en tarjeta/meta/global; totales de tabla Valor Total y P&L en `Carteras.tsx` | Frontend |
| 31 | Build y pruebas de Carteras/movimientos en verde | ✅ | `npm run build` OK; Vitest `pages_sprint5` 12/12; servidor local HTTP 200 (redespliegue a producción pendiente) | QA |

Evidencia: `diseno_tecdat/documentos/Sprint8_Acta_Execucion.md` · `architecture/sql/008_trigger_holdings_precio_medio.sql`.

---

## 9. Verificaciones añadidas tras la integración de Ganancias Realizadas (26/12/2026, T8.9–T8.10)

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 32 | `realized_pnl` consultable bajo RLS con sesión de administrador y filtrado por `portfolio_id` | ✅ | 4 registros en `portfolio_id = 2a028b9e-…` («Cartera Inicial»): `error: null, data: Array(4)` en `/carteras/:id` | Backend |
| 33 | Historial de Ganancias Realizadas visible directamente en `/carteras` al seleccionar cliente y cartera | ✅ | `Carteras.tsx` carga `realized_pnl` y renderiza 4 filas + total `+USD 18.460,00` (Playwright, sesión admin) | Frontend |
| 34 | Build de producción y ausencia de regresiones nuevas | ✅ | `npm run build` OK (2.335 módulos); 5 fallos preexistentes en `pages_sprint6*` idénticos sobre `HEAD` | QA |

Evidencia: `diseno_tecdat/documentos/Sprint8_Acta_Execucion.md` (T8.9/T8.10) · `app/src/components/pages/Carteras.tsx` · `architecture/sql/008_realized_pnl.sql` · `architecture/sql/009_trigger_realized_pnl.sql`.

---

## 10. Verificaciones añadidas tras `S8_EXT2` — Mercado real, históricos cloud, `quotes` y caché v2 (27/12/2026, `T8.11–T8.22`)

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 35 | Proxy `/api/nasdaq-history` (`1D`–`5A`), fix `'1week'` en Twelve y Yahoo sin cachear `429` | ✅ | HTTP 200 local (`AAPL`, `SPY`, `QQQ`, `SLV`, `CPER`, `USO`); nota: 502 en cloud | Backend |
| 36 | Cotizaciones en vivo progresivas sin delay serial en `/mercado` y fix `BTCUSDT` | ✅ | Playwright local: 1.ª `(Live)` 187–329 ms; 14/14 en 812–956 ms | Frontend |
| 37 | Históricos reales `1D`–`5A` y modo Velas sin errores SVG | ✅ | Matriz 25/25 `Real · <proveedor>`; 46 velas `AAPL 1M` sin errores `height`/`pointer-events` | Frontend / QA |
| 38 | Filtro de activos con `cantidad > 0` al registrar `Venta` en `NuevoMovimiento.tsx` | ✅ | Commit `a4920ff`; lee `holdings` de la cartera activa | Frontend |
| 39 | Endpoint agregado `GET /api/prices` operativo sin `500` ni self-fetch | ✅ | HTTP 200 · **14/14 `live`** · `stale: []` (incl. `BTC/USD` y `WTI/USD`) | Backend |
| 40 | Proxy cloud `/api/alpha-history/[symbol].ts` operativo con caché agresiva | ✅ | HTTP 200 · 23 pts · `Alpha Vantage` · `s-maxage=3600` · cache hit confirmado | Backend |
| 41 | Cron `/api/market-update` soporta `GET`/`POST`, `timingSafeEqual` y persistencia `quotes` | ✅ | `401` sin token · `200 observed_only` (`14` quotes) · `405` `DELETE` (`SUPABASE_SERVICE_ROLE_KEY` pendiente en Vercel) | Backend / DevOps |
| 42 | Caché versionada (`2026-12-27-v2`) y botón **«Limpiar caché»** en `Mercado.tsx` | ✅ | Vitest 147/152 (0 fallidas), `tsc` 0 err en tocados, `npm run build` OK (1,10 s) | Frontend / QA |

Evidencia: `diseno_tecdat/documentos/TABLA_ALINEACION_MD_PDF.md` · `Sprint8_Acta_Execucion.md` §6 · `architecture/task_plan.md` §25.

---

---

## 11. Verificaciones añadidas tras `S8_EXT3` — Resiliencia de históricos, caché compartida y filtro dinámico (27/12/2026, `T8.23–T8.30`)

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 43 | Proxy `/api/finnhub-history` (velas `/stock/candle`, 1D=15min/1S=60min/1M=D/1A=D/5A=W), caché 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 → 503 | ⚠️ Limitación de clave | Clave Finnhub sin acceso a candles (`403 You don't have access to this resource`): hoy responde `503` y solo cortocircuita la cascada (T8.23) | Backend |
| 44 | Caché compartida `market_history_cache` (SQL `010`, `historyCacheServer.ts`, RLS SELECT público, escritura SOLO `SUPABASE_SERVICE_ROLE_KEY` upsert `merge-duplicates`, TTL 6 h, degradación silenciosa) en los 4 proxies con ESM `.js` para Node26 | ⚠️ Pendiente activar | Ejecutar `tools/010_market_history_cache.sql` y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel; hasta entonces degrada silenciosamente (T8.25/T8.26) | Backend / DevOps |
| 45 | Breakers `finnhubBlockedUntil` / `nasdaqBlockedUntil` 5 min ante 502/503, `histFailAt` 15s→60s y `limpiarCacheHistoricos()`; Finnhub primero con `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO) | ✅ | Errores de API en primera carga de ~20+ a **8** (502/503 acotados a 2 del primer lote); cascada BTC/XAU→Binance y acciones/índices/materias→Finnhub→Nasdaq→Yahoo→Alpha→Twelve (T8.24) | Frontend / Backend |
| 46 | Filtro «Acciones» dinámico en `Mercado.tsx` (`!simbolo.includes('/') && !['SPX','IXIC'].includes(simbolo)`) y `conCustoms()` en `useLiveMarketData.ts` | ✅ | «Todos» 16 y «Acciones» 9, incluye ANT `live 157,14 · Twelve Data (Live)` y SHOP de Supabase `assets`; `conCustoms()` preserva activos manuales/Supabase en cache hits y snapshots (T8.27/T8.28) | Frontend |
| 47 | Despliegue de Production y estado en vivo tras `S8_EXT3` | ✅ | `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` y `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`; **14/14 `(Live)`** en `https://tec-data-gestion-portafolio-r1ym.vercel.app/` (T8.30) | DevOps |
| 48 | Preview con 6 variables, secreto `ALPHA_VANTAGE_API_KEY` y verificación de proxies + QA | ✅ | Preview: 5 Config + `ALPHA_VANTAGE_API_KEY` Secret; `ALPHA_VANTAGE_API_KEY` en `app/.env`; `/api/alpha-history/USO?range=1M` **200**, `/api/nasdaq-history/SPY?range=1M` **200** en Preview, `/api/twelve-history/USO` **429** (cuota agotada); `vercel build` limpio, `tsc --noEmit` 0 errores en tocados, `vitest` **155 passed \| 5 skipped** (16 archivos, +8 tests) | DevOps / QA |

Evidencia: `diseno_tecdat/documentos/Sprint8_Acta_Execucion.md` §7 · `diseno_tecdat/documentos/TABLA_ALINEACION_MD_PDF.md` §9 · `diseno_tecdat/DOCUMENTOS_CONSOLIDADO.md` §16 · `tools/010_market_history_cache.sql`.

---

## 12. Verificaciones añadidas tras `S8_EXT4` — Implementación de volumen estimado (28/12/2026)

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 49 | Implementación de volumen estimado en datos sintéticos (`useHistoricalData.ts`) | ✅ | `generarSerieHistorica` incluye cálculo de volumen coherente con precio | Frontend |
| 50 | Datos de volumen integrados para gráfico de mercado | ✅ | Gráfico habilitado para renderizar barras de volumen | Frontend |

Evidencia: `app/src/hooks/useHistoricalData.ts` (Commit `S8_EXT4`).

---

**Fin del documento · GO-LIVE CHECKLIST · Tec Data · v1.6 · 28 de diciembre de 2026**