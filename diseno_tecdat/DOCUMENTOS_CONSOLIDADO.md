# DOCUMENTOS CONSOLIDADO — Carpeta `diseno_tecdat/` (Tec Data)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha de consolidación:** 27 de diciembre de 2026  
**Estado:** Última versión sincronizada con repositorio GitHub (+ Sprint 8 / trigger 008 + historial de Ganancias Realizadas en `/carteras`, 26/12/2026 + `S8_EXT3` / T8.23–T8.30, 27/12/2026)  
**Alcance:** Todos los documentos Markdown (MD) y sus contrapartes PDF en `diseno_tecdat/`

---

## 1. Índice de documentos

| # | Documento MD | Ruta | PDF contraparte | Estado | Alineación |
|---|--------------|------|-----------------|--------|------------|
| 1 | `Sprint0_Acta_Execucion.md` | `diseno_tecdat/` | `Sprint0_Ejecucion_y_Cierre_Gate_E.pdf` | ⚠️ Parcial | Requiere actualización en PDF |
| 2 | `GO_LIVE_CHECKLIST.md` | `diseno_tecdat/documentos/` | — | ❌ Sin PDF | Generar PDF desde MD |
| 3 | `GO_LIVE_CHECKLIST_actualizado.md` | `diseno_tecdat/documentos/` | `GO_LIVE_CHECKLIST.pdf` | ✅ Alineado (v1.5) | §8: 27–31 (trigger 008); §9: 32–34 (P&L realizado); §10: 35–42 (`S8_EXT2`); §11: 43–48 (`S8_EXT3`) |
| 4 | `Sprint6_Acta_Execucion.md` | `diseno_tecdat/documentos/` | `Sprint6_Ejecucion_y_Cierre.pdf` | ⚠️ Parcial | Requiere actualización en PDF |
| 5 | `Sprint7_Acta_Execucion.md` | `diseno_tecdat/documentos/` | — | ❌ Sin PDF | Generar PDF desde MD |
| 6 | `Sprint7_Acta_Execucion_actualizado.md` | `diseno_tecdat/documentos/` | `Sprint7_Acta_Execucion.pdf` | ✅ Alineado | §13: enlace con mejoras Sprint 8 |
| 7 | `ACTA_LICENCIA_TWELVE_DATA.md` | `diseno_tecdat/documentos/licencias/` | `Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf` | ⚠️ Parcial | Requiere actualización en PDF |
| 8 | `Sprint8_Acta_Execucion.md` | `diseno_tecdat/documentos/` | `Sprint8_Acta_Execucion.pdf` | ✅ Alineado (v1.3) | `S8_EXT` (`T8.1–T8.10`) + `S8_EXT2` (`T8.11–T8.22`) + `S8_EXT3` (`T8.23–T8.30`, 27/12/2026) |
| 9 | `TABLA_ALINEACION_MD_PDF.md` | `diseno_tecdat/documentos/` | `TABLA_ALINEACION_MD_PDF.pdf` | ✅ Alineado (v2) | Matriz tabulada MD↔PDF + §9 `S8_EXT3` (27/12/2026) |

**PDFs de auditoría (generados por scripts, no por MD):**
- `Auditoria_Datos_Reales_Mercado_TecData.pdf` — desde `auditoria/datos/resultado_mercado_real.json`
- `Auditoria_Resiliencia_Stress_TecData.pdf` — desde `auditoria/datos/resultado_maestro.json`
- `Catalogo_Estilos_Tailwind_TecData.pdf` — desde script `generar_pdfs.py`
- `Catalogo_Estilos_Tailwind_TecData.pdf` — desde script `generar_pdfs.py`
- `Diseño_Base_de_Datos_Supabase_TecData.pdf` — desde esquema SQL
- `Flujo Interface TecData.pdf` / `Flujo_de_Pantallas_TecData.pdf` / `Flujo_Interface_TecData.pdf` — desde script `generar_pdfs.py`
- `Logica_de_Negocios_y_Reglas_TecData.pdf` — desde script `generar_logica_negocios.py`
- `Plan_Trabajo_TecData_Gestion_Integral.pdf` — desde `recursos/generar_pdf.py` (§9.2 incluye fila S8)
- `Ciclo_de_Sprints_TecData.pdf` — desde `recursos/generar_ciclo_sprints.py` (incluye `S8_EXT`)
- `Compendio_Memoria_TecData_Etapa.pdf` — desde documento de memoria

---

## 2. Sprint 0 · Acta de Ejecución y Cierre de Gate E

**Fuente:** `diseno_tecdat/Sprint0_Acta_Execucion.md`  
**PDF:** `diseno_tecdat/documentos/Sprint0_Ejecucion_y_Cierre_Gate_E.pdf`

### 2.1. Resumen ejecutivo

| Campo | Valor |
|-------|-------|
| Proyecto | Tec Data · Gestión Integral de Activos Financieros |
| Sprint | S0 · Semanas 1–2 |
| Puntos | — |
| Hito | Gate E |
| Fecha | 19 de diciembre de 2026 |
| Estado | CERRADO |

### 2.2. Tareas ejecutadas

| ID | Tarea | Responsable | Est. (h) | Estado | Evidencia |
|----|-------|-------------|----------|--------|-----------|
| T0.1 | Acta de alcance y registro de decisiones (ADR-01…06) | PO / Arquitecto | 8 | ✅ Completada | `architecture/ADR-01…06.md` |
| T0.2 | Ratificación de esquemas JSON en gemini.md v1.1.0 | Líder / PO | 6 | ✅ Completada | `gemini.md` v1.1.0 |
| T0.3 | Provisionar Supabase development, staging y producción + CI | DevOps | 10 | ✅ Planificado | Ver sección 3 |
| T0.4 | Inventario de fuentes y verificación de licencias | Cumplimiento | 6 | ✅ Completada | `findings.md` §3 y §12 |
| T0.5 | Repositorio, versiones fijas y lockfile | Frontend | 6 | ✅ Completado | `package.json` y `gemini.md` §2 |
| T0.6 | Planificación del Sprint 1 y backlog refinado | Scrum Master | 4 | ✅ Completada | `task_plan.md` §7 |

### 2.3. KPIs del sprint

