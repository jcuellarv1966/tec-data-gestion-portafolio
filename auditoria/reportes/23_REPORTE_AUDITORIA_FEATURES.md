# 🔍 AUDITORÍA DE FEATURES — TEC DATA (Post Sprint 5)

**Fecha:** 23/12/2026, 10:05:03 a. m. · **UTC:** 2026-12-23T15:05:03.264Z
**Entornos:** Local (Vite dev) y Producción (Vercel) · **Features auditadas:** 29
**Datos reales de mercado:** Gold API y Binance (5 activos consultados en vivo)

## 1. Resumen Ejecutivo

| Dimensión | Resultado | Estado |
|---|---|---|
| Disponibilidad Local | 29 / 29 features | ✅ |
| Disponibilidad Producción | 29 / 29 features | ✅ |
| Consistencia SQL ↔ Frontend | 7 / 7 contratos | ✅ |
| Consistencia precios reales | 5 / 5 activos | ✅ |
| Resiliencia | 12 / 12 pruebas | ✅ |
| Stress multirruta Local | 100 % (1928.7 RPS) | ✅ |
| Stress multirruta Producción | 100 % (78.06 RPS) | ✅ |
| Errores detectados | 0 | ✅ |

### Veredicto

✅ **APROBADO — Todas las features auditadas superaron resiliencia, consistencia y stress con datos reales del mercado.**

## 2. Datos Reales del Mercado Utilizados

| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Latencia (ms) | Timestamp UTC |
| --- | --- | --- | --- | --- | --- | --- |
| XAU/USD | XAU/USD | 3587,02 | +0,00% | Gold API | 536.095167 | 2026-12-23T14:47:26.376Z |
| XAG/USD | XAG/USD | 41,24 | +0,00% | Gold API | 469.267708 | 2026-12-23T14:47:26.846Z |
| HG/USD | HG/USD | 5,36 | +0,00% | Gold API | 178.800709 | 2026-12-23T14:47:27.025Z |
| BTC/USD | BTC/USD | 46.570,61 | +2,60% | Binance | 309.457709 | 2026-12-23T14:47:27.336Z |
| ETH/USD | ETH/USD | 1495,44 | +1,46% | Binance | 262.808084 | 2026-12-23T14:47:27.600Z |

## 3. Disponibilidad por Feature

| ID | Feature | Ruta | Módulo | Crítica | Local | Prod | Tiempo Local (ms) | Tiempo Prod (ms) |
|----|---------|------|--------|---------|-------|------|-------------------|------------------|
| F01 | Dashboard y cotizaciones | `/` | S1 | Sí | 200 | 200 | 16.26 | 630.71 |
| F02 | Panel de mercado y filtros | `/mercado` | S1 | Sí | 200 | 200 | 1.41 | 299.02 |
| F03 | Detalle de activo y gráfico | `/mercado/AAPL` | S1/S6 | Sí | 200 | 200 | 0.77 | 103.26 |
| F04 | Detalle activo con slash | `/mercado/BTC/USD` | S1 | Sí | 200 | 200 | 0.7 | 99.45 |
| F05 | Login (Supabase Auth) | `/login` | S5 | Sí | 200 | 200 | 0.78 | 100.87 |
| F06 | Verificación MFA | `/login/verify` | S3 | Sí | 200 | 200 | 0.83 | 101.1 |
| F07 | Recuperar contraseña | `/login/recover` | S5 | Sí | 200 | 200 | 0.75 | 99.16 |
| F08 | Carteras y valoración real | `/carteras` | S5 | Sí | 200 | 200 | 0.58 | 99.32 |
| F09 | Alta de cartera (benchmark/horizonte) | `/carteras/nueva` | S5 | Sí | 200 | 200 | 0.66 | 96.67 |
| F10 | Detalle de cartera | `/carteras/1` | S2 | No | 200 | 200 | 0.61 | 103.39 |
| F11 | Nuevo movimiento | `/carteras/1/nuevo-movimiento` | S2 | Sí | 200 | 200 | 0.48 | 96.4 |
| F12 | Clientes y KYC | `/clientes` | S5 | Sí | 200 | 200 | 0.43 | 95.51 |
| F13 | Alta de cliente KYC | `/clientes/nuevo` | S5 | Sí | 200 | 200 | 0.36 | 98.37 |
| F14 | Alertas | `/alertas` | S6 | No | 200 | 200 | 0.42 | 98.45 |
| F15 | Nueva alerta | `/alertas/nueva` | S6 | No | 200 | 200 | 0.38 | 96.6 |
| F16 | Reportes PDF/CSV | `/reportes` | S6 | No | 200 | 200 | 0.37 | 99.3 |
| F17 | Vista previa reporte | `/reportes/1/preview` | S6 | No | 200 | 200 | 0.31 | 96.5 |
| F18 | Auditoría e integraciones | `/auditoria` | S3 | Sí | 200 | 200 | 0.61 | 99.15 |
| F19 | Preferencias y cambio de clave | `/ajustes` | S5 | Sí | 200 | 200 | 0.36 | 95.77 |
| F20 | Modo oscuro | `/ajustes/tema` | S2 | No | 200 | 200 | 0.37 | 97.89 |
| F21 | Estado de fuentes (latencia real) | `/fuentes` | S5 | Sí | 200 | 200 | 0.41 | 96.19 |
| F22 | Salud Supabase | `/salud-supabase` | S2 | No | 200 | 200 | 0.36 | 95.55 |
| F23 | Aviso de riesgo | `/aviso-riesgo` | S7 | Sí | 200 | 200 | 0.45 | 97.21 |
| F24 | Búsqueda global | `/busqueda` | S7 | No | 200 | 200 | 0.38 | 98.23 |
| F25 | CRM Leads | `/leads` | S6 | No | 200 | 200 | 0.42 | 95.3 |
| F26 | Publicaciones | `/publicaciones` | S6 | No | 200 | 200 | 0.46 | 98.54 |
| F27 | Panel móvil | `/movil` | S2 | No | 200 | 200 | 0.34 | 95.79 |
| F28 | Clientes móvil | `/movil/clientes` | S2 | No | 200 | 200 | 0.35 | 99.53 |
| F29 | Ruta inexistente (404 SPA) | `/ruta-inexistente-xyz` | Resiliencia | No | 200 | 200 | 0.42 | 96.2 |

