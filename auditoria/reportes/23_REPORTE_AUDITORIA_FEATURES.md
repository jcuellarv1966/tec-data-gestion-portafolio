# 🔍 AUDITORÍA DE FEATURES — TEC DATA (Post Sprint 5)

**Fecha:** 31/12/2026, 2:56:26 p. m. · **UTC:** 2026-12-31T19:56:26.044Z
**Entornos:** Local (Vite dev) y Producción (Vercel) · **Features auditadas:** 29
**Datos reales de mercado:** Gold API y Binance (5 activos consultados en vivo)

## 1. Resumen Ejecutivo

| Dimensión | Resultado | Estado |
|---|---|---|
| Disponibilidad Local | 0 / 29 features | ❌ |
| Disponibilidad Producción | 29 / 29 features | ✅ |
| Consistencia SQL ↔ Frontend | 5 / 7 contratos | ❌ |
| Consistencia precios reales | 5 / 5 activos | ✅ |
| Resiliencia | 10 / 12 pruebas | ❌ |
| Stress multirruta Local | 0 % (2311.13 RPS) | ❌ |
| Stress multirruta Producción | 100 % (79.23 RPS) | ✅ |
| Errores detectados | 32 | ⚠️ |

### Veredicto

⚠️ **REQUIERE ATENCIÓN — Revisar secciones detalladas.**

## 2. Datos Reales del Mercado Utilizados

| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Latencia (ms) | Timestamp UTC |
| --- | --- | --- | --- | --- | --- | --- |
| XAU/USD | XAU/USD | 3575,56 | +0,00% | Gold API | 566.166792 | 2026-12-31T19:56:06.697Z |
| XAG/USD | XAG/USD | 42,37 | +0,00% | Gold API | 566.760041 | 2026-12-31T19:56:07.265Z |
| HG/USD | HG/USD | 5,41 | +0,00% | Gold API | 179.339541 | 2026-12-31T19:56:07.445Z |
| BTC/USD | BTC/USD | 49.360,18 | +1,99% | Binance | 334.168125 | 2026-12-31T19:56:07.781Z |
| ETH/USD | ETH/USD | 1591,30 | +2,01% | Binance | 268.569542 | 2026-12-31T19:56:08.052Z |

## 3. Disponibilidad por Feature

| ID | Feature | Ruta | Módulo | Crítica | Local | Prod | Tiempo Local (ms) | Tiempo Prod (ms) |
|----|---------|------|--------|---------|-------|------|-------------------|------------------|
| F01 | Dashboard y cotizaciones | `/` | S1 | Sí | ERROR | 200 | 14.2 | 1049.1 |
| F02 | Panel de mercado y filtros | `/mercado` | S1 | Sí | ERROR | 200 | 0.59 | 1587.8 |
| F03 | Detalle de activo y gráfico | `/mercado/AAPL` | S1/S6 | Sí | ERROR | 200 | 0.38 | 93.97 |
| F04 | Detalle activo con slash | `/mercado/BTC/USD` | S1 | Sí | ERROR | 200 | 0.46 | 95.72 |
| F05 | Login (Supabase Auth) | `/login` | S5 | Sí | ERROR | 200 | 0.39 | 100.63 |
| F06 | Verificación MFA | `/login/verify` | S3 | Sí | ERROR | 200 | 0.25 | 114.12 |
| F07 | Recuperar contraseña | `/login/recover` | S5 | Sí | ERROR | 200 | 0.21 | 101.97 |
| F08 | Carteras y valoración real | `/carteras` | S5 | Sí | ERROR | 200 | 0.26 | 108.99 |
| F09 | Alta de cartera (benchmark/horizonte) | `/carteras/nueva` | S5 | Sí | ERROR | 200 | 0.81 | 414.13 |
| F10 | Detalle de cartera | `/carteras/1` | S2 | No | ERROR | 200 | 0.43 | 113.35 |
| F11 | Nuevo movimiento | `/carteras/1/nuevo-movimiento` | S2 | Sí | ERROR | 200 | 0.2 | 104.75 |
| F12 | Clientes y KYC | `/clientes` | S5 | Sí | ERROR | 200 | 0.16 | 97 |
| F13 | Alta de cliente KYC | `/clientes/nuevo` | S5 | Sí | ERROR | 200 | 0.19 | 166.73 |
| F14 | Alertas | `/alertas` | S6 | No | ERROR | 200 | 0.17 | 96.85 |
| F15 | Nueva alerta | `/alertas/nueva` | S6 | No | ERROR | 200 | 0.14 | 92.06 |
| F16 | Reportes PDF/CSV | `/reportes` | S6 | No | ERROR | 200 | 0.14 | 103.3 |
| F17 | Vista previa reporte | `/reportes/1/preview` | S6 | No | ERROR | 200 | 0.13 | 94.79 |
| F18 | Auditoría e integraciones | `/auditoria` | S3 | Sí | ERROR | 200 | 0.13 | 105.5 |
| F19 | Preferencias y cambio de clave | `/ajustes` | S5 | Sí | ERROR | 200 | 0.12 | 109.31 |
| F20 | Modo oscuro | `/ajustes/tema` | S2 | No | ERROR | 200 | 0.12 | 104.95 |
| F21 | Estado de fuentes (latencia real) | `/fuentes` | S5 | Sí | ERROR | 200 | 0.12 | 135.78 |
| F22 | Salud Supabase | `/salud-supabase` | S2 | No | ERROR | 200 | 0.47 | 96.01 |
| F23 | Aviso de riesgo | `/aviso-riesgo` | S7 | Sí | ERROR | 200 | 0.22 | 99.58 |
| F24 | Búsqueda global | `/busqueda` | S7 | No | ERROR | 200 | 0.17 | 100.05 |
| F25 | CRM Leads | `/leads` | S6 | No | ERROR | 200 | 0.17 | 93.38 |
| F26 | Publicaciones | `/publicaciones` | S6 | No | ERROR | 200 | 0.17 | 95.17 |
| F27 | Panel móvil | `/movil` | S2 | No | ERROR | 200 | 0.14 | 92.5 |
| F28 | Clientes móvil | `/movil/clientes` | S2 | No | ERROR | 200 | 0.13 | 95.79 |
| F29 | Ruta inexistente (404 SPA) | `/ruta-inexistente-xyz` | Resiliencia | No | ERROR | 200 | 0.11 | 92.72 |

