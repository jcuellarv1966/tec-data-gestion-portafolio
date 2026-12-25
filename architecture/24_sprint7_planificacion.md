# 24_sprint7_planificacion.md — Planificación del Sprint 7

**Sprint:** S7 · Semanas 15–16 · **17 puntos** · **Numeración canónica** (Plan §9.2)  
**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha de planificación:** 2026-12-24  
**Estado:** 📋 PLANIFICADO (pendiente de ejecución)  
**Origen:** `architecture/task_plan.md` §17.7 · `auditoria/reportes/20_validacion_requisitos_plan_T4.md` §6 · `auditoria/reportes/99_REPORTE_AUDITORIA_FINAL_20261224.md`  
**Nivel de autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para go-live, comunicaciones reales y secretos de producción  
**Precedente:** Sprint 6 completado (T6.1–T6.8) · ~23–24/38 requisitos cumplidos

---

## 1. Objetivo del sprint

Hardening y go-live definitivo: cerrar los requisitos no funcionales pendientes (RNF-01, RNF-04, RNF-08, RNF-09, RNF-10, RNF-13, RNF-14), completar los requisitos funcionales restantes (RF-18, RF-19, RF-22, RF-24), y eliminar el bloqueo de go-live (RNF-11).

---

## 2. Requisitos que cierra o avanza

| Requisito | Estado antes (S7) | Estado objetivo tras S7 | Tareas vinculadas |
|-----------|-------------------|-------------------------|-------------------|
| RF-18 | ⚠️ Parcial (falta filtro por fecha) | ✅ Cumplimentado | T7.1 |
| RF-19 | ⚠️ Parcial (panel secreto simulado) | ✅ Cumplimentado | T7.2 |
| RF-22 | ⚠️ Parcial (sin footer) | ✅ Cumplimentado | T7.3 |
| RF-24 | ⚠️ Parcial (sin persistencia) | ✅ Cumplimentado | T7.4 |
| RNF-01 | ❌ Pendiente | ⚠️ Parcial | T7.5 |
| RNF-04 | ⚠️ Parcial (12,69 % global) | ⚠️ Parcial (meta ≥ 85 %) | T7.6 |
| RNF-08 | ❌ Pendiente | ⚠️ Parcial | T7.7 |
| RNF-09 | ❌ Pendiente | ⚠️ Parcial | T7.8 |
| RNF-10 | ❌ Pendiente | ⚠️ Parcial | T7.9 |
| RNF-11 | ❌ **BLOQUEA go-live** | ⚠️ Pendiente (requiere contrato Twelve Data) | T7.10 |
| RNF-13 | ❌ Pendiente | ⚠️ Parcial | T7.11 |
| RNF-14 | ❌ Pendiente | ⚠️ Parcial | T7.12 |

> Proyección tras Sprint 7: ≈ 27–28/38 requisitos cumplidos · RNF-11 sigue bloqueando go-live definitivo hasta tener contrato Twelve Data.

---

## 3. Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Nivel de auth. |
|----|-------|----------|-------------|----------|--------|--------|----------------|
| **T7.1** | Filtro por fecha en bitácora de auditoría (`Auditoria.tsx`) | RF-18 | Frontend | 8 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T7.2** | Panel administrativo de integraciones y secretos real (`Auditoria.tsx` / nueva página) | RF-19 | Frontend / Backend | 10 | 3 | ⏳ Pendiente | 🟢 Verde |
| **T7.3** | Pie de página (footer) con aviso de riesgo y licencia de datos | RF-22 | Frontend | 4 | 1 | ⏳ Pendiente | 🟢 Verde |
| **T7.4** | Persistencia de umbrales y preferencias por usuario (`Preferencias.tsx`) | RF-24 | Frontend | 6 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T7.5** | Monitor de uptime continuo (health checks periódicos) | RNF-01 | DevOps | 8 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T7.6** | Ampliar pruebas unitarias hasta ≥ 85 % de lógica crítica | RNF-04 | QA | 12 | 3 | ⏳ Pendiente | 🟢 Verde |
| **T7.7** | Matriz de compatibilidad 4 navegadores (Chrome, Edge, Safari, Firefox) | RNF-08 | QA | 6 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T7.8** | Respaldo diario + PITR 7 días (Supabase) + simulacro de restauración | RNF-09 | DevOps | 10 | 3 | ⏳ Pendiente | 🔴 Rojo |
| **T7.9** | Observabilidad centralizada (Sentry + alertas) | RNF-10 | DevOps | 8 | 2 | ⏳ Pendiente | 🔴 Rojo |
| **T7.10** | Adjuntar contrato/factura de licencia comercial Twelve Data | RNF-11 | Cumplimiento | 4 | 1 | ⏳ Pendiente | 🔴 Rojo |
| **T7.11** | Prueba de carga k6 con 500 usuarios concurrentes | RNF-13 | QA / DevOps | 10 | 3 | ⏳ Pendiente | 🟢 Verde |
| **T7.12** | Inventario de deuda técnica y umbral < 5 % TODOs críticos | RNF-14 | Arquitecto | 6 | 2 | ⏳ Pendiente | 🟢 Verde |

