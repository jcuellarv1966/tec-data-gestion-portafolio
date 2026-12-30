# Plan de Trabajo · Sistema de Roles de la App

**Proyecto:** TecData Gestión Integral  
**Carpeta:** `planes/roles_sistema/`  
**Versión:** 1.1.0  
**Fecha:** 2026-12-29  
**Estado:** ✅ Ejecutado (cambios de código implementados y desplegados en Edge Functions)  
**Referencias:** `architecture/ADR-04_autenticacion_autorizacion.md`, `architecture/SOP_autenticacion_roles.md`, `architecture/ADR-03_modelo_datos_RLS.md`

---

## 1. Objetivo

Definir e implementar el sistema de control de acceso basado en roles (RBAC) de la aplicación con tres roles:

| Rol | Condición de asignación | Alcance principal |
|-----|------------------------|-------------------|
| **guest** | Por defecto. Cualquier usuario que acceda a la app **sin haber iniciado sesión** | Solo puede interactuar con las opciones del menú **Header** |
| **client** | Usuario registrado y autenticado (logueado) | Menú Header + menú lateral izquierdo (Dashboard, Mercado, Carteras, Alertas, Reportes). Acceso **únicamente a su propia información**. No puede ver ni tocar datos del admin ni de otros clientes |
| **admin** | Usuario con rol de administrador (asignado manualmente o por seed inicial) | Acceso total a Header y menú lateral izquierdo. Puede **visualizar, interactuar, agregar, editar y eliminar** información en todas las vistas y modales de la app |

---

## 2. Alcance del sistema de roles

### 2.1 Qué incluye (in scope)

1. Modelo de datos de roles y permisos en base de datos (Supabase / Postgres).
2. Políticas de Seguridad a Nivel de Fila (RLS) por rol.
3. Flujo de autenticación: guest → login → client / admin.
4. Control de acceso en el menú Header (visibilidad por rol).
5. Control de acceso en el menú lateral izquierdo (visibilidad y permisos por rol).
6. Vistas protegidas: Dashboard, Mercado, Carteras, Alertas, Reportes.
7. Modales de CRUD (agregar, editar, eliminar) con habilitación/deshabilitación por rol.
8. Aislamiento de datos: un client nunca accede a información de otro client ni del admin.
9. Auditoría de acciones por usuario y rol (`audit_log`).
10. Pruebas automatizadas de políticas RLS y aislamiento entre roles.

### 2.2 Qué no incluye (out of scope)

- MFA / TOTP (se maneja en `architecture/SOP_autenticacion_roles.md` como RF-23, fuera del alcance inicial de este plan).
- Recuperación de contraseña y cambio de contraseña (ya definidos en ADR-04).
- Integración con proveedores externos de identidad (Google, GitHub, etc.).

---

## 3. Modelo de roles y matriz de permisos

### 3.1 Tabla `roles`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | uuid | PK |
| `nombre` | text | `guest`, `client`, `admin` |
| `descripcion` | text | Descripción legible del rol |
| `es_por_defecto` | boolean | Indica si se asigna por defecto (solo `guest` = true) |
| `created_at` | timestamptz | Fecha de creación |

### 3.2 Tabla `user_roles`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | uuid | PK |
| `user_id` | uuid | FK a `auth.users` (Supabase Auth) |
| `role_id` | uuid | FK a `roles` |
| `asignado_en` | timestamptz | Fecha de asignación |
| `asignado_por` | uuid | FK a `auth.users` (quién asignó el rol) |

### 3.3 Matriz de permisos por módulo

| Módulo / Acción | guest | client | admin |
|-----------------|-------|--------|-------|
| Ver menú Header | ✅ | ✅ | ✅ |
| Ver menú lateral izquierdo | ❌ | ✅ | ✅ |
| Ver vista Dashboard | ❌ | ✅ (suyo) | ✅ (todos) |
| Ver vista Mercado | ❌ | ✅ (suyo) | ✅ (todos) |
| Ver vista Carteras | ❌ | ✅ (suyas) | ✅ (todas) |
| Ver vista Alertas | ❌ | ✅ (suyas) | ✅ (todas) |
| Ver vista Reportes | ❌ | ✅ (suyos) | ✅ (todos) |
| Agregar registro (modales) | ❌ | ❌ | ✅ |
| Editar registro (modales) | ❌ | ❌ (solo lectura propio) | ✅ |
| Eliminar registro | ❌ | ❌ | ✅ |
| Ver información de otros usuarios | ❌ | ❌ | ✅ |
| Cambiar roles de otros usuarios | ❌ | ❌ | ✅ |

