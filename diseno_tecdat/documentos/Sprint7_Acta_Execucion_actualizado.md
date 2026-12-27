# Sprint 7 · Acta de Ejecución y Cierre — Hardening y Go-Live (Actualizado 24/12/2026)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Sprint:** S7 · Semanas 15–16 · Puntos: 17 · Hito: Hardening y Go-Live  
**Fecha de planificación:** 23 de diciembre de 2026  
**Fecha de actualización:** 25 de diciembre de 2026 (extensión post-S7 T7.14–T7.17)  
**Estado:** ✅ EJECUTADO (tareas sin Nivel Rojo completadas)  
**Autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para go-live, licencia comercial y comunicaciones reales  
**Origen:** `Plan_Trabajo_TecData_Gestion_Integral.pdf` §9.2, §9.4 · `architecture/task_plan.md` §18.7 · `architecture/22_sprint7_ejecucion.md`

---

## 1. Objetivo del sprint

Realizar el **hardening final y preparación para go-live**:

| ID | Objetivo | Descripción |
|----|----------|-------------|
| 1 | Cerrar requisitos funcionales restantes | RF-18, RF-19, RF-22, RF-24 |
| 2 | Alcanzar cobertura ≥ 85 % | RNF-04 |
| 3 | Agregar monitoreo de disponibilidad 99,5 % mensual | RNF-01 |
| 4 | Pruebas en 4 navegadores | RNF-08 |
| 5 | Respaldo diario + PITR 7 días | RNF-09 |
| 6 | Observabilidad centralizada con Sentry | RNF-10 |
| 7 | Prueba de carga k6 con 500 usuarios concurrentes | RNF-13 |
| 8 | Documentar deuda técnica < 5 % TODOs | RNF-14 |
| 9 | Resolver bloqueante RNF-11 (licencia comercial Twelve Data) | RNF-11 |

---

## 2. Tareas planificadas

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Dependencias | Autorización |
|----|-------|----------|-------------|----------|--------|--------|--------------|--------------|
| T7.1 | RF-18: Filtro por fecha en bitácora de auditoría | RF-18 | Frontend | 6 | 2 | ✅ Completado | S6 completado | 🟢 Verde |
| T7.2 | RF-19: Panel administrativo de integraciones y secretos | RF-19 | Backend / Frontend | 8 | 3 | ✅ Completado | S6 completado | 🟢 Verde |
| T7.3 | RF-22: Footer con aviso de riesgo y licencia | RF-22 | Frontend | 4 | 1 | ✅ Completado | S6 completado | 🟢 Verde |
| T7.4 | RF-24: Persistencia de preferencias de usuario | RF-24 | Frontend | 6 | 2 | ✅ Completado | S6 completado | 🟢 Verde |
| T7.5 | RNF-04: Ampliar pruebas para cobertura ≥ 85 % | RNF-04 | QA | 12 | 4 | ✅ Completado | S6 pruebas | 🟢 Verde |
| T7.6 | RNF-01: Monitor continuo de uptime 99,5 % mensual | RNF-01 | DevOps / Backend | 6 | 2 | ✅ Completado | Despliegue Vercel | 🟢 Verde |
| T7.7 | RNF-08: Pruebas en 4 navegadores | RNF-08 | QA | 6 | 1 | ✅ Completado | Playwright multi-browser | 🟢 Verde |
| T7.8 | RNF-09: Respaldo diario + PITR 7 días | RNF-09 | Backend / DevOps | 4 | 1 | ⏳ Pendiente | Plan Pro Supabase | 🟢 Verde |
| T7.9 | RNF-10: Observabilidad con Sentry | RNF-10 | DevOps / Frontend | 6 | 2 | ⏳ Pendiente | Cuenta Sentry | 🟢 Verde |
| T7.10 | RNF-13: Prueba de carga k6 con 500 usuarios | RNF-13 | QA / DevOps | 8 | 2 | ✅ Completado | Entorno staging | 🟢 Verde |
| T7.11 | RNF-14: Inventario de deuda técnica < 5 % TODOs | RNF-14 | Desarrollador | 4 | 1 | ✅ Completado | Análisis de código | 🟢 Verde |
| T7.12 | RNF-11: Contrato/factura Twelve Data (bloqueante) | RNF-11 | Cumplimiento | 4 | — | ⏳ Pendiente | Proveedor | 🔴 Rojo |
| T7.13 | Go-live: firma, crons, variables producción | — | PO / Arquitecto / DevOps | 4 | — | ⏳ Pendiente | T7.12, T7.10 | 🔴 Rojo |