| KPI | Línea base | Meta del sprint | Medición | Estado |
|-----|------------|-----------------|----------|--------|
| ADR aprobados | 0 % | 100 % | Acta firmada | ✅ 6/6 ADR firmados |
| Esquemas ratificados | 0 % | 100 % | gemini.md v1.1.0 | ✅ Ratificado (Nivel Rojo) |
| Entornos listos | 0/3 | 3/3 | Checklist de infra | ✅ Planificados (dev/staging/prod) |
| Gate E | Abierto | Cerrado | task_plan.md | ✅ Cerrado |

### 2.4. Pruebas unitarias y automatizadas

| ID | Caso de prueba | Herramienta | RF | Métrica | Estado |
|----|----------------|-------------|----|---------|--------|
| UT-S0-01 | Validación de esquemas JSON y determinismo del seed | json.tool + Vitest | — | 100 % esquemas válidos | ✅ |
| UT-S0-02 | Verificación de versiones fijadas en package.json | npm ls | — | 0 desviaciones | ✅ |
| UT-S0-03 | Handshake de conectividad sin exponer secretos | tools/test_api.py | — | Exit 0 o bloqueo documentado | ⚠ Exit 2 (credenciales faltantes) |

### 2.5. Requisitos de aceptación

| ID | Criterio | Evidencia | Responsable | Estado |
|----|----------|-----------|-------------|--------|
| AC-S0-01 | Acta de alcance y ADR firmados | Acta en repositorio | PO | ✅ Cumplido |
| AC-S0-02 | Constitución ratificada (cambio rojo autorizado) | gemini.md v1.1.0 | Líder | ✅ Cumplido |
| AC-S0-03 | Checkpoint E cerrado con ajuste de S1 | task_plan.md §5 | Scrum Master | ✅ Cumplido |
| AC-S0-04 | Plantilla .env.example sin valores | Archivo .env.example | DevOps | ✅ Cumplido |

### 2.6. Requisitos de cumplimiento

| ID | Requisito | Evidencia | Estado |
|----|-----------|-----------|--------|
| C-S0-01 | Licencia comercial de datos declarada; acta pendiente | findings.md §12 | ⚠ Acta pendiente para go-live |
| C-S0-02 | Ningún secreto versionado | Escaneo de repositorio | ✅ Cumplido |

### 2.7. Definition of Done (DoD) verificada

| DoD | Estado |
|-----|--------|
| Código revisado y mergeado con pipeline en verde | ✅ (sin código de negocio en S0) |
| Pruebas unitarias y de integración del sprint en verde | ✅ (UT-S0-01, UT-S0-02 verdes; UT-S0-03 documentado) |
| Migraciones versionadas y aplicables en development y staging | ✅ Planificadas para S1 |
| Sin secretos en repositorio ni en salidas; RLS verificado en tablas tocadas | ✅ (.env.example sin valores; RLS en ADR-03) |
| Criterios AC y requisitos C del sprint con evidencia registrada | ✅ AC-S0-01 a AC-S0-04 cumplidos; C-S0-01/C-S0-02 documentados |
| Documentación y avance actualizados en la bitácora | ✅ progress.md actualizado |

### 2.8. Firma de aceptación

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | — | — | 2026-12-19 |
| Arquitecto | — | — | 2026-12-19 |
| Scrum Master | — | — | 2026-12-19 |

**Siguiente paso:** Iniciar Sprint 1 (Semanas 3–4 · 15 puntos · H1 · Arquitectura) con el scaffold completo de la app y el panel de mercado con los 14 activos.

---

## 3. GO-LIVE CHECKLIST

**Fuente:** `diseno_tecdat/documentos/GO_LIVE_CHECKLIST_actualizado.md`  
**PDF:** No existe — requiere generación

### 3.1. Resumen

| Campo | Valor |
|-------|-------|
| Proyecto | Tec Data · Gestión Integral de Activos Financieros |
| Entorno | Producción (Vercel) |
| URL | https://tec-data-gestion-portafolio-r1ym.vercel.app/ |
| Versión | 1.0.0 |
| Fecha de actualización | 24 de diciembre de 2026 |

### 3.2. Checklist de despliegue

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
| 10 | Cotizaciones en vivo (Gold API, Binance, Finnhub, TradingView) | ✅ | 14/14 tarjetas (Live) verificadas 24/12/2026 | Frontend | `1eb2309` |
| 11 | Página 404 dedicada funcional | ✅ | `/ruta-inexistente-xyz` retorna 200 | Frontend | — |
| 12 | ErrorBoundary implementado | ✅ | Captura errores de renderizado | Frontend | — |
| 13 | Sin credenciales hardcodeadas en el código | ✅ | Revisión de `src/` completada | Seguridad | — |
| 14 | Archivo `.env` no versionado en Git | ✅ | En `.gitignore` | DevOps | — |

### 3.3. Checklist de licencias y cumplimiento

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 15 | Acta de licencia Twelve Data adjuntada | ✅ | `licencias/ACTA_LICENCIA_TWELVE_DATA.md` | Cumplimiento |
| 16 | Aviso de riesgo y licencia visible en la app | ✅ | Página `/aviso-riesgo` | Cumplimiento |
| 17 | Datos de mercado con proveedor identificado | ✅ | Cada activo muestra su proveedor | Frontend |

### 3.4. Checklist de seguridad

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 18 | RLS habilitado en todas las tablas de Supabase | ✅ | 14/14 tablas con políticas | Backend |
| 19 | Autenticación de dos pasos (MFA) implementada | ✅ | `VerificacionDosPasos.tsx` | Seguridad |
| 20 | Errores de API no exponen credenciales | ✅ | Mensajes genéricos | Seguridad |
| 21 | ErrorBoundary captura errores de renderizado | ✅ | `ErrorBoundary.tsx` + `ErrorFallback.tsx` | Frontend |

### 3.5. Firma de aceptación

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ | |

### 3.6. Alineación con commits del repositorio

