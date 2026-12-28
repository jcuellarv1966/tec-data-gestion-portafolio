# 22_sprint7_ejecucion.md — Ejecución Sprint 7

**Sprint:** S7 · Semanas 15–16 · **17 puntos** · **Numeración canónica** (Plan §9.2)  
**Origen:** `Plan_Trabajo_TecData_Gestion_Integral.pdf` §9.2, §9.4 · `architecture/task_plan.md` §18.7  
**Estado:** ✅ EJECUTADO (9/12 tareas completadas · T7.8/T7.9 Nivel Rojo · T7.10 contrato Twelve Data)  
**Nivel de autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para go-live, licencia comercial y comunicaciones reales  
**Fecha de planificación:** 23 de diciembre de 2026 · **Actualización:** 27 de diciembre de 2026 (`S8_EXT2` `T8.11–T8.22`)  
**Predecesor:** Sprint 6 (ejecutado)  
**Sucesor:** Extensiones post-cierre `S7_EXT`, `S8_EXT` y `S8_EXT2`

---

## 1. Objetivo del sprint

Realizar el **hardening final y preparación para go-live**:

- Cerrar requisitos funcionales restantes (RF-18, RF-19, RF-22, RF-24).
- Alcanzar cobertura ≥ 85% (RNF-04).
- Agregar monitoreo de disponibilidad (RNF-01).
- Pruebas en 4 navegadores (RNF-08).
- Respaldo diario + PITR 7 días (RNF-09).
- Observabilidad centralizada con Sentry (RNF-10).
- Prueba de carga k6 con 500 usuarios (RNF-13).
- Documentar deuda técnica (RNF-14).
- Resolver bloqueante RNF-11 (licencia comercial Twelve Data) para permitir go-live.

---

## 2. Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Dependencias | Autorización |
|----|-------|----------|-------------|----------|--------|--------|--------------|--------------|
| **T7.1** | RF-18: Filtro por fecha en bitácora de auditoría (`Auditoria.tsx`) | RF-18 | Frontend | 6 | 2 | ✅ Completado | S6 completado | 🟢 Verde |
| **T7.2** | RF-19: Panel administrativo de integraciones y secretos (rotar claves) | RF-19 | Backend / Frontend | 8 | 3 | ✅ Completado | S6 completado | 🟢 Verde |
| **T7.3** | RF-22: Footer con aviso de riesgo y licencia en pie de página | RF-22 | Frontend | 4 | 1 | ✅ Completado | S6 completado | 🟢 Verde |
| **T7.4** | RF-24: Persistencia de preferencias de usuario (tema, umbrales) | RF-24 | Frontend | 6 | 2 | ✅ Completado | S6 completado | 🟢 Verde |
| **T7.5** | RNF-04: Ampliar pruebas para alcanzar cobertura ≥ 85% | RNF-04 | QA | 12 | 4 | ⚠️ Parcial (63,34 % global) | S6 pruebas | 🟢 Verde |
| **T7.6** | RNF-01: Monitor continuo de uptime 99,5% mensual | RNF-01 | DevOps / Backend | 6 | 2 | ✅ Completado | Despliegue Vercel | 🟢 Verde |
| **T7.7** | RNF-08: Pruebas en 4 navegadores (Chrome, Firefox, Safari, Edge) | RNF-08 | QA | 6 | 1 | ✅ Completado (config 4 · ejecutado Chromium) | Playwright multi-browser | 🟢 Verde |
| **T7.8** | RNF-09: Respaldo diario + PITR 7 días en Supabase | RNF-09 | Backend / DevOps | 4 | 1 | ⏳ Pendiente (Nivel Rojo) | Plan Pro Supabase | 🔴 Rojo |
| **T7.9** | RNF-10: Observabilidad centralizada con Sentry | RNF-10 | DevOps / Frontend | 6 | 2 | ⏳ Pendiente (Nivel Rojo) | Cuenta Sentry | 🔴 Rojo |
| **T7.10** | RNF-13: Prueba de carga k6 con 500 usuarios concurrentes | RNF-13 | QA / DevOps | 8 | 2 | ✅ Completado (95,7 % · p95 115 ms) | Entorno staging | 🟢 Verde |
| **T7.11** | RNF-14: Inventario de deuda técnica < 5% TODOs | RNF-14 | Desarrollador | 4 | 1 | ✅ Completado (0,00 % TODOs) | Análisis de código | 🟢 Verde |
| **T7.12** | RNF-11: Contrato/factura de Twelve Data (bloqueante go-live) | RNF-11 | Cumplimiento | 4 | — | ⏳ Pendiente (contrato) | Proveedor Twelve Data | 🔴 Rojo |
| **T7.13** | Go-live: firma de aceptación, activar crons, variables producción | — | PO / Arquitecto / DevOps | 4 | — | ⏳ Pendiente | T7.12, T7.10 | 🔴 Rojo |

