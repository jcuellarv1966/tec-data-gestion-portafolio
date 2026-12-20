# ADR-05 · Estrategia de ingesta de datos de mercado

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se debe definir cómo se obtienen, normalizan y almacenan las cotizaciones de mercado de 14 activos, con mecanismo de respaldo y estado de conexión visible.

## 2. Decisión
Se adoptan los siguientes proveedores y estrategia de ingesta:

| Proveedor | Activos | Acceso | Uso previsto |
|---|---|---|---|
| Binance WebSocket | BTC/USDT | Sin clave | Tick en tiempo real |
| Gold Price API | XAU, XAG, Cu, BTC, ETH | Sin clave, CORS | Metales y cobre |
| Twelve Data | Acciones, ETFs, forex, cripto, materias primas | Clave | Cotizaciones e histórico OHLC |
| Alpha Vantage | WTI, índices, fundamentales | Clave | Petróleo y datos complementarios |

## 3. Estrategia de ingesta
- **UPSERT en `quotes`** por `(asset_id, timestamp)`.
- **Fallback determinista** cuando falla el proveedor (flag `is_simulated`).
- **pg_cron cada 15 min** para sincronización automática.
- **Caché y rate limiting** en Edge Functions.
- **Estado de conexión visible** por proveedor (RF-11).
- **Modo simulación señalado** cuando no hay licencia comercial vigente.

## 4. Reglas de fallback
- Si `allow_fallback=false` y un proveedor falla → `status="error"`, `ok=false`, **nunca fallback** (gemini.md §2.3).
- La serie determinista es **fallback explícito, nunca verdad contable** (invariante I-07).
- Sin licencia comercial vigente, no hay datos en vivo para clientes (invariante I-11).

## 5. Consecuencias
- R1: el plan gratuito de Twelve Data no puede usarse para mostrar datos a clientes; debe contratarse plan business antes del Sprint 4.
- La latencia o caída de APIs se mitiga con caché, reintentos, fallback determinista y estado visible (R2).

## 6. Relación con otros ADR
- ADR-02: las Edge Functions ejecutan la ingesta en la capa 2.
- ADR-03: la tabla `quotes` almacena los datos ingestaos.
- ADR-06: las claves de proveedor se almacenan como project secrets, nunca en el cliente.

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19  
**Checkpoint:** Gate E (Sprint 0) — Cerrado