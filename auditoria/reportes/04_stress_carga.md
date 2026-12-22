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
| Throughput (RPS) | 2376.52 | 174.08 |
| Tiempo total (ms) | 63.12 | 861.66 |
| Tiempo promedio (ms) | 9.74 | 133.85 |
| Tiempo mínimo (ms) | 2.84 | 89.95 |
| Tiempo máximo (ms) | 25.8 | 321.45 |
| p50 (ms) | 7.75 | 99.47 |
| p90 (ms) | 22.95 | 288.6 |
| p99 (ms) | 25.76 | 314.43 |
| Tasa de éxito | 100 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

✅ **La app soporta la carga de prueba sin fallos significativos.**