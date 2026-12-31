# ⚡ PRUEBAS DE STRESS Y CARGA

**Objetivo:** Medir el comportamiento de la app bajo carga concurrente (peticiones simultáneas contra la ruta raíz).

**Metodología:** 25 conexiones concurrentes, 150 peticiones totales por entorno.

## Resultado por entorno

| Métrica | Local | Producción |
|---------|-------|------------|
| Peticiones totales | 150 | 150 |
| Concurrencia | 25 | 25 |
| Éxitos (HTTP 200) | 0 | 150 |
| Fallos | 150 | 0 |
| Errores de conexión | 0 | 0 |
| Throughput (RPS) | 6579.8 | 174.05 |
| Tiempo total (ms) | 22.8 | 861.85 |
| Tiempo promedio (ms) | 0 | 131.05 |
| Tiempo mínimo (ms) | 0 | 89.78 |
| Tiempo máximo (ms) | 0 | 312.75 |
| p50 (ms) | 0 | 94.64 |
| p90 (ms) | 0 | 291.24 |
| p99 (ms) | 0 | 311.15 |
| Tasa de éxito | 0 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

⚠️ Se detectaron fallos bajo carga. Revisar capacidad del servidor / configuración de Vercel.