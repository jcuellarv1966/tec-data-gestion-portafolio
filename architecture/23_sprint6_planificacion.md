# 23_sprint6_planificacion.md — Planificación del Sprint 6

**Sprint:** S6 · Semanas 13–14 · **18 puntos** · **Numeración canónica** (Plan §9.2)  
**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha de planificación:** 2026-12-24  
**Estado:** 📋 PLANIFICADO (pendiente de ejecución)  
**Origen:** `Plan_Trabajo_TecData_Gestion_Integral.pdf` §9.2, §9.4 (P1/P2) · `auditoria/reportes/20_validacion_requisitos_plan_T4.md` §6 · `architecture/task_plan.md` §19  
**Nivel de autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para envío de comunicaciones reales y Meta Graph API  
**Precedente:** Sprint 5 completado (commit `85d52fa`, reporte 21) · 17/38 requisitos cumplidos · 9 parciales · 12 pendientes

---

## 1. Objetivo del sprint

Cerrar los entregables de **reportes, notificaciones, CRM y visualización de mercado** del plan canónico:

- Generación real de PDF/CSV y descarga efectiva de reportes de cartera.
- Envío de notificaciones por correo y bandeja real de notificaciones en app.
- Registro de interacciones y leads de clientes con persistencia en Supabase (CRM).
- Programación de publicaciones con integración a Meta Graph API (sujeta a autorización Nivel Rojo).
- Completar RF-01 (tarjetas con sparkline) y RF-02 (series históricas con rangos Día–5 años).

---

## 2. Requisitos que cierra o avanza

| Requisito | Estado antes (S6) | Estado objetivo tras S6 | Tareas vinculadas |
|-----------|-------------------|-------------------------|-------------------|
| RF-01 | ⚠️ Parcial | ✅ Cumplimentado | T6.1 |
| RF-02 | ⚠️ Parcial | ✅ Cumplimentado | T6.1 |
| RF-13 | ❌ Pendiente | ✅ Cumplimentado | T6.4 |
| RF-14 | ⚠️ Parcial | ✅ Cumplimentado | T6.2 |
| RF-15 | ❌ Pendiente | ✅ Cumplimentado | T6.3 |
| RF-16 | ⚠️ Parcial | ✅ Cumplimentado | T6.5 |
| RF-17 | ❌ Pendiente | ✅ Cumplimentado (si Nivel Rojo autorizado) | T6.6 |

> Proyección tras Sprint 6: ≈ 23–24/38 requisitos cumplidos · 4–5 parciales · 9–11 pendientes (hardening y go-live en Sprint 7).

---

## 3. Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Nivel de auth. |
|----|-------|----------|-------------|----------|--------|--------|----------------|
| **T6.1** | Tarjetas de cotización con sparkline para los 14 activos (RF-01) y series históricas con rangos Día–5 años en `DetalleActivo.tsx` (RF-02) | RF-01 · RF-02 | Frontend / Backend | 12 | 3 | ⏳ Pendiente | 🟢 Verde |
| **T6.2** | Generación real de reportes PDF y CSV desde datos Supabase + descarga efectiva | RF-14 | Frontend / Backend | 10 | 3 | ⏳ Pendiente | 🟢 Verde |
| **T6.3** | Exportación funcional de movimientos a CSV con filtros por fecha y tipo | RF-15 | Frontend / Backend | 6 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T6.4** | Envío de notificaciones por correo (SMTP/Edge Function) y bandeja real en app alimentada por `notification_queue` | RF-13 | Backend / Frontend | 10 | 3 | ⏳ Pendiente | 🔴 Rojo |
| **T6.5** | Registro de interacciones y leads de clientes con persistencia en Supabase (CRM) | RF-16 | Frontend / Backend | 8 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T6.6** | Programación de publicaciones con integración a Meta Graph API | RF-17 | Backend / DevOps | 8 | 2 | ⏳ Pendiente | 🔴 Rojo |
| **T6.7** | Pruebas unitarias y E2E de reportes, exportación, notificaciones y CRM | RNF-04 | QA | 8 | 2 | ⏳ Pendiente | 🟢 Verde |
| **T6.8** | Verificación de estado de fuentes con alerta ante caída de proveedor (continuación T5.6) | RF-11 | Frontend | 3 | 1 | ⏳ Pendiente | 🟢 Verde |

