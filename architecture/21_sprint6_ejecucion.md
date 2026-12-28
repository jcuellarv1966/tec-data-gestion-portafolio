# 21_sprint6_ejecucion.md — Ejecución Sprint 6

**Sprint:** S6 · Semanas 13–14 · **18 puntos** · **Numeración canónica** (Plan §9.2)  
**Origen:** `Plan_Trabajo_TecData_Gestion_Integral.pdf` §9.2, §9.4 (P1/P2) · `auditoria/reportes/20_validacion_requisitos_plan_T4.md` §6  
**Estado:** ✅ EJECUTADO LOCALMENTE (6/8 tareas completadas · T6.4/T6.6 bloqueadas Nivel Rojo)  
**Nivel de autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para envío de comunicaciones reales y Meta Graph API  
**Fecha de planificación:** 2026-12-23 · **Actualización:** 2026-12-27 (alineación `S8_EXT2` `T8.17` y `T8.22`)  
**Predecesor:** Sprint 5 (commit `85d52fa`, reporte 21) completado  
**Sucesor:** Sprint 7 (hardening y go-live, ejecutado)

---

## 1. Objetivo del sprint

Cerrar los entregables de **reportes, notificaciones, CRM y visualización de mercado** del plan canónico:

1. Tarjetas con sparkline para los 14 activos y series históricas con rangos Día–5 años (RF-01, RF-02).
2. Generación real de reportes PDF y CSV desde datos Supabase + descarga efectiva (RF-14).
3. Exportación funcional de movimientos a CSV con filtros por fecha y tipo (RF-15).
4. Envío de notificaciones por correo (SMTP/Edge Function) y bandeja real en app alimentada por `notification_queue` (RF-13).
5. Registro de interacciones y leads de clientes con persistencia en Supabase (CRM) (RF-16).
6. Programación de publicaciones con integración a Meta Graph API (**Nivel Rojo**: requiere autorización y credenciales) (RF-17).

**Proyección tras Sprint 6:** ≈ 23–24 / 38 requisitos cumplidos · 4–5 parciales · 9–11 pendientes. El hardening y go-live quedan para Sprint 7.

---

## 2. Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Dependencias | Autorización |
|----|-------|----------|-------------|----------|--------|--------|--------------|--------------|
| **T6.1** | Tarjetas de cotización con sparkline para los 14 activos (RF-01) y series históricas con rangos Día–5 años en `DetalleActivo.tsx` (RF-02) | RF-01 · RF-02 | Frontend / Backend | 12 | 3 | ✅ Completado | T6.8, crons en Vercel | 🟢 Verde |
| **T6.2** | Generación real de reportes PDF y CSV desde datos Supabase + descarga efectiva | RF-14 | Frontend / Backend | 10 | 3 | ✅ Completado | S5 completado | 🟢 Verde |
| **T6.3** | Exportación funcional de movimientos a CSV con filtros por fecha y tipo | RF-15 | Frontend / Backend | 6 | 2 | ✅ Completado | S5 completado | 🟢 Verde |
| **T6.4** | Envío de notificaciones por correo (SMTP/Edge Function) y bandeja real en app alimentada por `notification_queue` | RF-13 | Backend / Frontend | 10 | 3 | ⏳ Pendiente (Nivel Rojo) | Proveedor correo + crons | 🔴 Rojo |
| **T6.5** | Registro de interacciones y leads de clientes con persistencia en Supabase (CRM) | RF-16 | Frontend / Backend | 8 | 2 | ✅ Completado | S5 completado | 🟢 Verde |
| **T6.6** | Programación de publicaciones con integración a Meta Graph API (**Nivel Rojo**: requiere autorización y credenciales) | RF-17 | Backend / DevOps | 8 | 2 | ⏳ Pendiente (Nivel Rojo) | Token Meta + autorización | 🔴 Rojo |
| **T6.7** | Pruebas unitarias y E2E de reportes, exportación, notificaciones y CRM | RNF-04 | QA | 8 | 2 | ⚠️ Ejecutado (cobertura parcial) | T6.1–T6.6 | 🟢 Verde |
| **T6.8** | Verificación de state de fuentes con alerta ante caída de proveedor (continuación T5.6) | RF-11 | Frontend | 3 | 1 | ✅ Completado | S5 completado | 🟢 Verde |