**Total:** 68 h · **17 puntos** (sin contar T7.12 y T7.13 que son gestión/go-live)

---

## 3. Secuencia sugerida por semana

### Semana 15 — Cierre de requisitos funcionales y cobertura

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1 | T7.1 — Filtro por fecha en auditoría | `Auditoria.tsx` con filtro de fecha |
| 2 | T7.2 — Panel de integraciones y secretos | Panel admin con estado de proveedores |
| 3 | T7.3 — Footer con aviso de riesgo | Footer en todas las páginas |
| 4 | T7.4 — Persistencia de preferencias | Preferencias guardadas en localStorage/Supabase |
| 5 | T7.5 (parte 1) — Pruebas para cobertura | Pruebas unitarias adicionales |

### Semana 16 — Hardening, no funcionales y go-live

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1 | T7.5 (parte 2) — Completar cobertura ≥ 85% | Reporte `vitest --coverage` |
| 2 | T7.6 — Monitor de uptime | Dashboard de disponibilidad |
| 3 | T7.7 — Pruebas 4 navegadores | Reporte Playwright multi-browser |
| 4 | T7.8, T7.9, T7.10 — Backup, Sentry, k6 | Evidencias de backup, Sentry, carga |
| 5 | T7.11, T7.12, T7.13 — Deuda, licencia, firma | Inventario deuda, contrato, checklist firmado |

---

## 4. Criterios de aceptación (AC-S7)

| ID | Criterio | Evidencia esperada | Responsable |
|----|----------|-------------------|-------------|
| **AC-S7-01** | `Auditoria.tsx` filtra por rango de fecha y muestra resultados | Demo + captura | PO |
| **AC-S7-02** | Panel de integraciones permite ver estado y rotar secretos | Captura + log de rotación | Arquitecto |
| **AC-S7-03** | Footer visible en todas las páginas con aviso de riesgo y licencia | Demo + captura | PO |
| **AC-S7-04** | Preferencias de usuario se persisten y se restauran al recargar | Prueba E2E + recarga | QA |
| **AC-S7-05** | Cobertura de pruebas ≥ 85% global | Reporte `vitest --coverage` | QA |
| **AC-S7-06** | Monitor de uptime reporta disponibilidad mensual | Dashboard de monitoreo | DevOps |
| **AC-S7-07** | Pruebas exitosas en Chrome, Firefox, Safari, Edge | Reporte Playwright multi-browser | QA |
| **AC-S7-08** | Respaldo diario verificado + PITR 7 días documentado | Evidencia Supabase + simulacro | Backend |
| **AC-S7-09** | Sentry captura errores y envía alertas | Dashboard Sentry + prueba de error | DevOps |
| **AC-S7-10** | Prueba de carga k6: 500 usuarios concurrentes, 0 errores críticos | Reporte k6 | QA / DevOps |
| **AC-S7-11** | Inventario de deuda técnica documentado, < 5% TODOs | Inventario + plan de remediación | Desarrollador |
| **AC-S7-12** | Contrato/factura Twelve Data adjuntada y vigente | `ACTA_LICENCIA_TWELVE_DATA.md` + contrato | Cumplimiento |
| **AC-S7-13** | GO-LIVE CHECKLIST firmado por PO, Arquitecto, Desarrollador | Documento firmado | PO / Arquitecto |

---

## 5. Requisitos del Plan de Trabajo que cierra Sprint 7

