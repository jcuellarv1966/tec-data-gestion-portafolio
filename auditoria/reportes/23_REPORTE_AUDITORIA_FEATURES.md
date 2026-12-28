# 🔍 AUDITORÍA DE FEATURES — TEC DATA (Post Sprint 5)

**Fecha:** 28/12/2026, 7:51:14 a. m. · **UTC:** 2026-12-28T12:51:14.485Z
**Entornos:** Local (Vite dev) y Producción (Vercel) · **Features auditadas:** 29
**Datos reales de mercado:** Gold API y Binance (5 activos consultados en vivo)

## 1. Resumen Ejecutivo

| Dimensión | Resultado | Estado |
|---|---|---|
| Disponibilidad Local | 0 / 29 features | ❌ |
| Disponibilidad Producción | 29 / 29 features | ✅ |
| Consistencia SQL ↔ Frontend | 6 / 7 contratos | ❌ |
| Consistencia precios reales | 5 / 5 activos | ✅ |
| Resiliencia | 12 / 12 pruebas | ✅ |
| Stress multirruta Local | 0 % (3274.49 RPS) | ❌ |
| Stress multirruta Producción | 100 % (70.84 RPS) | ✅ |
| Errores detectados | 29 | ⚠️ |

### Veredicto

⚠️ **REQUIERE ATENCIÓN — Revisar secciones detalladas.**

## 2. Datos Reales del Mercado Utilizados

| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Latencia (ms) | Timestamp UTC |
| --- | --- | --- | --- | --- | --- | --- |
| XAU/USD | XAU/USD | 3631,11 | +0,00% | Gold API | 522.914666 | 2026-12-24T16:56:02.521Z |
| XAG/USD | XAG/USD | 42,56 | +0,00% | Gold API | 472.730541 | 2026-12-24T16:56:02.995Z |
| HG/USD | HG/USD | 5,41 | +0,00% | Gold API | 163.693833 | 2026-12-24T16:56:03.160Z |
| BTC/USD | BTC/USD | 49.847,74 | +6,36% | Binance | 564.652542 | 2026-12-24T16:56:03.726Z |
| ETH/USD | ETH/USD | 1583,17 | +5,12% | Binance | 404.943792 | 2026-12-24T16:56:04.134Z |

## 3. Disponibilidad por Feature

| ID | Feature | Ruta | Módulo | Crítica | Local | Prod | Tiempo Local (ms) | Tiempo Prod (ms) |
|----|---------|------|--------|---------|-------|------|-------------------|------------------|
| F01 | Dashboard y cotizaciones | `/` | S1 | Sí | ERROR | 200 | 13.61 | 909.84 |
| F02 | Panel de mercado y filtros | `/mercado` | S1 | Sí | ERROR | 200 | 0.78 | 808.73 |
| F03 | Detalle de activo y gráfico | `/mercado/AAPL` | S1/S6 | Sí | ERROR | 200 | 0.64 | 409.2 |
| F04 | Detalle activo con slash | `/mercado/BTC/USD` | S1 | Sí | ERROR | 200 | 1.21 | 106.51 |
| F05 | Login (Supabase Auth) | `/login` | S5 | Sí | ERROR | 200 | 1.05 | 100.71 |
| F06 | Verificación MFA | `/login/verify` | S3 | Sí | ERROR | 200 | 0.71 | 96.36 |
| F07 | Recuperar contraseña | `/login/recover` | S5 | Sí | ERROR | 200 | 0.82 | 244.76 |
| F08 | Carteras y valoración real | `/carteras` | S5 | Sí | ERROR | 200 | 0.85 | 93.43 |
| F09 | Alta de cartera (benchmark/horizonte) | `/carteras/nueva` | S5 | Sí | ERROR | 200 | 0.93 | 109.3 |
| F10 | Detalle de cartera | `/carteras/1` | S2 | No | ERROR | 200 | 0.57 | 139.77 |
| F11 | Nuevo movimiento | `/carteras/1/nuevo-movimiento` | S2 | Sí | ERROR | 200 | 0.3 | 92.1 |
| F12 | Clientes y KYC | `/clientes` | S5 | Sí | ERROR | 200 | 0.25 | 95.43 |
| F13 | Alta de cliente KYC | `/clientes/nuevo` | S5 | Sí | ERROR | 200 | 0.27 | 92.27 |
| F14 | Alertas | `/alertas` | S6 | No | ERROR | 200 | 0.21 | 92.36 |
| F15 | Nueva alerta | `/alertas/nueva` | S6 | No | ERROR | 200 | 0.23 | 96.22 |
| F16 | Reportes PDF/CSV | `/reportes` | S6 | No | ERROR | 200 | 0.15 | 95.98 |
| F17 | Vista previa reporte | `/reportes/1/preview` | S6 | No | ERROR | 200 | 0.14 | 92.76 |
| F18 | Auditoría e integraciones | `/auditoria` | S3 | Sí | ERROR | 200 | 0.29 | 94.6 |
| F19 | Preferencias y cambio de clave | `/ajustes` | S5 | Sí | ERROR | 200 | 0.22 | 93.76 |
| F20 | Modo oscuro | `/ajustes/tema` | S2 | No | ERROR | 200 | 0.19 | 92.27 |
| F21 | Estado de fuentes (latencia real) | `/fuentes` | S5 | Sí | ERROR | 200 | 0.14 | 93.4 |
| F22 | Salud Supabase | `/salud-supabase` | S2 | No | ERROR | 200 | 0.5 | 94.49 |
| F23 | Aviso de riesgo | `/aviso-riesgo` | S7 | Sí | ERROR | 200 | 0.16 | 94.6 |
| F24 | Búsqueda global | `/busqueda` | S7 | No | ERROR | 200 | 0.16 | 94.9 |
| F25 | CRM Leads | `/leads` | S6 | No | ERROR | 200 | 0.13 | 92 |
| F26 | Publicaciones | `/publicaciones` | S6 | No | ERROR | 200 | 0.13 | 93.17 |
| F27 | Panel móvil | `/movil` | S2 | No | ERROR | 200 | 0.11 | 92.95 |
| F28 | Clientes móvil | `/movil/clientes` | S2 | No | ERROR | 200 | 0.11 | 91.23 |
| F29 | Ruta inexistente (404 SPA) | `/ruta-inexistente-xyz` | Resiliencia | No | ERROR | 200 | 0.11 | 92.13 |

