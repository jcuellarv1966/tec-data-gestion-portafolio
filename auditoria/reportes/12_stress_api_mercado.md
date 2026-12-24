# ⚡ STRESS Y CARGA — ENDPOINTS DE MERCADO Y RUTA /mercado

**Objetivo:** Medir el comportamiento de la ruta `/mercado` y los endpoints de API de mercado bajo carga concurrente.

## Endpoints propios de mercado

| Endpoint | Método | Sin autenticación | Status | Estado | Detalle | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| /api/market-update | POST | true | 405 | HTTP 405 | Respuesta inesperada | 344.445917 |
| /api/market-webhook | POST | true | 405 | HTTP 405 | Respuesta inesperada | 290.633542 |

## Stress contra ruta /mercado (producción)

| Métrica | Valor |
|---------|-------|
| Endpoint | /mercado |
| Peticiones totales | 60 |
| Concurrencia | 15 |
| Éxitos (HTTP 200) | 60 |
| Fallos | 0 |
| Throughput (RPS) | 88.41 |
| Tiempo total (ms) | 678.63 |
| Tiempo promedio (ms) | 150.02 |
| Tiempo mínimo (ms) | 90.990208 |
| Tiempo máximo (ms) | 344.776833 |
| p50 (ms) | 97.34975 |
| p90 (ms) | 295.564291 |
| p99 (ms) | 344.776833 |
| Tasa de éxito | 100 % |

## Veredicto
✅ **La ruta `/mercado` soporta la carga de prueba sin fallos significativos.**
