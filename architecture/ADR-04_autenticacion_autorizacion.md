# ADR-04 · Autenticación, autorización y roles

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se debe definir el modelo de autenticación y autorización para la aplicación, incluyendo roles de usuario, MFA y aislamiento entre roles.

## 2. Decisión
Se adopta **Supabase Auth** como proveedor de autenticación con las siguientes características:

- **Método:** correo/contraseña con recuperación (RF-04).
- **Token:** JWT con sesiones cortas.
- **MFA:** TOTP para roles gestor y admin (RF-23).
- **Cambio de contraseña y logout global:** RF-23.
- **Roles:** admin, gestor, analista, cliente (RF-05).
- **Autorización:** RLS en todas las tablas; `service_role` solo en Edge Functions.

## 3. Matriz de roles y permisos

| Rol | Puede ver | Puede editar | Puede eliminar | MFA |
|---|---|---|---|---|
| Admin | Todo | Todo | Todo | Obligatorio |
| Gestor | Carteras, clientes, alertas, reportes | Carteras, clientes, alertas | — | Obligatorio |
| Analista | Carteras, activos, reportes | — | — | Opcional |
| Cliente | Su propia cartera, sus reportes | — | — | Opcional |

## 4. Auditoría
- `audit_log` con actor, acción, tabla, registro y fecha (Sprint 3).
- Prueba de aislamiento entre roles en Sprint 3 (pgTAP).
- Cambio de contraseña y logout global (RF-23).

## 5. Consecuencias
- Las políticas RLS deben probarse con pgTAP antes de considerar el sprint completo.
- El aislamiento entre roles es un requisito crítico de seguridad (R3).
- Sin MFA en roles privilegiados, no se considera el sprint completo.

## 6. Relación con otros ADR
- ADR-03: las políticas RLS se definen sobre las tablas de este modelo.
- ADR-05: las Edge Functions usan `service_role` para operaciones sensibles.

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19  
**Checkpoint:** Gate E (Sprint 0) — Cerrado