> **Nota:** El rol `client` tiene acceso de lectura sobre su propia información en las vistas permitidas. No tiene permisos de escritura (agregar/editar/eliminar) salvo que se especifique una excepción futura. El rol `admin` tiene permisos CRUD totales.

---

## 4. Plan de trabajo paso a paso

### Fase 1 · Análisis y diseño del modelo de datos

**Objetivo:** Definir tablas, relaciones y políticas de seguridad de base de datos.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 1.1 | Crear migración de tablas `roles` y `user_roles` | SQL con PK, FK, índices, valores por defecto (`guest` = rol por defecto) | `sql/001_roles_tablas.sql` | Backend | 2 h |
| 1.2 | Poblar tabla `roles` con seed inicial | Insertar registros `guest`, `client`, `admin` | Seed SQL | Backend | 1 h |
| 1.3 | Definir políticas RLS por tabla | Políticas `SELECT`, `INSERT`, `UPDATE`, `DELETE` condicionadas por `auth.uid()` y `user_roles` | `sql/002_roles_rls.sql` | Backend | 4 h |
| 1.4 | Revisar y aprobar políticas RLS | Revisión cruzada de aislamiento entre roles | Documento de revisión | Arquitecto / Seguridad | 2 h |
| 1.5 | Aplicar migraciones en entorno de desarrollo | Ejecutar en Supabase local / staging | Base de datos actualizada | DevOps | 1 h |

**Criterios de aceptación Fase 1:**
- Existen las tablas `roles` y `user_roles`.
- Por defecto, cualquier usuario autenticado sin rol asignado hereda `guest`.
- Las políticas RLS impiden que un `client` lea filas de otro `client` o del `admin`.

---

### Fase 2 · Autenticación y asignación de rol por defecto

**Objetivo:** Garantizar que un usuario no autenticado sea `guest`, y al loguearse se le asigne `client` o `admin`.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 2.1 | Middleware de detección de sesión | Detectar si hay sesión activa en Supabase Auth | Hook `useAuth()` | Frontend | 3 h |
| 2.2 | Asignación automática de rol `guest` | Si no hay sesión, el rol activo es `guest` | Contexto/estado global `rolActivo` | Frontend | 2 h |
| 2.3 | Flujo de login | Login correo/contraseña → consulta rol en `user_roles` → establece rol en sesión | Página `/login` | Frontend | 4 h |
| 2.4 | Redirección post-login | `client` → Dashboard; `admin` → Panel de administración; `guest` → permanece en vista pública | Middleware de rutas | Frontend | 2 h |
| 2.5 | Cierre de sesión (logout) | Volver a estado `guest` y limpiar estado de rol | Botón logout en Header | Frontend | 1 h |
| 2.6 | Pruebas de flujo guest → client / admin | Probar login con distintos usuarios y verificación de rol | Casos de prueba | QA | 2 h |

**Criterios de aceptación Fase 2:**
- Sin sesión activa → rol = `guest`.
- Tras login exitoso → rol = `client` o `admin` según `user_roles`.
- Al cerrar sesión → rol vuelve a `guest`.

---

### Fase 3 · Control de acceso en menú Header

**Objetivo:** Mostrar u ocultar opciones del Header según el rol activo.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 3.1 | Inventario de opciones del Header | Listar todos los enlaces/acciones del Header (Inicio, Productos, Precios, Contacto, Iniciar sesión, Registro, Perfil, Cerrar sesión, etc.) | `docs/header_opciones.md` | Frontend | 1 h |
| 3.2 | Mapeo de visibilidad por rol | Definir qué opciones ven `guest`, `client`, `admin` | Matriz de visibilidad | Frontend | 1 h |
| 3.3 | Componente `Header` con control de roles | Renderizar condicionalmente opciones basado en `rolActivo` | Componente `Header.tsx` actualizado | Frontend | 4 h |
| 3.4 | Protección de acciones sensibles | Botones de admin (gestionar usuarios, panel admin) solo visibles para `admin` | Lógica de renderizado condicional | Frontend | 2 h |
| 3.5 | Pruebas de interfaz Header por rol | Navegar como guest, client y admin; verificar opciones visibles | Casos de prueba UI | QA | 2 h |

