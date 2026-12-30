# Ciclo de Sprints v1.1 — Actualizado con Sprint 9 (Sistema de Roles RBAC)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 29 de diciembre de 2026  
**Versión:** 1.1 (actualizado desde v1.0 del 19 de diciembre de 2026)  
**Nuevo sprint integrado:** S9 · Sistema de Roles y Control de Acceso (RBAC)  
**Archivos relacionados:** `architecture/25_sprint9_planificacion.md`, `architecture/25_sprint9_ejecucion.md`, `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md`

---

## 1. Visión global del ciclo actualizada

| Sprint | Semanas | Objetivo | Puntos | Hito |
|--------|---------|----------|--------|------|
| S0 | 1–2 | Cimentar el proyecto: alcance, constitución, entornos y plan aprobados | — | Gate E |
| S1 | 3–4 | Scaffold completo de la app y panel de mercado con 14 activos | 15 | H1 · Arquitectura |
| S2 | 5–6 | Modelo de datos y pipeline de ingesta con RLS, secretos seguros y vistas responsive | 14 | — |
| S3 | 7–8 | Identidad, roles, alta de clientes con KYC y auditoría desde el primer día | 17 | H2 · Seguridad |
| S4 | 9–10 | Cotizaciones confiables en vivo, con fallback explícito y licencia comercial vigente | 16 | H3 · Datos |
| S5 | 11–12 | Carteras, posiciones y valoración diaria operativas para el gestor | 15 | — |
| S6 | 13–14 | Reportes, alertas y CRM para materializar el valor de negocio | 18 | H4 · Producto |
| S7 | 15–16 | Hardening, cumplimiento y despliegue seguro a producción con monitoreo y rollback probado | 17 | GO-LIVE |
| S7_EXT | 16+ | Hardening de producción post-auditoría: rewrite /api/*, auth fail-closed, precios stale, redespliegue y verificación con datos reales de 6 proveedores | 17 | PRODUCCIÓN |
| S8_EXT | 17–18 | Carteras con datos reales por cliente: selector jerárquico, valoración en USD, historial de Ganancias Realizadas | 24 | POST-CIERRE |
| S8_EXT2 | 17–18 | Mercado real, históricos cloud y caché versionada | 24 | POST-CIERRE |
| S8_EXT3 | 27/12/2026 | Resiliencia histórica, caché compartida y filtro dinámico | 17 | POST-CIERRE |
| **S9** | **17–18** | **Sistema de Roles y Control de Acceso (RBAC): guest, client, admin** | **24** | **SEGURIDAD / ACCESO** |

---

## 2. Sprint 9 · Sistema de Roles y Control de Acceso (RBAC)

**Sprint:** S9 · Semanas 17–18 · **24 puntos** · **66 horas estimadas**  
**Estado:** ✅ Ejecutado (cambios de código implementados y desplegados en Edge Functions)  
**Origen:** `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` · `architecture/ADR-04_autenticacion_autorizacion.md` · `architecture/SOP_autenticacion_roles.md` · `architecture/ADR-03_modelo_datos_RLS.md`  
**Predecesor:** Sprint 8_EXT3 completado (27/12/2026)

### 2.1 Objetivo del sprint

Implementar el sistema de roles de la aplicación con tres roles:

| Rol | Condición | Alcance |
|-----|-----------|---------|
| **guest** | Por defecto, usuario no autenticado | Solo opciones del menú **Header** |
| **client** | Usuario registrado y logueado | Header + menú lateral (Dashboard, Mercado, Carteras, Alertas, Reportes) — **solo su propia información** |
| **admin** | Usuario con rol de administrador | Acceso total a Header, menú lateral, todas las vistas y modales — **visualizar, agregar, editar, eliminar** toda la información |

### 2.2 Requisitos que cierra o avanza

| Requisito | Estado antes S9 | Estado objetivo tras S9 | Tareas vinculadas |
|-----------|-----------------|-------------------------|-------------------|
| RF-03 (roles y permisos) | ❌ Pendiente | ✅ Cumplimentado | T9.1–T9.8 |
| RF-04 (autenticación correo/contraseña) | ⚠️ Parcial | ✅ Cumplimentado | T9.2 |
| RNF-02 (aislamiento entre roles) | ❌ Pendiente | ✅ Cumplimentado | T9.3, T9.4, T9.6 |
| RNF-06 (seguridad de políticas RLS) | ❌ Pendiente | ✅ Cumplimentado | T9.3, T9.6 |
| RF-23 (MFA, cambio de contraseña, logout global) | ⚠️ Parcial | ⚠️ Parcial | — |
| RNF-04 (cobertura de pruebas) | ⚠️ Parcial | ⚠️ Parcial | T9.7 |

### 2.3 Tareas del sprint

| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Nivel de auth. |
|----|-------|----------|-------------|----------|--------|--------|----------------|
| T9.1 | Migración SQL: tablas `roles`, `user_roles`, `audit_log` + seed inicial | RF-03 | Backend | 4 | 2 | ✅ Completado (función `registrar_cliente_completo` en BD) | 🟢 Verde |
| T9.2 | Flujo de autenticación: rol `guest` por defecto, login → client/admin, logout → guest | RF-04 | Frontend / Backend | 10 | 4 | ✅ Completado (`useAuth.ts`, `Register.tsx`, `Login.tsx`, Edge Functions `crear-cliente-completo` y `registrar-cliente-completo`) | 🟢 Verde |
| T9.3 | Políticas RLS por tabla con aislamiento entre roles | RNF-02 · RNF-06 | Backend | 6 | 3 | ✅ SQL listo (migración 013 aplicada) | 🟢 Verde |
| T9.4 | Componente `Header` con control de visibilidad por rol | RF-03 | Frontend | 6 | 2 | ⏳ Pendiente (heredado de S8) | 🟢 Verde |
| T9.5 | Menú lateral y vistas protegidas (Dashboard, Mercado, Carteras, Alertas, Reportes) | RF-03 | Frontend | 14 | 5 | ⏳ Pendiente (heredado de S8) | 🟢 Verde |
| T9.6 | Modales CRUD por rol: admin CRUD total, client solo lectura, guest sin acceso | RF-03 | Frontend | 10 | 4 | ✅ Completado (eliminar cliente con Edge Function `eliminar-cliente-completo`, `NuevoCliente` con rol `client`) | 🟢 Verde |
| T9.7 | Tabla `audit_log` y registro de acciones; pruebas pgTAP de RLS y aislamiento | RF-23 · RNF-04 | Backend / QA | 8 | 3 | ⏳ Pendiente (heredado de S8) | 🟢 Verde |
| T9.8 | UAT por rol: guest, client, admin | RNF-02 | QA / PO | 8 | 1 | ⏳ Pendiente | 🟢 Verde |

**Total:** 66 h · **24 puntos**

### 2.4 Criterios de aceptación (AC-S9)

| ID | Criterio | Evidencia esperada | Responsable |
|----|----------|--------------------|-------------|
| AC-S9-01 | Tablas `roles`, `user_roles` y `audit_log` creadas y pobladas | Script SQL aplicado; 3 roles registrados | Backend |
| AC-S9-02 | Usuario sin sesión tiene rol `guest` y solo ve opciones públicas del Header | Prueba de navegación sin login | QA |
| AC-S9-03 | `client` ve menú lateral (Dashboard, Mercado, Carteras, Alertas, Reportes) solo con su información | Demo + captura | PO |
| AC-S9-04 | `admin` tiene acceso total a Header, menú lateral, todas las vistas y modales (CRUD completo) | Demo + captura | PO |
| AC-S9-05 | Un `client` no puede acceder a datos de otro `client` ni del `admin` | Prueba de aislamiento horizontal | QA / Seguridad |
| AC-S9-06 | Políticas RLS verificadas con pgTAP: 14/14 PASS | Reporte `tools/test_rls.py` o pgTAP | Backend |
| AC-S9-07 | Cada acción CRUD de `admin` deja rastro en `audit_log` con su rol | Registro en `audit_log` | Backend |
| AC-S9-08 | UAT aprobada: guest, client y admin con comportamientos esperados | Informe de UAT firmado | PO / QA |

### 2.5 Definition of Done (DoD)

- [ ] `npm run build` y `npx tsc --noEmit` en verde.
- [ ] Tablas `roles`, `user_roles` y `audit_log` creadas y pobladas.
- [ ] Rol `guest` es el predeterminado para usuarios no autenticados.
- [ ] `client` accede a Header + menú lateral solo con su información.
- [ ] `admin` tiene acceso total a Header, menú lateral, todas las vistas y modales (CRUD completo).
- [ ] Políticas RLS verificadas con pgTAP (14/14 PASS).
- [ ] Prueba de aislamiento horizontal entre clients aprobada.
- [ ] `audit_log` registra acciones de `admin` con rol correcto.
- [ ] Sin secretos versionados ni en bundle.
- [ ] Reporte de avance y trazabilidad RF/RNF actualizado en `progress.md` y `task_plan.md` §17.
- [ ] Evidencia de cada AC-S9 archivada en `auditoria/reportes/`.

### 2.6 Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Un `client` acceda a datos de otro `client` | 🔴 Alto | Revisar políticas RLS con pgTAP antes de cada release |
| `service_role` usado en el cliente | 🔴 Alto | Nunca exponer `service_role` en el frontend (invariante I-02 de ADR-04) |
| Rol por defecto no se aplique correctamente | 🟠 Medio | Prueba automática en login: assert `rolActivo === 'guest'` si no hay sesión |
| No hay usuario con rol `admin` en producción | 🟡 Medio | Crear script de seed con al menos un admin inicial y documentar asignación manual |

---

## 3. Archivos del Sprint 9

| Archivo | Descripción |
|---------|-------------|
| `architecture/25_sprint9_planificacion.md` | Planificación detallada del Sprint 9 (objetivo, tareas, criterios de aceptación, DoD, riesgos, cronograma) — ✅ Actualizado con estado de ejecución |
| `architecture/25_sprint9_ejecucion.md` | Ejecución del Sprint 9 (estado de tareas, secuencia semanal, dependencias, pendientes futuros) — ✅ Actualizado con estado de ejecución |
| `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` | Plan maestro del sistema de roles (fuente principal, 8 fases, matriz de permisos, modelo de datos) — ✅ Actualizado con sección 9 (cambios de código) |
| `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.pdf` | Versión PDF del plan maestro del sistema de roles — ⏳ Pendiente regeneración |
| `app/src/hooks/useAuth.ts` | Corrección bucle infinito: `useRef`, dependencias `[]`, `ultimoUserIdConsultado` | ✅ Modificado |
| `app/src/components/pages/Register.tsx` | Uso de RPC `registrar_cliente_completo`, navegación directa a Dashboard | ✅ Modificado |
| `app/src/components/pages/Login.tsx` | Estado `redirecting`, ocultar aviso "Ya hay una sesión activa" | ✅ Modificado |
| `app/src/components/pages/Clientes.tsx` | `eliminarCliente` usa Edge Function `eliminar-cliente-completo` | ✅ Modificado |
| `app/src/components/pages/NuevoCliente.tsx` | Campo `password`, Edge Function `crear-cliente-completo` | ✅ Modificado |
| `supabase/functions/registrar-cliente-completo/index.ts` | Edge Function RPC para `profiles`, `user_roles`, `clients` | ✅ Nuevo · Desplegado |
| `supabase/functions/eliminar-cliente-completo/index.ts` | Edge Function con CORS fix para eliminación completa | ✅ Nuevo · Desplegado |
| `supabase/functions/crear-cliente-completo/index.ts` | Edge Function con `auth.admin.createUser` para usuario completo | ✅ Nuevo · Desplegado |
| SQL: `registrar_cliente_completo` | Función PL/pgSQL `SECURITY DEFINER` en BD | ✅ Nuevo · En BD |

---

## 4. Integración con el ciclo existente

El Sprint 9 se integra como un **sprint de seguridad y acceso** posterior a las extensiones S8_EXT3. No reemplaza ningún sprint existente; se añade como un nuevo ciclo de 2 semanas con 24 puntos.

**Trazabilidad con documentos de arquitectura:**
- `architecture/ADR-04_autenticacion_autorizacion.md` — Decisión de autenticación aprobada (Supabase Auth, JWT, MFA)
- `architecture/SOP_autenticacion_roles.md` — Procedimiento operativo de autenticación y roles
- `architecture/ADR-03_modelo_datos_RLS.md` — Modelo de datos y políticas RLS
- `architecture/task_plan.md` — Plano maestro con trazabilidad RF/RNF (§17)
- `architecture/progress.md` — Bitácora de ejecución global

---

## 5. Próximos pasos

1. Ejecutar T9.1 y T9.2 en la Semana 17 (modelo de datos, autenticación, Header).
2. Ejecutar T9.3 a T9.8 en la Semana 18 (RLS, menú lateral, vistas, modales CRUD, auditoría, UAT).
3. Actualizar `architecture/task_plan.md` §17 con la nueva trazabilidad RF/RNF tras cierre del sprint.
4. Planificar el siguiente sprint (hardening de roles, MFA/RF-23, o post-go-live).

---

*Documento generado automáticamente a partir de `planes/roles_sistema/PLAN_TRABAJO_SISTEMA_ROLES.md` y los archivos de arquitectura del proyecto.  
Versión: 1.1 · 29 de diciembre de 2026*
