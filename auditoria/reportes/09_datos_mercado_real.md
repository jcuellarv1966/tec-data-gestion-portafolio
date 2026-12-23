# 📈 DATOS REALES DEL MERCADO FINANCIERO

**Fecha y hora (UTC):** 2026-12-23T06:08:43.795Z
**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data.

## Precios obtenidos

| Proveedor | Activo | Símbolo | Precio (USD) | Cambio 24h | Tendencia | Estado | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gold API | XAU/USD | XAU/USD | 3592,80 | +0,00% | al alza | OK | 608.2815 |
| Gold API | XAG/USD | XAG/USD | 41,03 | +0,00% | al alza | OK | 573.534416 |
| Gold API | HG/USD | HG/USD | 5,36 | +0,00% | al alza | OK | 187.627791 |
| Binance | BTC/USD | BTC/USD | 47.143,04 | +5,22% | al alza | OK | 645.596334 |
| Binance | ETH/USD | ETH/USD | 1521,70 | +4,09% | al alza | OK | 275.247292 |

## Observaciones
- Los precios se obtuvieron de APIs públicas: **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum).
- Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, etc.) usan fallback a mockData.
- El hook `useLiveMarketData.ts` implementa caché de 5 minutos y rate limiting por proveedor para evitar HTTP 429.
