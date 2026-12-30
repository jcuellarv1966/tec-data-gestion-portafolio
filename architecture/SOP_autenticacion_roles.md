# SOP · Autenticación, autorización y roles

**Versión:** 1.1.0 · **Fecha:** 2026-12-29 · **Dueño:** Piloto del Sistema  
**Referencia:** `architecture/ADR-04_autenticacion_autorizacion.md`, `gemini.md` §4 (Invariantes I-02, I-03), `architecture/ADR-06_seguridad_secretos.md`

> Este SOP se actualiza **antes** que el código. Si el modelo de autenticación cambia, editar este archivo primero.

---

## 1. Objetivo

Definir el procedimiento operativo para autenticación y autorización, incluyendo roles de usuario, MFA, aislamiento entre roles y uso seguro de `service_role`.

---

## 2. Entradas

- `architecture/ADR-04_autenticacion_autorizacion.md` (decisión de autenticación aprobada).
- `gemini.md` §2.6 (contrato de entorno: variables `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- `gemini.md` §4 (Invariantes I-02, I-03).
- `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` §9 (cambios de código Sprint 9).

---

## 3. Modelo de autenticación

| Elemento | Implementación |
|----------|----------------|
| Proveedor | Supabase Auth |
| Método | Correo/contraseña con recuperación (RF-04) |
| Token | JWT con sesiones cortas |
| MFA | TOTP para roles gestor y admin (RF-23) |
| Cambio de contraseña | RF-23 |
| Logout global | RF-23 |
| Creación de usuarios (admin) | Edge Function `crear-cliente-completo` con `auth.admin.createUser` (requiere `service_role`) |
| Eliminación de usuarios (admin) | Edge Function `eliminar-cliente-completo` con `auth.admin.deleteUser` (requiere `service_role`) |

---

## 4. Matriz de roles y permisos

| Rol | Puede ver | Puede editar | Puede eliminar | MFA |
|-----|-----------|--------------|----------------|-----|
| Admin | Todo | Todo | Todo | Obligatorio |
| Gestor | Carteras, clientes, alertas, reportes | Carteras, clientes, alertas | — | Obligatorio |
| Analista | Carteras, activos, reportes | — | — | Opcional |
| Cliente | Su propia cartera, sus reportes | — | — | Opcional |
| Guest | Opciones públicas del Header | — | — | No aplica |

---

## 5. Reglas de autorización

1. **RLS en todas las tablas** (invariante I-01 de ADR-03).
2. **`service_role` solo en Edge Functions**, nunca en el cliente (invariante I-02).
3. **Aislamiento entre roles:** un cliente solo ve sus propios datos (cartera, reportes, alertas).
4. **Pruebas pgTAP** de políticas RLS en Sprint 2.
5. **Prueba de aislamiento entre roles** en Sprint 3 (pgTAP).
6. **Edge Functions son la única puerta de entrada** para operaciones que requieren `service_role` (crear/eliminar usuarios en `auth.users`).

---

## 6. Reglas de secretos

1. Ningún secreto se versiona ni se envía al navegador (invariante I-03).
2. Las claves de proveedores se configuran como Supabase project secrets.
3. El archivo `.env.example` contiene solo nombres de variables, sin valores.
4. Ningún secreto se imprime en salidas; se usa `***REDACTED***`.
5. `SUPABASE_SERVICE_ROLE_KEY` se configura como secreto de Edge Function en Supabase Dashboard, nunca en el frontend.

---

## 7. Casos extremos

| Caso | Acción |
|------|--------|
| Intento de usar `service_role` en cliente | Bloqueo inmediato; revisión de seguridad (R3) |
| Rol sin MFA en posición privilegiada | No se considera el sprint completo (ADR-04 §5) |
| Sin política RLS en tabla nueva | Migración rechazada; debe incluir RLS |
| Edge Function falla al crear/eliminar usuario | Verificar `SUPABASE_SERVICE_ROLE_KEY` configurado en Supabase Dashboard |
| CORS error en Edge Function | Verificar headers `Access-Control-Allow-Origin` en todas las respuestas |

---

## 8. Auditoría

- `audit_log` con actor, acción, tabla, registro y fecha (Sprint 3).
- Cambio de contraseña y logout global (RF-23).
- Registro de creación y eliminación de clientes vía Edge Function.

---

## 9. Auto-templado

Cualquier fallo de cumplimiento de este SOP se corrige aquí primero, luego en el código afectado, y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-29  
**Fase:** A (Arquitectura) · **Estado:** Actualizado v1.1.0 con cambios de Sprint 9