**Total:** 65 h · **18 puntos**

---

## 3. Secuencia recomendada por semana

### Semana 13 — Cimientos de datos y CRM

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1 | T6.8 — Verificación de state de fuentes con alerta ante caída de proveedor | `EstadoFuentes.tsx` con latencia/estado reales y alerta ante caída |
| 2–3 | T6.1 — Tarjetas con sparkline (14 activos) + series Día–5 años | `DetalleActivo.tsx` con rangos hasta 5 años; tarjetas sparkline en panel de mercado |
| 4–5 | T6.5 — CRM leads con persistencia en Supabase | `CRMLeads.tsx` persiste leads (ya no mock) |

**Criterio de salida semana 13:** 14 tarjetas renderizadas con sparkline; gráfico con rangos hasta 5 años; leads persisten en Supabase; `EstadoFuentes` mide latencia real.

---

### Semana 14 — Reportes, notificaciones y cierre

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1–2 | T6.2 — Reportes PDF y CSV desde Supabase | Botón descarga reporte; archivo PDF/CSV generado desde datos reales |
| 3 | T6.3 — Exportación movimientos CSV con filtros fecha/tipo | Botón "Exportar CSV" funcional con filtros |
| 4 | T6.4 — Notificaciones por correo + bandeja en app | Bandeja de notificaciones alimentada por `notification_queue` (envío real solo si Nivel Rojo) |
| 5 | T6.6 — Publicaciones Meta Graph API (si autorizado) | Integración Meta Graph (solo si autorizado Nivel Rojo) |
| 5 | T6.7 — Pruebas unitarias y E2E | Suite de pruebas para T6.1–T6.6 en verde |

**Criterio de salida semana 14:** Reportes y exportación funcionales; bandeja de notificaciones operativa; pruebas E2E/unidad en verde.

---

## 4. Criterios de aceptación (AC-S6)

| ID | Criterio | Evidencia esperada | Responsable |
|----|----------|-------------------|-------------|
| **AC-S6-01** | 14 tarjetas con sparkline y gráfico con velas/líneas/puntos y rangos hasta 5 años | Demo + captura | PO |
| **AC-S6-02** | Reportes PDF y CSV generados desde datos reales y descargables | Archivo generado + prueba E2E | QA |
| **AC-S6-03** | Exportación de movimientos con filtros por fecha y tipo produce CSV válido | Archivo CSV + test | QA |
| **AC-S6-04** | Alerta disparada genera correo y registro en `notification_queue` visible en app | Registro en Supabase + bandeja | Backend |
| **AC-S6-05** | Leads se registran y persisten; estados gestionables | Registro en Supabase | PO |
| **AC-S6-06** | Publicaciones programadas se envían a Meta Graph API (si autorizado) | Log de API | DevOps |
| **AC-S6-07** | Pruebas E2E y cobertura de los nuevos flujos en verde | Reporte `vitest --coverage` + Playwright | QA |

---

## 5. Requisitos que cierra Sprint 6

| Requisito | Estado antes S6 | Estado objetivo tras S6 |
|-----------|-----------------|-------------------------|
| RF-01 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-02 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-13 | ❌ Pendiente | ✅ Cumplimentado |
| RF-14 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-15 | ❌ Pendiente | ✅ Cumplimentado |
| RF-16 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-17 | ❌ Pendiente | ✅ Cumplimentado (si Nivel Rojo autorizado) |

---

## 6. Definition of Done (DoD) del sprint

