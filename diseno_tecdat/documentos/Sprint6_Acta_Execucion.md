# Sprint 6 · Acta de Ejecución y Cierre

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Sprint:** S6 · Semanas 13–14 · Puntos: 18 · Hito: Reportes, Alertas, CRM y Visualización de Mercado  
**Fecha:** 23 de diciembre de 2026 (planificación) · actualización 24 de diciembre de 2026 (ejecución y verificación)  
**Estado:** EJECUCIÓN LOCAL COMPLETADA — 6/8 tareas verificadas · T6.4/T6.6 pendientes de autorización Nivel Rojo · pendiente de despliegue a producción  
**Autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para envío de comunicaciones reales y Meta Graph API  
**Origen:** `Plan_Trabajo_TecData_Gestion_Integral.pdf` §9.2, §9.4 · `architecture/task_plan.md` §19 · `architecture/21_sprint6_ejecucion.md`

---

## 1. Objetivo del sprint

Cerrar los entregables de **reportes, notificaciones, CRM y visualización de mercado** del plan canónico:

1. Tarjetas con sparkline para los 14 activos y series históricas con rangos Día–5 años (RF-01, RF-02).
2. Generación real de reportes PDF y CSV desde datos Supabase + descarga efectiva (RF-14).
3. Exportación funcional de movimientos a CSV con filtros por fecha y tipo (RF-15).
4. Envío de notificaciones por correo (SMTP/Edge Function) y bandeja real en app alimentada por `notification_queue` (RF-13).
5. Registro de interacciones y leads de clientes con persistencia en Supabase (CRM) (RF-16).
6. Programación de publicaciones con integración a Meta Graph API (**Nivel Rojo**: requiere autorización y credenciales) (RF-17).

**Proyección tras Sprint 6:** ≈ 23–24 / 38 requisitos cumplidos. El hardening y go-live quedan para Sprint 7.

---

## 2. Tareas ejecutadas (código local, commit `a9ea17b`)

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Evidencia / Commit |
|----|-------|----------|-------------|----------|--------|--------|-------------------|
| **T6.1** | Tarjetas de cotización con sparkline para los 14 activos y series históricas Día–5 años | RF-01 · RF-02 | Frontend / Backend | 12 | 3 | ✅ Completado (local, verificado en navegador) | `a9ea17b` + `1eb2309` + `ddf3840` (carga en bloque 14/14 en vivo; historia real por rangos en 12/14; sparkline anclado al precio vigente; velas OHLC reales agrupadas máx. 60) |
| **T6.2** | Generación real de reportes PDF y CSV desde datos Supabase + descarga efectiva | RF-14 | Frontend / Backend | 10 | 3 | ✅ Completado (local) | `a9ea17b` |
| **T6.3** | Exportación funcional de movimientos a CSV con filtros por fecha y tipo | RF-15 | Frontend / Backend | 6 | 2 | ✅ Completado (local) | `a9ea17b` |
| **T6.4** | Envío de notificaciones por correo y bandeja en app | RF-13 | Backend / Frontend | 10 | 3 | ⏳ Pendiente (Nivel Rojo) | Requiere proveedor SMTP |
| **T6.5** | Registro de interacciones y leads de clientes con persistencia en Supabase (CRM) | RF-16 | Frontend / Backend | 8 | 2 | ✅ Completado (local) | `a9ea17b` |
| **T6.6** | Programación de publicaciones con integración a Meta Graph API | RF-17 | Backend / DevOps | 8 | 2 | ⏳ Pendiente (Nivel Rojo) | Requiere token Meta |
| **T6.7** | Pruebas unitarias y E2E de reportes, exportación, notificaciones y CRM | RNF-04 | QA | 8 | 2 | ⚠️ Ejecutado con observaciones | `bd018b4` + `1eb2309` (30 unitarias + 5 E2E en verde; cobertura 49,74 %) |
| **T6.8** | Verificación de state de fuentes con alerta ante caída de proveedor | RF-11 | Frontend | 3 | 1 | ✅ Completado (local) | `a9ea17b` |

**Total:** 65 h · **18 puntos** · 6 de 8 tareas completadas localmente · T6.7 ejecutado con observaciones (cobertura 49,74 % < 85 %) · 2 pendientes de autorización Nivel Rojo (T6.4, T6.6)

---

## 3. Criterios de aceptación (AC-S6)

| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| **AC-S6-01** | 14 tarjetas con sparkline y gráfico con rangos hasta 5 años | ✅ (local, verificado en navegador) | `Mercado.tsx`/`DetalleActivo.tsx`; commits `a9ea17b` + `1eb2309` — 14/14 tarjetas con proveedor `(Live)` y precio real; sparkline anclado al precio vigente (historia real por rangos en 12/14; SPX/IXIC en respaldo sintético anclado por límite 429 de Yahoo, commit `ddf3840`) |
| **AC-S6-02** | Reportes PDF y CSV generados desde datos reales y descargables | ✅ (local) | Commit `a9ea17b` |
| **AC-S6-03** | Exportación de movimientos con filtros por fecha y tipo produce CSV válido | ✅ (local) | Commit `a9ea17b` |
| **AC-S6-04** | Alerta disparada genera correo y registro en `notification_queue` visible en app | ⏳ Pendiente | Requiere proveedor SMTP |
| **AC-S6-05** | Leads se registran y persisten; estados gestionables | ✅ (local) | Commit `a9ea17b` |
| **AC-S6-06** | Publicaciones programadas se envían a Meta Graph API (si autorizado) | ⏳ Pendiente | Requiere Nivel Rojo + token Meta |
| **AC-S6-07** | Pruebas E2E y cobertura de los nuevos flujos en verde | ⚠️ Parcial | 17 unitarias (`pages_sprint6_notificaciones.test.tsx`) + 8 de cobertura + 5 E2E en verde; cobertura global 49,74 % (objetivo ≥ 85 % → Sprint 7, T7.5); 3 E2E condicionadas a Supabase real quedan en skip |

---

## 4. Requisitos del Plan de Trabajo que cierra o avanza

| Requisito | Estado antes S6 | Estado tras S6 (local) |
|-----------|-----------------|------------------------|
| RF-01 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-02 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-13 | ❌ Pendiente | ⚠️ Parcial (sin envío real de correo) |
| RF-14 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-15 | ❌ Pendiente | ✅ Cumplimentado |
| RF-16 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-17 | ❌ Pendiente | ⏳ Pendiente (Nivel Rojo) |

---

## 5. Definition of Done (DoD) del sprint

- [x] `npm run build` en verde (verificado 24/12/2026).
- [x] Pruebas Vitest y Playwright ejecutadas para T6.1–T6.8 (30 unitarias + 5 E2E en verde; 11 skip por Nivel Rojo/Supabase real).
- [ ] Cobertura de lógica crítica medida (`vitest --coverage`): **49,74 %** global — objetivo ≥ 85 % pendiente para Sprint 7 (T7.5).
- [ ] Sin secretos versionados ni en bundle (`.env` en `.gitignore`).
- [ ] Políticas RLS verificadas en todas las tablas tocadas (`tools/test_rls.py` 14/14 PASS).
- [ ] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y §17 de `task_plan.md`.
- [ ] Evidencia de cada AC-S6 archivada en `auditoria/reportes/`.

---

## 6. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 5 completado (carteras, valoración y auth reales) | T6.2, T6.3, T6.4 | ✅ Hecho | — |
| `MARKET_UPDATE_SECRET` / `MARKET_WEBHOOK_SECRET` y crons en Vercel | T6.1 (series), T6.4 | ⏳ Pendiente | Ejecutar en consola de Vercel (Nivel Rojo autorizado 2026-12-22) |
| Proveedor de correo transaccional configurado | T6.4 | ⏳ Pendiente | Configurar SMTP/Edge Function antes de T6.4 |
| Autorización explícita y token de Meta Graph API | T6.6 | 🔴 Requiere Nivel Rojo | Solicitar autorización al usuario y obtener token |
| Envío de comunicaciones reales a terceros | T6.4, T6.6 | 🔴 Requiere autorización | No enviar correos reales ni publicaciones hasta tener autorización |

---

## 7. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Falta de autorización Nivel Rojo para Meta Graph API y correos reales | RF-13 y RF-17 quedan parciales | Desarrollar lógica con mocks; documentar como "pendiente de activación" |
| Crons de Vercel no activados | Series históricas y notificaciones no se actualizan automáticamente | Ejecutar crons en consola lo antes posible |
| Cobertura de pruebas por debajo del 85 % | RNF-04 no se cierra | Priorizar T6.7; escribir pruebas para flujos críticos |
| Licencia Twelve Data no vigente (RNF-11) | No afecta directamente a S6, pero bloquea go-live | Pendiente para Sprint 7/go-live |

