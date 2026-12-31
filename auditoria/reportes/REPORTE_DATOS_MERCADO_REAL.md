# 📈 DATOS REALES DEL MERCADO FINANCIERO

**Fecha y hora (UTC):** 2026-12-31T19:37:58.595Z
**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data y usarlos como evidencia de las pruebas de auditoría.

## Precios obtenidos en vivo

| Proveedor | Activo | Símbolo | Precio (USD) | Cambio 24h (%) | Estado | Latencia (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| Gold API | Oro | XAU/USD | 3577,85 |  | OK | 506.620583 |
| Gold API | Plata | XAG/USD | 42,42 |  | OK | 466.173125 |
| Gold API | Cobre | HG/USD | 5,41 |  | OK | 155.889666 |
| Binance | Bitcoin | BTC/USD | 49.360,23 | 2.227 | OK | 534.118166 |
| TradingView | S&P 500 | SPX | 7243,08 | -1.205220256866314 | OK | 296.626125 |
| TradingView | NASDAQ | IXIC | 24.397,83 | -1.3424603176929955 | OK | 296.626125 |
| TradingView | Petróleo WTI | WTI/USD | 80,76 | 5.762179151388168 | OK | 190.687834 |

## Observaciones
- Precios obtenidos de **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum), ambos públicos y sin clave de API.
- Índices (SPX, NASDAQ) y crudo (WTI) obtenidos del scanner público de **TradingView**.
- Las acciones (AAPL, MSFT, GOOGL, AMZN, NVDA, META, TSLA) requieren proxy serverless /api/quote (Finnhub/Twelve Data) con clave en servidor; no se consultaron directamente desde el cliente en esta auditoría.
- El hook useLiveMarketData implementa caché de 5 min y rate limiting por proveedor para evitar HTTP 429.
