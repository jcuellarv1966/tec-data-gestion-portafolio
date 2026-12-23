# 📋 Validación de Requisitos del Plan de Trabajo vs Commits del Repositorio

**Fuente canónica:** `diseno_tecdat/documentos/Plan_Trabajo_TecData_Gestion_Integral.pdf` (25 páginas, §7.1 RF-01..RF-24 y §7.2 RNF-01..RNF-14)  
**Repositorio:** `https://github.com/jcuellarv1966/tec-data-gestion-portafolio` (rama `main`, 48 commits)  
**Último commit analizado:** `9f4d6d5` (2026-12-23)  
**Fecha de validación:** 23 de diciembre de 2026  
**Metodología:** Extracción del texto del PDF + inspección del código fuente (`app/src/`), migraciones SQL (`architecture/sql/`), herramientas de prueba (`tools/`), reportes de auditoría (`auditoria/reportes/`) e historial de commits (`git log`).

---

## 1. Resumen Ejecutivo

| Categoría | Total | ✅ Cumplimentados | ⚠️ Parciales | ❌ Pendientes |
|-----------|-------|-------------------|--------------|---------------|
| **Requisitos Funcionales (RF)** | 24 | 7 | 12 | 5 |
| **Requisitos No Funcionales (RNF)** | 14 | 4 | 2 | 8 |
| **Total** | **38** | **11 (28.9 %)** | **14 (36.8 %)** | **13 (34.2 %)** |

> ⚠️ **Nota metodológica importante:** Los documentos de seguimiento (`architecture/task_plan.md`, `GO_LIVE_CHECKLIST.md`) declaran los Sprints 0–4 como completados y el go-live como habilitado. Sin embargo, el **plan canónico de 8 sprints / 16 semanas** distribuye los requisitos entre S1–S7, y los commits actuales cubren principalmente los sprints S0–S4 de ejecución. Esta validación contrasta **código real y commits** contra los 38 requisitos del PDF, no contra las declaraciones de estado documentales.

### Veredicto

- ✅ **11 requisitos están plenamente cumplimentados** y respaldados por código y/o evidencia verificable.
- ⚠️ **14 requisitos están parcialmente implementados**: la interfaz existe (y en algunos casos persiste en Supabase), pero faltan datos reales, integraciones reales o persistencia completa.
- ❌ **13 requisitos quedan pendientes**, incluyendo **1 bloqueo de go-live** (RNF-11 licencia comercial) y varios pertenecientes a los sprints canónicos S5–S7.

---

## 2. Requisitos Funcionales (RF-01 a RF-24)