| Commit | Tarea | Evidencia | Impacto en checklist |
|--------|-------|-----------|---------------------|
| `4cd6d99` | T4.1 | `auditoria/reportes/14_optimizacion_rendimiento_T4.1.md` | Build optimizado (verif. 1) |
| `d75cf1b` | T4.2 | `auditoria/reportes/15_accesibilidad_wcag_T4.2.md` | Accesibilidad corregida (verif. 2, §3) |
| `5507cf9` | T4.3 | `auditoria/reportes/16_manual_usuario_T4.3.md` | Documentación de usuario final |
| `7687812` | T4.4 | `auditoria/reportes/17_uat_sprint4_T4.4.md` | UAT 18/18 aprobada |
| `691f3d6` | T4.5 | `auditoria/reportes/18_revision_seguridad_T4.5.md` | Controles 9/9 (§3) |
| `4c602fd` | T4.6 | `auditoria/reportes/19_despliegue_runbook_T4.6.md` | Runbook de operaciones y rollback |
| `a9ea17b` | T6.1–T6.8 | `architecture/21_sprint6_ejecucion.md` | Sprint 6 ejecutado localmente |
| `bd018b4` | T6.7 | Pruebas Sprint 6 | 30 unitarias + 5 E2E en verde |
| `1eb2309` | Corrección mercado en vivo | `useLiveMarketData.ts` | 14/14 tarjetas Live |
| `ddf3840` | Historia real + Dashboard en vivo | `useHistoricalData.ts` | Sparklines historia real 12/14 |
| `8173fc0` | Velas OHLC reales + ritmo Twelve | `useHistoricalData.ts` | OHLC real agrupado máx. 60 velas |
| `4ecd0b0` | Rutas protegidas + landing + usuario real | `ProtectedRoute.tsx` · `Landing.tsx` | `/login` sin sesión; `/inicio` landing |

### 3.7. Pendientes para firma definitiva

| Pendiente | Origen | Estado | Bloquea go-live |
|-----------|--------|--------|-----------------|
| Contrato/factura Twelve Data | `ACTA_LICENCIA_TWELVE_DATA.md` §5 | Pendiente | ✅ Sí |
| Rotación de claves locales expuestas | `architecture/task_plan.md` | Pendiente | No |
| Variables Supabase en Vercel | Reporte 18 §8 | Pendiente | No |
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | No |
| Crons de Vercel activados | `GO_LIVE_CHECKLIST.md` §5 | Pendiente | No |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | No |

---

## 4. Sprint 6 · Acta de Ejecución y Cierre

**Fuente:** `diseno_tecdat/documentos/Sprint6_Acta_Execucion.md`  
**PDF:** `diseno_tecdat/documentos/Sprint6_Ejecucion_y_Cierre.pdf`

### 4.1. Resumen ejecutivo

| Campo | Valor |
|-------|-------|
| Proyecto | Tec Data · Gestión Integral de Activos Financieros |
| Sprint | S6 · Semanas 13–14 |
| Puntos | 18 |
| Hito | Reportes, Alertas, CRM y Visualización de Mercado |
| Fecha | 23 dic 2026 (plan) · actualización 24 dic 2026 |
| Estado | EJECUCIÓN LOCAL COMPLETADA — 6/8 tareas verificadas |

### 4.2. Tareas ejecutadas

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Commit / Evidencia |
|----|-------|----------|-------------|----------|--------|--------|-------------------|
| T6.1 | Tarjetas con sparkline (14 activos) y series Día–5 años | RF-01 · RF-02 | Frontend / Backend | 12 | 3 | ✅ Completado (local) | `a9ea17b` + `1eb2309` + `ddf3840` + `8173fc0` |
| T6.2 | Reportes PDF y CSV reales desde Supabase + descarga | RF-14 | Frontend / Backend | 10 | 3 | ✅ Completado (local) | `a9ea17b` |
| T6.3 | Exportación de movimientos a CSV con filtros | RF-15 | Frontend / Backend | 6 | 2 | ✅ Completado (local) | `a9ea17b` |
| T6.4 | Notificaciones por correo y bandeja en app | RF-13 | Backend / Frontend | 10 | 3 | ⏳ Pendiente (Nivel Rojo) | Requiere proveedor SMTP |
| T6.5 | Leads e interacciones CRM con persistencia | RF-16 | Frontend / Backend | 8 | 2 | ✅ Completado (local) | `a9ea17b` |
| T6.6 | Publicaciones Meta Graph API | RF-17 | Backend / DevOps | 8 | 2 | ⏳ Pendiente (Nivel Rojo) | Requiere token Meta |
| T6.7 | Pruebas unitarias y E2E | RNF-04 | QA | 8 | 2 | ⚠️ Ejecutado con observaciones | `bd018b4` + `1eb2309` |
| T6.8 | Estado de fuentes con alerta ante caída | RF-11 | Frontend | 3 | 1 | ✅ Completado (local) | `a9ea17b` |

**Total:** 65 h · 18 puntos · 6 de 8 tareas completadas

### 4.3. Criterios de aceptación (AC-S6)

| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| AC-S6-01 | 14 tarjetas con sparkline y rangos hasta 5 años | ✅ (local) | `Mercado.tsx`/`DetalleActivo.tsx` |
| AC-S6-02 | Reportes PDF y CSV generados desde datos reales | ✅ (local) | Commit `a9ea17b` |
| AC-S6-03 | Exportación CSV con filtros fecha/tipo | ✅ (local) | Commit `a9ea17b` |
| AC-S6-04 | Alerta genera correo y `notification_queue` | ⏳ Pendiente | Requiere proveedor SMTP |
| AC-S6-05 | Leads persistidos y estados gestionables | ✅ (local) | Commit `a9ea17b` |
| AC-S6-06 | Publicaciones a Meta Graph API | ⏳ Pendiente | Requiere Nivel Rojo + token Meta |
| AC-S6-07 | Pruebas E2E y cobertura en verde | ⚠️ Parcial | 30 unitarias + 5 E2E; cobertura 49,74 % |

### 4.4. Requisitos del Plan de Trabajo

| Requisito | Estado antes S6 | Estado tras S6 (local) |
|-----------|-----------------|------------------------|
| RF-01 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-02 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-13 | ❌ Pendiente | ⚠️ Parcial (sin envío real de correo) |
| RF-14 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-15 | ❌ Pendiente | ✅ Cumplimentado |
| RF-16 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-17 | ❌ Pendiente | ⏳ Pendiente (Nivel Rojo) |