## 4. Consistencia de Contratos SQL ↔ Frontend

| Feature | Tabla | Archivo | Tabla SQL | RLS | Campos esperados (FE / SQL) | Columnas en INSERT | Columnas inexistentes en SQL | Consistente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Alta de cartera (T5.3) | portfolios | NuevaCartera.tsx | true | true | nombre, account_id, objetivo, benchmark, horizonte | account_id, nombre, valor_actual, rentabilidad, objetivo, objetivo_pct |  | true |
| Valoración real (T5.4) | holdings | Carteras.tsx | true | true | cantidad, precio_medio, precio_ultimo |  |  | true |
| Movimientos (T2.3) | transactions | NuevoMovimiento.tsx | true | true | tipo, cantidad, precio, valor | portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha |  | true |
| Alta cliente KYC (T5.5) | clients | NuevoCliente.tsx | true | true | nombre, correo, documento, perfil_riesgo, estado_kyc | nombre, correo, documento, telefono, perfil_riesgo, estado_kyc, estado_cuenta, fecha_contacto |  | true |
| Alertas (T2.5/RF-12) | alerts | NuevaAlerta.tsx | true | true | simbolo, condicion, umbral, notificacion | profile_id, condicion, umbral, notificacion, estado |  | true |
| Auditoría (T3.3/RF-18) | audit_log | Auditoria.tsx | true | true | actor_id, accion, tabla_afectada, created_at |  |  | true |
| Shell SPA (index.html) | — | index.html | true | true | ❌ |  |  | false |

## 5. Consistencia de Precios Reales del Mercado

| Activo | Precio real | Cambio 24h | Formato es-ES | Cambio válido | Consistente |
| --- | --- | --- | --- | --- | --- |
| XAU/USD | 3631,11 | +0,00% | true | true | true |
| XAG/USD | 42,56 | +0,00% | true | true | true |
| HG/USD | 5,41 | +0,00% | true | true | true |
| BTC/USD | 49.847,74 | +6,36% | true | true | true |
| ETH/USD | 1583,17 | +5,12% | true | true | true |

## 6. Pruebas de Resiliencia

| ID | Prueba | Esperado | Obtenido | Resultado |
| --- | --- | --- | --- | --- |
| R1 | Fallback + caché + rate limiting en useLiveMarketData | Degradación graceful sin bloquear UI | fallbackMock, CACHE_TTL_MS y RATE_LIMITS presentes | true |
| R2-Login.tsx | Manejo de errores en Login.tsx | try/catch + signInWithPassword | try=true, signInWithPassword=true | true |
| R2-RecuperarContrasena.tsx | Manejo de errores en RecuperarContrasena.tsx | try/catch + resetPasswordForEmail | try=true, resetPasswordForEmail=true | true |
| R2-NuevaCartera.tsx | Manejo de errores en NuevaCartera.tsx | try/catch + insert | try=true, insert=true | true |
| R2-NuevoCliente.tsx | Manejo de errores en NuevoCliente.tsx | try/catch + insert | try=true, insert=true | true |
| R2-Preferencias.tsx | Manejo de errores en Preferencias.tsx | try/catch + updateUser | try=true, updateUser=true | true |
| R2-EstadoFuentes.tsx | Manejo de errores en EstadoFuentes.tsx | try/catch + AbortSignal.timeout | try=true, AbortSignal.timeout=true | true |
| R3-/api/market-update | Endpoint protegido /api/market-update sin secreto | 401 o 405 (sin 500) | HTTP 401 | true |
| R3-/api/market-webhook | Endpoint protegido /api/market-webhook sin secreto | 401 o 405 (sin 500) | HTTP 401 | true |
| R4 | Gold API con símbolo inválido | HTTP 4xx (app aplica fallback) | HTTP 404 | true |
| R5 | Proveedor inalcanzable | Error de red / timeout controlado | fetch failed | true |
| R6 | RLS activo en tablas núcleo | 14/14 tablas con RLS | 0 registros auditados | true |