**Criterios de aceptación Fase 3:**
- `guest` ve solo opciones públicas del Header (ej. Inicio, Iniciar sesión, Registro).
- `client` ve opciones públicas + opciones de usuario logueado (Perfil, Cerrar sesión).
- `admin` ve todo lo anterior + opciones de administración.

---

### Fase 4 · Control de acceso en menú lateral izquierdo y vistas

**Objetivo:** Implementar el menú lateral y proteger las vistas Dashboard, Mercado, Carteras, Alertas y Reportes.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 4.1 | Inventario de vistas del menú lateral | Dashboard, Mercado, Carteras, Alertas, Reportes | `docs/menu_lateral_vistas.md` | Frontend | 1 h |
| 4.2 | Componente `Sidebar` con control de roles | Mostrar menú lateral solo si rol es `client` o `admin` | Componente `Sidebar.tsx` | Frontend | 3 h |
| 4.3 | Protección de rutas de vistas | Guard de ruta que impida acceso a `/dashboard`, `/mercado`, etc. si rol ≠ `client` y ≠ `admin` | Middleware de rutas | Frontend | 3 h |
| 4.4 | Aislamiento de datos por usuario | Cada `client` consulta solo sus propios registros (`WHERE user_id = auth.uid()`) | Consultas filtradas por RLS | Backend / Frontend | 4 h |
| 4.5 | Implementar vistas Dashboard, Mercado, Carteras, Alertas, Reportes | Pantallas con datos filtrados por usuario autenticado | Vistas implementadas | Frontend | 16 h |
| 4.6 | Pruebas de aislamiento entre clients | Login como client A → no debe ver datos de client B | Casos de prueba pgTAP + UI | QA / Backend | 4 h |

**Criterios de aceptación Fase 4:**
- `guest` no puede acceder al menú lateral ni a sus vistas (redirigido a login o vista pública).
- `client` ve Dashboard, Mercado, Carteras, Alertas, Reportes solo con su información.
- `admin` ve todas las vistas con información de todos los usuarios.
- Un `client` no puede acceder a datos de otro `client` ni del `admin`.

---

### Fase 5 · Modales y acciones CRUD por rol

**Objetivo:** Habilitar o deshabilitar agregar, editar y eliminar según el rol.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 5.1 | Inventario de modales CRUD | Listar todos los modales de la app (agregar cartera, editar alerta, eliminar reporte, etc.) | `docs/modales_crud.md` | Frontend | 1 h |
| 5.2 | Componente de control de permisos en modales | Función `puedeAccionar(rol, accion)` que retorne booleano | Hook `usePermisos()` | Frontend | 3 h |
| 5.3 | Habilitar CRUD total para `admin` | Botones Agregar / Editar / Eliminar visibles y funcionales en todos los modales | Modales admin habilitados | Frontend | 6 h |
| 5.4 | Restringir CRUD para `client` | `client` solo lectura (o edición limitada a su propio perfil, según requisito) | Modales client restringidos | Frontend | 4 h |
| 5.5 | Ocultar acciones CRUD para `guest` | Sin acceso a modales | Modales invisibles para guest | Frontend | 1 h |
| 5.6 | Pruebas de modales por rol | Probar agregar/editar/eliminar como admin; verificar bloqueo como client y guest | Casos de prueba | QA | 4 h |

**Criterios de aceptación Fase 5:**
- `admin` puede crear, editar y eliminar en cualquier vista y modal.
- `client` no puede agregar, editar ni eliminar información ajena (y, por defecto, no puede modificar datos del sistema).
- `guest` no ve ni puede abrir modales de CRUD.

---

