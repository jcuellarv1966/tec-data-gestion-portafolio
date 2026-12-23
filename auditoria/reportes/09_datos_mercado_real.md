# 📈 DATOS REALES DEL MERCADO FINANCIERO

**Fecha y hora (UTC):** 2026-12-23T14:47:25.823Z
**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data.

## Precios obtenidos

| Proveedor | Activo | Símbolo | Precio (USD) | Cambio 24h | Tendencia | Estado | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gold API | XAU/USD | XAU/USD | 3587,02 | +0,00% | al alza | OK | 536.095167 |
| Gold API | XAG/USD | XAG/USD | 41,24 | +0,00% | al alza | OK | 469.267708 |
| Gold API | HG/USD | HG/USD | 5,36 | +0,00% | al alza | OK | 178.800709 |
| Binance | BTC/USD | BTC/USD | 46.570,61 | +2,60% | al alza | OK | 309.457709 |
| Binance | ETH/USD | ETH/USD | 1495,44 | +1,46% | al alza | OK | 262.808084 |

## Observaciones
- Los precios se obtuvieron de APIs públicas: **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum).
- Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, etc.) usan fallback a mockData.
- El hook `useLiveMarketData.ts` implementa caché de 5 minutos y rate limiting por proveedor para evitar HTTP 429.