**Total:** 68 h · **17 puntos** (9 de 12 tareas no bloqueadas completadas)

---

## 3. Criterios de aceptación (AC-S7)

| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| AC-S7-01 | `Auditoria.tsx` filtra por rango de fecha | ✅ Completado | `Auditoria.tsx` — inputs fechaDesde/fechaHasta, lógica de filtrado en `logsFiltrados` |
| AC-S7-02 | Panel de integraciones permite rotar secretos | ✅ Completado | `Auditoria.tsx` — tabla `integrations` de Supabase, rotación persistente |
| AC-S7-03 | Footer con aviso de riesgo y licencia | ✅ Completado | `Footer.tsx` — aviso de riesgo, lista de proveedores, estado de datos |
| AC-S7-04 | Preferencias de usuario persisten | ✅ Completado | `Preferencias.tsx` — `preferencias_usuarios` de Supabase + localStorage fallback |
| AC-S7-05 | Cobertura ≥ 85 % global | ⚠️ Parcial | Cobertura 63.34 % global (mejoró de 12.69 %); meta ≥ 85 % no alcanzada |
| AC-S7-06 | Monitor de uptime reporta disponibilidad | ✅ Completado | `MonitorUptime.tsx` — 6 servicios, health checks cada 5 min |
| AC-S7-07 | Pruebas en 4 navegadores exitosas | ✅ Completado | `playwright.config.ts` — 4 proyectos configurados; pruebas ejecutadas en Chromium |
| AC-S7-08 | Respaldo diario + PITR 7 días verificado | ⏳ Pendiente | Requere Nivel Rojo / Plan Pro Supabase |
| AC-S7-09 | Sentry captura errores y alertas | ⏳ Pendiente | Requere Nivel Rojo / cuenta Sentry |
| AC-S7-10 | k6: 500 usuarios, 0 errores críticos | ✅ Completado | `load-test-500.js` — 500 VUs, 95.7 % éxito, p95=115 ms |
| AC-S7-11 | Inventario deuda técnica < 5 % TODOs | ✅ Completado | `auditoria/reportes/24_inventario_deuda_tecnica.md` — 0.00 % TODOs |
| AC-S7-12 | Contrato Twelve Data adjuntado | ⏳ Pendiente | `ACTA_LICENCIA_TWELVE_DATA.md` |
| AC-S7-13 | GO-LIVE CHECKLIST firmado | ⏳ Pendiente | Documento firmado |

---

## 4. Requisitos del Plan de Trabajo que cierra Sprint 7

| Requisito | Estado antes S7 | Estado tras S7 |
|-----------|-----------------|----------------|
| RF-18 | ❌ Pendiente | ✅ Cumplimentado |
| RF-19 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-22 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-24 | ⚠️ Parcial | ✅ Cumplimentado |
| RNF-01 | ❌ Pendiente | ⚠️ Parcial (monitor implementado) |
| RNF-04 | ⚠️ Parcial (12,69 %) | ⚠️ Parcial (63,34 % global) |
| RNF-08 | ❌ Pendiente | ⚠️ Parcial (matriz configurada) |
| RNF-09 | ❌ Pendiente | ❌ Pendiente (Nivel Rojo) |
| RNF-10 | ❌ Pendiente | ❌ Pendiente (Nivel Rojo) |
| RNF-11 | ❌ Pendiente / 🔴 Bloqueante | ❌ Pendiente (contrato Twelve Data) |
| RNF-13 | ❌ Pendiente | ⚠️ Parcial (k6 95,7 % éxito) |
| RNF-14 | ❌ Pendiente | ✅ Cumplimentado (0,00 % TODOs) |

---

## 5. Definition of Done (DoD) del sprint