### Fase 6 · Auditoría y logging de acciones por rol

**Objetivo:** Registrar quién hizo qué, cuándo y con qué rol.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 6.1 | Crear tabla `audit_log` | Columnas: actor (user_id), rol, acción, tabla, registro_id, fecha, IP | `sql/003_audit_log.sql` | Backend | 2 h |
| 6.2 | Trigger o función de auditoría | Insertar registro automático en `audit_log` en acciones CRUD | Función PL/pgSQL o Edge Function | Backend | 4 h |
| 6.3 | Vista de auditoría para admin | Tabla en la app donde `admin` puede consultar logs | Vista `Reportes > Auditoría` | Frontend | 4 h |
| 6.4 | Pruebas de auditoría | Verificar que acciones de admin queden registradas con rol correcto | Casos de prueba | QA | 2 h |

**Criterios de aceptación Fase 6:**
- Cada acción CRUD de `admin` deja rastro en `audit_log` con su rol.
- Solo `admin` puede ver la vista de auditoría.

---

### Fase 7 · Pruebas, validación y ajuste fino

**Objetivo:** Asegurar que el sistema de roles cumpla los requisitos funcionales y de seguridad.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 7.1 | Pruebas unitarias de permisos | Pruebas de la función `puedeAccionar(rol, accion)` | Archivos `.test.ts` | Frontend | 3 h |
| 7.2 | Pruebas pgTAP de políticas RLS | Probar políticas de base de datos directamente | Archivos `.sql` de pgTAP | Backend | 4 h |
| 7.3 | Pruebas de aislamiento entre roles | Intentar acceso横向 (horizontal) entre clients | Casos de seguridad | QA / Seguridad | 4 h |
| 7.4 | Pruebas de aceptación de usuario (UAT) | Recorrer flujos como guest, client y admin | Informe de UAT | Usuario / QA | 6 h |
| 7.5 | Corrección de hallazgos | Ajustar políticas, componentes y permisos según pruebas | Código corregido | Todo el equipo | 8 h |

**Criterios de aceptación Fase 7:**
- Cero vulnerabilidades de acceso horizontal entre clients.
- `guest` no puede acceder a vistas protegidas ni modales.
- `client` no puede realizar acciones de admin.
- `admin` tiene control total.

---

### Fase 8 · Documentación y despliegue

**Objetivo:** Dejar documentado el sistema y desplegar a producción.

| Paso | Actividad | Detalle | Entregable | Responsable | Estimación |
|------|-----------|---------|------------|-------------|------------|
| 8.1 | Documentar roles y permisos | Este plan actualizado + guía de asignación de roles | `docs/roles_permisos.md` | Documentación | 2 h |
| 8.2 | Desplegar migraciones a producción | Ejecutar SQL en Supabase producción | Base de producción actualizada | DevOps | 2 h |
| 8.3 | Desplegar frontend | Build y despliegue en Vercel / entorno productivo | App en producción | DevOps | 2 h |
| 8.4 | Capacitación al equipo | Explicar cómo asignar roles `admin` y cómo auditar | Sesión de conocimiento | Líder técnico | 2 h |

---

## 5. Cronograma estimado

| Fase | Duración estimada |
|------|-------------------|
| Fase 1 · Modelo de datos | ~10 h |
| Fase 2 · Autenticación y rol por defecto | ~12 h |
| Fase 3 · Menú Header | ~8 h |
| Fase 4 · Menú lateral y vistas | ~27 h |
| Fase 5 · Modales CRUD | ~14 h |
| Fase 6 · Auditoría | ~12 h |
| Fase 7 · Pruebas y ajuste | ~25 h |
| Fase 8 · Documentación y despliegue | ~8 h |
| **Total estimado** | **~116 h** (aprox. 3 semanas a medio tiempo o 1.5 semanas a tiempo completo) |

---

## 6. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Un `client` acceda a datos de otro `client` | Alto | Revisar políticas RLS con pgTAP antes de cada release |
| `service_role` usado en el cliente | Alto | Nunca exponer `service_role` en el frontend (invariante I-02 de ADR-04) |
| Rol por defecto no se aplique correctamente | Medio | Prueba automática en login: assert `rolActivo === 'guest'` si no hay sesión |
| Olvidar asignar rol `admin` a un usuario | Bajo | Crear script de seed con al menos un admin inicial y documentar asignación manual |