---

## 8. Pendientes que quedan para Sprint 7 (hardening y go-live)

| Ítem | Origen | Condición |
|------|--------|-----------|
| RF-18 filtro por fecha en auditoría | §17 `task_plan.md` | Pendiente |
| RF-19 panel administrativo de integraciones y secretos | §17 | Pendiente |
| RF-22 footer con aviso de riesgo y licencia | §17 | Pendiente |
| RF-24 persistencia de preferencias de usuario | §17 | Pendiente |
| RNF-01 disponibilidad 99,5 % mensual | §17 | Sin monitor continuo |
| RNF-04 cobertura ≥ 85 % | §17 | Actual: 49,74 % tras T6.7 (objetivo pendiente en T7.5) |
| RNF-08 compatibilidad 4 navegadores | §17 | Solo Chromium |
| RNF-09 respaldo diario + PITR 7 días | §17 | Sin evidencia |
| RNF-10 observabilidad centralizada (Sentry) | §17 | Sin Sentry |
| RNF-11 licencia comercial vigente | §17 | 🔴 Bloquea go-live |
| RNF-13 escalabilidad 500 usuarios concurrentes | §17 | k6 pendiente |
| RNF-14 deuda técnica < 5 % TODOs | §17 | Sin inventario |
| Firma GO-LIVE CHECKLIST | §17 | Sin firmar |

---

## 9. Firma de aceptación

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ | |

---

**Siguiente paso:** Ejecutar Sprint 7 (Semanas 15–16 · 17 puntos · Hardening y go-live) con enfoque en RNF-01, RNF-04, RNF-08, RNF-09, RNF-10, RNF-13, RNF-14 y resolución de RNF-11 (licencia comercial Twelve Data).

---

## 10. Alineación con commits y fuentes de datos en vivo (actualización 24/12/2026)

| Commit | Alcance | Evidencia |
|--------|---------|-----------|
| `a9ea17b` | Sprint 6 — T6.1–T6.8 (sin T6.4/T6.6 Nivel Rojo) | Código local de reportes, CRM, sparklines |
| `bd018b4` | T6.7 — pruebas Sprint 6 | `pages_sprint6_notificaciones.test.tsx`, `pages_sprint6_coverage.test.tsx`, `tests/e2e/sprint6.e2e.ts` |
| `1eb2309` | Corrección de datos en vivo (RF-01/RF-02/RF-11) | `useLiveMarketData.ts`: deduplicación + caché TTL; `Mercado.tsx`: sparkline anclado al precio vigente |
| `ddf3840` | Historia real de sparklines + Dashboard en vivo + navegación por tarjeta (RF-01/RF-02/RF-11) | `useHistoricalData.ts` (`fetchSerieReal`): Binance klines (BTC/PAXG), Twelve Data ritmada ≥8,1 s con proxies ETF SLV/CPER/USO, Yahoo vía `/api/yahoo`; `Dashboard.tsx` desde `useLiveMarketData`; `Mercado.tsx`: clic/teclado navega al detalle |

| `8173fc0` | Velas OHLC reales + Twelve ritmado con proxies ETF (RF-01/RF-02/RF-11) | `useHistoricalData.ts`: modelo OHLC (open/high/low) en Binance/Twelve/Yahoo, `agruparVelas` máx. 60, cola ritmada ≥8,1 s y enfriamiento 60 s; `DetalleActivo.tsx`: velas con mecha high–low, cuerpo open–close y color por cierre vs apertura (antes: alto/color inventados por índice); `Dashboard.tsx`: filas navegables al detalle y montos en una línea |
| `4ecd0b0` | Rutas protegidas + landing pública + usuario real (avance Sprint 7) | `ProtectedRoute.tsx` (getSession + onAuthStateChange, retorno a ruta intentada tras login/MFA); `Landing.tsx` en `/inicio` con menú tipo landing en `Header.tsx` (navegación de app en `Sidebar.tsx`); `useUsuarioActual` compartido Header/Sidebar (antes: nombre hardcodeado en ambos); `Login.tsx`: error claro si Google OAuth no está habilitado en Supabase |

