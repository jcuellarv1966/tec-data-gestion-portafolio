# ADR-03 · Modelo de datos y políticas RLS

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se debe modelar la base de datos PostgreSQL con integridad referencial, índices y políticas RLS (Row Level Security) para soportar clientes, carteras, activos, cotizaciones, movimientos, reportes, alertas y auditoría.

## 2. Decisión
Se definen **14 tablas núcleo** con RLS habilitado en todas:

| Tabla | Propósito |
|---|---|
| `profiles` | Perfiles de usuario (extiende Supabase Auth) |
| `clients` | Alta de clientes, KYC documental y perfil de riesgo |
| `accounts` | Cuentas de cartera por cliente |
| `assets` | Catálogo de 14 activos (materias primas, cripto, índices, acciones) |
| `quotes` | Cotizaciones en vivo con caché y fallback |
| `portfolios` | Carteras con objetivo y benchmark |
| `holdings` | Posiciones por cartera y activo |
| `transactions` | Movimientos (compra, venta, dividendos, comisiones) |
| `alerts` | Reglas de alerta por precio, variación o volatilidad |
| `alert_events` | Disparos de alertas |
| `reports` | Reportes PDF y CSV generados |
| `integrations` | Estado de integraciones y secretos de proveedores |
| `audit_log` | Bitácora de auditoría (actor, acción, tabla, registro, fecha) |
| `notification_queue` | Notificaciones por correo y bandeja interna |

## 3. Estrategia RLS
- **Toda tabla tiene RLS habilitado** (invariante I-01).
- Las políticas se definen por rol: `admin`, `gestor`, `analista`, `cliente`.
- `service_role` solo se usa en Edge Functions, nunca en el cliente (invariante I-02).
- Las pruebas pgTAP verifican todas las políticas en Sprint 2.

## 4. Estrategia de ingesta de datos
- UPSERT en `quotes` por `(asset_id, timestamp)`.
- Fallback determinista cuando falla el proveedor (flag `is_simulated`).
- `pg_cron` cada 15 min para sincronización.
- Caché y rate limiting en Edge Functions.

## 5. Consecuencias
- Las migraciones deben ser versionadas y aplicables en development y staging (DoD).
- Los importes monetarios usan `Decimal`/centavos; prohibido `float` (invariante I-04).
- Los timestamps son UTC ISO-8601 (invariante I-05).
- Sin licencia comercial vigente, no hay datos en vivo para clientes (invariante I-11).

## 6. Relación con otros ADR
- ADR-02: define la capa 3 (Supabase) que aloja este modelo de datos.
- ADR-04: define las políticas RLS y roles de autorización.
- ADR-05: define la ingesta que popula la tabla `quotes`.

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19  
**Checkpoint:** Gate E (Sprint 0) — Cerrado