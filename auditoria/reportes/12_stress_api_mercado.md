# ⚡ STRESS Y CARGA — ENDPOINTS DE MERCADO Y RUTA /mercado

**Objetivo:** Medir el comportamiento de la ruta `/mercado` y los endpoints de API de mercado bajo carga concurrente.

## Endpoints propios de mercado

| Endpoint | Método | Sin autenticación | Status | Estado | Detalle | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| /api/market-update | POST | true | 401 | OK (requiere autenticación) | Endpoint protegido correctamente | 436.373625 |
| /api/market-webhook | POST | true | 401 | OK (requiere autenticación) | Endpoint protegido correctamente | 456.026042 |

## Stress contra ruta /mercado (producción)

| Métrica | Valor |
|---------|-------|
| Endpoint | /mercado |
| Peticiones totales | 60 |
| Concurrencia | 15 |
| Éxitos (HTTP 200) | 60 |
| Fallos | 0 |
| Throughput (RPS) | 94.37 |
| Tiempo total (ms) | 635.8 |
| Tiempo promedio (ms) | 146.99 |
| Tiempo mínimo (ms) | 91.203292 |
| Tiempo máximo (ms) | 316.452125 |
| p50 (ms) | 98.242584 |
| p90 (ms) | 302.740167 |
| p99 (ms) | 316.452125 |
| Tasa de éxito | 100 % |

## Veredicto
✅ **La ruta `/mercado` soporta la carga de prueba sin fallos significativos.**