**Total:** 90 h · **17 puntos**

### Detalle por tarea

#### T7.1 — Filtro por fecha en bitácora de auditoría (RF-18)
- Agregar campos de fecha "desde" y "hasta" en `Auditoria.tsx`
- Filtrar registros de `audit_log` por rango de fechas en la consulta a Supabase
- Evidencia: filtro funcional en UI, registros filtrados correctamente

#### T7.2 — Panel administrativo de integraciones y secretos real (RF-19)
- Reemplazar integraciones mock por tabla `integrations` real en Supabase
- Implementar "Rotar secretos" como acción real (no `setTimeout` simulado)
- Mostrar estado real de cada integración (conectada, sin credenciales, error)
- Evidencia: panel funcional con datos reales de Supabase

#### T7.3 — Pie de página con aviso de riesgo y licencia (RF-22)
- Implementar `Footer.tsx` (ya existe en App.tsx pero vacío o mínimo)
- Agregar aviso de riesgo y licencia de datos en el footer
- Evidencia: footer visible en todas las páginas

#### T7.4 — Persistencia de preferencias por usuario (RF-24)
- Guardar umbrales, idioma, moneda y tema en Supabase (tabla `preferencias_usuarios` o similar)
- Cargar preferencias al iniciar sesión
- Evidencia: preferencias persisten entre recargas y sesiones

#### T7.5 — Monitor de uptime continuo (RNF-01)
- Implementar health checks periódicos contra endpoints críticos
- Registrar disponibilidad mensual (meta 99,5 %)
- Evidencia: reporte de uptime con registro mensual

#### T7.6 — Cobertura de pruebas ≥ 85 % de lógica crítica (RNF-04)
- Identificar archivos críticos con cobertura baja: `Header.tsx`, `Footer.tsx`, `Navbar.tsx`, `Sidebar.tsx`, `ProtectedRoute.tsx`, `Auditoria.tsx`, `Alertas.tsx`, `AvisoRiesgo.tsx`, `BusquedaGlobal.tsx`, `Clientes.tsx`, `DetalleCartera.tsx`, `Login.tsx`, `NuevaAlerta.tsx`, `NuevaCartera.tsx`, `NuevoActivo.tsx`, `NuevoCliente.tsx`, `NuevoMovimiento.tsx`, `PanelMóvil.tsx`, `Preferencias.tsx`, `RecuperarContrasena.tsx`, `VerificacionDosPasos.tsx`, `VistaPreviaReporte.tsx`, `useSupabaseSync.ts`, `useUsuarioActual.ts`
- Agregar pruebas Vitest para alcanzar ≥ 85 % en lógica crítica
- Evidencia: reporte `vitest --coverage` con ≥ 85 % en archivos críticos

#### T7.7 — Matriz de compatibilidad 4 navegadores (RNF-08)
- Ejecutar pruebas E2E en Chrome, Edge, Safari y Firefox (últimas 2 versiones)
- Documentar resultados por navegador
- Evidencia: reporte de compatibilidad con 4 navegadores

#### T7.8 — Respaldo diario + PITR 7 días (RNF-09) 🔴
- Configurar backup automático diario en Supabase
- Verificar Point-in-Time Recovery (PITR) de 7 días
- Ejecutar simulacro de restauración
- **Requiere Nivel Rojo** (modificación de datos persistentes / configuración de infraestructura)
- Evidencia: configuración de backup, evidencia de simulacro de restauración

