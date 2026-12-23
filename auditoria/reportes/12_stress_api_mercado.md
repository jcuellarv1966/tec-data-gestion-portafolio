# ⚡ STRESS Y CARGA — ENDPOINTS DE MERCADO Y RUTA /mercado

**Objetivo:** Medir el comportamiento de la ruta `/mercado` y los endpoints de API de mercado bajo carga concurrente.

## Endpoints propios de mercado

| Endpoint | Método | Sin autenticación | Status | Estado | Detalle | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| /api/market-update | POST | true | 405 | HTTP 405 | Respuesta inesperada | 292.250083 |
| /api/market-webhook | POST | true | 405 | HTTP 405 | Respuesta inesperada | 292.194708 |

## Stress contra ruta /mercado (producción)

| Métrica | Valor |
|---------|-------|
| Endpoint | /mercado |
| Peticiones totales | 60 |
| Concurrencia | 15 |
| Éxitos (HTTP 200) | 60 |
| Fallos | 0 |
| Throughput (RPS) | 86.24 |
| Tiempo total (ms) | 695.7 |
| Tiempo promedio (ms) | 157.8 |
| Tiempo mínimo (ms) | 90.358666 |
| Tiempo máximo (ms) | 315.297791 |
| p50 (ms) | 99.589917 |
| p90 (ms) | 300.77425 |
| p99 (ms) | 315.297791 |
| Tasa de éxito | 100 % |

## Veredicto
✅ **La ruta `/mercado` soporta la carga de prueba sin fallos significativos.**