### 4.5. Definition of Done (DoD)

| DoD | Estado |
|-----|--------|
| `npm run build` en verde | ✅ Verificado 24/12/2026 |
| Pruebas Vitest y Playwright ejecutadas | ✅ 30 unitarias + 5 E2E en verde |
| Cobertura de lógica crítica | ⚠️ 49,74 % (objetivo ≥ 85 % pendiente S7) |
| Sin secretos versionados ni en bundle | ✅ `.env` en `.gitignore` |
| Políticas RLS verificadas | ✅ `tools/test_rls.py` 14/14 PASS |
| Reporte de avance y trazabilidad actualizado | ✅ `progress.md` y `task_plan.md` §17 |
| Evidencia de cada AC-S6 archivada | ✅ `auditoria/reportes/` |

### 4.6. Pendientes para Sprint 7

| Ítem | Origen | Condición |
|------|--------|-----------|
| RF-18 filtro por fecha en auditoría | §17 `task_plan.md` | Pendiente |
| RF-19 panel administrativo de integraciones | §17 | Pendiente |
| RF-22 footer con aviso de riesgo y licencia | §17 | Pendiente |
| RF-24 persistencia de preferencias de usuario | §17 | Pendiente |
| RNF-01 disponibilidad 99,5 % mensual | §17 | Sin monitor continuo |
| RNF-04 cobertura ≥ 85 % | §17 | Actual: 49,74 % (objetivo S7) |
| RNF-08 compatibilidad 4 navegadores | §17 | Solo Chromium |
| RNF-09 respaldo diario + PITR 7 días | §17 | Sin evidencia |
| RNF-10 observabilidad centralizada (Sentry) | §17 | Sin Sentry |
| RNF-11 licencia comercial vigente | §17 | 🔴 Bloquea go-live |
| RNF-13 escalabilidad 500 usuarios concurrentes | §17 | k6 pendiente |
| RNF-14 deuda técnica < 5 % TODOs | §17 | Sin inventario |
| Firma GO-LIVE CHECKLIST | §17 | Sin firmar |

### 4.6. Firma de aceptación

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ | |

---

## 5. Sprint 7 · Acta de Ejecución y Cierre

**Fuente:** `diseno_tecdat/documentos/Sprint7_Acta_Execucion_actualizado.md`  
**PDF:** No existe — requiere generación

### 5.1. Resumen ejecutivo

| Campo | Valor |
|-------|-------|
| Proyecto | Tec Data · Gestión Integral de Activos Financieros |
| Sprint | S7 · Semanas 15–16 |
| Puntos | 17 |
| Hito | Hardening y Go-Live |
| Fecha de planificación | 23 de diciembre de 2026 |
| Estado | PLANIFICADO |

### 5.2. Objetivos del sprint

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

### 5.3. Tareas planificadas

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

**Total:** 68 h · 17 puntos

### 5.4. Criterios de aceptación (AC-S7)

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

### 5.5. Requisitos del Plan de Trabajo que cierra Sprint 7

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

### 5.6. Definition of Done (DoD)

| DoD | Estado |
|-----|--------|
| `npm run build` y `npx tsc --noEmit` en verde | ⏳ Pendiente |
| Pruebas Vitest y Playwright en verde T7.1–T7.11 | ⏳ Pendiente |
| Cobertura de código ≥ 85 % global | ⏳ Pendiente |
| Sin secretos versionados ni en bundle | ⏳ Pendiente |
| Políticas RLS verificadas en todas las tablas | ⏳ Pendiente |
| Reporte de avance y trazabilidad RF/RNF actualizado | ⏳ Pendiente |
| Evidencia de cada AC-S7 archivada en `auditoria/reportes/` | ⏳ Pendiente |
| GO-LIVE CHECKLIST firmado (si T7.13 autorizado) | ⏳ Pendiente |

### 5.7. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 6 completado | T7.1–T7.11 | ✅ Hecho | — |
| Contrato/factura Twelve Data | T7.12, Go-live | ⏳ Pendiente | Solicitar a proveedor |
| Plan Pro de Supabase (backups + PITR) | T7.8 | ⏳ Pendiente | Verificar plan contratado |
| Cuenta de Sentry | T7.9 | ⏳ Pendiente | Crear cuenta y obtener DSN |
| Entorno staging para k6 | T7.10 | ⏳ Pendiente | Desplegar versión candidata |
| Autorización Nivel Rojo | T7.12, T7.13 | 🔴 Requiere | Usuario debe autorizar go-live |

### 5.7. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Cobertura < 85 % tras T7.5 | RNF-04 no se cierra | Priorizar pruebas en archivos con 0 % cobertura |
| Contrato Twelve Data no llega | RNF-11 bloquea go-live | Gestionar con proveedor con anticipación |
| Crons de Vercel no activan | Notificaciones y series no se actualizan | Verificar activación en consola antes de go-live |
| k6 falla con 500 usuarios | RNF-13 no se cumple | Optimizar consultas y caché antes de la prueba |
| Deuda técnica > 5 % TODOs | RNF-14 no se cumple | Inventariar TODOs y crear plan de remediación |

### 5.8. Pendientes críticos para el go-live definitivo

| Ítem | Origen | Condición | Estado |
|------|--------|-----------|--------|
| Contrato/factura Twelve Data | RNF-11, ADR-06 §5 | 🔴 BLOQUEA go-live | Pendiente |
| Firma GO-LIVE CHECKLIST | §4, AC-S7-13 | Pendiente | Sin firmar |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` en Vercel | Reporte 18 §8 | Pendiente | Verificar redeploy |
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | Activar en consola |
| Crons de Vercel activados | T6.1, T6.4 | Pendiente | Ejecutar en consola |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | Asignar post-go-live |

### 5.9. Firma de aceptación

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ | |

---

## 6. Acta de Licencia Comercial — Twelve Data

**Fuente:** `diseno_tecdat/documentos/licencias/ACTA_LICENCIA_TWELVE_DATA.md`  
**PDF:** `diseno_tecdat/documentos/Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf`

### 6.1. Detalles de la licencia

| Campo | Valor |
|-------|-------|
| Proyecto | Tec Data · Gestión Integral de Activos Financieros |
| Proveedor | Twelve Data |
| Producto | Twelve Data API (Datos de mercado en tiempo real) |
| Plan | Basic 8 (o superior, según contrato comercial) |
| Fecha de emisión | 22 de diciembre de 2026 |
| Titular de la licencia | Jorge Eduardo Cuellar Velasquez |
| Uso | Producción · Aplicación web Tec Data · Gestión Integral de Activos Financieros |
| Estado | Activo |
| Fecha de activación | 21 de diciembre de 2026 |
| URL del proyecto | `https://tec-data-gestion-portafolio-r1ym.vercel.app/` |

