# SOP · Seguridad, secretos y cumplimiento

** Versión:** 1.0.0 · **Fecha:** 2026-12-19 · **Dueño:** Piloto del Sistema
** Referencia:** `architecture/ADR-06_seguridad_secretos.md`, `gemini.md` §4 (Invariantes I-02, I-03, I-04, I-05), `architecture/ADR-03_modelo_datos_RLS.md`

> Este SOP se actualiza **antes** que el código. Si las reglas de seguridad cambian, editar este archivo primero.

---

## 1. Objetivo

Definir el procedimiento operativo para seguridad, manejo de secretos y cumplimiento normativo, garantizando que ningún secreto se filtre y que los controles de acceso se apliquen consistentemente.

---

## 2. Entradas

- `architecture/ADR-06_seguridad_secretos.md` (decisión de seguridad aprobada).
- `gemini.md` §4 (Invariantes arquitectónicas).
- `architecture/ADR-03_modelo_datos_RLS.md` (modelo de datos con RLS).

---

## 3. Controles de seguridad

| Control | Implementación | Sprint |
|---------|----------------|--------|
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

---

## 4. Reglas de secretos (obligatorias)

1. **Ningún secreto se versiona ni se envía al navegador** (invariante I-03).
2. **`service_role` solo se usa en Edge Functions**, nunca en el cliente (invariante I-02).
3. Las claves de proveedores se configuran como Supabase project secrets.
4. El archivo `.env.example` contiene solo nombres de variables, sin valores.
5. Ningún secreto se imprime en salidas; se usa `***REDACTED***`.

---

## 5. Reglas de cumplimiento

| Regla | Descripción | Referencia |
|-------|-------------|------------|
| Licencia comercial de datos | Antes de mostrar precios a clientes, debe contratarse plan business de Twelve Data | R1, acta pendiente en `findings.md` §12 |
| Aviso de riesgo visible | Los datos pueden tener retraso y no constituyen asesoramiento financiero | RF-22 |
| Dinero con decimales | `Decimal`/centavos; prohibido `float` | Invariante I-04 |
| Timestamps UTC ISO-8601 | Todos los timestamps en UTC con sufijo `Z` | Invariante I-05 |
| Accesibilidad | WCAG 2.2 AA en la interfaz | Invariante de interfaz |

---

## 6. Casos extremos

| Caso | Acción |
|------|--------|
| Secreto detectado en repositorio | Bloqueo inmediato; rotar clave y revisar historial |
| `service_role` en bundle del cliente | Rechazo de build; revisión de imports |
| Sin licencia comercial de datos | Go-live bloqueado; modo simulación activado (I-11) |
| Pentest OWASP ZAP con hallazgos alta severidad | No se considera sprint completo (Sprint 7) |

---

## 7. Salidas

Este SOP no genera artefactos de salida directos. Su cumplimiento se verifica mediante:
- Escaneo de `.env` y bundles para detectar secretos.
- Revisión de imports en código cliente.
- Pruebas de pentest y carga (Sprint 7).

---

## 8. Auto-templado

Cualquier fallo de cumplimiento de este SOP se corrige aquí primero, luego en el código afectado, y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-19  
**Fase:** A (Arquitectura) · **Estado:** Creado bajo Nivel Verde