#### T7.9 — Observabilidad centralizada (RNF-10) 🔴
- Integrar Sentry para capture de errores y métricas
- Configurar alertas centralizadas
- Evidencia: dashboard de Sentry, reglas de alerta activas

#### T7.10 — Contrato/factura de licencia comercial Twelve Data (RNF-11) 🔴
- Obtener y adjuntar contrato o factura de compra de Twelve Data (Plan Basic 8)
- Este es el **bloqueante principal de go-live** (ADR-06 §5)
- Evidencia: documento adjunto en `diseno_tecdat/documentos/licencias/`

#### T7.11 — Prueba de carga k6 con 500 usuarios (RNF-13)
- Configurar y ejecutar prueba k6 con 500 usuarios concurrentes
- Medir tiempos de respuesta, throughput y errores
- Evidencia: reporte k6 con resultados

#### T7.12 — Inventario de deuda técnica < 5 % (RNF-14)
- Escanear código para identificar TODOs, FIXME, código muerto, dependencias obsoletas
- Documentar deuda técnica en `auditoria/reportes/24_inventario_deuda_tecnica.md`
- Verificar que TODOs críticos sean < 5 % del total
- Evidencia: inventario documentado con umbral verificado

---

## 4. Criterios de aceptación (AC-S7)

| ID | Criterio | Evidencia esperada | Responsable |
|----|----------|--------------------|-------------|
| **AC-S7-01** | Bitácora de auditoría filtrada por usuario y fecha | Filtro fecha funcional en `Auditoria.tsx` | PO |
| **AC-S7-02** | Panel de integraciones muestra estado real y rotación de secretos funcional | Captura del panel con datos Supabase | Arquitecto |
| **AC-S7-03** | Footer con aviso de riesgo y licencia visible en todas las páginas | Captura de página con footer | PO |
| **AC-S7-04** | Preferencias de usuario persisten en Supabase entre sesiones | Prueba de recarga y cambio de sesión | QA |
| **AC-S7-05** | Monitor de uptime registra disponibilidad mensual | Reporte de uptime con registro | DevOps |
| **AC-S7-06** | Cobertura de lógica crítica ≥ 85 % | Reporte `vitest --coverage` | QA |
| **AC-S7-07** | Pruebas E2E pasan en Chrome, Edge, Safari, Firefox | Reporte por navegador | QA |
| **AC-S7-08** | Backup diario configurado y simulacro de restauración exitoso | Evidencia de backup + restauración | DevOps |
| **AC-S7-09** | Sentry integrado con alertas activas | Dashboard Sentry + reglas de alerta | DevOps |
| **AC-S7-10** | Contrato/factura de Twelve Data adjuntado | Documento en `licencias/` | Cumplimiento |
| **AC-S7-11** | Prueba k6 con 500 usuarios concurrentes sin errores críticos | Reporte k6 | QA / DevOps |
| **AC-S7-12** | Inventario de deuda técnica con TODOs críticos < 5 % | Inventario documentado | Arquitecto |

---

