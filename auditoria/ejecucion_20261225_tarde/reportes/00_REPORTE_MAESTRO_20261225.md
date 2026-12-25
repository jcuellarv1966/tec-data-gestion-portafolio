# 📑 REPORTE MAESTRO — AUDITORÍA TEC DATA · 25/12/2026

Ejecutado: 25/12/2026, 10:46:01 a. m. · UTC 2026-12-25T15:46:01.318Z

## Resumen

**Ejecutado:** 25/12/2026, 10:46:01 a. m. (America/Bogota) · **Inicio UTC:** 2026-12-25T15:46:01.318Z
**Objetivo:** Auditoría de resiliencia, consistencia y stress contra la app en producción usando datos reales del mercado financiero.

## Veredicto: ⚠️ REQUIERE ATENCIÓN

| Dimensión | Resultado | Semáforo |
|---|---|---|
| Datos reales obtenidos | 19/22 cotizaciones válidas de 6 proveedores | 🟢 |
| Proveedores externos | 18/18 pruebas OK | 🟢 |
| Disponibilidad SPA producción | 17/17 rutas HTTP 200 + root | 🟢 |
| Consistencia catálogo vs real | 1/14 con desviación <5% | 🟡 |
| Cross-provider | 7 comparativas ejecutadas | 🟡 |
| Resiliencia ante fallos | 16/16 controles superados | 🟢 |
| Endpoints propios /api/* | 0 devuelven HTML en lugar de JSON/405 | 🔴 |
| RNF-13 (500 VUs) | 100% OK · p95 440.07ms · 943.5 RPS | 🟢 |
| Resiliencia navegador (Playwright) | No ejecutada | 🟡 |
| Hallazgos | 3 totales (0 críticos, 2 altos) | 🔴 |

## Hallazgos prioritarios

| ID | Severidad | Título |
| --- | --- | --- |
| H-02 | ALTO | Símbolos de índices y crudo mapeados a Finnhub devuelven c=0 |
| H-03 | ALTO | mockData con precios semilla muy desviados del mercado real (fallback silencioso) |
| H-07 | INFORMATIVO | Servidor de desarrollo local no activo durante la auditoría |

## Índice de reportes

1. [Datos reales del mercado](./02_datos_mercado_real.md)
2. [Consistencia de datos y contratos](./03_consistencia.md)
3. [Resiliencia (proveedores, fallback y endpoints)](./04_resiliencia.md)
4. [Stress y pruebas de carga](./05_stress_carga.md)
5. [Hallazgos y plan de remediación](./06_hallazgos_y_remediacion.md)
6. [Disponibilidad de rutas](./07_disponibilidad_rutas.md)
7. [Resiliencia en navegador real (Playwright)](./08_resiliencia_navegador.md)

> Credenciales utilizadas (solo para consultas, nunca impresas): Twelve Data a376…fdf9 (len=32), Finnhub cgpi…lvsg (len=40).

## Datos reales (tabla consolidada)

| Símbolo | Proveedor | Precio | Cambio 24h | ms |
| --- | --- | --- | --- | --- |
| XAU/USD | Gold API | 3636,99 | — | 515.09 |
| XAG/USD | Gold API | 42,62 | — | 480.62 |
| HG/USD | Gold API | 5,41 | — | 157.78 |
| BTC/USD | Binance | 49.230,91 | -0,05% | 294.84 |
| ETH/USD | Binance | 1566,43 | -0,66% | 264.6 |
| AAPL | Finnhub | 345,71 | +0,96% | 241.45 |
| MSFT | Finnhub | 466,67 | +1,40% | 237.37 |
| GOOGL | Finnhub | 292,95 | +1,22% | 242.98 |
| AMZN | Finnhub | 274,25 | +0,37% | 234.88 |
| NVDA | Finnhub | 141,86 | +0,75% | 236.4 |
| META | Finnhub | 736,93 | +0,92% | 236.61 |
| TSLA | Finnhub | 393,56 | -0,12% | 239.22 |
| AAPL | Twelve Data | 345,74 | — | 598.64 |
| SPX | TradingView | 7430,93 | +0,71% | 347.82 |
| IXIC | TradingView | 25.187,15 | +0,63% | 347.82 |
| WTI/USD | TradingView | 80,93 | -0,44% | 342.81 |
| XAU/USD | TradingView | — | +0,78% | 342.81 |
| XAG/USD | TradingView | — | +2,26% | 342.81 |
| HG/USD | TradingView | — | +0,77% | 342.81 |

## Hallazgos (detalle completo en 06_hallazgos_y_remediacion.md)

| ID | Severidad | Hallazgo |
| --- | --- | --- |
| H-02 | ALTO | Símbolos de índices y crudo mapeados a Finnhub devuelven c=0 |
| H-03 | ALTO | mockData con precios semilla muy desviados del mercado real (fallback silencioso) |
| H-07 | INFORMATIVO | Servidor de desarrollo local no activo durante la auditoría |