**Total:** 65 h · **18 puntos**

### Detalle por tarea

#### T6.1 — Tarjetas con sparkline y series históricas (RF-01, RF-02)
- Implementar tarjetas de cotización (no solo tabla) para los 14 activos semilla con precio, variación y sparkline.
- En `DetalleActivo.tsx`, completar el gráfico con velas/líneas/puntos y rangos Día, 1 semana, 1 mes, 1 año, **hasta 5 años**.
- Reemplazar serie simulada (`Math.sin`) por datos históricos reales de los proveedores de mercado (Twelve Data / Alpha Vantage / Finnhub).
- Evidencia: `grep -i sparkline` > 0 resultados; gráfico con datos reales y rango de 5 años.

#### T6.2 — Reportes PDF y CSV reales (RF-14)
- Implementar generación efectiva de archivos PDF y CSV desde datos de Supabase (carteras, valoración, movimientos).
- Botón "Generar" en `Reportes.tsx` / `VistaPreviaReporte.tsx` debe producir un archivo descargable, no solo mostrar una vista previa estática.
- Evidencia: archivo PDF y CSV generados y descargables en prueba E2E.

#### T6.3 — Exportación de movimientos con filtros (RF-15)
- Implementar handler funcional del botón "Exportar CSV" en `Carteras.tsx`.
- Aplicar filtros por fecha y tipo de movimiento antes de la exportación.
- Evidencia: archivo CSV válido con filas filtradas correctamente.

#### T6.4 — Notificaciones por correo y bandeja en app (RF-13) 🔴
- Configurar proveedor de correo transaccional (SMTP o Edge Function de Supabase).
- Implementar `notification_queue` en Supabase y disparo de notificaciones desde alertas de precio/variación/volatilidad.
- Bandeja de notificaciones en app consumida de `notification_queue`.
- **Requiere autorización Nivel Rojo** (envío de comunicaciones reales a terceros).
- Evidencia: correo enviado y registro en `notification_queue` visible en app.

#### T6.5 — CRM con persistencia (RF-16)
- Reemplazar `CRMLeads.tsx` (datos `mockData`) por registro real de leads e interacciones en Supabase.
- Estados de leads gestionables (nuevo, contactado, convertido, etc.).
- Evidencia: leads persisten en Supabase y sobreviven recargas.

#### T6.6 — Publicaciones Meta Graph API (RF-17) 🔴
- Integrar `Publicaciones.tsx` con Meta Graph API para programación de publicaciones.
- Requiere token de Meta Graph API y autorización Nivel Rojo.
- Evidencia: log de envío a Meta Graph API (si autorizado).

#### T6.7 — Pruebas de reportes, exportación, notificaciones y CRM (RNF-04)
- Pruebas unitarias y E2E (Vitest + Playwright) para los flujos T6.2–T6.6.
- Medición de cobertura con `vitest --coverage` (meta global ≥ 85 % de lógica crítica).
- Evidencia: reporte de cobertura y 8/8 pruebas E2E en verde.

#### T6.8 — Estado de fuentes con alerta de caída (RF-11)
- Continuación de T5.6: `EstadoFuentes.tsx` muestra latencia y estado reales por proveedor.
- Alerta visible en app ante caída o degradación de un proveedor de mercado.
- Evidencia: captura de estado real y alerta ante simulación de caída.

---

## 4. Criterios de aceptación (AC-S6)

| ID | Criterio | Evidencia esperada | Responsable |
|----|----------|--------------------|-------------|
| **AC-S6-01** | 14 tarjetas con sparkline y gráfico con velas/líneas/puntos y rangos hasta 5 años | Demo + captura | PO |
| **AC-S6-02** | Reportes PDF y CSV generados desde datos reales y descargables | Archivo generado + prueba E2E | QA |
| **AC-S6-03** | Exportación de movimientos con filtros por fecha y tipo produce CSV válido | Archivo CSV + test | QA |
| **AC-S6-04** | Alerta disparada genera correo y registro en `notification_queue` visible en app | Registro en Supabase + bandeja | Backend |
| **AC-S6-05** | Leads se registran y persisten; estados gestionables | Registro en Supabase | PO |
| **AC-S6-06** | Publicaciones programadas se envían a Meta Graph API (si autorizado) | Log de API | DevOps |
| **AC-S6-07** | Pruebas E2E y cobertura de los nuevos flujos en verde | Reporte `vitest --coverage` + Playwright | QA |

