# ⚡ STRESS Y CARGA — ENDPOINTS DE MERCADO Y RUTA /mercado

**Objetivo:** Medir el comportamiento de la ruta `/mercado` y los endpoints de API de mercado bajo carga concurrente.

## Endpoints propios de mercado

| Endpoint | Método | Sin autenticación | Status | Estado | Detalle | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| /api/market-update | POST | true | 405 | HTTP 405 | Respuesta inesperada | 315.757542 |
| /api/market-webhook | POST | true | 405 | HTTP 405 | Respuesta inesperada | 332.372417 |

## Stress contra ruta /mercado (producción)

| Métrica | Valor |
|---------|-------|
| Endpoint | /mercado |
| Peticiones totales | 60 |
| Concurrencia | 15 |
| Éxitos (HTTP 200) | 60 |
| Fallos | 0 |
| Throughput (RPS) | 73.72 |
| Tiempo total (ms) | 813.87 |
| Tiempo promedio (ms) | 180.61 |
| Tiempo mínimo (ms) | 97.973292 |
| Tiempo máximo (ms) | 379.669541 |
| p50 (ms) | 124.400375 |
| p90 (ms) | 317.010375 |
| p99 (ms) | 379.669541 |
| Tasa de éxito | 100 % |

## Veredicto
✅ **La ruta `/mercado` soporta la carga de prueba sin fallos significativos.**
