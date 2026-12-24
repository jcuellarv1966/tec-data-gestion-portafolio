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
| Throughput (RPS) | 4060.15 | 174.8 |
| Tiempo total (ms) | 36.94 | 858.1 |
| Tiempo promedio (ms) | 0 | 130.5 |
| Tiempo mínimo (ms) | 0 | 89.76 |
| Tiempo máximo (ms) | 0 | 315.4 |
| p50 (ms) | 0 | 95.9 |
| p90 (ms) | 0 | 293.21 |
| p99 (ms) | 0 | 314.44 |
| Tasa de éxito | 0 % | 100 % |

## Interpretación

- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.
- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.
- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.

## Veredicto

⚠️ Se detectaron fallos bajo carga. Revisar capacidad del servidor / configuración de Vercel.