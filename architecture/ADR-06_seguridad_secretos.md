# ADR-06 · Seguridad, secretos y cumplimiento

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se debe definir la estrategia de seguridad, manejo de secretos y cumplimiento normativo para la aplicación de gestión de activos financieros.

## 2. Decisión
Se adoptan los siguientes controles de seguridad:

| Control | Implementación | Sprint |
|---|---|---|
| Autenticación | Supabase Auth con JWT y sesiones cortas | S3 |
| MFA | TOTP para roles gestor y admin | S3 |
| Autorización | RLS + roles en profiles; `service_role` solo en Edge Functions | S2–S3 |
| Secretos | Supabase project secrets; nunca en el repositorio ni en el cliente | S2 |
| Cifrado | TLS en tránsito; cifrado en reposo administrado por Supabase | S2 |
| Auditoría | `audit_log` con actor, acción, tabla, registro y fecha | S3 |
| Rate limiting | Límites en Edge Functions y proveedores | S4 |
| Validación de entrada | Esquemas Zod en formularios y Edge Functions | S3 |
| Respaldo | Copias diarias y PITR; Storage con exportación separada | S7 |
| Respuesta a incidentes | Playbook de roles, comunicación y rollback | S7 |

## 3. Reglas de secretos
- Ningún secreto se versiona ni se envía al navegador (invariante I-03).
- `service_role` solo se usa en Edge Functions, nunca en el cliente (invariante I-02).
- Las claves de proveedores se configuran como Supabase project secrets.
- El archivo `.env.example` contiene solo nombres de variables, sin valores.
- Ningún secreto se imprime en salidas; se usa `***REDACTED***`.

## 4. Reglas de cumplimiento
- **Licencia comercial de datos:** antes de mostrar precios a clientes, debe contratarse un plan business de Twelve Data (R1). Acta pendiente en `findings.md` §12.
- **Aviso de riesgo visible:** los datos pueden tener retraso y no constituyen asesoramiento financiero (RF-22).
- **Dinero con decimales:** `Decimal`/centavos; prohibido `float` (invariante I-04).
- **Timestamps UTC ISO-8601** (invariante I-05).
- **Accesibilidad WCAG 2.2 AA** (invariante de la interfaz).

## 5. Consecuencias
- El go-live está bloqueado hasta que se tenga la licencia comercial de datos vigente (R1).
- El pentest OWASP ZAP se ejecuta en Sprint 7; debe haber 0 hallazgos de severidad alta.
- La prueba de carga k6 con 500 usuarios concurrentes se ejecuta en Sprint 7.

## 6. Relación con otros ADR
- ADR-02: las Edge Functions usan `service_role` de forma segura.
- ADR-03: las políticas RLS implementan la autorización a nivel de fila.
- ADR-04: los roles de autenticación se integran con RLS.

## 7. Nota de extensión `S8_EXT3` — Secretos de servidor y exposición de claves `VITE_` (27/12/2026 · `T8.25`, `T8.30`)

| Variable | Entorno / ámbito | Uso y control |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | **Solo servidor** (Vercel Functions / `historyCacheServer.ts`) | Escritura en `market_history_cache` mediante upsert `merge-duplicates`; RLS permite `SELECT` público (`anon`/`authenticated`). **Nunca** con prefijo `VITE_`, nunca en el bundle ni en el repositorio; si falta, la caché degrada silenciosamente (ADR-05 §7) |
| `ALPHA_VANTAGE_API_KEY` | **Secret en Preview** vs. **Config en Production** | Añadida a `app/.env` y replicada a Preview como Secret en `T8.30`; no imprimir su valor, rotar según `progress.md` §5 |

**Variables replicadas a Preview desde `app/.env` (`T8.30`, 6):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FINNHUB_API_KEY`, `VITE_TWELVE_DATA_API_KEY`, `VITE_ALPHA_VANTAGE_API_KEY` y `ALPHA_VANTAGE_API_KEY` (Secret).

**Riesgo y mitigación parcial:** las claves `VITE_FINNHUB_API_KEY` y `VITE_TWELVE_DATA_API_KEY` llevan prefijo `VITE_` y por tanto **se embeben en el bundle de cliente**, accesibles para cualquier visitante (invariante I-03 §3 no cumplido para estas dos claves). La caché compartida de históricos (TTL 6 h) y los circuit breakers mitigan el consumo indebido de cuota, pero **no eliminan la exposición**: queda pendiente migrar estas consultas a proxies server-side y rotar las claves expuestas (`progress.md` §5), además de conservar el bloqueo RNF-11 (contrato/factura Twelve Data).

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19 (nota `S8_EXT3`: 2026-12-27)  
**Checkpoint:** Gate E (Sprint 0) — Cerrado