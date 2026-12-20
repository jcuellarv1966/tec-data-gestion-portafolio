# SOP · Modelo de datos y políticas RLS

** Versión:** 1.0.0 · **Fecha:** 2026-12-19 · **Dueño:** Piloto del Sistema
** Referencia:** `architecture/ADR-03_modelo_datos_RLS.md`, `gemini.md` §2.4 (PortfolioValuation), §4 (Invariantes I-01, I-04, I-05, I-11)

> Este SOP se actualiza **antes** que el código. Si el modelo de datos cambia, editar este archivo primero.

---

## 1. Objetivo

Definir el procedimiento operativo para el modelo de datos PostgreSQL con 14 tablas núcleo, integridad referencial, índices y políticas RLS (Row Level Security), garantizando que ninguna tabla quede sin protección de nivel de fila.

---

## 2. Entradas

- `architecture/ADR-03_modelo_datos_RLS.md` (decisión de modelo de datos aprobada).
- `gemini.md` §2.4 (esquemas Input/Output de PortfolioValuation).
- `gemini.md` §4 (Invariantes I-01, I-04, I-05, I-11).

---

## 3. Tablas núcleo (14 tablas con RLS)

| Tabla | Propósito | RLS | Rol principal |
|-------|-----------|-----|---------------|
| `profiles` | Perfiles de usuario (extiende Supabase Auth) | Sí | admin, gestor, analista, cliente |
| `clients` | Alta de clientes, KYC documental y perfil de riesgo | Sí | admin, gestor |
| `accounts` | Cuentas de cartera por cliente | Sí | admin, gestor, cliente (su cuenta) |
| `assets` | Catálogo de 14 activos (materias primas, cripto, índices, acciones) | Sí | admin, gestor, analista, cliente |
| `quotes` | Cotizaciones en vivo con caché y fallback | Sí | admin, gestor, analista, cliente |
| `portfolios` | Carteras con objetivo y benchmark | Sí | admin, gestor, cliente (su cartera) |
| `holdings` | Posiciones por cartera y activo | Sí | admin, gestor, cliente (sus posiciones) |
| `transactions` | Movimientos (compra, venta, dividendos, comisiones) | Sí | admin, gestor, cliente (sus transacciones) |
| `alerts` | Reglas de alerta por precio, variación o volatilidad | Sí | admin, gestor, cliente (sus alertas) |
| `alert_events` | Disparos de alertas | Sí | admin, gestor, cliente (sus eventos) |
| `reports` | Reportes PDF y CSV generados | Sí | admin, gestor, cliente (sus reportes) |
| `integrations` | Estado de integraciones y secretos de proveedores | Sí | admin |
| `audit_log` | Bitácora de auditoría (actor, acción, tabla, registro, fecha) | Sí | admin |
| `notification_queue` | Notificaciones por correo y bandeja interna | Sí | admin, gestor, cliente (sus notificaciones) |

---

## 4. Estrategia RLS

1. **Toda tabla tiene RLS habilitado** (invariante I-01).
2. Las políticas se definen por rol: `admin`, `gestor`, `analista`, `cliente`.
3. `service_role` solo se usa en Edge Functions, nunca en el cliente (invariante I-02).
4. Las pruebas pgTAP verifican todas las políticas en Sprint 2.

---

## 5. Estrategia de ingesta de datos

1. **UPSERT en `quotes`** por `(asset_id, timestamp)`.
2. **Fallback determinista** cuando falla el proveedor (flag `is_simulated`).
3. **`pg_cron` cada 15 min** para sincronización automática.
4. **Caché y rate limiting** en Edge Functions.

---

## 6. Reglas de datos (Invariantes)

| ID | Invariante | Aplicación |
|----|-----------|------------|
| I-01 | Toda tabla de Supabase tiene RLS habilitado | Verificación en `pg_policies` (Fase T) |
| I-04 | Importes monetarios usan `Decimal`/centavos; prohibido `float` | Revisión estática + test de suma |
| I-05 | Timestamps UTC ISO-8601; formato `es-ES` solo en presentación | Test de formato |
| I-11 | Sin licencia comercial vigente no hay datos en vivo para clientes | Acta en `findings.md` |

---

## 7. Casos extremos

| Caso | Acción |
|------|--------|
| Intento de insertar en tabla sin RLS | Bloqueo; la migración debe incluir `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` |
| Uso de `float` para importes monetarios | Rechazo en revisión de código; usar `Decimal` o `NUMERIC` |
| Timestamp sin sufijo `Z` | Rechazo; usar UTC ISO-8601 |
| Datos en vivo sin licencia comercial | `status="error"`, `is_simulated=true`, nunca mostrar precio vigente |

---

## 8. Salidas

Este SOP no genera artefactos de salida directos. Su cumplimiento se verifica mediante:
- Migraciones versionadas y aplicables en development y staging.
- Pruebas pgTAP de políticas RLS (Sprint 2).
- Pruebas de aislamiento entre roles (Sprint 3, pgTAP).

---

## 9. Auto-templado

Cualquier fallo de cumplimiento de este SOP se corrige aquí primero, luego en el código/migraciones afectadas, y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-19  
**Fase:** A (Arquitectura) · **Estado:** Creado bajo Nivel Verde