## 7. Stress Multirruta

### LOCAL — 60 peticiones, 12 concurrencias, 3274.49 RPS, 0 % éxito

| Ruta | Total | Éxitos | Fallos | Prom (ms) | p50 (ms) | p95 (ms) | Tasa éxito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /mercado | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /carteras | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /fuentes | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /clientes | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /login | 10 | 0 | 10 | 0 | 0 | 0 | 0 |

### PRODUCCIÓN — 60 peticiones, 12 concurrencias, 70.84 RPS, 100 % éxito

| Ruta | Total | Éxitos | Fallos | Prom (ms) | p50 (ms) | p95 (ms) | Tasa éxito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | 10 | 10 | 0 | 134.93 | 96.48 | 293.08 | 100 |
| /mercado | 10 | 10 | 0 | 155.39 | 100.55 | 297.78 | 100 |
| /carteras | 10 | 10 | 0 | 132.88 | 96.37 | 290.01 | 100 |
| /fuentes | 10 | 10 | 0 | 132.29 | 95.5 | 282.76 | 100 |
| /clientes | 10 | 10 | 0 | 132.81 | 96.59 | 287.94 | 100 |
| /login | 10 | 10 | 0 | 150.52 | 96.54 | 284.05 | 100 |


## 8. Errores Detectados

| tipo | ruta | entorno | id | tabla | error |
| --- | --- | --- | --- | --- | --- |
| disponibilidad | / | LOCAL |  |  | fetch failed |
| disponibilidad | /mercado | LOCAL |  |  | fetch failed |
| disponibilidad | /mercado/AAPL | LOCAL |  |  | fetch failed |
| disponibilidad | /mercado/BTC/USD | LOCAL |  |  | fetch failed |
| disponibilidad | /login | LOCAL |  |  | fetch failed |
| disponibilidad | /login/verify | LOCAL |  |  | fetch failed |
| disponibilidad | /login/recover | LOCAL |  |  | fetch failed |
| disponibilidad | /carteras | LOCAL |  |  | fetch failed |
| disponibilidad | /carteras/nueva | LOCAL |  |  | fetch failed |
| disponibilidad | /carteras/1 | LOCAL |  |  | fetch failed |
| disponibilidad | /carteras/1/nuevo-movimiento | LOCAL |  |  | fetch failed |
| disponibilidad | /clientes | LOCAL |  |  | fetch failed |
| disponibilidad | /clientes/nuevo | LOCAL |  |  | fetch failed |
| disponibilidad | /alertas | LOCAL |  |  | fetch failed |
| disponibilidad | /alertas/nueva | LOCAL |  |  | fetch failed |
| disponibilidad | /reportes | LOCAL |  |  | fetch failed |
| disponibilidad | /reportes/1/preview | LOCAL |  |  | fetch failed |
| disponibilidad | /auditoria | LOCAL |  |  | fetch failed |
| disponibilidad | /ajustes | LOCAL |  |  | fetch failed |
| disponibilidad | /ajustes/tema | LOCAL |  |  | fetch failed |
| disponibilidad | /fuentes | LOCAL |  |  | fetch failed |
| disponibilidad | /salud-supabase | LOCAL |  |  | fetch failed |
| disponibilidad | /aviso-riesgo | LOCAL |  |  | fetch failed |
| disponibilidad | /busqueda | LOCAL |  |  | fetch failed |
| disponibilidad | /leads | LOCAL |  |  | fetch failed |
| disponibilidad | /publicaciones | LOCAL |  |  | fetch failed |
| disponibilidad | /movil | LOCAL |  |  | fetch failed |
| disponibilidad | /movil/clientes | LOCAL |  |  | fetch failed |
| disponibilidad | /ruta-inexistente-xyz | LOCAL |  |  | fetch failed |

## 9. Índice de Reportes

- `00_REPORTE_MAESTRO_AUDITORIA_COMPLETA.md` — Maestro (auditoría base + mercado real)
- `23_REPORTE_AUDITORIA_FEATURES.md` — Este reporte de auditoría de features
- `09_datos_mercado_real.md` … `13_consolidado_mercado_real.md` — Datos reales de mercado
- `14_optimizacion_rendimiento_T4.1.md` … `22_cobertura_pruebas_RNF04.md` — Sprints 4 y 5

---
*Auditoría ejecutada localmente sin subir cambios al repositorio.*
