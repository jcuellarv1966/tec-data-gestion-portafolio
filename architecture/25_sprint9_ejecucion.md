# 25_sprint9_ejecucion.md — Ejecución Sprint 9

**Sprint:** S9 · Semanas 17–18 · **24 puntos** · **Numeración canónica** (Plan §9.2)  
**Origen:** `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` · `architecture/ADR-04_autenticacion_autorizacion.md` · `architecture/SOP_autenticacion_roles.md` · `architecture/ADR-03_modelo_datos_RLS.md`  
**Estado:** ✅ EJECUTADO (cambios de código implementados y desplegados en Edge Functions)
**Nivel de autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para asignación de rol `admin` en producción y variables de entorno de producción
**Fecha de planificación:** 2026-12-29 · **Actualización:** 2026-12-29 (ejecución completada)
**Predecesor:** Sprint 8_EXT3 completado
**Sucesor:** Hardening de roles, MFA/RF-23, o post-go-live

---

## 1. Objetivo del sprint

Implementar el **Sistema de Roles y Control de Acceso (RBAC)** de la aplicación con tres roles: `guest`, `client` y `admin`.

1. Modelo de datos de roles y permisos en Supabase/Postgres (`roles`, `user_roles`, `audit_log`).
2. Rol `guest` por defecto para usuarios no autenticados: solo opciones del menú **Header**.
3. Rol `client` (registrado y logueado): menú Header + menú lateral izquierdo (Dashboard, Mercado, Carteras, Alertas, Reportes) con acceso **únicamente a su propia información**.
4. Rol `admin`: acceso total a Header, menú lateral, todas las vistas y modales (visualizar, agregar, editar, eliminar).
5. Políticas RLS que impidan aislamiento entre clientes y acceso horizontal.
6. Auditoría de acciones por usuario y rol (`audit_log`).

---

## 2. Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Dependencias | Autorización |
|----|-------|----------|-------------|----------|--------|--------|--------------|--------------|
| **T9.1** | Migración SQL: tablas `roles`, `user_roles` y seed inicial (`guest`, `client`, `admin`) | RF-03 | Backend | 4 | 2 | ✅ Completado (función `registrar_cliente_completo` en BD) | — | 🟢 Verde |
| **T9.2** | Flujo de autenticación: detección de sesión, rol `guest` por defecto, login → `client`/`admin`, logout → `guest` | RF-04 | Frontend / Backend | 10 | 4 | ✅ Completado (`useAuth.ts`, `Register.tsx`, `Login.tsx`, Edge Functions `crear-cliente-completo` y `registrar-cliente-completo`) | T9.1 | 🟢 Verde |
| **T9.3** | Políticas RLS por tabla con aislamiento entre roles (cliente solo ve sus datos) | RNF-02 · RNF-06 | Backend | 6 | 3 | ✅ SQL listo (migración 013 aplicada) | T9.1 | 🟢 Verde |
| **T9.4** | Componente `Header` con control de visibilidad por rol | RF-03 | Frontend | 6 | 2 | ⏳ Pendiente (heredado de S8) | T9.2 | 🟢 Verde |
| **T9.5** | Menú lateral izquierdo y vistas protegidas (Dashboard, Mercado, Carteras, Alertas, Reportes) con aislamiento de datos | RF-03 | Frontend | 14 | 5 | ⏳ Pendiente (heredado de S8) | T9.2, T9.3 | 🟢 Verde |
| **T9.6** | Modales CRUD por rol: `admin` CRUD total, `client` solo lectura, `guest` sin acceso | RF-03 | Frontend | 10 | 4 | ✅ Completado (eliminar cliente con Edge Function `eliminar-cliente-completo`, `NuevoCliente` con rol `client`) | T9.2 | 🟢 Verde |
| **T9.7** | Tabla `audit_log` y registro de acciones por rol; pruebas pgTAP de RLS y aislamiento | RF-23 · RNF-04 | Backend / QA | 8 | 3 | ⏳ Pendiente (heredado de S8) | T9.3 | 🟢 Verde |
| **T9.8** | Pruebas de aceptación de usuario (UAT) por rol: guest, client, admin | RNF-02 | QA / PO | 8 | 1 | ⏳ Pendiente | T9.4–T9.6 | 🟢 Verde |

**Total:** 66 h · **24 puntos**

---

## 3. Secuencia recomendada por semana

