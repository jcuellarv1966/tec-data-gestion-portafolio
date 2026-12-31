# ⚡ STRESS Y CARGA — ENDPOINTS DE MERCADO Y RUTA /mercado

**Objetivo:** Medir el comportamiento de la ruta `/mercado` y los endpoints de API de mercado bajo carga concurrente.

## Endpoints propios de mercado

| Endpoint | Método | Sin autenticación | Status | Estado | Detalle | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| /api/market-update | POST | true | 401 | OK (requiere autenticación) | Endpoint protegido correctamente | 2310.203667 |
| /api/market-webhook | POST | true | 401 | OK (requiere autenticación) | Endpoint protegido correctamente | 1054.306209 |

## Stress contra ruta /mercado (producción)

| Métrica | Valor |
|---------|-------|
| Endpoint | /mercado |
| Peticiones totales | 60 |
| Concurrencia | 15 |
| Éxitos (HTTP 200) | 60 |
| Fallos | 0 |
| Throughput (RPS) | 70.9 |
| Tiempo total (ms) | 846.32 |
| Tiempo promedio (ms) | 199.22 |
| Tiempo mínimo (ms) | 90.604583 |
| Tiempo máximo (ms) | 456.396167 |
| p50 (ms) | 101.226917 |
| p90 (ms) | 450.24425 |
| p99 (ms) | 456.396167 |
| Tasa de éxito | 100 % |

## Veredicto
✅ **La ruta `/mercado` soporta la carga de prueba sin fallos significativos.**