## 4. Consistencia de Contratos SQL ↔ Frontend

| Feature | Tabla | Archivo | Tabla SQL | RLS | Campos esperados (FE / SQL) | Columnas en INSERT | Columnas inexistentes en SQL | Consistente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Alta de cartera (T5.3) | portfolios | NuevaCartera.tsx | true | true | nombre, account_id, objetivo, benchmark, horizonte | account_id, nombre, valor_actual, efectivo_disponible, capital_inicial, rentabilidad, objetivo, objetivo_pct | efectivo_disponible, capital_inicial | false |
| Valoración real (T5.4) | holdings | Carteras.tsx | true | true | cantidad, precio_medio, precio_ultimo |  |  | true |
| Movimientos (T2.3) | transactions | NuevoMovimiento.tsx | true | true | tipo, cantidad, precio, valor | portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha |  | true |
| Alta cliente KYC (T5.5) | clients | NuevoCliente.tsx | true | true | nombre, correo, documento, perfil_riesgo, estado_kyc |  |  | true |
| Alertas (T2.5/RF-12) | alerts | NuevaAlerta.tsx | true | true | simbolo, condicion, umbral, notificacion | profile_id, condicion, umbral, notificacion, estado |  | true |
| Auditoría (T3.3/RF-18) | audit_log | Auditoria.tsx | true | true | actor_id, accion, tabla_afectada, created_at |  |  | true |
| Shell SPA (index.html) | — | index.html | true | true | ❌ |  |  | false |

### 🚨 Hallazgo Crítico: Inserciones con esquema desalineado

Se detectaron componentes que construyen objetos `insert()` con columnas **inexistentes** en las tablas SQL reales. Ambos capturan el error con `console.warn("... modo simulación activo")` y muestran **éxito al usuario**, por lo que los registros **no se persisten** en Supabase y se pierde la trazabilidad (AFECTA RF-08 y RF-12).

- **Alta de cartera (T5.3)** (`NuevaCartera.tsx` → `portfolios`): columnas enviadas `account_id, nombre, valor_actual, efectivo_disponible, capital_inicial, rentabilidad, objetivo, objetivo_pct`; columnas inexistentes en SQL: **`efectivo_disponible, capital_inicial`**.

**Corrección recomendada:** ajustar los objetos `insert()` a las columnas reales del esquema:
- `transactions`: `portfolio_id` (UUID), `asset_id` (UUID), `tipo` (`compra|venta|dividendo|comision`), `cantidad`, `precio`, `valor`, `estado`, `fecha`. **No usar** `asset_symbol`, `type`, `quantity`, `price`, `fee`, `total_amount`, `status`, `created_at` ni `parseInt(id)` para el UUID.
- `alerts`: `profile_id` (UUID, NOT NULL), `simbolo`, `condicion` (`precio >|precio <|variacion_24h >|volatilidad >`), `umbral`, `estado`, `notificacion`, `disparo_en`. **No usar** `asset_symbol`, `condition`, `threshold`, `channel`, `frequency`, `start_date`, `end_date`, `status`, `created_at`.
- Propagar el error de Supabase a la UI (`role="alert"`) en lugar de silenciarlo y simular éxito.

