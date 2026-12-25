# Evidencia de Licencia / Plan · Twelve Data (Actualizado 25/12/2026)

**Titular:** Jorge Eduardo Cuellar Velasquez  
**Servicio:** Twelve Data API  
**Plan:** Basic 8  
**Estado:** Activo y verificado mediante handshake (HTTP 200, `quote_shape_ok`)  
**Fecha de registro:** 2026-12-21  
**Última verificación de conectividad:** 2026-12-25 (auditoría integral de 6 proveedores: Gold API, Binance, Finnhub, Twelve Data, TradingView y Yahoo Finance)

Esta evidencia certifica la suscripción activa al proveedor de datos de mercado Twelve Data para el funcionamiento en producción de la plataforma Tec Data · Gestión Integral de Activos Financieros.

**Verificación 25/12/2026:**
- Se reejecutó la auditoría integral de resiliencia, consistencia y stress con datos reales de 6 proveedores.
- Se obtuvieron 19/22 cotizaciones válidas de proveedores externos (Gold API, Binance, Finnhub, Twelve Data, TradingView, Yahoo Finance).
- El despliegue de producción fue redesplegado (`dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`) con 14/14 cotizaciones `(Live)` verificadas en navegador.
- Se verificó la degradación graceful ante fallos de proveedores (fallback a precios de referencia marcados como `stale`).
- Evidencia completa: `auditoria/ejecucion_20261225/reportes/00_REPORTE_MAESTRO_20261225.md`.