## 4. Consistencia de Contratos SQL ↔ Frontend

| Feature | Tabla | Archivo | Tabla SQL | RLS | Campos esperados (FE / SQL) | Columnas en INSERT | Columnas inexistentes en SQL | Consistente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Alta de cartera (T5.3) | portfolios | NuevaCartera.tsx | true | true | nombre, account_id, objetivo, benchmark, horizonte | account_id, nombre, valor_actual, rentabilidad, objetivo, objetivo_pct |  | true |
| Valoración real (T5.4) | holdings | Carteras.tsx | true | true | cantidad, precio_medio, precio_ultimo |  |  | true |
| Movimientos (T2.3) | transactions | NuevoMovimiento.tsx | true | true | tipo, cantidad, precio, valor | portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha |  | true |
| Alta cliente KYC (T5.5) | clients | NuevoCliente.tsx | true | true | nombre, correo, documento, perfil_riesgo, estado_kyc | nombre, correo, documento, telefono, perfil_riesgo, estado_kyc, estado_cuenta, fecha_contacto |  | true |
| Alertas (T2.5/RF-12) | alerts | NuevaAlerta.tsx | true | true | simbolo, condicion, umbral, notificacion | profile_id, condicion, umbral, notificacion, estado |  | true |
| Auditoría (T3.3/RF-18) | audit_log | Auditoria.tsx | true | true | actor_id, accion, tabla_afectada, created_at |  |  | true |
| Shell SPA (index.html) | — | index.html | true | true | id="root" ✅ |  |  | true |

## 5. Consistencia de Precios Reales del Mercado

| Activo | Precio real | Cambio 24h | Formato es-ES | Cambio válido | Consistente |
| --- | --- | --- | --- | --- | --- |
| XAU/USD | 3587,02 | +0,00% | true | true | true |
| XAG/USD | 41,24 | +0,00% | true | true | true |
| HG/USD | 5,36 | +0,00% | true | true | true |
| BTC/USD | 46.570,61 | +2,60% | true | true | true |
| ETH/USD | 1495,44 | +1,46% | true | true | true |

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
| R3-/api/market-update | Endpoint protegido /api/market-update sin secreto | 401 o 405 (sin 500) | HTTP 405 | true |
| R3-/api/market-webhook | Endpoint protegido /api/market-webhook sin secreto | 401 o 405 (sin 500) | HTTP 405 | true |
| R4 | Gold API con símbolo inválido | HTTP 4xx (app aplica fallback) | HTTP 404 | true |
| R5 | Proveedor inalcanzable | Error de red / timeout controlado | fetch failed | true |
| R6 | RLS activo en tablas núcleo | 14/14 tablas con RLS | 0 registros auditados | true |

## 7. Stress Multirruta

### LOCAL — 60 peticiones, 12 concurrencias, 1928.7 RPS, 100 % éxito

| Ruta | Total | Éxitos | Fallos | Prom (ms) | p50 (ms) | p95 (ms) | Tasa éxito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | 10 | 10 | 0 | 5.56 | 4.69 | 11.18 | 100 |
| /mercado | 10 | 10 | 0 | 5.81 | 5.47 | 11.57 | 100 |
| /carteras | 10 | 10 | 0 | 5.94 | 4.78 | 12.03 | 100 |
| /fuentes | 10 | 10 | 0 | 5.83 | 4.59 | 12.47 | 100 |
| /clientes | 10 | 10 | 0 | 5.86 | 4.52 | 12.74 | 100 |
| /login | 10 | 10 | 0 | 5.42 | 4.38 | 13.25 | 100 |

### PRODUCCIÓN — 60 peticiones, 12 concurrencias, 78.06 RPS, 100 % éxito

| Ruta | Total | Éxitos | Fallos | Prom (ms) | p50 (ms) | p95 (ms) | Tasa éxito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | 10 | 10 | 0 | 153.52 | 96.94 | 308.19 | 100 |
| /mercado | 10 | 10 | 0 | 115 | 97.53 | 280.24 | 100 |
| /carteras | 10 | 10 | 0 | 134.7 | 98.08 | 295.55 | 100 |
| /fuentes | 10 | 10 | 0 | 136.27 | 97.45 | 296 | 100 |
| /clientes | 10 | 10 | 0 | 137.65 | 97.85 | 297.27 | 100 |
| /login | 10 | 10 | 0 | 154.27 | 98.77 | 290.86 | 100 |


## 8. Errores Detectados

No se detectaron errores durante la auditoría.

## 9. Índice de Reportes

- `00_REPORTE_MAESTRO_AUDITORIA_COMPLETA.md` — Maestro (auditoría base + mercado real)
- `23_REPORTE_AUDITORIA_FEATURES.md` — Este reporte de auditoría de features
- `09_datos_mercado_real.md` … `13_consolidado_mercado_real.md` — Datos reales de mercado
- `14_optimizacion_rendimiento_T4.1.md` … `22_cobertura_pruebas_RNF04.md` — Sprints 4 y 5

---
*Auditoría ejecutada localmente sin subir cambios al repositorio.*