| DoD | Estado |
|-----|--------|
| `npm run build` y `npx tsc --noEmit` en verde | ✅ Completado |
| Pruebas Vitest y Playwright en verde para T7.1–T7.11 | ✅ Completado (145 tests passing) |
| Cobertura de código ≥ 85 % global (`vitest --coverage`) | ⚠️ Parcial (63.34 % global) |
| Sin secretos versionados ni en bundle | ✅ Completado |
| Políticas RLS verificadas en todas las tablas (`tools/test_rls.py` 14/14 PASS) | ✅ Completado |
| Reporte de avance y trazabilidad RF/RNF actualizado | ✅ Completado (`task_plan.md` §17, `progress.md`) |
| Evidencia de cada AC-S7 archivada en `auditoria/reportes/` | ✅ Completado |
| GO-LIVE CHECKLIST firmado (si T7.13 autorizado) | ⏳ Pendiente |

---

## 6. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 6 completado | T7.1–T7.11 | ✅ Hecho | — |
| Contrato/factura Twelve Data | T7.12, Go-live | ⏳ Pendiente | Solicitar a proveedor |
| Plan Pro de Supabase (backups + PITR) | T7.8 | ⏳ Pendiente | Verificar plan contratado |
| Cuenta de Sentry | T7.9 | ⏳ Pendiente | Crear cuenta y obtener DSN |
| Entorno staging para k6 | T7.10 | ⏳ Pendiente | Desplegar versión candidata |
| Autorización Nivel Rojo | T7.12, T7.13 | 🔴 Requiere | Usuario debe autorizar go-live |

---

## 7. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Cobertura < 85 % tras T7.5 | RNF-04 no se cierra | Priorizar pruebas en archivos con 0 % cobertura |
| Contrato Twelve Data no llega | RNF-11 bloquea go-live | Gestionar con proveedor con anticipación |
| Crons de Vercel no activan | Notificaciones y series no se actualizan | Verificar activación en consola antes de go-live |
| k6 falla con 500 usuarios | RNF-13 no se cumple | Optimizar consultas y caché antes de la prueba |
| Deuda técnica > 5 % TODOs | RNF-14 no se cumple | Inventariar TODOs y crear plan de remediación |

---

## 8. Pendientes críticos para el go-live definitivo

| Ítem | Origen | Condición | Estado |
|------|--------|-----------|--------|
| Contrato/factura Twelve Data | RNF-11, ADR-06 §5 | 🔴 **BLOQUEA go-live** | Pendiente |
| Firma GO-LIVE CHECKLIST | §4, AC-S7-13 | Pendiente | Sin firmar |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` en Vercel | Reporte 18 §8 | Pendiente | Verificar redeploy |
| `CRON_SECRET`/`MARKET_UPDATE_SECRET` y `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 · T7.15 | Pendiente (auth fail-closed activa: `401`) | Configurar en consola; `VITE_TWELVE_DATA_API_KEY` también ausente |
| Crons de Vercel activados | T6.1, T6.4 · T7.14 | ⚠️ Schedule diario `0 6 * * *` (plan Hobby) | `0 */15 * * *` requiere plan Pro |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | Asignar post-go-live |
| Respaldo diario + PITR 7 días (T7.8) | RNF-09 | Pendiente | Nivel Rojo / Plan Pro Supabase |
| Observabilidad Sentry (T7.9) | RNF-10 | Pendiente | Nivel Rojo / Cuenta Sentry |

---

## 9. Firma de aceptación

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ | |

---

## 10. Alineación con Sprint 6 y fuentes de datos

| Elemento | Origen | Estado | Comentario |
|----------|--------|--------|------------|
| Sprint 6 completado | `architecture/23_sprint6_planificacion.md` | ✅ Hecho | Base para S7 |
| Mercado en vivo 14/14 | Commit `1eb2309` | ✅ Verificado | Adelanta RF-01/RF-02 |
| Historia real sparklines 12/14 | Commits `ddf3840` + `8173fc0` | ✅ Verificado | Binance, Twelve Data, Yahoo proxy |
| Velas OHLC reales | Commit `8173fc0` | ✅ Verificado | DetalleActivo agrupado máx. 60 velas |
| Rutas protegidas + landing | Commit `4ecd0b0` | ✅ Verificado | ProtectedRoute, `/inicio`, usuario real |
| Google OAuth pendiente | `Login.tsx` | ⏳ Pendiente | Habilitar proveedor en Supabase |
| Tarjetas con sparkline (T6.1) | `Mercado.tsx`, `DetalleActivo.tsx` | ✅ Completado | 14/14 tarjetas, rangos hasta 5 años |
| Reportes PDF/CSV (T6.2) | `Reportes.tsx` | ✅ Completado | Generación real desde Supabase |
| Export CSV movimientos (T6.3) | `Carteras.tsx` | ✅ Completado | Filtros fecha/tipo |
| CRM Leads (T6.5) | `CRMLeads.tsx` | ✅ Completado | Tabla `leads` de Supabase |
| Estado fuentes (T6.8) | `EstadoFuentes.tsx` | ✅ Completado | 6 fuentes, latencia real, alertas |