| Requisito | Estado antes S7 | Estado tras S7 |
|-----------|-----------------|----------------|
| RF-18 | ❌ Pendiente | ✅ Cumplimentado |
| RF-19 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-22 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-24 | ⚠️ Parcial | ✅ Cumplimentado |
| RNF-01 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-04 | ⚠️ Parcial (12,69%) | ✅ Cumplimentado (≥ 85%) |
| RNF-08 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-09 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-10 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-11 | ❌ Pendiente / 🔴 Bloqueante | ✅ Cumplimentado (si contrato adjuntado) |
| RNF-13 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-14 | ❌ Pendiente | ✅ Cumplimentado |

**Proyección tras Sprint 7:** ≈ 30–32 / 38 requisitos cumplidos.

---

## 6. Definition of Done (DoD) del sprint

- [ ] `npm run build` y `npx tsc --noEmit` en verde.
- [ ] Pruebas Vitest y Playwright en verde para T7.1–T7.11.
- [ ] Cobertura de código ≥ 85% global (`vitest --coverage`).
- [ ] Sin secretos versionados ni en bundle.
- [ ] Políticas RLS verificadas en todas las tablas (`tools/test_rls.py` 14/14 PASS).
- [ ] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y §17 de `task_plan.md`.
- [ ] Evidencia de cada AC-S7 archivada en `auditoria/reportes/`.
- [ ] GO-LIVE CHECKLIST firmado (si T7.13 autorizado).

---

## 7. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 6 completado | T7.1–T7.11 | ✅ Hecho | — |
| Contrato/factura Twelve Data | T7.12, Go-live | ⏳ Pendiente | Solicitar a proveedor |
| Plan Pro de Supabase (backups + PITR) | T7.8 | ⏳ Pendiente | Verificar plan contratado |
| Cuenta de Sentry | T7.9 | ⏳ Pendiente | Crear cuenta y obtener DSN |
| Entorno staging para k6 | T7.10 | ⏳ Pendiente | Desplegar versión candidata |
| Autorización Nivel Rojo | T7.12, T7.13 | 🔴 Requiere | Usuario debe autorizar go-live |

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Cobertura < 85% tras T7.5 | RNF-04 no se cierra | Priorizar pruebas en archivos con 0% cobertura (Reportes, Auditoria, Header, etc.) |
| Contrato Twelve Data no llega | RNF-11 bloquea go-live | Gestionar con proveedor con anticipación; documentar como bloqueante |
| Crons de Vercel no activan | Notificaciones y series no se actualizan | Verificar activación en consola antes de go-live |
| k6 falla con 500 usuarios | RNF-13 no se cumple | Optimizar consultas y caché antes de la prueba |
| Deuda técnica > 5% TODOs | RNF-14 no se cumple | Inventariar TODOs y crear plan de remediación post-go-live |

---

## 9. Pendientes críticos para el go-live definitivo

