# 📈 DATOS REALES DEL MERCADO FINANCIERO

**Fecha y hora (UTC):** 2026-12-31T19:56:06.095Z
**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data.

## Precios obtenidos

| Proveedor | Activo | Símbolo | Precio (USD) | Cambio 24h | Tendencia | Estado | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gold API | XAU/USD | XAU/USD | 3575,56 | +0,00% | al alza | OK | 566.166792 |
| Gold API | XAG/USD | XAG/USD | 42,37 | +0,00% | al alza | OK | 566.760041 |
| Gold API | HG/USD | HG/USD | 5,41 | +0,00% | al alza | OK | 179.339541 |
| Binance | BTC/USD | BTC/USD | 49.360,18 | +1,99% | al alza | OK | 334.168125 |
| Binance | ETH/USD | ETH/USD | 1591,30 | +2,01% | al alza | OK | 268.569542 |

## Observaciones
- Los precios se obtuvieron de APIs públicas: **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum).
- Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, etc.) usan fallback a mockData.
- El hook `useLiveMarketData.ts` implementa caché de 5 minutos y rate limiting por proveedor para evitar HTTP 429.