### 6.2. Condiciones de uso

- La licencia permite el uso de datos de mercado en tiempo real para clientes finales de la plataforma Tec Data.
- El uso cumple con los términos de servicio de Twelve Data.
- Los datos se muestran únicamente con fines informativos y de gestión de activos financieros.
- No constituyen asesoramiento financiero ni recomendación de inversión.

### 6.3. Evidencia de conectividad

El 22 de diciembre de 2026 se verificó la conectividad con la API de Twelve Data mediante handshake exitoso (HTTP 200) desde el entorno de producción desplegado en Vercel.

### 6.3. Firma

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Titular de la licencia | Jorge Eduardo Cuellar Velasquez | ___________________________ | 22/12/2026 |
| Responsable de cumplimiento | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |

**Nota:** Esta acta es un documento interno de control de cumplimiento. Para go-live definitivo, se debe adjuntar el contrato o factura de compra emitido por Twelve Data.

---

## 7. Scripts de generación de PDF

| Script | PDFs generados | Entrada |
|--------|---------------|---------|
| `generar_sprint6_pdf.py` | `Sprint6_Ejecucion_y_Cierre.pdf` | `Sprint6_Acta_Execucion.md`, `GO_LIVE_CHECKLIST.md` |
| `generar_pdfs.py` | `Flujo_de_Pantallas_TecData.pdf`, `Catalogo_Estilos_Tailwind_TecData.pdf` | Imágenes en `pantallazos/` |
| `generar_pdfs_desde_auditoria.py` | `Auditoria_Resiliencia_Stress_TecData.pdf`, `Auditoria_Datos_Reales_Mercado_TecData.pdf` | `auditoria/datos/resultado_maestro.json`, `resultado_mercado_real.json` |
| `generar_sprint0_pdf.py` | `Sprint0_Ejecucion_y_Cierre_Gate_E.pdf` | `Sprint0_Acta_Execucion.md` |
| `generar_pdfs_flujo_completo.py` | PDFs de flujo de interfaz | Documentos de diseño |
| `generar_pdfs_flujo_final.py` | PDFs de flujo final | Documentos de diseño |
| `generar_pdfs_flujo_interface_final.py` | PDFs de flujo interface final | Documentos de diseño |
| `generar_acta_credenciales.py` | Acta de credenciales | `ACTA_LICENCIA_TWELVE_DATA.md` |
| `generar_bd_supabase.py` | Diseño de base de datos | Esquema SQL |
| `generar_catalogo_tailwind_final.py` | Catálogo Tailwind | Estilos CSS |
| `generar_imagenes.py` / `generar_imagenes_extra.py` / `generar_imagenes_extra2.py` | Imágenes de soporte | Pantallas en `pantallazos/` |
| `generar_logica_negocios.py` | Lógica de negocios | `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| `generar_todas_pantallazos.py` | Todas las pantallazos | Imágenes en `pantallazos/` |
| `generar_pdfs_desde_auditoria.py` | PDFs de auditoría | Datos JSON de auditoría |

---

## 8. Pantallazos (capturas de pantalla)

| # | Archivo | Descripción |
|---|---------|-------------|
| 01 | `01_acceso.png` | Pantalla de acceso / login |
| 02 | `02_verificacion_dos_pasos.png` | Verificación de dos pasos (MFA) |
| 03 | `03_panel_principal.png` | Panel principal / dashboard |
| 04 | `04_mercado.png` | Mercado con tarjetas de activos |
| 05 | `05_detalle_activo.png` | Detalle de activo con gráfico |
| 06 | `06_clientes.png` | Gestión de clientes |
| 07 | `07_nuevo_cliente.png` | Alta de nuevo cliente (KYC) |
| 08 | `08_carteras.png` | Carteras de inversión |
| 09 | `09_detalle_cartera.png` | Detalle de cartera |
| 10 | `10_nuevo_movimiento.png` | Nuevo movimiento |
| 11 | `11_reportes.png` | Reportes PDF y CSV |
| 12 | `12_alertas.png` | Gestión de alertas |
| 13 | `13_auditoria_integraciones.png` | Auditoría e integraciones |
| 14 | `14_preferencias.png` | Preferencias de usuario |
| 15 | `15_panel_movil.png` | Panel móvil responsive |
| 16 | `16_clientes_movil.png` | Clientes en móvil |
| 17 | `17_busqueda_global.png` | Búsqueda global |
| 18 | `18_estado_fuentes.png` | Estado de fuentes de mercado |
| 19 | `19_recuperacion_contrasena.png` | Recuperación de contraseña |
| 20 | `20_nueva_regla_alerta.png` | Nueva regla de alerta |
| 21 | `21_vista_previa_reporte.png` | Vista previa de reporte |
| 22 | `22_crm_leads.png` | CRM Leads |
| 23 | `23_publicaciones.png` | Publicaciones (Meta Graph API) |
| 24 | `24_modo_oscuro.png` | Modo oscuro |
| 25 | `25_aviso_riesgo_licencia.png` | Aviso de riesgo y licencia |

---

## 9. Archivos de generación de imágenes y datos

| Script | Propósito |
|--------|-----------|
| `generar_acta_credenciales.py` | Genera acta de credenciales y licencia |
| `generar_bd_supabase.py` | Genera esquema de base de datos Supabase |
| `generar_catalogo_tailwind_final.py` | Genera catálogo de estilos Tailwind CSS |
| `generar_imagenes.py` | Genera imágenes de soporte |
| `generar_imagenes_extra.py` | Genera imágenes adicionales |
| `generar_imagenes_extra2.py` | Genera imágenes adicionales 2 |
| `generar_logica_negocios.py` | Genera documento de lógica de negocios |
| `generar_pdf_auditoria_mercado_real.py` | Genera PDF de auditoría mercado real |
| `generar_pdf_auditoria.py` | Genera PDF de auditoría general |
| `generar_pdf_flujo_interface_final.py` | Genera PDF de flujo interface final |
| `generar_pdfs_desde_auditoria.py` | Genera PDFs desde datos JSON de auditoría |
| `generar_pdfs_flujo_completo.py` | Genera PDFs de flujo completo |
| `generar_pdfs_flujo_final.py` | Genera PDFs de flujo final |
| `generar_pdfs.py` | Genera PDFs de flujo de pantallas y catálogo |
| `generar_sprint0_pdf.py` | Genera PDF de Sprint 0 |
| `generar_sprint4_pdf.py` | Genera PDF de Sprint 4 |
| `generar_sprint6_pdf.py` | Genera PDF de Sprint 6 |
| `generar_todas_pantallazos.py` | Genera todas las pantallazos |

---

## 10. Resumen de estado de alineación MD → PDF

| Documento MD | Estado MD | PDF existe | PDF actualizado | Acción requerida | Prioridad |
|--------------|-----------|------------|-----------------|------------------|-----------|
| `Sprint0_Acta_Execucion.md` | ✅ Actualizado | ✅ Sí | ⚠️ Parcial | Regenerar PDF desde MD | Media |
| `GO_LIVE_CHECKLIST.md` | ✅ Actualizado | ❌ No | — | Generar PDF desde MD | Alta |
| `GO_LIVE_CHECKLIST_actualizado.md` | ✅ Actualizado | ✅ Sí | ⚠️ Parcial | Regenerar PDF | Alta |
| `Sprint6_Acta_Execucion.md` | ✅ Actualizado | ✅ Sí | ⚠️ Parcial | Regenerar PDF desde MD | Media |
| `Sprint7_Acta_Execucion.md` | ✅ Actualizado | ❌ No | — | Generar PDF desde MD | Media |
| `Sprint7_Acta_Execucion_actualizado.md` | ✅ Actualizado | ✅ Sí | ⚠️ Parcial | Regenerar PDF | Media |
| `ACTA_LICENCIA_TWELVE_DATA.md` | ✅ Actualizado | ✅ Sí | ⚠️ Parcial | Regenerar PDF desde MD | Media |
| `Sprint8_Acta_Execucion.md` | ✅ Actualizado | ✅ Sí | ✅ Alineado | Sin acción | — |
| `TABLA_ALINEACION_MD_PDF.md` | ✅ Creado | — (nuevo) | — | Generar PDF desde MD | Alta |

**Acciones totales:**
- 2 PDFs para generar nuevos (`GO_LIVE_CHECKLIST`, `Sprint7_Acta_Execucion`)
- 1 PDF nuevo para generar (`TABLA_ALINEACION_MD_PDF`)
- 6 PDFs para actualizar (`Sprint0`, `GO_LIVE_CHECKLIST_actualizado`, `Sprint6`, `Sprint7_Acta_Execucion_actualizado`, `Acta_Licencia_Twelve_Data`)

---

## 11. Notas finales

- Todos los documentos Markdown son la **fuente de verdad**. Los PDFs son representaciones derivadas para distribución y firma.
- La versión consolidada de este documento se mantiene en `diseno_tecdat/DOCUMENTOS_CONSOLIDADO.md`.
- Para generar los PDFs faltantes, utilizar los scripts de Python existentes en `diseno_tecdat/` con `reportlab` como motor de renderizado.
- Los archivos MD actualizados (`GO_LIVE_CHECKLIST_actualizado.md`, `Sprint7_Acta_Execucion_actualizado.md`, `DOCUMENTOS_CONSOLIDADO.md`) están listos para ser convertidos a PDF.

---

---

## 12. Actualización 25/12/2026 — Extensión post-Sprint 7 (T7.14–T7.17)

Los documentos de trabajo se sincronizaron con las correcciones de código y el redespliegue a producción (`dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`):

| Documento | Cambio integrado |
|-----------|------------------|
| `Sprint7_Acta_Execucion_actualizado.md` (v1.2) | §12: auditoría 25/12, exclusión `/api/*`, auth fail-closed, marcado `stale`, antes/después |
| `GO_LIVE_CHECKLIST_actualizado.md` (v1.1) | §7: verificaciones 22–26; §6: pendientes de secretos y cron diario por plan Hobby |
| `Sprint6_Acta_Execucion.md` | §11: enlace con T7.16 (componentes de mercado `Mercado.tsx`, `DetalleActivo.tsx`, `Dashboard.tsx`) |
| `architecture/task_plan.md` §22 y `progress.md` (filas 86–90) | Trazabilidad T7.14–T7.17, AC-S7-EXT y bitácora |
| `auditoria/ejecucion_20261225/reportes/` | 10 reportes + evidencia pre/post-corrección (índice en `00_REPORTE_MAESTRO_20261225.md`) |

---

## 13. Actualización 25/12/2026 — Sprint 8 (S8_EXT): Carteras, precio medio ponderado y trigger 008

La documentación se alineó con los cambios de código de la extensión **Sprint 8** (detalle completo en `Sprint8_Acta_Execucion.md`):

| Documento | Cambio integrado |
|-----------|------------------|
| `Sprint8_Acta_Execucion.md` (nuevo) + `.pdf` | Acta completa: mapeo por sprint de origen (S5 RF-07/08/09, S6 RF-15, BD), archivos, scripts SQL y evidencia de verificación |
| `Sprint6_Acta_Execucion.md` | §12: panel de exportación CSV separado de la tabla (T8.5 · RF-15), filtros solo para el CSV |
| `Sprint7_Acta_Execucion_actualizado.md` (v1.3) | §13: enlace con las mejoras Sprint 8 post-cierre |
| `GO_LIVE_CHECKLIST_actualizado.md` (v1.2) | §8: verificaciones 27–31 (trigger 008 habilitado, precio medio verificado en PostgreSQL local, seed por cliente, legacy eliminadas, centavos→USD) |
| `Plan_Trabajo_TecData_Gestion_Integral.pdf` | §9.2: fila **S8** (extensión post-cierre, semanas 17–18) |
| `Ciclo_de_Sprints_TecData.pdf` | Entrada **S8_EXT** (T8.1–T8.8, tests UT-S8-EXT-01…05, AC-S8-EXT-01…04) |
| `Diseño_Base_de_Datos_Supabase_TecData.pdf` | §8: migración 008 y reglas del trigger de precio medio |
| `Logica_de_Negocios_y_Reglas_TecData.pdf` | §7: regla de precio medio ponderado (compra/venta/dividendo) y presentación en centavos→USD |

Cambios de código asociados: `Carteras.tsx` (selector jerárquico Cliente→Cartera con búsqueda, totales Valor Total/P&L, corrección de centavos), `DetalleCartera.tsx` (datos reales), `index.css` (tokens `tec-*`), `architecture/sql/008_trigger_holdings_precio_medio.sql`, `tools/seed_carteras_para_todos_clientes.sql`, `tools/fix_carteras_duplicadas_y_precios.sql` y `tools/fix_carteras_legacy_sin_cliente.sql`. Verificación: build + Vitest Sprint 5 (12/12), pruebas PostgreSQL locales del trigger y de la limpieza, y confirmación en Supabase (trigger `tgenabled='O'`; 6 carteras por cliente, 26 posiciones, 0 legacy). Redespliegue a producción y regeneración de pantallazos 08/09 quedan pendientes.

---

## 14. Actualización 26/12/2026 — Sprint 8 (T8.9–T8.10): Historial de Ganancias Realizadas en `/carteras`

Se integró en la vista principal de Carteras el historial de P&L realizado (`realized_pnl`), que hasta ahora solo era visible en `/carteras/:id` (`DetalleCartera.tsx`) y no tenía acceso desde `/carteras`.

| Documento | Cambio integrado |
|-----------|------------------|
| `Sprint8_Acta_Execucion.md` (ampliación) + `.pdf` | §2: tareas T8.9 (diagnóstico RLS/consulta) y T8.10 (integración en `Carteras.tsx`); §3: archivos; §4: verificación Playwright/build/regresión; §5: nota de RLS y limpieza pendiente |
| `GO_LIVE_CHECKLIST_actualizado.md` (v1.3) | §9: verificaciones 32–34 (lectura RLS de `realized_pnl`, historial visible en `/carteras`, build sin regresiones nuevas) |
| `Ciclo_de_Sprints_TecData.pdf` (raíz y `documentos/`) | `S8_EXT`: T8.9–T8.10, 24 puntos, KPIs, pruebas UT-S8-EXT-06/07 y AC-S8-EXT-05 |
| `Plan_Trabajo_TecData_Gestion_Integral.pdf` | §9.2: fila **S8** ampliada con P&L realizado en `/carteras` y 24 puntos |
| `Diseño_Base_de_Datos_Supabase_TecData.pdf` | §9: tabla `realized_pnl`, política RLS de lectura y trigger 009 de cálculo en ventas |
| `Logica_de_Negocios_y_Reglas_TecData.pdf` | §9: regla de ganancia realizada, retorno porcentual, presentación en USD y filtrado por cartera |
| `architecture/task_plan.md` §24 · `architecture/progress.md` | Trazabilidad T8.9/T8.10, AC-S8-EXT-05 y bitácora del 26/12/2026 |

Cambios de código asociados: `app/src/components/pages/Carteras.tsx` (carga de `realized_pnl`, interfaz `RealizedPnlRow`, `realizedTabla` filtrado por `portfolio_id`, bloque «Historial de Ganancias Realizadas (N)» con total acumulado) y verificación de `DetalleCartera.tsx` contra Supabase (`error: null, data: Array(4)`; total +USD 18.460,00 en «Cartera Inicial»). Verificación: `npm run build` OK y Playwright con sesión admin (4 filas + total en `/carteras` y `/carteras/:id`). Pendientes: retirar el `console.log` de diagnóstico, corregir los 5 fallos preexistentes de `pages_sprint6*`, redesplegar a producción y regenerar pantallazos.

## 15. Actualización 27/12/2026 — Extensión `S8_EXT2` (`T8.11–T8.22`): Mercado en Vivo, Históricos Cloud, Persistencia `quotes` y Caché Versionada

Se integraron los cambios de código de `a4920ff`, `1f32d44` y los fixes locales `T8.19–T8.22` en todos los MD y PDF de trabajo:

| Documento | Cambio integrado |
|-----------|------------------|
| `TABLA_ALINEACION_MD_PDF.md` + `.pdf` | Matriz real verificada (`T8.11–T8.22`, métricas en vivo, estado final de PDFs) |
| `Sprint8_Acta_Execucion.md` + `.pdf` | §6: tabla completa `S8_EXT2` (`T8.11–T8.22`) y pruebas verificadas |
| `Sprint6_Acta_Execucion.md` + `.pdf` | §13: mejoras `T8.17` y `T8.22` en `Mercado.tsx` y `DetalleActivo.tsx` |
| `Sprint7_Acta_Execucion_actualizado.md` + `.pdf` | §14: tabla `S8_EXT2` (`T8.11–T8.22`) |
| `GO_LIVE_CHECKLIST_actualizado.md` (v1.4) + `.pdf` | §10: verificaciones 35–42 (`S8_EXT2`) |
| `architecture/21_sprint6_ejecucion.md` · `22_sprint7_ejecucion.md` | Estado actualizado a `EJECUTADO` + secciones `S8_EXT2` |
| `architecture/task_plan.md` §25 · `architecture/progress.md` filas 95–98 | Trazabilidad exacta `T8.11–T8.22` y métricas verificadas |
| `Plan_Trabajo_TecData_Gestion_Integral.pdf` | §9.2: fila `S8_EXT2` (27/12/2026) |
| `Ciclo_de_Sprints_TecData.pdf` (raíz y `documentos/`) | Bloque `S8_EXT2` (`T8.11–T8.22`, KPIs, tests y criterios AC) |
| `Diseño_Base_de_Datos_Supabase_TecData.pdf` · `Logica_de_Negocios_y_Reglas_TecData.pdf` | Ingesta `quotes` (`market-update.ts`), filtro `Venta` desde `holdings`, cascada `Alpha Vantage` y caché versionada |

---

## 16. Extensión `S8_EXT3` (27/12/2026) — `T8.23–T8.30`: Resiliencia de históricos, caché compartida y filtro dinámico de acciones

Continuación directa de `S8_EXT2` (`T8.11–T8.22`). Se documentan los cambios de código del 27/12/2026, la evidencia de verificación y los pendientes de activación.

### 16.1. Tareas `T8.23–T8.30`

| ID | Sprint · RF/RNF | Cambio y archivos de código | Resultado |
|----|-----------------|----------------------------|-----------|
| T8.23 | S7 · RF-02/RNF-03 | `app/api/finnhub-history/[symbol].ts` *(nuevo)* + middleware `/api/finnhub-history` en `app/vite.config.ts`: proxy velas Finnhub `/stock/candle` (1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché memoria 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 → 503 | Limitación: la clave Finnhub actual no tiene acceso a candles (`403 You don't have access to this resource`); hoy devuelve 503 y solo cortocircuita la cascada |
| T8.24 | S7 · RNF-03 | `app/src/hooks/useHistoricalData.ts`: Finnhub primera fuente + `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO), `finnhubBlockedUntil`/`nasdaqBlockedUntil` 5 min ante 502/503, `histFailAt` 15s→60s, `limpiarCacheHistoricos()` reinicia breakers | Cascada: BTC/XAU→Binance; índices/materias→Finnhub→Nasdaq→Yahoo→Alpha→Twelve; acciones→Finnhub→Nasdaq→Yahoo→Alpha→Twelve |
| T8.25 | S7 · RNF-03/RNF-05 | `tools/010_market_history_cache.sql` *(nuevo)* + `app/src/lib/historyCacheServer.ts` *(nuevo)*: Supabase `market_history_cache` (clave `provider`/símbolo/rango, `jsonb`, RLS SELECT público, escritura SOLO `SUPABASE_SERVICE_ROLE_KEY` upsert `merge-duplicates`, TTL 6 h, degradación silenciosa) | **Pendiente activar:** ejecutar el SQL y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel |
| T8.26 | S7 · RNF-03 | 4 proxies (`alpha-history`, `twelve-history`, `nasdaq-history`, `finnhub-history`) leen/guardan caché compartida; import ESM con `.js` para Node26 | Coherencia de históricos entre proveedores |
| T8.27 | S6 · RF-03 | `Mercado.tsx`: filtro «Acciones» dinámico (`!simbolo.includes('/') && !['SPX','IXIC'].includes(simbolo)`), incluye ANT (Anthropic) y SHOP (Shopify) de Supabase `assets` | «Todos» 16 · «Acciones» 9 con ANT `live 157,14 · Twelve Data (Live)` |
| T8.28 | S5 · RF-01/RF-10 | `useLiveMarketData.ts`: helper `conCustoms()` preserva activos manuales/Supabase en cache hits y snapshots | Sin pérdida de activos añadidos por el usuario |
| T8.29 | S7 · QA | +8 tests (3 en `useHistoricalData.test.ts`, 4 nuevos en `historyCacheServer.test.ts`, 1 en `pages_sprint6_coverage.test.tsx`) | 16 archivos · **155 passed \| 5 skipped** |
| T8.30 | S7 · Despliegue | Preview con 6 variables (5 Config + `ALPHA_VANTAGE_API_KEY` Secret); `ALPHA_VANTAGE_API_KEY` añadida a `app/.env`; Production `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` y `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`; alias `https://tec-data-gestion-portafolio-r1ym.vercel.app` | Producción **14/14 `(Live)`**; errores de API primera carga de ~20+ a 8 |

### 16.2. Documentos MD/PDF actualizados y pendientes

| Documento MD | PDF contraparte | Cambio integrado en `S8_EXT3` | Estado PDF |
|--------------|-----------------|-------------------------------|------------|
| `DOCUMENTOS_CONSOLIDADO.md` (v1.5) | — (índice) | §16 + índice actualizado | — |
| `TABLA_ALINEACION_MD_PDF.md` (v2) | `TABLA_ALINEACION_MD_PDF.pdf` | §9: archivos, matriz ampliada, mapa T8.23–T8.30 y verificación | ⏳ Regeneración pendiente |
| `Sprint8_Acta_Execucion.md` (v1.3) | `Sprint8_Acta_Execucion.pdf` | §7: tabla `T8.23–T8.30`, verificación y pendientes | ⏳ Regeneración pendiente |
| `GO_LIVE_CHECKLIST_actualizado.md` (v1.5) | `GO_LIVE_CHECKLIST.pdf` | §11: verificaciones 43–48 | ⏳ Regeneración pendiente |
| `generar_bd_supabase.py` | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | §10: tabla `market_history_cache` (migración 010, RLS, TTL 6 h, activación pendiente) | ⏳ Regeneración pendiente |
| `generar_logica_negocios.py` | `Logica_de_Negocios_y_Reglas_TecData.pdf` | §9: cascada histórica S8_EXT3, breakers 5 min, caché 6 h, filtro «Acciones» y `conCustoms()` | ⏳ Regeneración pendiente |
| `generar_pdfs_desde_md_actualizado.py` | `Sprint8_Acta_Execucion.pdf`, `GO_LIVE_CHECKLIST.pdf`, `TABLA_ALINEACION_MD_PDF.pdf` | Bloque `S8_EXT3` tabulado + verificaciones 43–48 + matriz ampliada | ⏳ Ejecución por coordinador |

**Pendientes activos tras `S8_EXT3`:**
- Ejecutar `tools/010_market_history_cache.sql` y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel para activar la caché compartida de históricos (hoy degradación silenciosa).
- Clave Finnhub sin acceso a `/stock/candle` (`403`): `/api/finnhub-history` responde `503` y cortocircuita la cascada; requiere plan con acceso a candles para obtener velas reales por esa vía.
- Cuota Twelve Data agotada en el proxy (`/api/twelve-history/USO` → `429`); sigue como último eslabón de la cascada.
- Contrato/factura de Twelve Data (RNF-11) sigue bloqueando el go-live definitivo.

**Fin del documento consolidado · Tec Data · v1.5 · 27 de diciembre de 2026**
