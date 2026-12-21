# 🌐 PRUEBAS DE DISPONIBILIDAD Y RESILIENCIA

**Objetivo:** Verificar que cada ruta de la app retorna HTTP 200 y el shell SPA correcto, tanto en local como en producción.

**Metodología:** Petición GET HTTP a cada ruta, medición de código de estado, tiempo de respuesta (ms), tamaño de respuesta y detección de shell SPA (`id="root"`).

## Resultado por ruta

| # | Ruta | Entorno | Estado | Tiempo (ms) | Bytes | Shell SPA | Observación |
|---|------|---------|--------|-------------|-------|-----------|-------------|
| 1 | `/` | LOCAL | `200` | 22.06 | 725 | ✅ | OK |
| 2 | `/login` | LOCAL | `200` | 2.6 | 725 | ✅ | OK |
| 3 | `/login/verify` | LOCAL | `200` | 1.37 | 725 | ✅ | OK |
| 4 | `/login/recover` | LOCAL | `200` | 0.99 | 725 | ✅ | OK |
| 5 | `/mercado` | LOCAL | `200` | 1.32 | 725 | ✅ | OK |
| 6 | `/mercado/AAPL` | LOCAL | `200` | 0.88 | 725 | ✅ | OK |
| 7 | `/mercado/BTC/USD` | LOCAL | `200` | 0.98 | 725 | ✅ | OK |
| 8 | `/clientes` | LOCAL | `200` | 1.14 | 725 | ✅ | OK |
| 9 | `/clientes/nuevo` | LOCAL | `200` | 1.01 | 725 | ✅ | OK |
| 10 | `/carteras` | LOCAL | `200` | 1.36 | 725 | ✅ | OK |
| 11 | `/carteras/1` | LOCAL | `200` | 0.95 | 725 | ✅ | OK |
| 12 | `/carteras/1/nuevo-movimiento` | LOCAL | `200` | 0.78 | 725 | ✅ | OK |
| 13 | `/alertas` | LOCAL | `200` | 0.62 | 725 | ✅ | OK |
| 14 | `/alertas/nueva` | LOCAL | `200` | 1.04 | 725 | ✅ | OK |
| 15 | `/reportes` | LOCAL | `200` | 0.66 | 725 | ✅ | OK |
| 16 | `/reportes/1/preview` | LOCAL | `200` | 0.66 | 725 | ✅ | OK |
| 17 | `/auditoria` | LOCAL | `200` | 1.26 | 725 | ✅ | OK |
| 18 | `/ajustes` | LOCAL | `200` | 0.7 | 725 | ✅ | OK |
| 19 | `/ajustes/tema` | LOCAL | `200` | 0.7 | 725 | ✅ | OK |
| 20 | `/aviso-riesgo` | LOCAL | `200` | 0.73 | 725 | ✅ | OK |
| 21 | `/busqueda` | LOCAL | `200` | 0.7 | 725 | ✅ | OK |
| 22 | `/fuentes` | LOCAL | `200` | 1.05 | 725 | ✅ | OK |
| 23 | `/leads` | LOCAL | `200` | 0.71 | 725 | ✅ | OK |
| 24 | `/publicaciones` | LOCAL | `200` | 0.91 | 725 | ✅ | OK |
| 25 | `/movil` | LOCAL | `200` | 0.64 | 725 | ✅ | OK |
| 26 | `/movil/clientes` | LOCAL | `200` | 1.11 | 725 | ✅ | OK |
| 27 | `/ruta-inexistente-xyz` | LOCAL | `200` | 1.77 | 725 | ✅ | OK |
| 28 | `/` | PRODUCCIÓN | `200` | 841.02 | 552 | ✅ | OK |
| 29 | `/login` | PRODUCCIÓN | `200` | 645.69 | 552 | ✅ | OK |
| 30 | `/login/verify` | PRODUCCIÓN | `200` | 273.06 | 552 | ✅ | OK |
| 31 | `/login/recover` | PRODUCCIÓN | `200` | 119.18 | 552 | ✅ | OK |
| 32 | `/mercado` | PRODUCCIÓN | `200` | 124.57 | 552 | ✅ | OK |
| 33 | `/mercado/AAPL` | PRODUCCIÓN | `200` | 118.72 | 552 | ✅ | OK |
| 34 | `/mercado/BTC/USD` | PRODUCCIÓN | `200` | 110.38 | 552 | ✅ | OK |
| 35 | `/clientes` | PRODUCCIÓN | `200` | 242.81 | 552 | ✅ | OK |
| 36 | `/clientes/nuevo` | PRODUCCIÓN | `200` | 119.19 | 552 | ✅ | OK |
| 37 | `/carteras` | PRODUCCIÓN | `200` | 124.35 | 552 | ✅ | OK |
| 38 | `/carteras/1` | PRODUCCIÓN | `200` | 119.82 | 552 | ✅ | OK |
| 39 | `/carteras/1/nuevo-movimiento` | PRODUCCIÓN | `200` | 119.96 | 552 | ✅ | OK |
| 40 | `/alertas` | PRODUCCIÓN | `200` | 115.94 | 552 | ✅ | OK |
| 41 | `/alertas/nueva` | PRODUCCIÓN | `200` | 106.93 | 552 | ✅ | OK |
| 42 | `/reportes` | PRODUCCIÓN | `200` | 116.35 | 552 | ✅ | OK |
| 43 | `/reportes/1/preview` | PRODUCCIÓN | `200` | 108.4 | 552 | ✅ | OK |
| 44 | `/auditoria` | PRODUCCIÓN | `200` | 122.86 | 552 | ✅ | OK |
| 45 | `/ajustes` | PRODUCCIÓN | `200` | 167.79 | 552 | ✅ | OK |
| 46 | `/ajustes/tema` | PRODUCCIÓN | `200` | 113.87 | 552 | ✅ | OK |
| 47 | `/aviso-riesgo` | PRODUCCIÓN | `200` | 115.53 | 552 | ✅ | OK |
| 48 | `/busqueda` | PRODUCCIÓN | `200` | 107.49 | 552 | ✅ | OK |
| 49 | `/fuentes` | PRODUCCIÓN | `200` | 118.05 | 552 | ✅ | OK |
| 50 | `/leads` | PRODUCCIÓN | `200` | 110.96 | 552 | ✅ | OK |
| 51 | `/publicaciones` | PRODUCCIÓN | `200` | 97.76 | 552 | ✅ | OK |
| 52 | `/movil` | PRODUCCIÓN | `200` | 108.73 | 552 | ✅ | OK |
| 53 | `/movil/clientes` | PRODUCCIÓN | `200` | 120.49 | 552 | ✅ | OK |
| 54 | `/ruta-inexistente-xyz` | PRODUCCIÓN | `200` | 125.26 | 552 | ✅ | OK |

## Estadísticas por entorno

| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |
|---------|-------|----------|---------------|----------------|---------|
| LOCAL | 27 | 27 | 0 | 0 | 100 % |
| PRODUCCIÓN | 27 | 27 | 0 | 0 | 100 % |

## Tiempos de respuesta por entorno (solo HTTP 200)

| Entorno | Mín (ms) | Prom (ms) | Máx (ms) |
|---------|----------|-----------|----------|
| LOCAL | 0.62 | 1.8 | 22.06 |
| PRODUCCIÓN | 97.76 | 174.64 | 841.02 |

## Conclusión resiliencia

Todas las rutas auditadas retornaron HTTP 200 en ambos entornos. El comportamiento SPA (cualquier ruta devuelve el shell de index.html) es correcto.