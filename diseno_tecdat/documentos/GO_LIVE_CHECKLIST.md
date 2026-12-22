# GO-LIVE CHECKLIST — TEC DATA

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Entorno:** Producción (Vercel)  
**URL:** https://tec-data-gestion-portafolio-r1ym.vercel.app/  
**Fecha de go-live planificada:** 22 de diciembre de 2026  
**Responsable:** Product Owner / Arquitecto

---

## 1. Checklist de despliegue

| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 1 | Build de producción exitoso (`npm run build`) | ✅ | `dist/` generado sin errores | Desarrollador |
| 2 | Variables de entorno configuradas en Vercel | ✅ | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FINNHUB_API_KEY` | DevOps |
| 3 | Todas las rutas responden HTTP 200 | ✅ | 27/27 rutas auditadas | QA |
| 4 | Stress test aprobado (150 peticiones, 25 concurrentes) | ✅ | 100% éxito, 0 fallos | QA |
| 5 | Datos de muestra válidos | ✅ | 24/24 verificaciones | QA |
| 6 | Supabase conectado (REST API HTTP 200) | ✅ | 4/4 verificaciones | Backend |
| 7 | Pruebas E2E en Chromium aprobadas | ✅ | 5/5 pruebas | QA |
| 8 | Pruebas de renderizado DOM (vitest) aprobadas | ✅ | 4/4 pruebas | QA |
| 9 | Supabase RLS habilitado en tablas núcleo | ✅ | 14/14 tablas con políticas | Backend |
| 10 | Cotizaciones en vivo (Gold API, Binance, Finnhub) | ✅ | Datos reales en producción | Frontend |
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

**Notas:**
- Este checklist debe completarse antes de cada despliegue a producción.
- Cualquier cambio en las variables de entorno requiere un nuevo despliegue en Vercel.
- En caso de incidente post-go-live, activar el protocolo de rollback definido en el runbook de despliegue.