| ID | Requisito (Plan §7.1) | Prioridad | Sprint canónico | Estado | Evidencia en commits / código | Observación |
|----|----------------------|-----------|-----------------|--------|-----------------------------|-------------|
| **RF-01** | Visualizar cotizaciones de los 14 activos con tarjetas y sparkline | Alta | S1 | ⚠️ Parcial | `7d5237d`, `8d4a2d1` · `Dashboard.tsx`, `Mercado.tsx`, `mockData.js` | Los 14 activos se muestran en **tabla**, pero **no existen tarjetas ni sparkline** (`grep -i sparkline` → 0 resultados) |
| **RF-02** | Gráfico principal con velas, líneas y puntos; rangos Día a 5 años | Alta | S1 | ⚠️ Parcial | `7d5237d`, `7c9ded9` · `DetalleActivo.tsx` | Modos velas/líneas/puntos ✅; rangos `1D/1S/1M/1A` (≤ 1 año, **no hasta 5 años**); serie del gráfico **simulada** con `Math.sin`, no histórica real |
| **RF-03** | Filtrar activos por categoría en escritorio y móvil | Media | S1 | ✅ Cumplimentado | `7d5237d` · `Mercado.tsx` (categorías + búsqueda + select) | Filtros por categoría y búsqueda funcionales, diseño responsive |
| **RF-04** | Iniciar sesión con correo y contraseña; recuperar contraseña | Alta | S3 | ⚠️ Parcial | `869c34c` · `Login.tsx`, `RecuperarContrasena.tsx` | UI completa, pero **sin integración real** con Supabase Auth (`grep signInWithPassword / resetPasswordForEmail` → 0 resultados) |
| **RF-05** | Gestionar roles: admin, gestor, analista, cliente | Alta | S3 | ⚠️ Parcial | `74d19bc`, `7b785d0` · `004_rbac_roles.sql`, `tools/test_rbac_sprint3.py` | RBAC a nivel SQL verificado (PASS), **sin UI de gestión/asignación de roles** |
| **RF-06** | Registrar clientes con datos de contacto, KYC y perfil de riesgo | Alta | S3 | ⚠️ Parcial | `869c34c`, `9edf2ea` · `NuevoCliente.tsx`, `Clientes.tsx` | Formulario KYC de 4 pasos y consentimiento ✅, pero **no persiste en Supabase** (`clients`); `Clientes.tsx` usa `mockData` |
| **RF-07** | Crear carteras y asignar objetivo, benchmark y horizonte | Alta | S5 | ❌ Pendiente | `74d19bc` · `Carteras.tsx` | Solo visualización de carteras de `mockData`; **no hay alta de carteras ni campos de benchmark u horizonte** |
| **RF-08** | Registrar posiciones y movimientos (compra, venta, dividendo, comisión) | Alta | S5 | ✅ Cumplimentado | `74d19bc` · `NuevoMovimiento.tsx` (`supabase.from('transactions').insert`), `Carteras.tsx`, `DetalleCartera.tsx` | 4 tipos implementados con cálculo de importe y comisión, persistencia real en Supabase |
| **RF-09** | Calcular valoración diaria y rentabilidad por cartera | Alta | S5 | ⚠️ Parcial | `74d19bc` · `Carteras.tsx`, `DetalleCartera.tsx` | Muestra valor total consolidado y rentabilidad, pero calculados sobre **datos mock**, no desde `transactions` + `quotes` reales |
| **RF-10** | Actualizar precios desde proveedores con caché y fallback | Alta | S4 | ✅ Cumplimentado | `41dd9c9`, `7c9ded9`, `9edf2ea` · `useLiveMarketData.ts`, `09_datos_mercado_real.md` | Gold API, Binance, Twelve Data, Finnhub; caché 5 min, rate limiting, `fallbackMock`; 5/5 proveedores OK en auditoría |
| **RF-11** | Mostrar estado de conexión de cada fuente y última sincronización | Media | S4 | ⚠️ Parcial | `41dd9c9`, `9edf2ea` · `Mercado.tsx`, `EstadoFuentes.tsx` | `ultimaSincronizacion` real en `Mercado.tsx` ✅; `EstadoFuentes.tsx` muestra estado **estático de mock** |
| **RF-12** | Definir alertas por precio, variación o volatilidad | Media | S6 | ✅ Cumplimentado | `74d19bc` · `NuevaAlerta.tsx` (`supabase.from('alerts').insert`), `Alertas.tsx` | Creación real en Supabase con condición, umbral, canal y frecuencia |
| **RF-13** | Enviar notificaciones por correo y registro en app | Media | S6 | ❌ Pendiente | `architecture/sql/001_schema_nucleo_corregido.sql` (tabla `notification_queue`) | **Sin envío real de correo** (requiere Nivel Rojo) ni bandeja real de notificaciones en app |
| **RF-14** | Generar reportes de cartera en PDF y CSV | Alta | S6 | ⚠️ Parcial | `869c34c` · `Reportes.tsx`, `VistaPreviaReporte.tsx` | UI de tipos y filtros; los 4 reportes listados y el botón "Generar" **no generan archivos reales** |
| **RF-15** | Exportar movimientos con filtros por fecha y tipo | Media | S6 | ❌ Pendiente | `Carteras.tsx` (botón "Exportar CSV" sin handler), `Reportes.tsx` (filtros fecha sin lógica) | Sin implementación funcional de exportación |
| **RF-16** | Registrar interacciones y leads de clientes (CRM básico) | Media | S6 | ⚠️ Parcial | `869c34c` · `CRMLeads.tsx` | Tabla de 4 leads de `mockData`; **sin registro ni persistencia** |
| **RF-17** | Programar comunicaciones con Meta Graph API (reutilización) | Baja | S6 | ❌ Pendiente | `Publicaciones.tsx` | Solo UI de programación; **sin integración con Meta Graph API** |
| **RF-18** | Consultar bitácora de auditoría filtrada por usuario y fecha | Alta | S7 | ✅ Cumplimentado* | `7b785d0`, `78ca2a1` · `Auditoria.tsx` (`useSupabaseSync('audit_log')`), `003_trigger_audit_rls.sql` | *Con observación: filtros por actor y tabla ✅; **falta filtro por fecha** |
| **RF-19** | Panel administrativo de integraciones y secretos | Alta | S7 | ⚠️ Parcial | `7b785d0` · `Auditoria.tsx` | Muestra integraciones de `mockData`; "Rotar secretos" es **simulado** (`setTimeout`), sin gestión real de secretos |
| **RF-20** | Búsqueda global de clientes, activos y movimientos | Baja | S7 | ✅ Cumplimentado* | `869c34c` · `BusquedaGlobal.tsx` | *Con datos mock, pero búsqueda funcional sobre los 3 dominios |
| **RF-21** | Vista responsive con navegación colapsable | Alta | S2 | ✅ Cumplimentado | `76325cb`, `869c34c` · `App.tsx`, `Header.tsx`, `Navbar.tsx`, `Sidebar.tsx`, `PanelMóvil.tsx` | Layout adaptable con `hidden md:flex/md:block` y vistas móviles |
| **RF-22** | Aviso de riesgo y licencia de datos en el pie de página | Alta | S7 | ⚠️ Parcial | `869c34c` · `AvisoRiesgo.tsx` + banners en `Login.tsx` y `Preferencias.tsx` | Aviso accesible en `/aviso-riesgo` y banners ✅, pero **no hay pie de página (footer)** en `App.tsx` |
| **RF-23** | Cambio de contraseña y cierre de sesión global | Media | S3 | ❌ Pendiente | `Header.tsx` (`navigate('/login')`) | Botón "Salir" solo navega, **sin `supabase.auth.signOut()`**; **no existe cambio de contraseña** |
| **RF-24** | Configuración de umbrales y preferencias por usuario | Baja | S7 | ⚠️ Parcial | `869c34c` · `Preferencias.tsx` | UI de umbrales, idioma, moneda y tema ✅; **sin persistencia por usuario** (usa `defaultValue`) |

