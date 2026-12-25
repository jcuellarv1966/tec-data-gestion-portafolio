# 🔗 AUDITORÍA DE CONSISTENCIA

## 3.1 Catálogo (`mockData.js`) vs mercado real

Se compara el precio semilla con el proveedor primario que `useLiveMarketData.ts` utiliza en el refresh completo.

| Símbolo | Proveedor real | Precio mock | Precio real | Desviación | Mock obsoleto (≥5%) | Formato es-ES 2dec | Rango día | Signo cambio/up |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| XAU/USD | Gold API | 3.657,75 | 3636,99 | -0.57% | NO | OK | OK | OK |
| BTC/USD | Binance | 97.432,10 | 50.585,49 | -48.08% | ⚠️ SÍ | OK | OK | OK |
| SPX | TradingView | 5.842,10 | 7430,93 | +27.2% | ⚠️ SÍ | OK | OK | OK |
| IXIC | TradingView | 18.350,20 | 25.187,15 | +37.26% | ⚠️ SÍ | OK | OK | OK |
| WTI/USD | TradingView | 71,85 | 80,93 | +12.64% | ⚠️ SÍ | OK | OK | OK |
| HG/USD | Gold API | 4,312 | 5,41 | +25.57% | ⚠️ SÍ | ⚠️ 3 dec | OK | OK |
| XAG/USD | Gold API | 30,12 | 42,62 | +41.51% | ⚠️ SÍ | OK | OK | OK |
| AAPL | Finnhub | 218,50 | 345,67 | +58.2% | ⚠️ SÍ | OK | OK | OK |
| MSFT | Finnhub | 382,10 | 466,63 | +22.12% | ⚠️ SÍ | OK | OK | OK |
| GOOGL | Finnhub | 168,40 | 292,91 | +73.94% | ⚠️ SÍ | OK | OK | OK |
| AMZN | Finnhub | 194,70 | 274,21 | +40.84% | ⚠️ SÍ | OK | OK | OK |
| NVDA | Finnhub | 134,20 | 141,83 | +5.69% | ⚠️ SÍ | OK | OK | OK |
| META | Finnhub | 512,30 | 736,89 | +43.84% | ⚠️ SÍ | OK | OK | OK |
| TSLA | Finnhub | 245,90 | 393,52 | +60.03% | ⚠️ SÍ | OK | OK | OK |

### Formato y coherencia interna
- Formato es-ES con 2 decimales: **13/14** (excepciones: HG/USD).
- `rangoDia.min <= precio <= rangoDia.max`: **14/14**.
- coherencia `cambio` vs `up`: **14/14**.
- Activos con desviación ≥5% (fallback peligroso): **13/14**.

## 3.2 Consistencia entre proveedores (cross-check)

| Activo | Fuente | Precio | Desviación vs 1ª fuente |
| --- | --- | --- | --- |
| AAPL | Finnhub | 345.67 | 0 |
| AAPL | Twelve Data | 345.73999 | 0.02 |
| SPX (índice) | TradingView SP:SPX | 7430.93 | 0 |
| SPX (índice) | Mock (fallback Finnhub c=0) | 5842.1 | -21.38 |
| IXIC (índice) | TradingView NASDAQ:IXIC | 25187.1508 | 0 |
| IXIC (índice) | Mock (fallback Finnhub c=0) | 18350.2 | -27.14 |
| XAU/USD (oro spot vs futuros) | Gold API XAU | 3636.98999 | 0 |

## 3.3 Contratos de API propios

| Ruta | Método | Esperado | Obtenido | HTTP | Conforme |
| --- | --- | --- | --- | --- | --- |
| /api/yahoo/AAPL?range=1mo&interval=1d | GET | JSON de Yahoo Finance | text/html; charset=utf-8 | 200 | false |
| /api/market-update | GET | 405 Method Not Allowed | text/html; charset=utf-8 | 200 | false |
| /api/market-webhook | GET | 405 Method Not Allowed | text/html; charset=utf-8 | 200 | false |

## 3.4 Shell SPA y cabeceras
- Todas las rutas auditadas devuelven `index.html` con `id="root"` (SPA fallback) en producción.
