# 🔗 CONSISTENCIA DE PRECIOS REALES vs MOCKDATA

**Objetivo:** Verificar que los precios reales del mercado sean consistentes con los símbolos y proveedores esperados por el hook `useLiveMarketData`, y que el formato de precios respete el estándar es-ES.

## Resultado

| Activo | Símbolo | Proveedor esperado | Proveedor real | Precio real | Precio mock | Consistente | Detalle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Oro | XAU/USD | Gold API | Gold API | 3575,56 | 3.657,75 | true | Dato real consistente (3575,56) |
| Plata | XAG/USD | Gold API | Gold API | 42,37 | 3.657,75 | true | Dato real consistente (42,37) |
| Cobre | HG/USD | Gold API | Gold API | 5,41 | 3.657,75 | true | Dato real consistente (5,41) |
| Bitcoin | BTC/USD | Binance | Binance | 49.360,18 | 3.657,75 | true | Dato real consistente (49.360,18) |
| Ethereum | ETH/USD | Binance | Binance | 1591,30 | 3.657,75 | true | Dato real consistente (1591,30) |
| SISTEMA | FORMATO | es-ES | es-ES | — | — | true | Todos los precios reales con formato es-ES válido (puntos miles, coma decimal) |

## Veredicto
✅ **Todos los activos tienen datos reales consistentes con sus proveedores esperados.**
