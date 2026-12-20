# SOP · Ingesta de datos de mercado

** Versión:** 1.0.0 · **Fecha:** 2026-12-19 · **Dueño:** Piloto del Sistema
** Referencia:** `architecture/ADR-05_ingesta_datos_mercado.md`, `gemini.md` §2.3 (QuoteRequest/QuoteBatch), §4 (Invariantes I-06, I-07, I-11)

> Este SOP se actualiza **antes** que el código. Si la estrategia de ingesta cambia, editar este archivo primero.

---

## 1. Objetivo

Definir el procedimiento operativo para obtener, normalizar y almacenar cotizaciones de mercado de 14 activos, con mecanismo de respaldo y estado de conexión visible.

---

## 2. Entradas

- `architecture/ADR-05_ingesta_datos_mercado.md` (decisión de ingesta aprobada).
- `gemini.md` §2.3 (esquemas QuoteRequest y QuoteBatch).
- `gemini.md` §2.6 (contrato de entorno: claves de proveedores).
- `gemini.md` §4 (Invariantes I-06, I-07, I-11).

---

## 3. Proveedores y activos

| Proveedor | Activos | Acceso | Uso previsto |
|-----------|---------|--------|--------------|
| Binance WebSocket | BTC/USDT | Sin clave | Tick en tiempo real |
| Gold Price API | XAU, XAG, Cu, BTC, ETH | Sin clave, CORS | Metales y cobre |
| Twelve Data | Acciones, ETFs, forex, cripto, materias primas | Clave | Cotizaciones e histórico OHLC |
| Alpha Vantage | WTI, índices, fundamentales | Clave | Petróleo y datos complementarios |

---

## 4. Estrategia de ingesta

1. **UPSERT en `quotes`** por `(asset_id, timestamp)`.
2. **Fallback determinista** cuando falla el proveedor (flag `is_simulated`).
3. **`pg_cron` cada 15 min** para sincronización automática.
4. **Caché y rate limiting** en Edge Functions.
5. **Estado de conexión visible** por proveedor (RF-11).

---

## 5. Reglas de fallback

| Condición | Acción |
|-----------|--------|
| `allow_fallback=false` y proveedor falla | `status="error"`, `ok=false`, **nunca fallback** (gemini.md §2.3) |
| Proveedor responde con error | Marcar `status="error"`, no usar datos parciales sin marcar |
| Licencia comercial no vigente | `is_simulated=true`, datos de referencia, no precio vigente (I-11) |

---

## 6. Invariantes aplicables

| ID | Invariante | Aplicación en ingesta |
|----|-----------|----------------------|
| I-06 | Todo dato de mercado trae procedencia y estado | Cada cotización lleva `provider`, `status`, `fetched_at`, `is_simulated` |
| I-07 | Serie determinista es fallback explícito, nunca verdad contable | Flag `is_simulated=true` en fallback |
| I-11 | Sin licencia comercial vigente no hay datos en vivo para clientes | Modo simulación activado, aviso visible |

---

## 7. Casos extremos

| Caso | Acción |
|------|--------|
| Proveedor sin credenciales | `status="skipped"`, exit code 2 (handshake bloqueado) |
| Rate limit (Alpha Vantage `Note`/`Information`) | `status="fail"`, mensaje "rate_limit", exit code 1 |
| LAN sin internet | `URLError`/timeout → `status="fail"`, mensaje "network", exit code 2 |
| `allow_fallback=false` y fallo | `status="error"`, `ok=false`, **nunca** usar fallback silencioso |

---

## 8. Salidas

- `.tmp/test_api_result.json` con el Envelope de `gemini.md` §2.1 (generado por `tools/test_api.py`).
- Estado de conexión por proveedor visible en la UI (RF-11).
- Registro de ingesta en `audit_log` (actor, acción, tabla `quotes`, fecha).

---

## 9. Auto-templado

Cualquier fallo de este SOP se corrige aquí primero, luego en `tools/test_api.py` o en las Edge Functions, y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-19  
**Fase:** A (Arquitectura) · **Estado:** Creado bajo Nivel Verde