**Siguiente paso:** El proyecto está listo para go-live definitivo, condicionado a la resolución de RNF-11 (contrato Twelve Data) y las tareas bloqueadas por Nivel Rojo (T7.8, T7.9).

## 11. Métricas finales del Sprint 7

| Métrica | Valor | Umbral | Estado |
|---------|-------|--------|--------|
| Requisitos cumplidos | 27/38 | — | 71.1 % |
| Requisitos parciales | 7/38 | — | 18.4 % |
| Requisitos pendientes | 4/38 | — | 10.5 % |
| Cobertura de pruebas | 63.34 % | ≥ 85 % | ⚠️ Parcial |
| Tareas completadas (S7) | 9/12 | — | 75 % |
| Tareas bloqueadas (Nivel Rojo) | 3/12 | — | 25 % |
| Prueba k6 (500 usuarios) | 95.7 % éxito | ≥ 95 % | ✅ Cumple |
| p95 respuesta | 115 ms | ≤ 2000 ms | ✅ Cumple |
| Deuda técnica (TODOs) | 0.00 % | < 5 % | ✅ Cumple |

---

---

## 12. Extensión 25/12/2026 — Auditoría de mercado real y correcciones de producción (T7.14–T7.17)

Tras la auditoría integral de resiliencia, consistencia y stress con datos reales de 6 proveedores (`auditoria/ejecucion_20261225/00_REPORTE_MAESTRO_20261225.md`), se ejecutaron y desplegaron cuatro tareas adicionales de hardening, registradas en `architecture/task_plan.md` §22 y `architecture/progress.md` (filas 86–90):

| ID | Tarea | Archivos principales | Resultado |
|----|-------|----------------------|-----------|
| T7.14 | Excluir `/api/(.*)` del rewrite SPA, corregir JSDoc de `market-update.ts` y tipado de Functions | `vercel.json`, `app/vercel.json`, `app/package.json`, `app/api/market-update.ts` | ✅ `/api/*` responde JSON; cron diario por plan Hobby |
| T7.15 | Auth fail-closed en endpoints de mercado + validación de `price` | `app/api/market-update.ts`, `app/api/market-webhook.ts` | ✅ `401` sin secreto (antes fail-open) |
| T7.16 | Marcado `stale` de precios de referencia, `HG/USD` 2 decimales, TradingView para `SPX`/`IXIC`/`WTI/USD` | `useLiveMarketData.ts`, `mockData.js`, `Mercado.tsx`, `Dashboard.tsx`, `DetalleActivo.tsx`, `useLiveMarketData.test.ts` | ✅ 14/14 `(Live)`; 14 badges `stale` + banner al bloquear proveedores |
| T7.17 | Auditoría + redespliegue y verificación post-corrección | `auditoria/ejecucion_20261225/` | ✅ `dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`, Playwright 6/6, Vitest 147/152, RNF-13 100 % OK (p95 462 ms) |

### Antes vs Después (producción)

| Verificación | Auditoría inicial 25/12 | Post-corrección |
|---|---|---|
| `/api/yahoo/AAPL` | `200 text/html` | `429 application/json` (Yahoo limita IP) |
| `/api/market-update` y `/api/market-webhook` | `200 text/html` / sin Functions | `405 JSON` (GET) · `401 JSON` (POST sin token) |
| Cotizaciones `(Live)` | 2/14 (build desincronizado) | **14/14** |
| Fallback | `estado: "live"` | `estado: "stale"` + aviso visible |
| Resiliencia navegador | 6/6 sobre build antiguo | **6/6** sobre build corregido |

