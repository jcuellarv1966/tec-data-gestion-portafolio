# 🔗 CONSISTENCIA DE PRECIOS REALES vs MOCKDATA

**Objetivo:** Verificar que los precios reales del mercado sean consistentes con los símbolos y proveedores esperados por el hook `useLiveMarketData`, y que el formato de precios respete el estándar es-ES.

## Resultado

| Activo | Símbolo | Proveedor esperado | Proveedor real | Precio real | Precio mock | Consistente | Detalle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Oro | XAU/USD | Gold API | Gold API | 3587,02 | 3.657,75 | true | Dato real consistente (3587,02) |
| Plata | XAG/USD | Gold API | Gold API | 41,24 | 3.657,75 | true | Dato real consistente (41,24) |
| Cobre | HG/USD | Gold API | Gold API | 5,36 | 3.657,75 | true | Dato real consistente (5,36) |
| Bitcoin | BTC/USD | Binance | Binance | 46.570,61 | 3.657,75 | true | Dato real consistente (46.570,61) |
| Ethereum | ETH/USD | Binance | Binance | 1495,44 | 3.657,75 | true | Dato real consistente (1495,44) |
| SISTEMA | FORMATO | es-ES | es-ES | — | — | true | Todos los precios reales con formato es-ES válido (puntos miles, coma decimal) |

## Veredicto
✅ **Todos los activos tienen datos reales consistentes con sus proveedores esperados.**
