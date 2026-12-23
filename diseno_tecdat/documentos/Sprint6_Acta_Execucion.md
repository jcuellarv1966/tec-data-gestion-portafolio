# Sprint 6 · Acta de Ejecución y Cierre

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Sprint:** S6 · Semanas 13–14 · Puntos: 18 · Hito: Reportes, Alertas, CRM y Visualización de Mercado  
**Fecha:** 23 de diciembre de 2026  
**Estado:** PLANIFICADO / EJECUCIÓN LOCAL (pendiente de despliegue a producción)  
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
| **T6.1** | Tarjetas de cotización con sparkline para los 14 activos y series históricas Día–5 años | RF-01 · RF-02 | Frontend / Backend | 12 | 3 | ✅ Completado (local) | `a9ea17b` |
| **T6.2** | Generación real de reportes PDF y CSV desde datos Supabase + descarga efectiva | RF-14 | Frontend / Backend | 10 | 3 | ✅ Completado (local) | `a9ea17b` |
| **T6.3** | Exportación funcional de movimientos a CSV con filtros por fecha y tipo | RF-15 | Frontend / Backend | 6 | 2 | ✅ Completado (local) | `a9ea17b` |
| **T6.4** | Envío de notificaciones por correo y bandeja en app | RF-13 | Backend / Frontend | 10 | 3 | ⏳ Pendiente (Nivel Rojo) | Requiere proveedor SMTP |
| **T6.5** | Registro de interacciones y leads de clientes con persistencia en Supabase (CRM) | RF-16 | Frontend / Backend | 8 | 2 | ✅ Completado (local) | `a9ea17b` |
| **T6.6** | Programación de publicaciones con integración a Meta Graph API | RF-17 | Backend / DevOps | 8 | 2 | ⏳ Pendiente (Nivel Rojo) | Requiere token Meta |
| **T6.7** | Pruebas unitarias y E2E de reportes, exportación, notificaciones y CRM | RNF-04 | QA | 8 | 2 | ⏳ Pendiente | — |
| **T6.8** | Verificación de state de fuentes con alerta ante caída de proveedor | RF-11 | Frontend | 3 | 1 | ✅ Completado (local) | `a9ea17b` |

**Total:** 65 h · **18 puntos** · 5 de 8 tareas completadas localmente · 2 pendientes de autorización Nivel Rojo · 1 pendiente de pruebas

---

## 3. Criterios de aceptación (AC-S6)

| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| **AC-S6-01** | 14 tarjetas con sparkline y gráfico con rangos hasta 5 años | ✅ (local) | `DetalleActivo.tsx`, commit `a9ea17b` |
| **AC-S6-02** | Reportes PDF y CSV generados desde datos reales y descargables | ✅ (local) | Commit `a9ea17b` |
| **AC-S6-03** | Exportación de movimientos con filtros por fecha y tipo produce CSV válido | ✅ (local) | Commit `a9ea17b` |
| **AC-S6-04** | Alerta disparada genera correo y registro en `notification_queue` visible en app | ⏳ Pendiente | Requiere proveedor SMTP |
| **AC-S6-05** | Leads se registran y persisten; estados gestionables | ✅ (local) | Commit `a9ea17b` |
| **AC-S6-06** | Publicaciones programadas se envían a Meta Graph API (si autorizado) | ⏳ Pendiente | Requiere Nivel Rojo + token Meta |
| **AC-S6-07** | Pruebas E2E y cobertura de los nuevos flujos en verde | ⏳ Pendiente | — |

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

- [ ] `npm run build` y `npx tsc --noEmit` en verde.
- [ ] Pruebas Vitest y Playwright en verde para T6.1–T6.6 (pendiente T6.7).
- [ ] Cobertura de lógica crítica medida (`vitest --coverage`); objetivo ≥ 85 % (medición actual global: 12,69 %).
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
| RNF-04 cobertura ≥ 85 % | §17 | Actual: 12,69 % |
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