## 5. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado |
|---------------|-----------|--------|
| Sprint 6 completado | Todas las tareas S7 | ✅ Completado |
| Contrato/factura de Twelve Data | Go-live definitivo (RNF-11) | 🔴 Pendiente — obtener del proveedor |
| Variables de entorno en Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) | Validación en producción | ⏳ Pendiente |
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` y crons en Vercel | Automatización de mercado | 🔴 Nivel Rojo autorizado 2026-12-22, pendiente consola |
| Acceso a Supabase para configurar backup/PITR | T7.8 | 🔴 Nivel Rojo |
| Cuenta de Sentry para observabilidad | T7.9 | 🔴 Nivel Rojo (secretos de producción) |

---

## 6. Cronograma por semana

| Semana | Enfoque | Tareas |
|--------|---------|--------|
| **Semana 15** | Funcionalidades restantes + cobertura | T7.1 (filtro fecha auditoría), T7.2 (panel integraciones), T7.3 (footer), T7.4 (preferencias), T7.6 (cobertura pruebas) |
| **Semana 16** | Hardening, go-live y bloqueantes | T7.5 (monitor uptime), T7.7 (matriz navegadores), T7.8 (backup/PITR), T7.9 (Sentry), T7.10 (contrato Twelve Data), T7.11 (k6 500 usuarios), T7.12 (deuda técnica) |

---

## 7. Definition of Done (DoD)

- [ ] Código revisado y compilando (`npm run build` + `npx tsc --noEmit` en verde)
- [ ] Pruebas Vitest y Playwright en verde para flujos T7.1–T7.4
- [ ] Cobertura de lógica crítica ≥ 85 % (`vitest --coverage`)
- [ ] Sin secretos versionados ni en bundle (`.env` en `.gitignore`)
- [ ] Pruebas E2E en 4 navegadores pasadas
- [ ] Backup diario y simulacro de restauración documentados
- [ ] Sentry integrado con alertas activas
- [ ] Inventario de deuda técnica con TODOs críticos < 5 %
- [ ] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y `task_plan.md` §17
- [ ] Contrato/factura de Twelve Data adjuntado (bloqueante de go-live)

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| T7.10 bloqueado por falta de contrato Twelve Data | 🔴 Alto — bloquea go-live definitivo | Solicitar contrato al proveedor con anticipación; documentar como bloqueante si no llega |
| T7.8/T7.9 requieren Nivel Rojo y acceso a producción | 🔴 Alto | Coordinar con DevOps para ejecución en ventana autorizada |
| Cobertura < 85 % tras T7.6 | 🟡 Medio | Registrar brecha en reporte 22; continuar en iteración posterior |
| k6 con 500 usuarios revela cuellos de botella | 🟠 Medio | Documentar hallazgos; crear plan de remediación post-go-live |

---

## 9. Métricas de seguimiento

- Requisitos cumplidos tras S7: objetivo ≥ 27/38
- Cobertura de pruebas: objetivo ≥ 85 % de lógica crítica
- Pruebas E2E en 4 navegadores: 100 % pasadas
- Build de producción: verde
- Disponibilidad monitor: registro iniciado (meta 99,5 % mensual)
- Prueba k6: 500 usuarios concurrentes

---

## 10. Próxima acción

Ejecutar T7.1 y T7.2 en la Semana 15. Registrar cada avance en `progress.md` con el formato:

```
| Fecha | Fase | Acción | Resultado | Evidencia |
| YYYY-MM-DD | S7 | descripción | ✅/❌/⏸ | ruta o salida |
```

Al finalizar el Sprint 7, actualizar `architecture/task_plan.md` §17 con la trazabilidad final RF/RNF y proceder al go-live definitivo (sujeto a resolución de RNF-11).

---

## Anexo — Extensión post-ejecución (25/12/2026 · T7.14…T7.17)

El cierre de Sprint 7 se amplió con el hardening derivado de la auditoría de mercado real (`auditoria/ejecucion_20261225/`):

- **T7.14** — Rewrite `vercel.json` / `app/vercel.json` con exclusión `/api/(.*)`; corrección del JSDoc que cortaba `market-update.ts`; `@vercel/node` y `@types/node`; cron ajustado a `0 6 * * *` por restricción del plan Hobby.
- **T7.15** — Autenticación fail-closed en `/api/market-update` (`CRON_SECRET` / `MARKET_UPDATE_SECRET`) y `/api/market-webhook` (`MARKET_WEBHOOK_SECRET`) + validación numérica de `price`.
- **T7.16** — Marcado `stale` de catálogo y fallback; banner y badges en `Mercado.tsx`, `Dashboard.tsx`, `DetalleActivo.tsx`; `HG/USD` a 2 decimales; `SPX`/`IXIC`/`WTI/USD` vía TradingView en `fetchPrecioSimbolo`.
- **T7.17** — Auditoría 25/12/2026 y redespliegue `dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`: 14/14 `(Live)` en producción, Playwright 6/6, Vitest 147/152, RNF-13 100 % OK (p95 462 ms).

Trazabilidad completa en `architecture/task_plan.md` §22 y `auditoria/ejecucion_20261225/reportes/10_verificacion_post_correccion.md`.

---
*Actualizado: 2026-12-25 · Basado en `architecture/task_plan.md` §17.7, §22 y `auditoria/reportes/99_REPORTE_AUDITORIA_FINAL_20261224.md`*