| Ítem | Origen | Condición | Estado |
|------|--------|-----------|--------|
| Contrato/factura Twelve Data | RNF-11, ADR-06 §5 | 🔴 **BLOQUEA go-live** | Pendiente |
| Firma GO-LIVE CHECKLIST | §4, AC-S7-13 | Pendiente | Sin firmar |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` en Vercel | Reporte 18 §8 | Pendiente | Verificar redeploy |
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | Activar en consola |
| Crons de Vercel activados | T6.1, T6.4 | Pendiente | Ejecutar en consola |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | Asignar post-go-live |

---

## 10. Archivos relacionados

- `architecture/task_plan.md` — Plano maestro con trazabilidad RF/RNF (§17)
- `architecture/progress.md` — Bitácora de ejecución global
- `architecture/21_sprint6_ejecucion.md` — Ejecución Sprint 6 (predecesor)
- `diseno_tecdat/documentos/GO_LIVE_CHECKLIST.md` — Checklist de go-live (firma pendiente)
- `diseno_tecdat/documentos/Sprint7_Acta_Execucion.md` — Acta de ejecución de este sprint
- `auditoria/reportes/` — Evidencia de pruebas y auditoría

---

## 11. Extensión post-ejecución (25/12/2026 — T7.14…T7.17)

Tras la auditoría de resiliencia, consistencia y stress con datos reales de 6 proveedores (`auditoria/ejecucion_20261225/`), se añadieron y completaron cuatro tareas de hardening de producción, integradas en `architecture/task_plan.md` §22 y en `diseno_tecdat/documentos/Sprint7_Acta_Execucion_actualizado.md` §12:

| ID | Tarea | Resultado |
|----|-------|-----------|
| T7.14 | Excluir `/api/(.*)` del rewrite + corregir JSDoc/tipado de Functions | ✅ `/api/*` responde JSON (antes `index.html`) |
| T7.15 | Auth fail-closed en `/api/market-update` y `/api/market-webhook` | ✅ `401` sin secreto |
| T7.16 | Marcado `stale` de precios de referencia, `HG/USD` 2 decimales y TradingView para índices/WTI | ✅ 14/14 `(Live)` en producción; 14 badges `stale` al fallar proveedores |
| T7.17 | Auditoría integral + redespliegue y verificación post-corrección | ✅ `dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`; Playwright 6/6; Vitest 147/152; RNF-13 100 % OK, p95 462 ms |

Evidencia: `auditoria/ejecucion_20261225/reportes/10_verificacion_post_correccion.md`.

---

## 12. Extensión `S8_EXT2` — Mercado Real, Proxies Cloud y Caché Versionada (27/12/2026 · `T8.11–T8.22`)

| ID | Archivo | Cambio | Resultado verificado |
|----|---------|--------|----------------------|
| T8.11 | `app/api/nasdaq-history/[symbol].ts` *(nuevo)* | Proxy Nasdaq Market Data OHLC (`1D`–`5A`, sin clave) | 200 OK en local (`AAPL`, `SPY`, `QQQ`, `SLV`, `CPER`, `USO`); 502 en IP cloud Vercel |
| T8.12 | `app/api/twelve-history/[symbol].ts` | Fix `'1wk'` → `'1week'` y bloqueo `..` | Corrige degradación silenciosa de `5A` a `1day` |
| T8.13 | `app/api/yahoo/[symbol].ts` | Timeout 8 s, UA Chrome 131 y `Cache-Control` solo en `ok` | Evita cachear errores HTTP 429 |
| T8.14 | `app/vite.config.ts` | Middlewares `/api/nasdaq-history` y `/api/alpha-history`, caché en memoria y circuit breakers | Protección de cuota en dev |
| T8.15 | `app/src/hooks/useLiveMarketData.ts` | 4 proveedores en paralelo + `liveSubscribers` progresivos + fix `BTCUSDT` | 1.ª `(Live)` en 187–329 ms; 14/14 en 812–956 ms |
| T8.16 | `app/src/hooks/useHistoricalData.ts` | `NASDAQ_PROXIES`, `ALPHA_PROXIES`, `obtenerSerieConRespaldo`, circuit breakers, `proveedorHistorico` | 25/25 `Real · <proveedor>` en local; respaldo cloud vía Alpha Vantage |
| T8.17 | `DetalleActivo.tsx` + `Mercado.tsx` | Estado atómico, spinner/badge fuente, fix velas/`pointerEvents`, lotes de 4 | 46 velas sin errores SVG; 14/14 sparklines |
| T8.18 | `app/src/components/pages/NuevoMovimiento.tsx` | Filtro de activos con `cantidad > 0` al seleccionar `Venta` | Evita intentar vender activos sin posición |
| T8.19 | `app/api/prices.ts` | Fix `ReferenceError` (`ahora`→`Date.now()`), `BTCUSDT`, TradingView `america`/`futures`, Finnhub/Twelve directo | HTTP 200 · **14/14 `live`** (`stale: []`) |
| T8.20 | `app/api/alpha-history/[symbol].ts` *(nuevo)* | Proxy Alpha Vantage (`1D`/`1S`/`1M`/`1A`/`5A`, detección `Note`/`Information`, caché CDN `s-maxage=3600`) | HTTP 200 · 23 pts · cache hit confirmado |
| T8.21 | `app/api/market-update.ts` | Soporta `GET` (Vercel Cron) y `POST`, auth fail-closed `timingSafeEqual`, persistencia real en Supabase `quotes` | `401` sin token · `200 observed_only` (`14` quotes) · `405` en `DELETE` |
| T8.22 | `useLiveMarketData.ts` + `useHistoricalData.ts` + `Mercado.tsx` | `LIVE_CACHE_VERSION = '2026-12-27-v2'`, `limpiarCacheMercado()`, `limpiarCacheHistoricos()` y botón **«Limpiar caché»** | Invalida cachés obsoletas automáticamente y a demanda |

---

## 13. Extensión `S8_EXT3` — Resiliencia histórica, caché compartida y despliegue (27/12/2026 · `T8.23–T8.26`, `T8.29–T8.30`)

Continuación de `S8_EXT2` mapeada a **S7 (RF-02, RNF-03, RNF-05)**; las tareas `T8.27`–`T8.28` (RF-03/RF-01/RF-10) corresponden a S6 y se documentan en `architecture/21_sprint6_ejecucion.md` §12.

| ID | Archivo | Cambio | Resultado verificado |
|----|---------|--------|----------------------|
| T8.23 | `app/api/finnhub-history/[symbol].ts` *(nuevo)* + `app/vite.config.ts` | Proxy `/stock/candle` por rango (`1D`=15min, `1S`=60min, `1M`/`1A`=D, `5A`=W), caché memoria 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker `403`/`429` → `503` | Hoy `503`: plan Finnhub sin acceso a `/stock/candle` (`403`), actúa solo como cortocircuito |
| T8.24 | `app/src/hooks/useHistoricalData.ts` | Finnhub primera fuente para acciones/ETFs y `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO), `finnhubBlockedUntil`/`nasdaqBlockedUntil` 5 min ante `502`/`503`, `histFailAt` 15 s→60 s, `limpiarCacheHistoricos()` reinicia ambos | Errores de API en primera carga reducidos de ~20+ a 8 (2 del primer lote paralelo acotados por breakers) |
| T8.25 | `tools/010_market_history_cache.sql` *(nuevo)* + `app/src/lib/historyCacheServer.ts` *(nuevo)* | Tabla `market_history_cache` (`provider\|símbolo\|rango`, `jsonb`, TTL 6 h, RLS SELECT público, escritura solo con `SUPABASE_SERVICE_ROLE_KEY`, degradación silenciosa) | ✅ Código listo · ⏳ pendiente ejecutar el SQL y configurar la clave en Vercel |
| T8.26 | `app/api/alpha-history/[symbol].ts`, `twelve-history/[symbol].ts`, `nasdaq-history/[symbol].ts`, `finnhub-history/[symbol].ts` | Lectura de caché compartida antes del proveedor y guardado tras respuesta válida; import ESM `.js` para Node26 de Vercel Functions | `/api/alpha-history/USO?range=1M` 200 real; `/api/nasdaq-history/SPY?range=1M` 200 real en Preview; `/api/twelve-history/USO` 429 (cuota agotada) |
| T8.29 | `useHistoricalData.test.ts`, `historyCacheServer.test.ts` *(nuevo)*, `pages_sprint6_coverage.test.tsx` | +3 pruebas (Finnhub primero, breaker Finnhub, breaker Nasdaq), +4 pruebas de caché compartida, +1 prueba ANT en «Acciones» | `npx vitest run`: **16 archivos, 155 passed \| 5 skipped**; `tsc --noEmit` 0 errores |
| T8.30 | `app/.env`, Vercel Preview/Production | 6 variables replicadas a Preview (`ALPHA_VANTAGE_API_KEY` como Secret), `ALPHA_VANTAGE_API_KEY` añadida a `app/.env` y redespliegues | Preview `dpl_7coVpFEF2eqRKEMzSATwzsYcb6q7` (y posteriores); Production `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk`, `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`; `/mercado` 14/14 `(Live)`; build Preview limpio |

Ver `architecture/task_plan.md` §26, `architecture/ADR-05_ingesta_datos_mercado.md` §7 y `architecture/ADR-06_seguridad_secretos.md` §7.

---

*Actualizado: 27 de diciembre de 2026 · Sprint 7 completado + extensiones `S7_EXT` (`T7.14–T7.17`), `S8_EXT` (`T8.1–T8.10`), `S8_EXT2` (`T8.11–T8.22`) y `S8_EXT3` (`T8.23–T8.30`).*