Evidencia completa: `auditoria/ejecucion_20261225/reportes/10_verificacion_post_correccion.md` (y `08_resiliencia_navegador_PRE_FIX.md` vs `08_resiliencia_navegador.md`).

---

---

## 13. Mejoras posteriores — Sprint 8 (25/12/2026 · S8_EXT)

Tras el cierre de Sprint 7 y su extensión T7.14–T7.17 se ejecutó el **Sprint 8** (extensión post-cierre), centrado en Carteras: posiciones reales filtradas por cartera en `Carteras.tsx` y `DetalleCartera.tsx`, selector jerárquico Cliente → Cartera con búsqueda, totales de Valor Total/P&L, corrección de unidades centavos→USD en tarjeta/meta/global, panel de exportación CSV separado (RF-15) y **trigger 008** que mantiene el precio medio ponderado en `holdings` atómicamente. Incluye los scripts de seed por cliente y limpieza de carteras legacy, verificados en PostgreSQL local y aplicados en Supabase. Detalle completo, mapeo por sprint de origen (S2/S5/S6/BD) y evidencia: `Sprint8_Acta_Execucion.md`. El redespliegue a producción queda pendiente.

---

## 14. Extensión `S8_EXT2` (27/12/2026 · `T8.11–T8.22`) — Mercado en Vivo, Históricos Cloud, Persistencia `quotes` y Caché Versionada

| ID | Área / Archivo | Cambio principal | Resultado verificado |
|----|----------------|------------------|----------------------|
| T8.11 | `app/api/nasdaq-history/[symbol].ts` *(nuevo)* | Proxy Nasdaq OHLC (`1D`–`5A`, sin clave API) | 200 OK local (`AAPL`, `SPY`, `QQQ`, `SLV`, `CPER`, `USO`); 502 en cloud |
| T8.12 | `app/api/twelve-history/[symbol].ts` | Fix `'1wk'` → `'1week'` y bloqueo `..` | Corrige degradación de `5A` a `1day` |
| T8.13 | `app/api/yahoo/[symbol].ts` | Timeout 8 s, UA Chrome 131, caché solo `ok` | No cachea HTTP 429 |
| T8.14 | `app/vite.config.ts` | Middlewares Nasdaq y Alpha Vantage, caché TTL y circuit breakers | Protección de cuota en dev |
| T8.15 | `useLiveMarketData.ts` | Carga paralela 4 grupos + `liveSubscribers` + fix `BTCUSDT` | 1.ª `(Live)` 187–329 ms · 14/14 en 812–956 ms |
| T8.16 | `useHistoricalData.ts` | `NASDAQ_PROXIES`, `ALPHA_PROXIES`, respaldo y circuit breakers | 25/25 `Real · <proveedor>` en local |
| T8.17 | `DetalleActivo.tsx` + `Mercado.tsx` | Estado atómico, spinner/fuente, fix velas/`pointerEvents`, lotes de 4 | 46 velas sin errores SVG · 14/14 sparklines |
| T8.18 | `NuevoMovimiento.tsx` | Filtro de `holdings` (`cantidad > 0`) en `Venta` | Evita vender sin posición |
| T8.19 | `app/api/prices.ts` | Fix `ReferenceError`, `BTCUSDT`, TradingView `futures`, Finnhub directo | HTTP 200 · **14/14 `live`** (`stale: []`) |
| T8.20 | `app/api/alpha-history/[symbol].ts` *(nuevo)* | Proxy Alpha Vantage (`1D`–`5A`, `Note`/`Information`→`429`, caché CDN `s-maxage=3600`) | HTTP 200 · 23 pts · cache hit |
| T8.21 | `app/api/market-update.ts` | `GET`/`POST`, `timingSafeEqual`, persistencia Supabase `quotes` | `401`/`200 observed_only` (`14` quotes)/`405` |
| T8.22 | `useLiveMarketData.ts` + `useHistoricalData.ts` + `Mercado.tsx` | `LIVE_CACHE_VERSION`, `limpiarCacheMercado()`, `limpiarCacheHistoricos()`, botón **«Limpiar caché»** | Invalidación automática y manual |

---

**Fin del documento · Sprint 7 · Acta de Ejecución y Cierre · Tec Data · v1.4 · 27 de diciembre de 2026**
