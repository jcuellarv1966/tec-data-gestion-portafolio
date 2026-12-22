# ⚡ PRUEBAS DE STRESS Y CARGA

**Objetivo:** Medir el comportamiento de la app bajo carga concurrente (peticiones simultáneas contra la ruta raíz).

**Metodología:** 25 conexiones concurrentes, 150 peticiones totales por entorno.

## Resultado por entorno

| Métrica | Local | Producción |
|---------|-------|------------|
| Peticiones totales | 150 | 150 |
| Concurrencia | 25 | 25 |
| Éxitos (HTTP 200) | 150 | 150 |
| Fallos | 0 | 0 |
| Errores de conexión | 0 | 0 |
| Throughput (RPS) | 3301.52 | 159.78 |
| Tiempo total (ms) | 45.43 | 938.78 |
| Tiempo promedio (ms) | 6.96 | 146.52 |
| Tiempo mínimo (ms) | 2.57 | 90.81 |
| Tiempo máximo (ms) | 18.22 | 338.89 |
| p50 (ms) | 5.72 | 103.01 |
| p90 (ms) | 14.73 | 317.21 |
| p99 (ms) | 16.57 | 325.69 |
| Tasa de éxito | 100 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

✅ **La app soporta la carga de prueba sin fallos significativos.**