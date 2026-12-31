# 🔗 REPORTE DE PRUEBAS DE CONSISTENCIA

**Integridad de datos: formato de precios es-ES, cálculos de PnL, sincronización precio vivo vs histórico, estado de activos, series determinísticas y filtrado/búsqueda en Mercado.**

**Fecha de ejecución:** 31/12/2026, 2:37:58 p. m. (UTC: 2026-12-31T19:37:58.595Z)
**Aplicación:** Tec Data — React + Vite (http://localhost:5173)
**Categoría:** consistencia

## Veredicto

✅ APROBADO — 7/7 pruebas superadas.

## Metodología

- Se ejecutó un script Node.js (auditoria/scripts/auditoria-completa.js) que combina pruebas contra **APIs reales del mercado financiero** (Gold API, Binance, TradingView), inspección del código fuente de los hooks (src/hooks/useLiveMarketData.ts, src/hooks/useHistoricalData.ts) y verificación de funciones puras determinísticas (formato es-ES, PnL, reescalarSerie, series sintéticas).
- Cada caso de prueba se registra con estado **PASS / FAIL**, evidencia, métricas de tiempo (ms) y detalle.
- Los datos de mercado reales se capturaron en vivo al inicio de la ejecución y se incluyen como evidencia en cada reporte.

## Datos reales del mercado capturados (evidencia)

| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Estado | Latencia (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| Oro | XAU/USD | 3577,85 |  | Gold API | OK | 506.620583 |
| Plata | XAG/USD | 42,42 |  | Gold API | OK | 466.173125 |
| Cobre | HG/USD | 5,41 |  | Gold API | OK | 155.889666 |
| Bitcoin | BTC/USD | 49.360,23 | 2.227 | Binance | OK | 534.118166 |
| S&P 500 | SPX | 7243,08 | -1.205220256866314 | TradingView | OK | 296.626125 |
| NASDAQ | IXIC | 24.397,83 | -1.3424603176929955 | TradingView | OK | 296.626125 |
| Petróleo WTI | WTI/USD | 80,76 | 5.762179151388168 | TradingView | OK | 190.687834 |

---

### Casos cubiertos
1. Formato de precios es-ES (separador de miles con punto, decimales con coma)
2. Cálculos de PnL y valor en carteras (POSICIONES)
3. Sincronización precio vivo vs historial (reescalarSerie ancla último punto al precio vigente)
4. Estado de activos correcto (stale vs live vs manual)
5. Datos determinísticos: mismo símbolo + mismo rango = misma serie sintética
6. Filtrado por categoría y búsqueda en Mercado (símbolo / nombre)
7. Mapeo símbolo → proveedor de mercado correcto


## Casos de prueba ejecutados

| Estado | Prueba | Detalle / Evidencia | Métrica |
| --- | --- | --- | --- |
| PASS | Formato de precios es-ES (punto miles, coma decimal) | Precios reales: 7/7 con formato es-ES válido. mockData: todos válidos. | {"realesValidos":7,"mocksValidos":14} |
| PASS | Cálculos de PnL y valor en carteras (POSICIONES) | Fórmula valor = precioUltimo × cantidad; pnl = (precioUltimo − precioMedio) × cantidad. 5 posiciones verificadas. | {"posiciones":5} |
| PASS | reescalarSerie ancla último punto al precio vigente | Serie XAU/USD reescalada a precio vigente 3577,85 USD. Último punto: 3577.85 (debe ser 3577.85). | {"precioVigente":3577.850098,"ultimoAnclado":3577.85} |
| PASS | Estado de activos: stale (referencia) / live / manual | mockData: todos los 14 activos son stale (referencia). esPrecioStale() devuelve true para mock y false para manual. | {"todosStale":true,"esStaleMock":true,"noEsStaleManual":true} |
| PASS | Series sintéticas determinísticas (mismo símbolo+rango = misma serie) | Verificadas 25 combinaciones. misma entrada produce misma salida (semilla por símbolo). | {"combinaciones":25} |
| PASS | Filtrado y búsqueda en Mercado (símbolo / nombre) | Búsqueda case-insensitive sobre catálogo de 14 activos: 'oro'→XAU/USD, 'AAPL'→Apple, 'bitcoin'→BTC/USD, 'ZZZ'→sin resultados. | {"totalActivos":14} |
| PASS | Mapeo símbolo → proveedor de mercado correcto | proveedorParaSimbolo asigna Gold a metales, Binance a cripto, Finnhub a acciones/índices/crudo. | {"mapeos":8} |

## Métricas

| Métrica | Valor |
|---------|-------|
| Total de pruebas | 7 |
| Superadas (PASS) | 7 |
| Fallidas (FAIL) | 0 |
| Informativas (INFO) | 0 |
| Tasa de éxito | 100.00 % |
| Datos reales de mercado capturados | 7 filas (7 OK) |

## Hallazgos y recomendaciones

✅ No se detectaron fallos en esta categoría. Se recomienda:

- Mantener la cobertura de pruebas de resiliencia en cada release.
- Validar periódicamente que los proveedores de mercado reales sigan respondiendo con el formato esperado.
- Revisar los rate limits de Twelve Data (8 req/min) y Finnhub (60 req/min) en producción bajo carga.
