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
| Throughput (RPS) | 3072.67 | 125.25 |
| Tiempo total (ms) | 48.82 | 1197.57 |
| Tiempo promedio (ms) | 7.5 | 161.05 |
| Tiempo mínimo (ms) | 3.27 | 94.24 |
| Tiempo máximo (ms) | 25.45 | 402.2 |
| p50 (ms) | 5.81 | 119.71 |
| p90 (ms) | 13.81 | 312.35 |
| p99 (ms) | 24.78 | 378.95 |
| Tasa de éxito | 100 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

✅ **La app soporta la carga de prueba sin fallos significativos.**