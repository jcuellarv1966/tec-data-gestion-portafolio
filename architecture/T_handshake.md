# SOP · Fase T — Handshake de conectividad

** Versión:** 1.0.0 · **Fecha:** 2026-12-19 · **Dueño:** Piloto del Sistema
** Referencia:** `gemini.md` §2.1 (Envelope), §2.6 (EnvContract), §8 (formatos), `task_plan.md` §5 (Checkpoint T)

> Este SOP se actualiza **antes** que el código. Si la lógica del handshake cambia, editar este archivo primero.

---

## 1. Objetivo

Verificar que todas las tuberías externas responden **antes** de escribir lógica de negocio. No valida datos financieros; solo conectividad, credenciales y forma básica de respuesta.

---

## 2. Entradas

- `.env` en la raíz del proyecto (no puede versionarse). Variables permitidas:
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  - `TWELVE_DATA_API_KEY`, `ALPHA_VANTAGE_API_KEY`
  - `GOLD_API_KEY_OPTIONAL`
- Valores de `os.environ` tienen prioridad sobre `.env`.
- Ninguna credencial se imprime ni se guarda en el artefacto; solo `presente` y `fingerprint` (SHA-256 truncado a 8 caracteres).

---

## 3. Procedimiento

1. Cargar variables sin exponerlas.
2. Para cada servicio, ejecutar una petición mínima con `urllib.request` y `timeout=8` s:

| Servicio | Endpoint | Éxito |
|---|---|---|
| Supabase Auth | `GET {SUPABASE_URL}/auth/v1/health` | HTTP 200 |
| Twelve Data | `GET /quote?symbol=AAPL&apikey=...` | JSON con `"status": "ok"` o `"meta"`; `"error"` = fallo |
| Alpha Vantage | `GET /query?function=GLOBAL_QUOTE&symbol=IBM&apikey=...` | clave `Global Quote`; `Note`/`Information` = límite alcanzado |
| Gold API | `GET /price/XAU` | HTTP 200 con campo `price` |
| Binance | `GET /api/v3/ping` | HTTP 200 con JSON vacío |

3. Registrar por servicio: `presente`, `fingerprint`, `status`, `http_status`, `latencia_ms`, `mensaje`.
4. Escribir `.tmp/test_api_result.json` con el Envelope de `gemini.md` §2.1.
5. Imprimir resumen legible en stdout **sin secretos**.

---

## 4. Salidas

```json
{
  "schema_version": "1.0.0",
  "request_id": "string",
  "produced_at": "UTC ISO-8601",
  "source": "test_api",
  "phase": "T",
  "ok": true,
  "data": { "checks": [] },
  "errors": [],
  "warnings": [],
  "checksum_sha256": "64hex"
}
```

---

## 5. Códigos de salida

| Código | Significado |
|---|---|
| 0 | Todas las tuberías respondieron correctamente |
| 1 | Respondieron pero con payload inválido o límite de uso alcanzado |
| 2 | Credencial ausente o fallo de red/timeout — **bloquea Fase A** |
| 3 | Acción prohibida en Nivel Rojo (no usado por este SOP) |

---

## 6. Casos extremos

- **Sin `.env`:** marcar `presente=false`, `status="skipped"`, exit 2. No inventar credenciales.
- **Rate limit (Alpha Vantage `Note`/`Information`):** status `fail`, mensaje "rate_limit", exit 1.
- **LAN sin internet:** `URLError`/timeout → status `fail`, mensaje "network", exit 2.
- **Supabase sin tabla `assets`:** el health check no depende de tablas; no es fallo del handshake.
- **Clave con caracteres especiales:** no concatenar sin codificar; usar `urllib.parse.urlencode`.
- **Salida JSON:** sin emojis, claves ordenadas, `ensure_ascii=False`.

---

## 7. Regla de bloqueo

Si el exit code es distinto de 0, **no se avanza a la lógica completa**. Se documenta el fallo en `findings.md` §11 y `progress.md`, se aplica auto-templado (analizar → parchear → probar → documentar) y se reintenta. Si la causa es ausencia de credenciales o licencia, se reporta al usuario y se espera.

---

## 8. Auto-templado

Cualquier fallo de este script en Nivel Verde se corrige aquí y en `tools/test_api.py`, se vuelve a ejecutar y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.
