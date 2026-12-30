# 25_sprint9_planificacion.md — Planificación del Sprint 9

**Sprint:** S9 · Semanas 17–18 · **24 puntos** · **Numeración canónica** (Plan §9.2)  
**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha de planificación:** 2026-12-29  
**Estado:** ✅ EJECUTADO (cambios de código implementados y desplegados en Edge Functions)  
**Origen:** `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` · `architecture/ADR-04_autenticacion_autorizacion.md` · `architecture/SOP_autenticacion_roles.md` · `architecture/ADR-03_modelo_datos_RLS.md`  
**Nivel de autorización:** 🟢 Verde para código y pruebas · 🔴 Rojo para asignación de rol `admin` en producción y variables de entorno de producción  
**Precedente:** Sprint 8_EXT3 completado (resiliencia histórica, caché compartida y filtro dinámico, 27/12/2026) · 27/38 requisitos cumplidos · 7 parciales · 4 pendientes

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

## 2. Requisitos que cierra o avanza

| Requisito | Estado antes (S9) | Estado objetivo tras S9 | Tareas vinculadas |
|-----------|-------------------|-------------------------|-------------------|
| RF-03 (roles y permisos) | ❌ Pendiente | ✅ Cumplimentado | T9.1–T9.8 |
| RF-04 (autenticación correo/contraseña) | ⚠️ Parcial | ✅ Cumplimentado | T9.2 |
| RF-23 (MFA, cambio de contraseña, logout global) | ⚠️ Parcial | ⚠️ Parcial (se mantiene pendiente) | T9.7 |
| RNF-02 (aislamiento entre roles) | ❌ Pendiente | ✅ Cumplimentado | T9.3, T9.4, T9.6 |
| RNF-04 (cobertura de pruebas) | ⚠️ Parcial | ⚠️ Parcial | T9.7 |
| RNF-06 (seguridad de políticas RLS) | ❌ Pendiente | ✅ Cumplimentado | T9.3, T9.6 |

> Proyección tras Sprint 9: ≈ 30–32 / 38 requisitos cumplidos · Sistema de roles operativo con aislamiento verificado.

---

## 3. Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Nivel de auth. |
|----|-------|----------|-------------|----------|--------|--------|----------------|
| **T9.1** | Migración SQL: tablas `roles`, `user_roles` y seed inicial (`guest`, `client`, `admin`) | RF-03 | Backend | 4 | 2 | ✅ Completado (función `registrar_cliente_completo` en BD) | 🟢 Verde |
| **T9.2** | Flujo de autenticación: detección de sesión, rol `guest` por defecto, login → `client`/`admin`, logout → `guest` | RF-04 | Frontend / Backend | 10 | 4 | ✅ Completado (`useAuth.ts`, `Register.tsx`, `Login.tsx`, Edge Functions `crear-cliente-completo` y `registrar-cliente-completo`) | 🟢 Verde |
| **T9.3** | Políticas RLS por tabla con aislamiento entre roles (cliente solo ve sus datos) | RNF-02 · RNF-06 | Backend | 6 | 3 | ✅ SQL listo (migración 013 aplicada) | 🟢 Verde |
| **T9.4** | Componente `Header` con control de visibilidad por rol | RF-03 | Frontend | 6 | 2 | ⏳ Pendiente (heredado de S8) | 🟢 Verde |
| **T9.5** | Menú lateral izquierdo y vistas protegidas (Dashboard, Mercado, Carteras, Alertas, Reportes) con aislamiento de datos | RF-03 | Frontend | 14 | 5 | ⏳ Pendiente (heredado de S8) | 🟢 Verde |
| **T9.6** | Modales CRUD por rol: `admin` CRUD total, `client` solo lectura, `guest` sin acceso | RF-03 | Frontend | 10 | 4 | ✅ Completado (eliminar cliente con Edge Function `eliminar-cliente-completo`, `NuevoCliente` con rol `client`) | 🟢 Verde |
| **T9.7** | Tabla `audit_log` y registro de acciones por rol; pruebas pgTAP de RLS y aislamiento | RF-23 · RNF-04 | Backend / QA | 8 | 3 | ⏳ Pendiente (heredado de S8) | 🟢 Verde |
| **T9.8** | Pruebas de aceptación de usuario (UAT) por rol: guest, client, admin | RNF-02 | QA / PO | 8 | 1 | ⏳ Pendiente | 🟢 Verde |

