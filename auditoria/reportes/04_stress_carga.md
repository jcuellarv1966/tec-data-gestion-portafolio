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
| Throughput (RPS) | 2564.15 | 138.12 |
| Tiempo total (ms) | 58.5 | 1086 |
| Tiempo promedio (ms) | 9.11 | 169.97 |
| Tiempo mínimo (ms) | 1.96 | 93.71 |
| Tiempo máximo (ms) | 23.19 | 452.68 |
| p50 (ms) | 6.9 | 119.66 |
| p90 (ms) | 19.74 | 371.1 |
| p99 (ms) | 23.08 | 422.64 |
| Tasa de éxito | 100 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

✅ **La app soporta la carga de prueba sin fallos significativos.**