---

## 3. Requisitos No Funcionales (RNF-01 a RNF-14)

| ID | Requisito | Meta del plan | Estado | Evidencia | Observación |
|----|-----------|---------------|--------|-----------|-------------|
| **RNF-01** | Disponibilidad del servicio | 99,5 % mensual (monitor de uptime) | ❌ Pendiente | Auditorías puntuales (100 % HTTP 200 en 54 rutas) | No hay monitor continuo de uptime ni registro mensual |
| **RNF-02** | Tiempo de carga inicial (LCP) | < 2,5 s en 4G | ✅ Cumplimentado* | `4cd6d99` · `14_optimizacion_rendimiento_T4.1.md`, `17_uat_sprint4_T4.4.md` | *Bundle inicial −84,5 % (294,61 → 45,57 kB); rutas 321–457 ms. **Sin medición real con Lighthouse/RUM en 4G** |
| **RNF-03** | Actualización de cotizaciones | < 5 s desde el proveedor | ✅ Cumplimentado | `09_datos_mercado_real.md` | Latencias reales: Gold API 188–608 ms, Binance 276–646 ms |
| **RNF-04** | Cobertura de pruebas automatizadas | ≥ 85 % de lógica crítica | ❌ Pendiente | `pages.test.tsx` (4 pruebas), `app.e2e.ts` (5 pruebas), `tools/test_unitarias.py` (25 pruebas) | **No se genera reporte de cobertura** (`vitest --coverage`); cobertura real desconocida |
| **RNF-05** | Seguridad de accesos | MFA y RLS en todas las tablas | ✅ Cumplimentado* | `003_trigger_audit_rls.sql`, `004_rbac_roles.sql`, `tools/test_rls.py` (14/14), `test_security_sprint3.py`, `VerificacionDosPasos.tsx` | *RLS verificado 14/14; MFA con validación en modo simulación; pentest pendiente (Sprint 7) |
| **RNF-06** | Trazabilidad | 100 % acciones sensibles en `audit_log` | ✅ Cumplimentado | `003_trigger_audit_rls.sql`, `Auditoria.tsx`, `18_revision_seguridad_T4.5.md` | Triggers automáticos de auditoría verificados |
| **RNF-07** | Accesibilidad | WCAG 2.2 AA (axe + auditoría manual) | ✅ Cumplimentado* | `d75cf1b` · `15_accesibilidad_wcag_T4.2.md` | *8 componentes pulidos; **sin ejecución de axe**; reducción de movimiento (`prefers-reduced-motion`) pendiente |
| **RNF-08** | Compatibilidad | Chrome, Edge, Safari, Firefox (últimas 2 versiones) | ❌ Pendiente | `app.e2e.ts` (solo Chromium/Playwright) | Sin matriz de navegadores |
| **RNF-09** | Respaldo | Copia diaria + PITR 7 días | ❌ Pendiente | Sin evidencia en repositorio | Sin simulacro de restauración documentado |
| **RNF-10** | Observabilidad | Logs, métricas y alertas centralizadas (Supabase + Sentry) | ❌ Pendiente | Logs de Vercel + `audit_log` | **Sin Sentry ni alertas centralizadas** |
| **RNF-11** | Licencias de datos | Uso comercial vigente antes de go-live | ❌ Pendiente (BLOQUEA) | `ACTA_LICENCIA_TWELVE_DATA.md` · `18_revision_seguridad_T4.5.md` §8 | **Contrato/factura de compra de Twelve Data pendiente**; ADR-06 §5 bloquea go-live |
| **RNF-12** | Internacionalización | Español (es-ES), preparación para inglés | ⚠️ Parcial | `index.html` (`lang="es"`), selector de idioma en `Preferencias.tsx` | Sin catálogo de traducciones ni cambio real de idioma |
| **RNF-13** | Escalabilidad | 500 usuarios concurrentes (prueba de carga) | ❌ Pendiente | Stress actual: 25 concurrencias / 150 peticiones (`04_stress_carga.md`) | Prueba k6 con 500 usuarios asignada a Sprint 7 |
| **RNF-14** | Mantenibilidad | Deuda técnica documentada y < 5 % TODO críticos | ❌ Pendiente | Sin reporte de deuda técnica | No hay inventario de deuda técnica (ni verificación de umbral < 5 %) |