---

## 5. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado |
|---------------|-----------|--------|
| Sprint 5 completado (carteras, valoración y auth reales) | T6.2, T6.3, T6.4 | ✅ Completado (`85d52fa`) |
| `MARKET_UPDATE_SECRET` / `MARKET_WEBHOOK_SECRET` y crons en Vercel | T6.1 (series), T6.4 | ⏳ Nivel Rojo autorizado 2026-12-22, pendiente ejecución en consola |
| Autorización explícita y token de Meta Graph API | T6.6 | 🔴 Requiere Nivel Rojo |
| Proveedor de correo transaccional configurado | T6.4 | 🔴 Requiere Nivel Rojo |

---

## 6. Cronograma por semana

| Semana | Enfoque | Tareas |
|--------|---------|--------|
| **Semana 13** | Visualización de mercado y reportes | T6.1 (tarjetas/sparkline + series 5 años), T6.2 (reportes PDF/CSV), T6.3 (export CSV), T6.8 (estado fuentes) |
| **Semana 14** | Notificaciones, CRM y pruebas | T6.4 (notificaciones correo/bandeja), T6.5 (CRM persistencia), T6.6 (Meta Graph, si autorizado), T6.7 (pruebas + cobertura) |

---

## 7. Definition of Done (DoD)

- [ ] Código revisado y compilando (`npm run build` + `npx tsc --noEmit` en verde)
- [ ] Pruebas Vitest y Playwright en verde para flujos T6.1–T6.6
- [ ] Cobertura de lógica crítica medida con `vitest --coverage` (meta ≥ 85 %; registrar brecha si no se alcanza)
- [ ] Sin secretos versionados ni en bundle (`.env` en `.gitignore`, `***REDACTED***` en docs)
- [ ] Políticas RLS verificadas en tablas tocadas (`alerts`, `notification_queue`, `leads`, `interactions`)
- [ ] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y `task_plan.md` §17
- [ ] Cada tarea con evidencia vinculada (commit, captura o reporte)

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| T6.4 bloqueado por falta de proveedor de correo / autorización Nivel Rojo | 🔴 Alto | Ejecutar T6.5 y T6.7 en paralelo; dejar T6.4 listo para activar cuando se conceda autorización |
| T6.6 bloqueado por falta de token Meta Graph API | 🟠 Medio | Marcar como condicional; ejecutar solo si hay autorización explícita |
| Crons/webhooks de Vercel no activados | 🟠 Medio | No bloquea T6.1 localmente, pero impide actualización automática de series en producción |
| Cobertura < 85 % tras T6.7 | 🟡 Medio | Registrar en reporte 22 y posponer cierre total a Sprint 7 |

---

## 9. Métricas de seguimiento

- Requisitos cumplidos tras S6: objetivo ≥ 23/38
- Cobertura de pruebas: objetivo ≥ 85 % de lógica crítica
- Pruebas E2E: 8/8 en verde
- Build de producción: verde
- Tarjetas con sparkline: 14/14 visibles
- Rangos de gráfico: hasta 5 años funcionales

---

## 10. Próxima acción

Ejecutar T6.1 y T6.2 en la Semana 13. Registrar cada avance en `progress.md` con el formato:

```
| Fecha | Fase | Acción | Resultado | Evidencia |
| YYYY-MM-DD | S6 | descripción | ✅/❌/⏸ | ruta o salida |
```

Al finalizar el Sprint 6, actualizar `architecture/task_plan.md` §17 con la nueva trazabilidad RF/RNF y planificar el Sprint 7 (hardening, go-live, RNF pendientes).

---
*Actualizado: 2026-12-24 · Basado en `architecture/task_plan.md` §19 y `auditoria/reportes/20_validacion_requisitos_plan_T4.md`*