## 5. Consistencia de Precios Reales del Mercado

| Activo | Precio real | Cambio 24h | Formato es-ES | Cambio válido | Consistente |
| --- | --- | --- | --- | --- | --- |
| XAU/USD | 3575,56 | +0,00% | true | true | true |
| XAG/USD | 42,37 | +0,00% | true | true | true |
| HG/USD | 5,41 | +0,00% | true | true | true |
| BTC/USD | 49.360,18 | +1,99% | true | true | true |
| ETH/USD | 1591,30 | +2,01% | true | true | true |

## 6. Pruebas de Resiliencia

| ID | Prueba | Esperado | Obtenido | Resultado |
| --- | --- | --- | --- | --- |
| R1 | Fallback + caché + rate limiting en useLiveMarketData | Degradación graceful sin bloquear UI | fallbackMock, CACHE_TTL_MS y RATE_LIMITS presentes | true |
| R2-Login.tsx | Manejo de errores en Login.tsx | try/catch + signInWithPassword | try=true, signInWithPassword=false | false |
| R2-RecuperarContrasena.tsx | Manejo de errores en RecuperarContrasena.tsx | try/catch + resetPasswordForEmail | try=true, resetPasswordForEmail=true | true |
| R2-NuevaCartera.tsx | Manejo de errores en NuevaCartera.tsx | try/catch + insert | try=true, insert=true | true |
| R2-NuevoCliente.tsx | Manejo de errores en NuevoCliente.tsx | try/catch + insert | try=true, insert=false | false |
| R2-Preferencias.tsx | Manejo de errores en Preferencias.tsx | try/catch + updateUser | try=true, updateUser=true | true |
| R2-EstadoFuentes.tsx | Manejo de errores en EstadoFuentes.tsx | try/catch + AbortSignal.timeout | try=true, AbortSignal.timeout=true | true |
| R3-/api/market-update | Endpoint protegido /api/market-update sin secreto | 401 o 405 (sin 500) | HTTP 401 | true |
| R3-/api/market-webhook | Endpoint protegido /api/market-webhook sin secreto | 401 o 405 (sin 500) | HTTP 401 | true |
| R4 | Gold API con símbolo inválido | HTTP 4xx (app aplica fallback) | HTTP 404 | true |
| R5 | Proveedor inalcanzable | Error de red / timeout controlado | fetch failed | true |
| R6 | RLS activo en tablas núcleo | 14/14 tablas con RLS | 0 registros auditados | true |

## 7. Stress Multirruta

### LOCAL — 60 peticiones, 12 concurrencias, 2311.13 RPS, 0 % éxito

| Ruta | Total | Éxitos | Fallos | Prom (ms) | p50 (ms) | p95 (ms) | Tasa éxito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /mercado | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /carteras | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /fuentes | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /clientes | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| /login | 10 | 0 | 10 | 0 | 0 | 0 | 0 |

### PRODUCCIÓN — 60 peticiones, 12 concurrencias, 79.23 RPS, 100 % éxito

| Ruta | Total | Éxitos | Fallos | Prom (ms) | p50 (ms) | p95 (ms) | Tasa éxito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | 10 | 10 | 0 | 140.13 | 102.5 | 292.27 | 100 |
| /mercado | 10 | 10 | 0 | 122.28 | 99.06 | 289.8 | 100 |
| /carteras | 10 | 10 | 0 | 139.43 | 98.88 | 310.56 | 100 |
| /fuentes | 10 | 10 | 0 | 138.38 | 99.24 | 308.85 | 100 |
| /clientes | 10 | 10 | 0 | 160.87 | 98 | 330.27 | 100 |
| /login | 10 | 10 | 0 | 138.34 | 96.17 | 313.88 | 100 |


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
| contrato |  |  |  | portfolios | Columnas inexistentes en SQL: efectivo_disponible, capital_inicial |
| resiliencia |  |  | R2-Login.tsx |  | try=true, signInWithPassword=false |
| resiliencia |  |  | R2-NuevoCliente.tsx |  | try=true, insert=false |

## 9. Índice de Reportes

- `00_REPORTE_MAESTRO_AUDITORIA_COMPLETA.md` — Maestro (auditoría base + mercado real)
- `23_REPORTE_AUDITORIA_FEATURES.md` — Este reporte de auditoría de features
- `09_datos_mercado_real.md` … `13_consolidado_mercado_real.md` — Datos reales de mercado
- `14_optimizacion_rendimiento_T4.1.md` … `22_cobertura_pruebas_RNF04.md` — Sprints 4 y 5

---
*Auditoría ejecutada localmente sin subir cambios al repositorio.*