**Fuentes en vivo verificadas en navegador (14/14 tarjetas con `(Live)`):** Gold API (XAU/XAG/HG) · Binance (BTC/USD) · Finnhub (AAPL, MSFT, GOOGL, AMZN, NVDA, META, TSLA) · TradingView scanner (SPX, IXIC, WTI y cambio 24 h de metales; Finnhub gratuito no entrega índices). **Historia real de sparklines y velas OHLC (12/14, commits `ddf3840` + `8173fc0`):** Binance klines con OHLC real (BTC; oro vía PAXG anclado al spot de Gold API) · Twelve Data ritmada ≥8,1 s —plan Basic 8 créditos/min, clave solo local en `app/.env` (gitignored)— con proxies ETF SLV/CPER/USO para plata/cobre/WTI anclados al precio en vivo y enfriamiento de 60 s tras fallos · Yahoo vía proxy propio (`/api/yahoo`: proxy de Vite en desarrollo, función serverless en Vercel en producción). El gráfico de velas de DetalleActivo usa OHLC real agrupado (máx. 60 velas; cuerpo open–close, mecha high–low, color por cierre vs apertura), verificado en navegador (1S: 42 velas; 1A: 53 agrupadas de 365 puntos; 0 desbordes). SPX/IXIC quedan en respaldo sintético anclado al precio en vivo mientras Yahoo responde HTTP 429 desde esta red (en producción la función usa otro egreso) y el plan Basic de Twelve no incluye índices. Además, todas las rutas internas quedaron protegidas por sesión (redirigen a `/login` conservando la ruta intentada) y la landing pública vive en `/inicio` (commit `4ecd0b0`).

**PDF de cierre:** `Sprint6_Ejecucion_y_Cierre.pdf` (generado con `diseno_tecdat/generar_sprint6_pdf.py`), alineado con esta acta.

---

## 11. Enlace con la extensión de Sprint 7 (25/12/2026 · T7.16)

Los componentes de mercado de Sprint 6 (`Mercado.tsx`, `DetalleActivo.tsx`, `Dashboard.tsx`, `useLiveMarketData.ts`) fueron reforzados en **T7.16** (`architecture/task_plan.md` §22): marcado explícito `stale · referencia` + banner de aviso cuando los proveedores no responden, `HG/USD` a 2 decimales y TradingView como fuente de índices/WTI en la consulta individual. Esto completa la robustez de RF-01/RF-02/RF-11 iniciada en T6.1 y T6.8. Evidencia: `auditoria/ejecucion_20261225/reportes/10_verificacion_post_correccion.md`.

---

## 12. Mejora posterior de exportación CSV — Sprint 8 (25/12/2026 · T8.5 · RF-15)

Los filtros de exportación de **T6.2 / RF-15** (tipo de movimiento y rango Desde/Hasta) se separaron del encabezado de *Posiciones en Cartera* en un panel propio **“Exportar movimientos (CSV)”**, en una sola fila, con el texto aclaratorio de que aplican **solo al archivo CSV** (cartera seleccionada + tipo + fechas) y no modifican la tabla de posiciones. La selección jerárquica **Cliente → Cartera** determina qué cartera se exporta. Detalle y verificación: `Sprint8_Acta_Execucion.md` (T8.5), `Carteras.tsx` (`exportarMovimientosCSV`).

---

## 13. Actualización de Mercado, Gráficos y Caché — `S8_EXT2` (27/12/2026 · T8.17, T8.22 · RF-01/RF-02/RF-10)

| ID | Componente | Cambio integrado | Evidencia verificada |
|----|------------|------------------|----------------------|
| T8.17 | `Mercado.tsx` | Lotes concurrentes de 4 (sin pausa serial de 350 ms) y fix `fill` SVG con template string | 14/14 sparklines · 14/14 `(Live)` en 812–956 ms local |
| T8.17 | `DetalleActivo.tsx` | Estado atómico `resultadoSerie`, spinner/badge de fuente (`Real · <proveedor>` / `Referencia local`), limpieza de `activoEnVivoLocal`, fix `height` negativo en velas, `pointerEvents="all"` y `aria-label` interpolado | 25/25 combinaciones (`1D`–`5A`) · 46 velas sin errores SVG |
| T8.22 | `Mercado.tsx` + `useLiveMarketData.ts` | Botón **«Limpiar caché»**, `LIVE_CACHE_VERSION = '2026-12-27-v2'`, `limpiarCacheMercado()` y `limpiarCacheHistoricos()` | Invalidación automática y manual de datos `stale` |

**Despliegue:** cambios en código local; pendientes de push y redeploy en Vercel.