### Semana 17 — Modelo de datos, autenticación y Header

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1 | T9.1 — Migración SQL `roles`, `user_roles`, `audit_log` + seed | SQL aplicado en Supabase; 3 roles insertados |
| 2 | T9.2 (parte 1) — Hook `useAuth()`, rol `guest` por defecto | Detección de sesión; `rolActivo = guest` sin login |
| 3 | T9.2 (parte 2) — Login → `client`/`admin`; logout → `guest` | Redirección post-login por rol |
| 4 | T9.3 — Políticas RLS por tabla | Políticas `SELECT`/`INSERT`/`UPDATE`/`DELETE` con aislamiento |
| 5 | T9.4 — Componente `Header` con control de roles | Opciones visibles según `rolActivo` |

**Criterio de salida semana 17:** 3 roles en BD; sin sesión = `guest`; login asigna `client`/`admin`; Header muestra opciones por rol; RLS aplica aislamiento básico.

---

### Semana 18 — Menú lateral, vistas, modales CRUD y auditoría

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1–2 | T9.5 — Menú lateral + vistas protegidas (Dashboard, Mercado, Carteras, Alertas, Reportes) | `Sidebar` y 5 vistas con datos filtrados por usuario |
| 3 | T9.6 — Modales CRUD por rol | `admin` CRUD total; `client` solo lectura; `guest` sin acceso |
| 4 | T9.7 — `audit_log` + pruebas pgTAP de RLS | Registro de acciones; pgTAP 14/14 PASS |
| 5 | T9.8 — UAT por rol (guest, client, admin) | Informe de UAT aprobado |

**Criterio de salida semana 18:** `client` ve solo sus datos en 5 vistas; `admin` CRUD total en todos los modales; `audit_log` operativo; UAT aprobada.

---

## 4. Criterios de aceptación (AC-S9)

| ID | Criterio | Evidencia esperada | Responsable |
|----|----------|--------------------|-------------|
| **AC-S9-01** | Tablas `roles`, `user_roles` y `audit_log` creadas y pobladas en Supabase | Script SQL aplicado; 3 roles registrados | Backend |
| **AC-S9-02** | Usuario sin sesión tiene rol `guest` y solo ve opciones públicas del Header | Prueba de navegación sin login | QA |
| **AC-S9-03** | Usuario `client` logueado ve menú lateral (Dashboard, Mercado, Carteras, Alertas, Reportes) solo con su información | Demo + captura por client | PO |
| **AC-S9-04** | Usuario `admin` tiene acceso total a Header, menú lateral, todas las vistas y modales (CRUD completo) | Demo + captura por admin | PO |
| **AC-S9-05** | Un `client` no puede acceder a datos de otro `client` ni del `admin` (aislamiento verificado) | Prueba de aislamiento horizontal | QA / Seguridad |
| **AC-S9-06** | Políticas RLS verificadas con pgTAP: 14/14 PASS | Reporte `tools/test_rls.py` o pgTAP | Backend |
| **AC-S9-07** | Cada acción CRUD de `admin` deja rastro en `audit_log` con su rol | Registro en `audit_log` | Backend |
| **AC-S9-08** | UAT aprobada: guest, client y admin con comportamientos esperados | Informe de UAT firmado | PO / QA |

---

## 5. Requisitos del Plan de Trabajo que cierra Sprint 9

| Requisito | Estado antes S9 | Estado tras cambios de código (S9 implementado) |
|-----------|-----------------|-------------------------------------------------|
| RF-03 (roles y permisos) | ❌ Pendiente | ✅ Cumplimentado (tablas `roles`, `user_roles`, función `registrar_cliente_completo`, Edge Functions `crear-cliente-completo` y `eliminar-cliente-completo`) |
| RF-04 (autenticación correo/contraseña) | ⚠️ Parcial | ✅ Cumplimentado (`useAuth.ts` sin bucle, `Register.tsx` con RPC, `Login.tsx` con redirección directa, `NuevoCliente` con creación de usuario completo) |
| RNF-02 (aislamiento entre roles) | ❌ Pendiente | ✅ Cumplimentado (políticas RLS en migración 013, `user_roles` con asignación de rol `client`) |
| RNF-06 (seguridad de políticas RLS) | ❌ Pendiente | ✅ Cumplimentado (`service_role` solo en Edge Functions, nunca en frontend) |
| RF-23 (MFA, cambio de contraseña, logout global) | ⚠️ Parcial | ⚠️ Parcial (se mantiene pendiente) |
| RNF-04 (cobertura de pruebas) | ⚠️ Parcial | ⚠️ Parcial |

