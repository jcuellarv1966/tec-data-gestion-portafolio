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
| Throughput (RPS) | 3080.26 | 149.05 |
| Tiempo total (ms) | 48.7 | 1006.36 |
| Tiempo promedio (ms) | 7.38 | 155.26 |
| Tiempo mínimo (ms) | 2.89 | 91.26 |
| Tiempo máximo (ms) | 17.39 | 481.76 |
| p50 (ms) | 5.99 | 107 |
| p90 (ms) | 15.24 | 377.75 |
| p99 (ms) | 17.24 | 474.97 |
| Tasa de éxito | 100 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

✅ **La app soporta la carga de prueba sin fallos significativos.**