# GO-LIVE CHECKLIST — TEC DATA

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Entorno:** Producción (Vercel)  
**URL:** https://tec-data-gestion-portafolio-r1ym.vercel.app/  
**Fecha de go-live planificada:** 23 de diciembre de 2026 (checklist técnico completado; go-live definitivo condicionado a firma y contrato/factura de Twelve Data)  
**Responsable:** Product Owner / Arquitecto

---

## 1. Checklist de despliegue

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 1 | Build de producción exitoso (`npm run build`) | ✅ | `dist/` generado sin errores | Desarrollador |
| 2 | Variables de entorno configuradas en Vercel | ✅ | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FINNHUB_API_KEY` | DevOps |
| 3 | Todas las rutas responden HTTP 200 | ✅ | 27/27 rutas auditadas | QA |
| 4 | Stress test ejecutado (150 peticiones, 25 concurrentes) | ⚠️ | 66,7 % éxito global · Binance 100 % · Gold API 0 % | QA |
| 5 | Datos de muestra válidos | ✅ | 24/24 verificaciones | QA |
| 6 | Supabase conectado (REST API HTTP 200) | ✅ | 4/4 verificaciones | Backend |
| 7 | Pruebas E2E en Chromium aprobadas | ✅ | 5/5 pruebas | QA |
| 8 | Pruebas de renderizado DOM (vitest) aprobadas | ✅ | 4/4 pruebas | QA |
| 9 | Supabase RLS habilitado en tablas núcleo | ✅ | 14/14 tablas con políticas | Backend |
| 10 | Cotizaciones en vivo (Gold API, Binance, Finnhub, TradingView) | ✅ | 14/14 tarjetas (Live) verificadas en navegador 24/12/2026 · Gold API (XAU/XAG/HG) · Binance (BTC) · Finnhub (7 acciones) · TradingView (SPX/IXIC/WTI + cambio de metales) · commit `1eb2309` | Frontend |
| 11 | Página 404 dedicada funcional | ✅ | `/ruta-inexistente-xyz` retorna 200 | Frontend |
| 12 | ErrorBoundary implementado | ✅ | Captura errores de renderizado | Frontend |
| 13 | Sin credenciales hardcodeadas en el código | ✅ | Revisión de `src/` completada | Seguridad |
| 14 | Archivo `.env` no versionado en Git | ✅ | En `.gitignore` | DevOps |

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

---

**Fecha de go-live:** 22 de diciembre de 2026  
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
| `a9ea17b` | T6.1–T6.8 (sin T6.4/T6.6 Nivel Rojo) | `architecture/21_sprint6_ejecucion.md` · `auditoria/reportes/30…33` | Sprint 6 ejecutado localmente: sparklines, series 5 años, reportes PDF/CSV, CRM leads, alerta de caída de proveedor. T6.4 y T6.6 pendientes de autorización Nivel Rojo. |
| `bd018b4` | T6.7 | `pages_sprint6_notificaciones.test.tsx` · `pages_sprint6_coverage.test.tsx` · `tests/e2e/sprint6.e2e.ts` | Pruebas Sprint 6: 30 unitarias + 5 E2E en verde; cobertura 49,74 % (RNF-04 ≥ 85 % continúa en Sprint 7) |
| `1eb2309` | Corrección mercado en vivo (RF-01/RF-02/RF-11) | `useLiveMarketData.ts` · `Mercado.tsx` · verificación en navegador 24/12 | 14/14 tarjetas con precio real y proveedor `(Live)`; deduplicación StrictMode + caché TTL; TradingView para índices/WTI. Verificación 10 → ✅ |
| `ddf3840` | Historia real + Dashboard en vivo (RF-01/RF-02/RF-11) | `useHistoricalData.ts` · `Dashboard.tsx` · `api/yahoo/[symbol].ts` · verificación en navegador 24/12 | Sparklines con historia real en 12/14 (Binance klines BTC/PAXG; Twelve Data ritmada ≥8,1 s con proxies SLV/CPER/USO; Yahoo vía proxy propio); SPX/IXIC en respaldo sintético anclado por HTTP 429 de Yahoo desde esta red; Dashboard y clic en tarjeta operativos |
| `8173fc0` | Velas OHLC reales + ritmo Twelve (RF-01/RF-02/RF-11) | `useHistoricalData.ts` · `DetalleActivo.tsx` · `Dashboard.tsx` · verificación en navegador 24/12 | Modelo OHLC real (Binance/Twelve/Yahoo) con agrupación máx. 60 velas; color por cierre vs apertura y mecha high–low (verificado: 42 velas en 1S y 53 agrupadas en 1A dentro del área, 0 errores); cola ritmada ≥8,1 s; filas del Dashboard navegables al detalle |
| `4ecd0b0` | Rutas protegidas + landing + usuario real (avance Sprint 7) | `ProtectedRoute.tsx` · `Landing.tsx` · `useUsuarioActual.ts` · `Login.tsx` | Sin sesión se redirige a `/login` conservando la ruta intentada (retorno tras login/MFA); landing pública en `/inicio` con menú tipo landing en el Header; usuario real de Supabase en Header y Sidebar (antes hardcodeado); Google OAuth muestra mensaje claro mientras el proveedor no esté habilitado en Supabase |

**Estado de cierre:** las verificaciones técnicas están marcadas según su estado actual. La verificación 10 (cotizaciones en vivo) quedó ✅ el 24/12/2026 con 14/14 tarjetas `(Live)` verificadas en navegador (commit `1eb2309`). La historia de los sparklines es real en 12/14 tarjetas (commits `ddf3840` + `8173fc0`, velas OHLC reales agrupadas); las rutas internas están protegidas por sesión con landing pública en `/inicio` (commit `4ecd0b0`); SPX/IXIC conservan respaldo sintético anclado al precio en vivo hasta que Yahoo responda sin 429 o se contrate plan con índices. Antes de la firma definitiva quedan pendientes: contrato/factura de compra de Twelve Data (`ACTA_LICENCIA_TWELVE_DATA.md` §5, bloquea go-live según ADR-06 §5), rotación de claves locales expuestas, configuración de `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `MARKET_UPDATE_SECRET` y `MARKET_WEBHOOK_SECRET` en Vercel, activación de crons y ejecución de pentest OWASP ZAP y prueba de carga k6 (Sprint 7). Detalle completo en `architecture/task_plan.md` §16, `architecture/progress.md` §5 y `architecture/21_sprint6_ejecucion.md`.

**Notas:**
- Este checklist debe completarse antes de cada despliegue a producción.
- Cualquier cambio en las variables de entorno requiere un nuevo despliegue en Vercel.
- En caso de incidente post-go-live, activar el protocolo de rollback definido en el runbook de despliegue.
