# Sprint 7 · Acta de Ejecución y Cierre — Hardening y Go-Live (Actualizado 24/12/2026)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Sprint:** S7 · Semanas 15–16 · Puntos: 17 · Hito: Hardening y Go-Live  
**Fecha de planificación:** 23 de diciembre de 2026  
**Fecha de actualización:** 24 de diciembre de 2026  
**Estado:** PLANIFICADO  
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
| T7.1 | RF-18: Filtro por fecha en bitácora de auditoría | RF-18 | Frontend | 6 | 2 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.2 | RF-19: Panel administrativo de integraciones y secretos | RF-19 | Backend / Frontend | 8 | 3 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.3 | RF-22: Footer con aviso de riesgo y licencia | RF-22 | Frontend | 4 | 1 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.4 | RF-24: Persistencia de preferencias de usuario | RF-24 | Frontend | 6 | 2 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.5 | RNF-04: Ampliar pruebas para cobertura ≥ 85 % | RNF-04 | QA | 12 | 4 | ⏳ Pendiente | S6 pruebas | 🟢 Verde |
| T7.6 | RNF-01: Monitor continuo de uptime 99,5 % mensual | RNF-01 | DevOps / Backend | 6 | 2 | ⏳ Pendiente | Despliegue Vercel | 🟢 Verde |
| T7.7 | RNF-08: Pruebas en 4 navegadores | RNF-08 | QA | 6 | 1 | ⏳ Pendiente | Playwright multi-browser | 🟢 Verde |
| T7.8 | RNF-09: Respaldo diario + PITR 7 días | RNF-09 | Backend / DevOps | 4 | 1 | ⏳ Pendiente | Plan Pro Supabase | 🟢 Verde |
| T7.9 | RNF-10: Observabilidad con Sentry | RNF-10 | DevOps / Frontend | 6 | 2 | ⏳ Pendiente | Cuenta Sentry | 🟢 Verde |
| T7.10 | RNF-13: Prueba de carga k6 con 500 usuarios | RNF-13 | QA / DevOps | 8 | 2 | ⏳ Pendiente | Entorno staging | 🟢 Verde |
| T7.11 | RNF-14: Inventario de deuda técnica < 5 % TODOs | RNF-14 | Desarrollador | 4 | 1 | ⏳ Pendiente | Análisis de código | 🟢 Verde |
| T7.12 | RNF-11: Contrato/factura Twelve Data (bloqueante) | RNF-11 | Cumplimiento | 4 | — | ⏳ Pendiente | Proveedor | 🔴 Rojo |
| T7.13 | Go-live: firma, crons, variables producción | — | PO / Arquitecto / DevOps | 4 | — | ⏳ Pendiente | T7.12, T7.10 | 🔴 Rojo |

**Total:** 68 h · **17 puntos**

---

## 3. Criterios de aceptación (AC-S7)

| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| AC-S7-01 | `Auditoria.tsx` filtra por rango de fecha | ⏳ Pendiente | Demo + captura |
| AC-S7-02 | Panel de integraciones permite rotar secretos | ⏳ Pendiente | Captura + log |
| AC-S7-03 | Footer con aviso de riesgo y licencia | ⏳ Pendiente | Demo + captura |
| AC-S7-04 | Preferencias de usuario persisten | ⏳ Pendiente | Prueba E2E + recarga |
| AC-S7-05 | Cobertura ≥ 85 % global | ⏳ Pendiente | Reporte `vitest --coverage` |
| AC-S7-06 | Monitor de uptime reporta disponibilidad | ⏳ Pendiente | Dashboard de monitoreo |
| AC-S7-07 | Pruebas en 4 navegadores exitosas | ⏳ Pendiente | Reporte Playwright |
| AC-S7-08 | Respaldo diario + PITR 7 días verificado | ⏳ Pendiente | Evidencia Supabase |
| AC-S7-09 | Sentry captura errores y alertas | ⏳ Pendiente | Dashboard Sentry |
| AC-S7-10 | k6: 500 usuarios, 0 errores críticos | ⏳ Pendiente | Reporte k6 |
| AC-S7-11 | Inventario deuda técnica < 5 % TODOs | ⏳ Pendiente | Inventario + plan |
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
| RNF-01 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-04 | ⚠️ Parcial (49,74 %) | ✅ Cumplimentado (≥ 85 %) |
| RNF-08 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-09 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-10 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-11 | ❌ Pendiente / 🔴 Bloqueante | ✅ Cumplimentado (si contrato adjuntado) |
| RNF-13 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-14 | ❌ Pendiente | ✅ Cumplimentado |

---

## 5. Definition of Done (DoD) del sprint

| DoD | Estado |
|-----|--------|
| `npm run build` y `npx tsc --noEmit` en verde | ⏳ Pendiente |
| Pruebas Vitest y Playwright en verde para T7.1–T7.11 | ⏳ Pendiente |
| Cobertura de código ≥ 85 % global (`vitest --coverage`) | ⏳ Pendiente |
| Sin secretos versionados ni en bundle | ⏳ Pendiente |
| Políticas RLS verificadas en todas las tablas (`tools/test_rls.py` 14/14 PASS) | ⏳ Pendiente |
| Reporte de avance y trazabilidad RF/RNF actualizado | ⏳ Pendiente |
| Evidencia de cada AC-S7 archivada en `auditoria/reportes/` | ⏳ Pendiente |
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
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | Activar en consola |
| Crons de Vercel activados | T6.1, T6.4 | Pendiente | Ejecutar en consola |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | Asignar post-go-live |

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
| Sprint 6 completado | `architecture/21_sprint6_ejecucion.md` | ✅ Hecho | Base para S7 |
| Mercado en vivo 14/14 | Commit `1eb2309` | ✅ Verificado | Adelanta RF-01/RF-02 |
| Historia real sparklines 12/14 | Commits `ddf3840` + `8173fc0` | ✅ Verificado | Binance, Twelve Data, Yahoo proxy |
| Velas OHLC reales | Commit `8173fc0` | ✅ Verificado | DetalleActivo agrupado máx. 60 velas |
| Rutas protegidas + landing | Commit `4ecd0b0` | ✅ Verificado | ProtectedRoute, `/inicio`, usuario real |
| Google OAuth pendiente | `Login.tsx` | ⏳ Pendiente | Habilitar proveedor en Supabase |

**Siguiente paso:** Ejecutar Sprint 7 según la secuencia definida en `architecture/22_sprint7_ejecucion.md`. Al finalizar, el proyecto estará listo para go-live definitivo (condicionado a la resolución de RNF-11).

---

**Fin del documento · Sprint 7 · Acta de Ejecución y Cierre · Tec Data · v1.0 · 24 de diciembre de 2026**
