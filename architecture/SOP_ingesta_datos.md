# SOP · Ingesta de datos de mercado

** Versión:** 1.1.0 · **Fecha:** 2026-12-19 · **Actualizado:** 2026-12-27 (`S8_EXT3`) · **Dueño:** Piloto del Sistema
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

## 10. Caché compartida de históricos y circuit breakers (`S8_EXT3`, 27/12/2026)

**Referencia:** `architecture/ADR-05_ingesta_datos_mercado.md` §7, `tools/010_market_history_cache.sql`, `app/src/lib/historyCacheServer.ts`.

| Elemento | Configuración operativa |
|----------|-------------------------|
| Tabla | `market_history_cache` en Supabase: clave `provider\|símbolo\|rango`, payload `jsonb`, **TTL 6 h** |
| RLS | `SELECT` público (`anon`/`authenticated`); escritura **solo** con `SUPABASE_SERVICE_ROLE_KEY` (upsert `merge-duplicates`), nunca con `VITE_` (ADR-06 §7) |
| Consumidores | `/api/alpha-history`, `/api/twelve-history`, `/api/nasdaq-history`, `/api/finnhub-history` leen caché antes de llamar al proveedor y guardan el payload tras respuesta válida |
| Degradación | Si falta la tabla o `SUPABASE_SERVICE_ROLE_KEY`, la caché se omite **silenciosamente** y el proxy consulta el proveedor directamente |

### 10.1 Procedimiento de activación y verificación

1. Ejecutar `tools/010_market_history_cache.sql` en Supabase (crea tabla e índice, configura RLS de lectura pública y escritura restringida). **Pendiente.**
2. Configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel (solo entorno servidor; no prefijar con `VITE_`). **Pendiente.**
3. Verificar endpoints históricos con `curl` / smoke test:
   - `GET /api/alpha-history/USO?range=1M` → `200` real.
   - `GET /api/nasdaq-history/SPY?range=1M` → `200` real en Preview.
   - `GET /api/twelve-history/USO?range=1M` → `429` si la cuota diaria (800 créditos/día) está agotada; confirmar que una respuesta válida queda en caché 6 h para el mismo `provider\|símbolo\|rango`.
   - `GET /api/finnhub-history/AAPL?range=1M` → hoy `503 unavailable` mientras el plan Finnhub no habilite `/stock/candle`.
4. Confirmar los circuit breakers en cliente (`useHistoricalData.ts`): `finnhubBlockedUntil` y `nasdaqBlockedUntil` bloquean 5 min tras `502`/`503`; `histFailAt` ampliado de 15 s a 60 s; el botón **«Limpiar caché»** (`limpiarCacheHistoricos()`) reinicia ambos breakers.
5. Registrar resultado y errores acotados (objetivo verificado: primera carga de `/mercado` de ~20+ errores a 8, con `/mercado` 14/14 `(Live)`).

### 10.2 Casos extremos añadidos

| Caso | Acción |
|------|--------|
| Plan Finnhub sin `/stock/candle` (`403 You don't have access to this resource`) | `/api/finnhub-history` responde `503 unavailable` (cortocircuito, sin velas); no reintentar hasta mejorar el plan |
| `502`/`503` de Nasdaq o Finnhub | `nasdaqBlockedUntil` / `finnhubBlockedUntil` 5 min y cascada al siguiente proveedor |
| Tabla `market_history_cache` o `SUPABASE_SERVICE_ROLE_KEY` ausentes | Degradación silenciosa: consulta directa al proveedor, sin error en la UI |
| Cuota agotada (`429` Twelve Data, `Note`/`Information` Alpha Vantage) | `status="fail"` / "rate_limit"; servir payload de caché si está dentro de los 6 h |

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-19 (revisión `S8_EXT3`: 2026-12-27)  
**Fase:** A (Arquitectura) · **Estado:** Creado bajo Nivel Verde
