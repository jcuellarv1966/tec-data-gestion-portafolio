# 📑 REPORTE MAESTRO — AUDITORÍA TEC DATA · 25/12/2026

## Resumen

**Ejecutado:** 25/12/2026, 5:44:16 a. m. (America/Bogota) · **Inicio UTC:** 2026-12-25T10:44:16.131Z
**Objetivo:** Auditoría de resiliencia, consistencia y stress contra la app en producción usando datos reales del mercado financiero.

## Veredicto: 🔴 NO APROBADO — HALLAZGOS CRÍTICOS

| Dimensión | Resultado | Semáforo |
|---|---|---|
| Datos reales obtenidos | 19/22 cotizaciones válidas de 6 proveedores | 🟢 |
| Proveedores externos | 18/18 pruebas OK | 🟢 |
| Disponibilidad SPA producción | 17/17 rutas HTTP 200 + root | 🟢 |
| Consistencia catálogo vs real | 1/14 con desviación <5% | 🟡 |
| Cross-provider | 7 comparativas ejecutadas | 🟡 |
| Resiliencia ante fallos | 16/16 controles superados | 🟢 |
| Endpoints propios /api/* | 4 devuelven HTML en lugar de JSON/405 | 🔴 |
| RNF-13 (500 VUs) | 100% OK · p95 462.14ms · 832.89 RPS | 🟢 |
| Resiliencia navegador (Playwright) | 6/6 escenarios sin errores JS | 🟢 |
| Pruebas unitarias (Vitest) | 145/150 superadas, 0 fallidas (5 omitidas) | 🟢 |
| Hallazgos | 7 totales (2 críticos, 4 altos) | 🔴 |

## Hallazgos prioritarios

| ID | Severidad | Título |
| --- | --- | --- |
| H-01 | CRÍTICO | Endpoints /api/* no desplegados: rewrite catch-all delante de las Functions |
| H-02 | ALTO | Símbolos de índices y crudo mapeados a Finnhub devuelven c=0 |
| H-03 | ALTO | mockData con precios semilla muy desviados del mercado real (fallback silencioso) |
| H-04 | BAJO | Formato inconsistente de HG/USD en mockData (3 decimales) |
| H-05 | CRÍTICO (latente) | Autenticación condicional en endpoints de mercado (fail-open si falta secreto) |
| H-08 | ALTO | Contrato roto en /api/yahoo/:symbol |
| H-09 | ALTO | Despliegue de producción desincronizado con el código fuente actual |

## Índice de reportes

1. [Datos reales del mercado](./02_datos_mercado_real.md)
2. [Consistencia de datos y contratos](./03_consistencia.md)
3. [Resiliencia (proveedores, fallback y endpoints)](./04_resiliencia.md)
4. [Stress y pruebas de carga](./05_stress_carga.md)
5. [Hallazgos y plan de remediación](./06_hallazgos_y_remediacion.md)
6. [Disponibilidad de rutas](./07_disponibilidad_rutas.md)
7. [Resiliencia en navegador real (Playwright)](./08_resiliencia_navegador.md)
8. [Pruebas unitarias (Vitest)](./09_pruebas_unitarias.md)
9. [✅ Verificación post-corrección y redespliegue](./10_verificacion_post_correccion.md)

> Credenciales utilizadas (solo para consultas, nunca impresas): Twelve Data a376…fdf9 (len=32), Finnhub cgpi…lvsg (len=40).

## Datos reales (tabla consolidada)

| Símbolo | Proveedor | Precio | Cambio 24h | ms |
| --- | --- | --- | --- | --- |
| XAU/USD | Gold API | 3636,99 | — | 590.47 |
| XAG/USD | Gold API | 42,62 | — | 551.9 |
| HG/USD | Gold API | 5,41 | — | 176.49 |
| BTC/USD | Binance | 50.585,49 | +4,68% | 568.63 |
| ETH/USD | Binance | 1618,76 | +3,06% | 294.7 |
| AAPL | Finnhub | 345,67 | +0,95% | 242.39 |
| MSFT | Finnhub | 466,63 | +1,40% | 242.86 |
| GOOGL | Finnhub | 292,91 | +1,21% | 243.88 |
| AMZN | Finnhub | 274,21 | +0,35% | 245.92 |
| NVDA | Finnhub | 141,83 | +0,72% | 245.36 |
| META | Finnhub | 736,89 | +0,91% | 262.09 |
| TSLA | Finnhub | 393,52 | -0,13% | 265.01 |
| AAPL | Twelve Data | 345,74 | — | 593.83 |
| SPX | TradingView | 7430,93 | +0,71% | 507.02 |
| IXIC | TradingView | 25.187,15 | +0,63% | 507.02 |
| WTI/USD | TradingView | 80,93 | -0,44% | 622.59 |
| XAU/USD | TradingView | — | +0,78% | 622.59 |
| XAG/USD | TradingView | — | +2,26% | 622.59 |
| HG/USD | TradingView | — | +0,77% | 622.59 |

## Resiliencia en navegador real (Playwright)

| Escenario | Layout | Filas | (Live) | Errores JS | OK |
| --- | --- | --- | --- | --- | --- |
| Producción · carga normal con datos reales | tabla (build anterior) | 14 | 2 | 0 | ✅ |
| Producción · bloqueo total de 6 proveedores (fallback completo) | tabla (build anterior) | 14 | 0 | 0 | ✅ |
| Producción · JSON malformado en Gold API | tabla (build anterior) | 14 | 0 | 0 | ✅ |
| Producción · HTTP 429 (rate limit) en Binance | tabla (build anterior) | 14 | 1 | 0 | ✅ |
| Producción · proveedor Gold API con latencia > timeout (8s) | tabla (build anterior) | 14 | 0 | 0 | ✅ |
| Local (Vite) · carga normal con datos reales | tarjetas (build actual) | 14 | 14 | 0 | ✅ |

## Hallazgos (detalle completo en 06_hallazgos_y_remediacion.md)

| ID | Severidad | Hallazgo |
| --- | --- | --- |
| H-01 | CRÍTICO | Endpoints /api/* no desplegados: rewrite catch-all delante de las Functions |
| H-02 | ALTO | Símbolos de índices y crudo mapeados a Finnhub devuelven c=0 |
| H-03 | ALTO | mockData con precios semilla muy desviados del mercado real (fallback silencioso) |
| H-04 | BAJO | Formato inconsistente de HG/USD en mockData (3 decimales) |
| H-05 | CRÍTICO (latente) | Autenticación condicional en endpoints de mercado (fail-open si falta secreto) |
| H-08 | ALTO | Contrato roto en /api/yahoo/:symbol |
| H-09 | ALTO | Despliegue de producción desincronizado con el código fuente actual |
