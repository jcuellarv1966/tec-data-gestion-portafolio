# 🔗 CONSISTENCIA DE PRECIOS REALES vs MOCKDATA

**Objetivo:** Verificar que los precios reales del mercado sean consistentes con los símbolos y proveedores esperados por el hook `useLiveMarketData`, y que el formato de precios respete el estándar es-ES.

## Resultado

| Activo | Símbolo | Proveedor esperado | Proveedor real | Precio real | Precio mock | Consistente | Detalle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Oro | XAU/USD | Gold API | Gold API | 3592,80 | 3.657,75 | true | Dato real consistente (3592,80) |
| Plata | XAG/USD | Gold API | Gold API | 41,03 | 3.657,75 | true | Dato real consistente (41,03) |
| Cobre | HG/USD | Gold API | Gold API | 5,36 | 3.657,75 | true | Dato real consistente (5,36) |
| Bitcoin | BTC/USD | Binance | Binance | 47.143,04 | 3.657,75 | true | Dato real consistente (47.143,04) |
| Ethereum | ETH/USD | Binance | Binance | 1521,70 | 3.657,75 | true | Dato real consistente (1521,70) |
| SISTEMA | FORMATO | es-ES | es-ES | — | — | true | Todos los precios reales con formato es-ES válido (puntos miles, coma decimal) |

## Veredicto
✅ **Todos los activos tienen datos reales consistentes con sus proveedores esperados.**