---

## 4. Distribución por Sprint Canónico del Plan

El PDF (§7.1) asigna un sprint canónico a cada requisito **funcional**; los requisitos **no funcionales** (§7.2) no tienen sprint asignado y se listan aparte.

| Sprint canónico (PDF §9) | RF asignados | ✅ | ⚠️ | ❌ |
|--------------------------|--------------|----|----|----|
| **S1** | RF-01, RF-02, RF-03 | 1 | 2 | 0 |
| **S2** | RF-21 | 1 | 0 | 0 |
| **S3** | RF-04, RF-05, RF-06, RF-23 | 0 | 3 | 1 |
| **S4** | RF-10, RF-11 | 1 | 1 | 0 |
| **S5** | RF-07, RF-08, RF-09 | 1 | 1 | 1 |
| **S6** | RF-12, RF-13, RF-14, RF-15, RF-16, RF-17 | 1 | 2 | 3 |
| **S7** | RF-18, RF-19, RF-20, RF-22, RF-24 | 2 | 3 | 0 |
| **Total RF** | **24** | **7** | **12** | **5** |
| **RNF (sin sprint asignado)** | **14** | **4** | **2** | **8** |
| **Total general** | **38** | **11** | **14** | **13** |

---

## 5. Brechas Críticas y Riesgos para Go-Live