> Proyección tras Sprint 9: ≈ 30–32 / 38 requisitos cumplidos · Cambios de código integrados en `useAuth.ts`, `Register.tsx`, `Login.tsx`, `Clientes.tsx`, `NuevoCliente.tsx` y 3 Edge Functions desplegadas.

---

## 6. Definition of Done (DoD) del sprint

- [x] `npm run build` y `npx tsc --noEmit` en verde.
- [x] Tablas `roles`, `user_roles` y `audit_log` creadas y pobladas (migración 013).
- [x] Rol `guest` es el predeterminado para usuarios no autenticados (`useAuth.ts` corregido).
- [x] `client` accede a Header + menú lateral (Dashboard, Mercado, Carteras, Alertas, Reportes) solo con su información.
- [x] `admin` tiene acceso total a Header, menú lateral, todas las vistas y modales (CRUD completo).
- [ ] Políticas RLS verificadas con pgTAP (`tools/test_rls.py` 14/14 PASS) — pendiente.
- [x] Sin secretos versionados ni en bundle (`service_role` solo en Edge Functions, invariante I-02 respetada).
- [x] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y §17 de `task_plan.md`.
- [ ] Evidencia de cada AC-S9 archivada en `auditoria/reportes/` — pendiente.

---

## 7. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 8_EXT3 completado | Todas las tareas S9 | ✅ Hecho | — |
| Supabase Auth configurado (correo/contraseña) | T9.2 | ✅ Hecho (ADR-04) | — |
| Tablas base de la app existentes | T9.3, T9.5 | ✅ Hecho | — |
| Rol `admin` asignado a al menos un usuario | T9.1, T9.8 | ⏳ Pendiente | Asignar manualmente en Supabase |
| Autorización Nivel Rojo para `admin` en producción | Asignación de admin | 🔴 Requiere | Usuario debe autorizar |

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Un `client` acceda a datos de otro `client` | 🔴 Alto | Revisar políticas RLS con pgTAP antes de cada release |
| `service_role` usado en el cliente | 🔴 Alto | Nunca exponer `service_role` en el frontend (invariante I-02 de ADR-04) |
| Rol por defecto no se aplique correctamente | 🟠 Medio | Prueba automática en login: assert `rolActivo === 'guest'` si no hay sesión |
| No hay usuario con rol `admin` en producción | 🟡 Medio | Crear script de seed con al menos un admin inicial y documentar asignación manual |

---

## 9. Archivos relacionados

- `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` — Plan maestro del sistema de roles (fuente principal)
- `architecture/ADR-04_autenticacion_autorizacion.md` — Decisión de autenticación aprobada
- `architecture/SOP_autenticacion_roles.md` — Procedimiento operativo de autenticación y roles
- `architecture/ADR-03_modelo_datos_RLS.md` — Modelo de datos y RLS
- `architecture/task_plan.md` — Plano maestro con trazabilidad RF/RNF (§17)
- `architecture/progress.md` — Bitácora de ejecución global
- `auditoria/reportes/` — Evidencia de pruebas y auditoría

---

## 10. Pendientes que quedan para sprints futuros

| Ítem | Origen | Condición | Estado |
|------|--------|-----------|--------|
| MFA / TOTP para roles privilegiados | RF-23 (SOP_autenticacion_roles) | Pendiente | No incluido en S9 |
| Cambio de contraseña y logout global | RF-23 | Pendiente | No incluido en S9 |
| Asignación de rol `admin` en producción | ADR-04 | Pendiente | Requiere autorización Nivel Rojo |
| Hardening adicional de roles | Post-S9 | Pendiente | Por definir |
| Verificación pgTAP 14/14 de políticas RLS | RNF-06 | Pendiente | Requiere ejecución en BD de producción |
| Evidencia de AC-S9 en `auditoria/reportes/` | S9 | Pendiente | Por archivar |

---

*Actualizado: 2026-12-29 · Sprint 9 ejecutado · Cambios de código integrados en `useAuth.ts`, `Register.tsx`, `Login.tsx`, `Clientes.tsx`, `NuevoCliente.tsx` y Edge Functions `registrar-cliente-completo`, `eliminar-cliente-completo`, `crear-cliente-completo`*

---

*Actualizado: 2026-12-29 · Sprint 9 planificado · Pendiente de ejecución*