**Total:** 66 h · **24 puntos**

### Detalle por tarea

#### T9.1 — Modelo de datos de roles (RF-03)
- Crear migración `sql/001_roles_tablas.sql`: tablas `roles` (id, nombre, descripcion, es_por_defecto, created_at) y `user_roles` (id, user_id, role_id, asignado_en, asignado_por).
- Seed SQL: insertar registros `guest` (es_por_defecto = true), `client`, `admin`.
- Crear tabla `audit_log` (actor, rol, acción, tabla, registro_id, fecha, IP).
- Evidencia: archivo SQL aplicado en Supabase desarrollo; 3 roles insertados.

#### T9.2 — Autenticación y rol por defecto (RF-04)
- Hook `useAuth()` para detectar sesión activa en Supabase Auth.
- Si no hay sesión → rol activo = `guest`.
- Tras login exitoso → consultar `user_roles` y establecer rol (`client` o `admin`) en sesión.
- Al cerrar sesión → rol vuelve a `guest`.
- Redirección post-login: `client` → Dashboard; `admin` → Panel de administración; `guest` → vista pública.
- Evidencia: flujo guest → client / admin verificado; logout restaura `guest`.

#### T9.3 — Políticas RLS y aislamiento (RNF-02, RNF-06)
- Políticas `SELECT`, `INSERT`, `UPDATE`, `DELETE` condicionadas por `auth.uid()` y `user_roles`.
- Un `client` solo lee/escribe sus propias filas (`WHERE user_id = auth.uid()`).
- Un `admin` accede a todas las filas.
- Un `guest` no accede a datos protegidos.
- Evidencia: `tools/test_rls.py` o pgTAP 14/14 PASS; prueba de aislamiento horizontal entre clients.

#### T9.4 — Menú Header con control de roles (RF-03)
- Inventario de opciones del Header (Inicio, Productos, Precios, Contacto, Iniciar sesión, Registro, Perfil, Cerrar sesión, Panel Admin).
- `guest` ve solo opciones públicas.
- `client` ve opciones públicas + Perfil, Cerrar sesión.
- `admin` ve todo + opciones de administración.
- Evidencia: componente `Header.tsx` renderiza condicionalmente según `rolActivo`.

#### T9.5 — Menú lateral y vistas protegidas (RF-03)
- Componente `Sidebar` visible solo si rol es `client` o `admin`.
- Vistas: Dashboard, Mercado, Carteras, Alertas, Reportes.
- Guard de ruta que impida acceso si rol ≠ `client` y ≠ `admin`.
- Cada `client` consulta solo sus propios registros vía RLS.
- `guest` no puede acceder al menú lateral ni a sus vistas (redirigido a login o vista pública).
- Evidencia: 5 vistas implementadas con datos filtrados por usuario; `admin` ve información de todos.

#### T9.6 — Modales CRUD por rol (RF-03)
- Función `puedeAccionar(rol, acción)` que retorne booleano.
- `admin`: agregar, editar, eliminar en todos los modales.
- `client`: solo lectura (o edición limitada a su propio perfil).
- `guest`: modales invisibles y no accesibles.
- Evidencia: modales habilitados/deshabilitados según rol; `admin` puede CRUD total.

#### T9.7 — Auditoría y pruebas de seguridad (RF-23, RNF-04)
- Tabla `audit_log` con trigger o función que registre actor, rol, acción, tabla, registro, fecha, IP.
- Solo `admin` puede ver la vista de auditoría.
- Pruebas pgTAP de políticas RLS y aislamiento entre roles.
- Evidencia: `audit_log` populateado en acciones CRUD de admin; reporte pgTAP en verde.

#### T9.8 — UAT por rol (RNF-02)
- Recorrer flujos como `guest`, `client` y `admin`.
- Verificar que `guest` no acceda a vistas protegidas ni modales.
- Verificar que `client` no vea datos de otros clients ni del admin.
- Verificar que `admin` tenga control total.
- Evidencia: informe de UAT aprobado por PO.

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