- [ ] `npm run build` y `npx tsc --noEmit` en verde.
- [ ] Pruebas Vitest y Playwright en verde para T6.1–T6.6.
- [ ] Cobertura de lógica crítica medida (`vitest --coverage`); objetivo ≥ 85 % (medición actual global: 12,69 %, ver reporte 22).
- [ ] Sin secretos versionados ni en bundle (`.env` en `.gitignore`, `***REDACTED***` en docs).
- [ ] Políticas RLS verificadas en todas las tablas tocadas (`tools/test_rls.py` 14/14 PASS).
- [ ] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y §17 de `task_plan.md`.
- [ ] Evidencia de cada AC-S6 archivada en `auditoria/reportes/`.

---

## 7. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 5 completado (carteras, valoración y auth reales) | T6.2, T6.3, T6.4 | ✅ Hecho | — |
| `MARKET_UPDATE_SECRET` / `MARKET_WEBHOOK_SECRET` y crons en Vercel | T6.1 (series), T6.4 | ⏳ Pendiente | Ejecutar en consola de Vercel (Nivel Rojo autorizado 2026-12-22) |
| Proveedor de correo transaccional configurado | T6.4 | ⏳ Pendiente | Configurar SMTP/Edge Function antes de T6.4 |
| Autorización explícita y token de Meta Graph API | T6.6 | 🔴 Requiere Nivel Rojo | Solicitar autorización al usuario y obtener token |
| Envío de comunicaciones reales a terceros | T6.4, T6.6 | 🔴 Requiere autorización | No enviar correos reales ni publicaciones hasta tener autorización |

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Falta de autorización Nivel Rojo para Meta Graph API y correos reales | RF-17 y RF-13 quedan parciales | Desarrollar lógica con mocks; documentar como "pendiente de activación"; no bloquear el sprint |
| Crons de Vercel no activados | Series históricas y notificaciones no se actualizan automáticamente | Ejecutar crons en consola lo antes posible (ya autorizado) |
| Cobertura de pruebas sigue por debajo del 85 % | RNF-04 no se cierra | Priorizar T6.7; escribir pruebas para los flujos más críticos primero |
| Licencia Twelve Data no vigente (RNF-11) | No afecta directamente a S6, pero bloquea go-live | Recordar que sigue pendiente para S7/go-live |

---

## 9. Pendientes que quedan para Sprint 7 (hardening y go-live)

| Ítem | Origen | Condición |
|------|--------|-----------|
| RF-18 filtro por fecha en auditoría | §17 | Pendiente |
| RF-19 panel administrativo de integraciones y secretos | §17 | Pendiente |
| RF-22 footer con aviso de riesgo y licencia | §17 | Pendiente |
| RF-24 persistencia de preferencias de usuario | §17 | Pendiente |
| RNF-01 disponibilidad 99,5 % mensual | §17 | Sin monitor continuo |
| RNF-04 cobertura ≥ 85 % | §17 | Actual: 12,69 % |
| RNF-08 compatibilidad 4 navegadores | §17 | Solo Chromium |
| RNF-09 respaldo diario + PITR 7 días | §17 | Sin evidencia |
| RNF-10 observabilidad centralizada (Sentry) | §17 | Sin Sentry |
| RNF-11 licencia comercial vigente | §17 | 🔴 Bloquea go-live |
| RNF-13 escalabilidad 500 usuarios concurrentes | §17 | k6 pendiente |
| RNF-14 deuda técnica < 5 % TODOs | §17 | Sin inventario |
| Firma GO-LIVE CHECKLIST | §17 | Sin firmar |

---

---

## 10. Mantenimiento posterior de componentes S6 (25/12/2026 — T7.16)

Los componentes creados en **T6.1** (`Mercado.tsx`, `DetalleActivo.tsx`) y **T6.8** (`EstadoFuentes.tsx`), junto con `Dashboard.tsx` y `useLiveMarketData.ts`, recibieron una mejora de coherencia dentro de la extensión de Sprint 7 (`architecture/task_plan.md` §22, T7.16):

