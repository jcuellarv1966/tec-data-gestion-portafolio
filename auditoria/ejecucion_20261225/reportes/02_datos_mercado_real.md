# 📈 DATOS REALES DEL MERCADO FINANCIERO

Fecha UTC: 2026-12-25T10:44:16.131Z · Día de mercado: Friday (posibles cotizaciones de cierre/festivo).

Se consultaron los mismos proveedores y endpoints que usa `app/src/hooks/useLiveMarketData.ts`, más fuentes de contraste (Twelve Data, Yahoo Finance, TradingView).

## Cotizaciones obtenidas

| Símbolo | Descripción | Proveedor | Precio | Cambio % | HTTP | ms | Estado | Timestamp fuente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| XAU/USD | Oro | Gold API | 3636,99 | — | 200 | 590.47 | OK | 2026-12-25T10:44:11Z |
| XAG/USD | Plata | Gold API | 42,62 | — | 200 | 551.9 | OK | 2026-12-25T10:44:11Z |
| HG/USD | Cobre | Gold API | 5,41 | — | 200 | 176.49 | OK | 2026-12-25T10:44:14Z |
| BTC/USD | Bitcoin | Binance | 50.585,49 | +4,68% | 200 | 568.63 | OK | 2026-12-25T10:44:17.013Z |
| ETH/USD | Ethereum | Binance | 1618,76 | +3,06% | 200 | 294.7 | OK | 2026-12-25T10:44:18.012Z |
| SPX | S&P 500 | Finnhub | — | — | 200 | 566.29 | SIN_COTIZACION (c=0) | — |
| IXIC | NASDAQ | Finnhub | — | — | 200 | 240.15 | SIN_COTIZACION (c=0) | — |
| AAPL | Apple | Finnhub | 345,67 | +0,95% | 200 | 242.39 | OK | 2026-12-24T21:00:00.000Z |
| MSFT | Microsoft | Finnhub | 466,63 | +1,40% | 200 | 242.86 | OK | 2026-12-24T21:00:00.000Z |
| GOOGL | Alphabet | Finnhub | 292,91 | +1,21% | 200 | 243.88 | OK | 2026-12-24T21:00:00.000Z |
| AMZN | Amazon | Finnhub | 274,21 | +0,35% | 200 | 245.92 | OK | 2026-12-24T21:00:00.000Z |
| NVDA | NVIDIA | Finnhub | 141,83 | +0,72% | 200 | 245.36 | OK | 2026-12-24T21:00:00.000Z |
| META | Meta | Finnhub | 736,89 | +0,91% | 200 | 262.09 | OK | 2026-12-24T21:00:00.000Z |
| TSLA | Tesla | Finnhub | 393,52 | -0,13% | 200 | 265.01 | OK | 2026-12-24T21:00:00.000Z |
| WTI/USD | Petróleo WTI | Finnhub | — | — | 200 | 257.97 | SIN_COTIZACION (c=0) | — |
| AAPL | Apple (cross-check) | Twelve Data | 345,74 | — | 200 | 593.83 | OK | — |
| SPX | SP:SPX (TradingView) | TradingView | 7430,93 | +0,71% | 200 | 507.02 | OK | — |
| IXIC | NASDAQ:IXIC (TradingView) | TradingView | 25.187,15 | +0,63% | 200 | 507.02 | OK | — |
| WTI/USD | NYMEX:CL1! (TradingView) | TradingView | 80,93 | -0,44% | 200 | 622.59 | OK | — |
| XAU/USD | COMEX:GC1! (TradingView) | TradingView | — | +0,78% | 200 | 622.59 | OK | — |
| XAG/USD | COMEX:SI1! (TradingView) | TradingView | — | +2,26% | 200 | 622.59 | OK | — |
| HG/USD | COMEX:HG1! (TradingView) | TradingView | — | +0,77% | 200 | 622.59 | OK | — |

## Salud por proveedor (agrupado)

| Proveedor | Llamadas | OK | Latencia media (ms) | Estado |
| --- | --- | --- | --- | --- |
| Gold API | 3 | 3 | 439.62 | SALUDABLE |
| Binance | 2 | 2 | 431.67 | SALUDABLE |
| Finnhub | 10 | 10 | 281.19 | SALUDABLE |
| Twelve Data | 1 | 1 | 593.83 | SALUDABLE |
| TradingView | 2 | 2 | 564.81 | SALUDABLE |
