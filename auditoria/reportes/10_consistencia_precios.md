# 🔗 CONSISTENCIA DE PRECIOS REALES vs MOCKDATA

**Objetivo:** Verificar que los precios reales del mercado sean consistentes con los símbolos y proveedores esperados por el hook `useLiveMarketData`, y que el formato de precios respete el estándar es-ES.

## Resultado

| Activo | Símbolo | Proveedor esperado | Proveedor real | Precio real | Precio mock | Consistente | Detalle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Oro | XAU/USD | Gold API | Gold API | 3592,49 | 3.657,75 | true | Dato real consistente (3592,49) |
| Plata | XAG/USD | Gold API | Gold API | 41,66 | 3.657,75 | true | Dato real consistente (41,66) |
| Cobre | HG/USD | Gold API | Gold API | 5,41 | 3.657,75 | true | Dato real consistente (5,41) |
| Bitcoin | BTC/USD | Binance | Binance | 48.336,98 | 3.657,75 | true | Dato real consistente (48.336,98) |
| Ethereum | ETH/USD | Binance | Binance | 1535,85 | 3.657,75 | true | Dato real consistente (1535,85) |
| SISTEMA | FORMATO | es-ES | es-ES | — | — | true | Todos los precios reales con formato es-ES válido (puntos miles, coma decimal) |

## Veredicto
✅ **Todos los activos tienen datos reales consistentes con sus proveedores esperados.**