- `estado: 'stale'` en semillas y `fallbackMock` — los precios de referencia ya no se rotulan como `'live'`.
- Badge `stale · referencia` y banner de aviso en `Mercado.tsx`; etiqueta destacada en `Dashboard.tsx`; badge `Referencia (stale)` en `DetalleActivo.tsx`.
- `SPX`, `IXIC` y `WTI/USD` se consultan vía TradingView también en `fetchPrecioSimbolo` (Finnhub gratuito devuelve `c=0` para esos símbolos).
- `HG/USD` normalizado a 2 decimales en `mockData.js`.

Evidencia: `auditoria/ejecucion_20261225/reportes/10_verificacion_post_correccion.md` (14/14 `(Live)` en producción; 14 badges `stale` con proveedores bloqueados).

---

## 11. Mejoras de rendimiento, gráficos y caché en `Mercado.tsx` / `DetalleActivo.tsx` (27/12/2026 — S8_EXT2 · T8.17, T8.22)

| ID | Componente | Cambio integrado | Impacto verificado |
|----|------------|------------------|--------------------|
| T8.17 | `Mercado.tsx` | Carga de sparklines por lotes concurrentes de 4 (sin `sleep(350)` serial) y corrección de `fill` SVG con template string | 14/14 sparklines · 14/14 `(Live)` en 812–956 ms local |
| T8.17 | `DetalleActivo.tsx` | Estado atómico `resultadoSerie` por `simbolo|rango`, spinner e insignia de origen (`Real · <proveedor> (<N> pts)` / `Referencia local`), limpieza de `activoEnVivoLocal`, fix `height` negativo en velas, `pointerEvents="all"` y `aria-label` interpolado | 25/25 combinaciones (`1D`–`5A`) en Playwright · 46 velas sin errores SVG |
| T8.22 | `Mercado.tsx` + `useLiveMarketData.ts` | Botón **«Limpiar caché»** + invalidación automática por `LIVE_CACHE_VERSION = '2026-12-27-v2'` (`tec_data_live_cache_version`) | Evita navegadores atrapados en caché `stale` de despliegues previos |

---

## 12. Extensión `S8_EXT3` — Filtro dinámico de «Acciones» y activos manuales (27/12/2026 · `T8.27`, `T8.28`)

Las tareas de `S8_EXT3` mapeadas a **S6 (RF-03)** corrigen la exclusión de los activos ANT (Anthropic) y SHOP (Shopify) procedentes de Supabase `assets`:

| ID | Archivo | Cambio integrado | Impacto verificado |
|----|---------|------------------|--------------------|
| T8.27 | `app/src/components/pages/Mercado.tsx` | Filtro «Acciones» dinámico (`!a.simbolo.includes('/') && !['SPX','IXIC'].includes(a.simbolo)`) en lugar de la lista fija de 7 símbolos | Catálogo Supabase 16 activos → «Todos» 16, «Acciones» 9 (ANT y SHOP visibles) |
| T8.28 | `app/src/hooks/useLiveMarketData.ts` | Helper `conCustoms(base)` fusiona activos manuales/Supabase en el estado inicial, en cache hits y al construir snapshots | ANT/SHOP no desaparecen con la caché de 14 activos semilla fresca; ANT `live 157,14 · Twelve Data (Live)` en Production |

Además, `pages_sprint6_coverage.test.tsx` incorpora 1 prueba de regresión para ANT en la categoría «Acciones» (`T8.29`). Ver `architecture/task_plan.md` §26 y `architecture/progress.md` (#103–#105).

---

*Actualizado: 2026-12-27 · Plan canónico §19 · Sprint 6 ejecutado + mantenimiento T7.16, S8_EXT2 (T8.17, T8.22) y S8_EXT3 (T8.27, T8.28) integrados.*