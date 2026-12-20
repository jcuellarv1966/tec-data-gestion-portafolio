# SOP · Arquitectura de 4 capas y componentes del sistema

** Versión:** 1.0.0 · **Fecha:** 2026-12-19 · **Dueño:** Piloto del Sistema
** Referencia:** `architecture/ADR-02_arquitectura_capacidades.md`, `gemini.md` §4 (Invariantes), `gemini.md` §2.6 (Contrato de entorno)

> Este SOP se actualiza **antes** que el código. Si la arquitectura de capas cambia, editar este archivo primero.

---

## 1. Objetivo

Definir el procedimiento operativo de la arquitectura de 4 capas que separa fuentes de datos, lógica de negocio, base de datos y interfaz de usuario, garantizando que ninguna capa exceda su responsabilidad y que los secretos nunca lleguen al cliente.

---

## 2. Entradas

- `architecture/ADR-02_arquitectura_capacidades.md` (decisión de arquitectura aprobada).
- `gemini.md` (constitución: invariantes I-01 a I-12, contrato de entorno).
- Variables de entorno cargadas desde `.env` (nombres únicamente, sin valores versionados).

---

## 3. Arquitectura de 4 capas

```
Capa 1 (Fuentes)  →  Capa 2 (Edge Functions)  →  Capa 3 (Supabase)  →  Capa 4 (SPA React)
   Twelve Data         Deno / TypeScript          PostgreSQL +          React 19 + Vite 8
   Gold API            (lógica de negocio)         Auth + RLS +          Tailwind 4 + Lucide
   Binance WS          (oculta claves)             Realtime + Edge       + Supabase JS
   Alpha Vantage       (sin credenciales cliente)  Functions + Storage   (SPA responsive)
   Meta Graph API
```

| Capa | Responsabilidad | Tecnología | Restricción crítica |
|------|----------------|------------|---------------------|
| 1 · Fuentes | Proveedores de datos de mercado y redes sociales | APIs REST/WS | No ejecuta lógica de negocio; solo expone datos |
| 2 · Edge Functions | Lógica de negocio, oculta claves, valida payloads | Deno / TypeScript | Único lugar donde se usa `service_role` |
| 3 · Supabase | Postgres, Auth, RLS, Realtime, Storage, Edge Functions | PostgreSQL | RLS en **todas** las tablas (I-01) |
| 4 · SPA | Interfaz declarativa, consumo de API, presentación | React 19 + Vite 8 + Tailwind 4 | Nunca usa `service_role`; nunca almacena secretos |

---

## 4. Reglas de comportamiento (SOP)

1. **Separación de capas:** La Capa 4 (SPA) nunca consulta directamente a la Capa 1 (Fuentes). Todo pasa por la Capa 2 (Edge Functions).
2. **Secretos:** Las claves de proveedores se configuran como Supabase project secrets en la Capa 3. Nunca se envían al navegador (I-03).
3. **`service_role`:** Solo se usa en Edge Functions (Capa 2). Prohibido en el cliente (I-02).
4. **RLS:** Toda tabla de Supabase tiene RLS habilitado (I-01). Las políticas se definen por rol: admin, gestor, analista, cliente.
5. **Determinismo:** La Capa 2 ejecuta lógica escrita, no improvisada por LLM. El LLM solo razona, enruta y documenta.
6. **Orden de precedencia:** `gemini.md` → `task_plan.md` → `architecture/*.md` → `tools/*`.

---

## 5. Casos extremos

| Caso | Acción |
|------|--------|
| Sin credenciales de proveedor en Capa 2 | La Edge Function responde con `status="skipped"` y `exit_code=2`; nunca inventa datos |
| Cambio de arquitectura | Editar este SOP antes de tocar cualquier código (regla SOP antes que código) |
| Intento de usar `service_role` en cliente | Bloqueo inmediato; revisión de seguridad (R3) |

---

## 6. Salidas

Este SOP no genera artefactos de salida directos. Su cumplimiento se verifica mediante:
- Revisión de imports en código cliente (no debe haber `service_role`).
- Revisión de políticas RLS en `pg_policies` (Fase T).
- Pruebas de aislamiento entre roles (Sprint 3, pgTAP).

---

## 7. Auto-templado

Cualquier fallo de cumplimiento de este SOP se corrige aquí primero, luego en el código afectado, y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-19  
**Fase:** A (Arquitectura) · **Estado:** Creado bajo Nivel Verde