| # | Brecha | Impacto | Requisitos afectados |
|---|--------|---------|---------------------|
| 1 | **Licencia comercial de Twelve Data sin contrato/factura** | 🔴 **Bloquea go-live** (ADR-06 §5, R1) | RNF-11 |
| 2 | **Autenticación real no conectada** (`Login.tsx` no llama a Supabase Auth; `signOut` ausente) | 🔴 Alto — RF-04 y RF-23 son la puerta de entrada y salida del sistema | RF-04, RF-23, RNF-05 |
| 3 | **Mayoría de módulos sobre `mockData` sin persistencia** (clientes, carteras, reportes, leads, alertas listadas, integraciones) | 🔴 Alto — Los datos no sobreviven recargas ni reflejan operaciones reales | RF-06, RF-07, RF-09, RF-14, RF-16, RF-19 |
| 4 | **RF-01 sin tarjetas ni sparkline** y **RF-02 con gráfico simulado y rango máximo 1 año** | 🟠 Medio — Incumple la experiencia visual y de análisis del plan | RF-01, RF-02 |
| 5 | **Sin exportación CSV/PDF funcional** ni envío de correo | 🟠 Medio — Incumple flujos de reportes y notificaciones | RF-13, RF-14, RF-15 |
| 6 | **Variables de entorno y secretos pendientes en Vercel** (según captura: `TWELVE...API_KEY` y `ALPHA...API_KEY` con advertencia; `MARKET_*_SECRET` sin configurar) | 🟠 Medio — Crons y webhooks no operativos | RNF-11, RF-10, RF-19 |
| 7 | **Sin cobertura de pruebas, matriz de navegadores, monitor uptime, Sentry ni prueba de carga de 500 usuarios** | 🟡 Medio — Sin evidencia objetiva de calidad operativa | RNF-01, RNF-04, RNF-08, RNF-10, RNF-13, RNF-14 |

---

## 6. Pendientes por Orden de Prioridad

### 🔴 Bloqueantes para go-live
1. **RNF-11** — Adjuntar contrato/factura de licencia comercial de Twelve Data.
2. **RF-04 / RF-23** — Conectar Login y Recuperar contraseña a Supabase Auth; implementar `signOut` y cambio de contraseña.
3. **Variables en Vercel** — Configurar `VITE_*`, `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` y activar crons/webhooks (Nivel Rojo autorizado 2026-12-22, pendiente de ejecución en consola).

### 🟠 Alta prioridad (sprints canónicos S5–S6 pendientes)
4. **RF-07 / RF-09** — Alta de carteras (objetivo, benchmark, horizonte) y cálculo de valoración desde `transactions` + `quotes`.
5. **RF-06** — Persistencia real de clientes y KYC en Supabase.
6. **RF-13 / RF-14 / RF-15** — Envío de notificaciones, generación real de PDF/CSV y exportación de movimientos con filtros.
7. **RF-16 / RF-17** — CRM con persistencia e integración con Meta Graph API.
8. **RF-01 / RF-02** — Tarjetas con sparkline y series históricas con rangos hasta 5 años.

### 🟡 Media prioridad (sprints canónicos S7)
9. **RF-11 / RF-19 / RF-22 / RF-24** — Estado de fuentes real, panel de secretos funcional, aviso en footer y persistencia de preferencias.
10. **RF-18** — Filtro por fecha en la bitácora de auditoría.
11. **RNF-01 / RNF-04 / RNF-08 / RNF-09 / RNF-10 / RNF-13 / RNF-14** — Monitor uptime, cobertura ≥ 85 %, matriz de navegadores, respaldo/PITR, observabilidad con Sentry, prueba k6 de 500 usuarios y documentación de deuda técnica.

---

## 7. Nota sobre la Alineación Documental

El commit `9f4d6d5` declara *"SPRINTS 1–4 COMPLETADOS · HITOS H1–H4 ALCANZADOS · UAT 18/18 APROBADA · GO-LIVE CHECKLIST Y RUNBOOK ENTREGADOS"* y el `GO_LIVE_CHECKLIST.md` marca 21/21 verificaciones en ✅. Esta validación independiente confirma que **los entregables documentales y las verificaciones de infraestructura/calidad de los sprints de ejecución S0–S4 están completos**, pero **no equivalen al cumplimiento de los 38 requisitos del Plan de Trabajo**: los sprints canónicos **S5, S6 y S7** siguen sin ejecutarse y explican la mayoría de los 13 requisitos pendientes y 14 parciales.

Se recomienda actualizar el `task_plan.md` con una tabla de trazabilidad RF/RNF vs estado real para evitar una percepción de cumplimiento superior al verificado en código.

---

## 8. Archivo Generado

- `auditoria/reportes/20_validacion_requisitos_plan_T4.md` — Este reporte de validación.

---

**Veredicto final:** ⚠️ **CUMPLIMIENTO PARCIAL DEL PLAN DE TRABajo** — 11/38 requisitos plenamente cumplimentados, 14/38 parciales y 13/38 pendientes. El go-live definitivo está **bloqueado** por RNF-11 (licencia comercial) y condicionado a completar autenticación real y configuración de variables en Vercel.