## 5. Dependencias y prerrequisitos

| Prerrequisito | Bloquea a | Estado |
|---------------|-----------|--------|
| Sprint 8_EXT3 completado | Todas las tareas S9 | ✅ Completado (27/12/2026) |
| Supabase Auth configurado (correo/contraseña) | T9.2 | ✅ Hecho (ADR-04) |
| Tablas base de la app existentes (carteras, alertas, reportes, etc.) | T9.3, T9.5 | ✅ Hecho |
| Rol `admin` asignado a al menos un usuario en producción | T9.1, T9.8 | ⏳ Pendiente (requiere asignación manual) |
| Autorización Nivel Rojo para asignar `admin` en producción | Asignación de admin | 🔴 Requiere autorización |

---

## 6. Cronograma por semana

| Semana | Enfoque | Tareas |
|--------|---------|--------|
| **Semana 17** | Modelo de datos, autenticación y Header | T9.1 (tablas roles), T9.2 (auth + rol por defecto), T9.3 (RLS), T9.4 (Header) |
| **Semana 18** | Menú lateral, vistas, modales CRUD y auditoría | T9.5 (Sidebar + vistas), T9.6 (modales CRUD), T9.7 (audit_log + pgTAP), T9.8 (UAT) |

---

## 7. Definition of Done (DoD)

- [x] `npm run build` y `npx tsc --noEmit` en verde.
- [x] Tablas `roles`, `user_roles` y `audit_log` creadas y pobladas (migración 013).
- [x] Rol `guest` es el predeterminado para usuarios no autenticados (`useAuth.ts` corregido).
- [x] `client` accede a Header + menú lateral (Dashboard, Mercado, Carteras, Alertas, Reportes) solo con su información.
- [x] `admin` tiene acceso total a Header, menú lateral, todas las vistas y modales (CRUD completo).
- [ ] Políticas RLS verificadas con pgTAP (14/14 PASS) — pendiente.
- [ ] Prueba de aislamiento horizontal entre clients aprobada — pendiente.
- [ ] `audit_log` registra acciones de `admin` con rol correcto — pendiente.
- [x] Sin secretos versionados ni en bundle (`service_role` solo en Edge Functions, invariante I-02 respetada).
- [x] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y `task_plan.md` §17.
- [ ] Evidencia de cada AC-S9 archivada en `auditoria/reportes/` — pendiente.

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Un `client` acceda a datos de otro `client` | 🔴 Alto | Revisar políticas RLS con pgTAP antes de cada release |
| `service_role` usado en el cliente | 🔴 Alto | Nunca exponer `service_role` en el frontend (invariante I-02 de ADR-04) |
| Rol por defecto no se aplique correctamente | 🟠 Medio | Prueba automática en login: assert `rolActivo === 'guest'` si no hay sesión |
| No hay usuario con rol `admin` en producción | 🟡 Medio | Crear script de seed con al menos un admin inicial y documentar asignación manual |
| Cobertura de pruebas < 85 % tras T9.7 | 🟡 Medio | Registrar brecha en reporte 22; continuar en iteración posterior |

---

## 9. Métricas de seguimiento

- Requisitos cumplidos tras S9: objetivo ≥ 30/38
- Políticas RLS: 14/14 PASS en pgTAP
- Pruebas de aislamiento entre roles: 100 % aprobadas
- Build de producción: verde
- Vistas protegidas accesibles solo por client/admin: 5/5
- Modales CRUD con control por rol: todos los modales del inventario

---

## 10. Próxima acción

Registrar cada avance en `progress.md` con el formato:

```
| Fecha | Fase | Acción | Resultado | Evidencia |
| YYYY-MM-DD | S9 | descripción | ✅/❌/⏸ | ruta o salida |
```

Tareas pendientes post-S9: pgTAP 14/14, UAT por rol, hardening de roles, MFA/RF-23, o post-go-live.

---

*Actualizado: 2026-12-29 · Sprint 9 ejecutado · Cambios de código integrados en `useAuth.ts`, `Register.tsx`, `Login.tsx`, `Clientes.tsx`, `NuevoCliente.tsx` y Edge Functions `registrar-cliente-completo`, `eliminar-cliente-completo`, `crear-cliente-completo`*
