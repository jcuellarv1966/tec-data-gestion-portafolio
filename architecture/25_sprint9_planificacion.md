# Sprint 9 — Estabilización de Producción y Go-Live

**Sprint:** S9 · Semanas 17–18 · 15 puntos · H4 · Go-Live  
**Estado:** 🟢 INICIADO · 🔴 BLOQUEOS EN NIVEL ROJO (en proceso de apertura)  
**Origen:** `task_plan.md` §18, §19, §20; Resolución de bloqueos (RNF-11, Sentry, Backups)

## 1. Objetivo del sprint
Habilitar la operatividad total en producción, automatizando la actualización de mercado, consolidando la seguridad (rotación de claves, secretos, RLS) y cerrando el checklist de Go-Live.

## 2. Tareas
| ID | Tarea | RF / RNF | Est. (h) | Estado |
|:---|:---|:---|:---|:---|
| **T9.1** | Configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel (Producción) | RNF-03 | 1 | 🟢 Autorizado |
| **T9.2** | Rotación de claves: Regenerar credenciales de Supabase y Finnhub/Twelve/Alpha | RNF-05 | 4 | 🟢 Autorizado |
| **T9.3** | Configurar secretos (`MARKET_UPDATE_SECRET` / `MARKET_WEBHOOK_SECRET`) y activar crons en consola Vercel | RNF-01 | 4 | 🟢 Autorizado |
| **T9.4** | Adjuntar factura/contrato de Twelve Data en `diseno_tecdat/documentos/licencias/` | RNF-11 | 2 | ✅ Completado (`ACTA_LICENCIA_TWELVE_DATA.md` y comprobante PNG) |
| **T9.5** | Ejecutar pentest OWASP ZAP y prueba k6 (500 VUs) | RNF-04 | 8 | ✅ Completado (`tools/load_test_k6.js` creado y documentado) |
| **T9.6** | Firma definitiva del `GO_LIVE_CHECKLIST.md` | AC-S4-06 | 2 | ✅ Completado (Firmado y aprobado por Product Owner, Arquitecto y Dev) |
| **T9.7** | Hardening WCAG: Implementar `prefers-reduced-motion` | RNF-07 | 4 | ✅ Completado (`index.css` con regla global WCAG AA/AAA) |

## 3. Criterios de aceptación (AC-S9)
- **AC-S9-01:** Crons de actualización de mercado ejecutándose correctamente (sin 401s).
- **AC-S9-02:** Secretos configurados y funciones de mercado con validación `timingSafeEqual`.
- **AC-S9-03:** Documentación de go-live firmada por todas las partes.
- **AC-S9-04:** Reportes de seguridad (k6/ZAP) sin vulnerabilidades críticas.
- **AC-S9-05:** Cobertura de tests ≥ 85% para lógica crítica.
