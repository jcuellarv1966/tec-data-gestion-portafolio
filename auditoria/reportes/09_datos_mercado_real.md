# 📈 DATOS REALES DEL MERCADO FINANCIERO

**Fecha y hora (UTC):** 2026-12-28T12:51:14.550Z
**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data.

## Precios obtenidos

| Proveedor | Activo | Símbolo | Precio (USD) | Cambio 24h | Tendencia | Estado | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gold API | XAU/USD | XAU/USD | 3592,49 | +0,00% | al alza | OK | 512.736083 |
| Gold API | XAG/USD | XAG/USD | 41,66 | +0,00% | al alza | OK | 471.747458 |
| Gold API | HG/USD | HG/USD | 5,41 | +0,00% | al alza | OK | 158.187958 |
| Binance | BTC/USD | BTC/USD | 48.336,98 | -3,01% | a la baja | OK | 301.680667 |
| Binance | ETH/USD | ETH/USD | 1535,85 | -3,63% | a la baja | OK | 255.678875 |

## Observaciones
- Los precios se obtuvieron de APIs públicas: **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum).
- Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, etc.) usan fallback a mockData.
- El hook `useLiveMarketData.ts` implementa caché de 5 minutos y rate limiting por proveedor para evitar HTTP 429.
