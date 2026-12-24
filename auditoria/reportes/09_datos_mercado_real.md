# 📈 DATOS REALES DEL MERCADO FINANCIERO

**Fecha y hora (UTC):** 2026-12-24T16:56:01.976Z
**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data.

## Precios obtenidos

| Proveedor | Activo | Símbolo | Precio (USD) | Cambio 24h | Tendencia | Estado | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gold API | XAU/USD | XAU/USD | 3631,11 | +0,00% | al alza | OK | 522.914666 |
| Gold API | XAG/USD | XAG/USD | 42,56 | +0,00% | al alza | OK | 472.730541 |
| Gold API | HG/USD | HG/USD | 5,41 | +0,00% | al alza | OK | 163.693833 |
| Binance | BTC/USD | BTC/USD | 49.847,74 | +6,36% | al alza | OK | 564.652542 |
| Binance | ETH/USD | ETH/USD | 1583,17 | +5,12% | al alza | OK | 404.943792 |

## Observaciones
- Los precios se obtuvieron de APIs públicas: **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum).
- Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, etc.) usan fallback a mockData.
- El hook `useLiveMarketData.ts` implementa caché de 5 minutos y rate limiting por proveedor para evitar HTTP 429.
