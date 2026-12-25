# 📈 DATOS REALES DEL MERCADO FINANCIERO

Fecha UTC: 2026-12-25T15:46:01.318Z · Día de mercado: Friday (posibles cotizaciones de cierre/festivo).

Se consultaron los mismos proveedores y endpoints que usa `app/src/hooks/useLiveMarketData.ts`, más fuentes de contraste (Twelve Data, Yahoo Finance, TradingView).

## Cotizaciones obtenidas

| Símbolo | Descripción | Proveedor | Precio | Cambio % | HTTP | ms | Estado | Timestamp fuente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| XAU/USD | Oro | Gold API | 3636,99 | — | 200 | 515.09 | OK | 2026-12-25T15:45:42Z |
| XAG/USD | Plata | Gold API | 42,62 | — | 200 | 480.62 | OK | 2026-12-25T15:45:41Z |
| HG/USD | Cobre | Gold API | 5,41 | — | 200 | 157.78 | OK | 2026-12-25T15:45:44Z |
| BTC/USD | Bitcoin | Binance | 49.230,91 | -0,05% | 200 | 294.84 | OK | 2026-12-25T15:46:02.011Z |
| ETH/USD | Ethereum | Binance | 1566,43 | -0,66% | 200 | 264.6 | OK | 2026-12-25T15:46:02.013Z |
| SPX | S&P 500 | Finnhub | — | — | 200 | 559.84 | SIN_COTIZACION (c=0) | — |
| IXIC | NASDAQ | Finnhub | — | — | 200 | 237.09 | SIN_COTIZACION (c=0) | — |
| AAPL | Apple | Finnhub | 345,71 | +0,96% | 200 | 241.45 | OK | 2026-12-24T21:00:00.000Z |
| MSFT | Microsoft | Finnhub | 466,67 | +1,40% | 200 | 237.37 | OK | 2026-12-24T21:00:00.000Z |
| GOOGL | Alphabet | Finnhub | 292,95 | +1,22% | 200 | 242.98 | OK | 2026-12-24T21:00:00.000Z |
| AMZN | Amazon | Finnhub | 274,25 | +0,37% | 200 | 234.88 | OK | 2026-12-24T21:00:00.000Z |
| NVDA | NVIDIA | Finnhub | 141,86 | +0,75% | 200 | 236.4 | OK | 2026-12-24T21:00:00.000Z |
| META | Meta | Finnhub | 736,93 | +0,92% | 200 | 236.61 | OK | 2026-12-24T21:00:00.000Z |
| TSLA | Tesla | Finnhub | 393,56 | -0,12% | 200 | 239.22 | OK | 2026-12-24T21:00:00.000Z |
| WTI/USD | Petróleo WTI | Finnhub | — | — | 200 | 235.8 | SIN_COTIZACION (c=0) | — |
| AAPL | Apple (cross-check) | Twelve Data | 345,74 | — | 200 | 598.64 | OK | — |
| SPX | SP:SPX (TradingView) | TradingView | 7430,93 | +0,71% | 200 | 347.82 | OK | — |
| IXIC | NASDAQ:IXIC (TradingView) | TradingView | 25.187,15 | +0,63% | 200 | 347.82 | OK | — |
| WTI/USD | NYMEX:CL1! (TradingView) | TradingView | 80,93 | -0,44% | 200 | 342.81 | OK | — |
| XAU/USD | COMEX:GC1! (TradingView) | TradingView | — | +0,78% | 200 | 342.81 | OK | — |
| XAG/USD | COMEX:SI1! (TradingView) | TradingView | — | +2,26% | 200 | 342.81 | OK | — |
| HG/USD | COMEX:HG1! (TradingView) | TradingView | — | +0,77% | 200 | 342.81 | OK | — |

## Salud por proveedor (agrupado)

| Proveedor | Llamadas | OK | Latencia media (ms) | Estado |
| --- | --- | --- | --- | --- |
| Gold API | 3 | 3 | 384.5 | SALUDABLE |
| Binance | 2 | 2 | 279.72 | SALUDABLE |
| Finnhub | 10 | 10 | 270.16 | SALUDABLE |
| Twelve Data | 1 | 1 | 598.64 | SALUDABLE |
| TradingView | 2 | 2 | 345.32 | SALUDABLE |