---

## 7. Criterios de definición de terminado (DoD)

- [ ] Tablas `roles`, `user_roles` y `audit_log` creadas y pobladas.
- `guest` es el rol por defecto para usuarios no autenticados.
- `client` accede a Header + menú lateral (Dashboard, Mercado, Carteras, Alertas, Reportes) solo con su información.
- `admin` tiene acceso total a Header, menú lateral, todas las vistas y modales (CRUD completo).
- Políticas RLS verificadas con pgTAP.
- Pruebas de aislamiento entre roles aprobadas.
- Documentación actualizada en este repositorio.
- Desplegado en entorno de producción y validado.

---

## 8. Aprobaciones

| Rol | Nombre | Fecha | Firma |
|-----|--------|-------|-------|
| Producto | | | |
| Arquitectura | | | |
| Seguridad | | | |
| QA | | | |

---

## 9. Cambios de código implementados (Sprint 9 · S9)

| # | Archivo | Tipo | Cambio principal | RF/RNF | Estado |
|---|---------|------|------------------|--------|--------|
| 1 | `app/src/hooks/useAuth.ts` | Modificado | Corrección bucle infinito: `useRef` para `user`/`session`, dependencias `[]` en `onAuthStateChange`, `ultimoUserIdConsultado` para evitar consultas repetidas al rol | RF-04 · RNF-02 · RNF-06 | ✅ Implementado |
| 2 | `app/src/components/pages/Register.tsx` | Modificado | Uso de RPC `registrar_cliente_completo` para crear `profiles`, `user_roles` y `clients` tras `signUp`; navegación directa a `/` (Dashboard) | RF-04 · RF-03 | ✅ Implementado |
| 3 | `app/src/components/pages/Login.tsx` | Modificado | Estado `redirecting` para ocultar aviso "Ya hay una sesión activa" y formulario tras login exitoso; navegación directa a `/`; eliminado `setSuccessMsg` intermedio | RF-04 · RF-03 | ✅ Implementado |
| 4 | `app/src/components/pages/Clientes.tsx` | Modificado | `eliminarCliente` usa Edge Function `eliminar-cliente-completo` (elimina de `user_roles`, `profiles`, `clients` y `auth.users` vía `service_role`) | RF-03 · RNF-06 | ✅ Implementado |
| 5 | `app/src/components/pages/NuevoCliente.tsx` | Modificado | Campo `password` agregado; usa Edge Function `crear-cliente-completo` para crear usuario completo (`auth.users` + `profiles` + `user_roles` + `clients`) | RF-04 · RF-03 | ✅ Implementado |
| 6 | `supabase/functions/registrar-cliente-completo/index.ts` | Nuevo | Edge Function RPC que inserta en `profiles`, `user_roles` y `clients` (SQL `SECURITY DEFINER` alternativa) | RF-04 · RF-03 | ✅ Desplegado |
| 7 | `supabase/functions/eliminar-cliente-completo/index.ts` | Nuevo | Edge Function con CORS fix que elimina de `user_roles`, `profiles`, `clients` y `auth.users` vía `SUPABASE_SERVICE_ROLE_KEY` | RF-03 · RNF-06 | ✅ Desplegado |
| 8 | `supabase/functions/crear-cliente-completo/index.ts` | Nuevo | Edge Function con `auth.admin.createUser` que crea usuario completo en `auth.users`, `profiles`, `user_roles` y `clients` | RF-04 · RF-03 | ✅ Desplegado |
| 9 | SQL: `registrar_cliente_completo` | Nuevo | Función PL/pgSQL `SECURITY DEFINER` para crear `profiles`, `user_roles` y `clients` tras registro | RF-04 · RF-03 | ✅ En BD |

---

*Este documento es el plan maestro para el sistema de roles. Cualquier cambio en el modelo de roles o permisos debe reflejarse primero aquí antes de modificar el código.*

*Última actualización: 2026-12-29 · Cambios de código integrados en Sprint 9*
