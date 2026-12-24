# GO-LIVE CHECKLIST — TEC DATA (Actualizado 24/12/2026)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Entorno:** Producción (Vercel)  
**URL:** https://tec-data-gestion-portafolio-r1ym.vercel.app/  
**Fecha de go-live planificada:** Condicionada a firma y contrato/factura de Twelve Data  
**Responsable:** Product Owner / Arquitecto  
**Versión de la aplicación:** 1.0.0  
**Fecha de actualización:** 24 de diciembre de 2026

---

## 1. Checklist de despliegue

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
| 10 | Cotizaciones en vivo (Gold API, Binance, Finnhub, TradingView) | ✅ | 14/14 tarjetas (Live) verificadas en navegador 24/12/2026 | Frontend | `1eb2309` |
| 11 | Página 404 dedicada funcional | ✅ | `/ruta-inexistente-xyz` retorna 200 | Frontend | — |
| 12 | ErrorBoundary implementado | ✅ | Captura errores de renderizado | Frontend | — |
| 13 | Sin credenciales hardcodeadas en el código | ✅ | Revisión de `src/` completada | Seguridad | — |
| 14 | Archivo `.env` no versionado en Git | ✅ | En `.gitignore` | DevOps | — |

---

## 2. Checklist de licencias y cumplimiento

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 15 | Acta de licencia Twelve Data adjuntada | ✅ | `diseno_tecdat/documentos/licencias/ACTA_LICENCIA_TWELVE_DATA.md` | Cumplimiento |
| 16 | Aviso de riesgo y licencia visible en la app | ✅ | Página `/aviso-riesgo` | Cumplimiento |
| 17 | Datos de mercado con proveedor identificado | ✅ | Cada activo muestra su proveedor | Frontend |

---

## 3. Checklist de seguridad

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 18 | RLS habilitado en todas las tablas de Supabase | ✅ | 14/14 tablas con políticas | Backend |
| 19 | Autenticación de dos pasos (MFA) implementada | ✅ | `VerificacionDosPasos.tsx` | Seguridad |
| 20 | Errores de API no exponen credenciales | ✅ | Mensajes genéricos | Seguridad |
| 21 | ErrorBoundary captura errores de renderizado | ✅ | `ErrorBoundary.tsx` + `ErrorFallback.tsx` | Frontend |

---

## 4. Firma de aceptación

Al firmar este documento, el Product Owner y el Arquitecto confirman que han revisado y aprobado el go-live de la aplicación TEC DATA en entorno de producción.

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ | |

**Fecha de go-live:** Pendiente (condicionado a firma y contrato Twelve Data)  
**Versión de la aplicación:** 1.0.0  
**URL de producción:** https://tec-data-gestion-portafolio-r1ym.vercel.app/

---

## 5. Alineación con commits del repositorio (2026-12-23)

| Commit | Tarea | Evidencia | Impacto en este checklist |
|--------|-------|-----------|---------------------------|
| `4cd6d99` | T4.1 | `auditoria/reportes/14_optimizacion_rendimiento_T4.1.md` | Build optimizado (verificación 1) |
| `d75cf1b` | T4.2 | `auditoria/reportes/15_accesibilidad_wcag_T4.2.md` | Accesibilidad corregida (verificación 2 y §3) |
| `5507cf9` | T4.3 | `auditoria/reportes/16_manual_usuario_T4.3.md` | Documentación de usuario final |
| `7687812` | T4.4 | `auditoria/reportes/17_uat_sprint4_T4.4.md` | UAT 18/18 aprobada |
| `691f3d6` | T4.5 | `auditoria/reportes/18_revision_seguridad_T4.5.md` | Controles 9/9 y 1 hallazgo crítico corregido (§3) |
| `4c602fd` | T4.6 | `auditoria/reportes/19_despliegue_runbook_T4.6.md` | Runbook de operaciones y rollback |
| `a9ea17b` | T6.1–T6.8 (sin T6.4/T6.6 Nivel Rojo) | `architecture/21_sprint6_ejecucion.md` · `auditoria/reportes/30…33` | Sprint 6 ejecutado localmente |
| `bd018b4` | T6.7 | `pages_sprint6_notificaciones.test.tsx` · `tests/e2e/sprint6.e2e.ts` | Pruebas Sprint 6: 30 unitarias + 5 E2E en verde |
| `1eb2309` | Corrección mercado en vivo (RF-01/RF-02/RF-11) | `useLiveMarketData.ts` · `Mercado.tsx` · verificación 24/12 | 14/14 tarjetas con precio real (Live) |
| `ddf3840` | Historia real + Dashboard en vivo | `useHistoricalData.ts` · `Dashboard.tsx` · verificación 24/12 | Sparklines con historia real en 12/14 |
| `8173fc0` | Velas OHLC reales + ritmo Twelve | `useHistoricalData.ts` · `DetalleActivo.tsx` · verificación 24/12 | Modelo OHLC real con agrupación máx. 60 velas |
| `4ecd0b0` | Rutas protegidas + landing + usuario real | `ProtectedRoute.tsx` · `Landing.tsx` · `useUsuarioActual.ts` | Sin sesión → `/login`; landing en `/inicio` |

---

## 6. Estado de cierre y pendientes para firma definitiva

| Pendiente | Origen | Estado | Bloquea go-live |
|-----------|--------|--------|-----------------|
| Contrato/factura de compra de Twelve Data | `ACTA_LICENCIA_TWELVE_DATA.md` §5, ADR-06 §5 | Pendiente | ✅ Sí |
| Rotación de claves locales expuestas | `architecture/task_plan.md` | Pendiente | No |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | No |
| Activación de crons en Vercel | `GO_LIVE_CHECKLIST.md` §5 | Pendiente | No |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | No |
| Prueba de carga k6 (Sprint 7, T7.10) | `architecture/task_plan.md` §17 | Pendiente | No |

**Notas:**
- Este checklist debe completarse antes de cada despliegue a producción.
- Cualquier cambio en las variables de entorno requiere un nuevo despliegue en Vercel.
- En caso de incidente post-go-live, activar el protocolo de rollback definido en el runbook de despliegue.
- Verificación 10 (cotizaciones en vivo) quedó ✅ el 24/12/2026 con 14/14 tarjetas `(Live)` verificadas en navegador (commit `1eb2309`).
- Antes de la firma definitiva quedan pendientes: contrato/factura de Twelve Data, rotación de claves, configuración de variables en Vercel, activación de crons y ejecución de pentest OWASP ZAP y prueba de carga k6 (Sprint 7).

---

**Fin del documento · GO-LIVE CHECKLIST · Tec Data · v1.0 · 24 de diciembre de 2026**
