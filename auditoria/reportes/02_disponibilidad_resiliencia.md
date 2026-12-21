# 🌐 PRUEBAS DE DISPONIBILIDAD Y RESILIENCIA

**Objetivo:** Verificar que cada ruta de la app retorna HTTP 200 y el shell SPA correcto, tanto en local como en producción.

**Metodología:** Petición GET HTTP a cada ruta, medición de código de estado, tiempo de respuesta (ms), tamaño de respuesta y detección de shell SPA (`id="root"`).

## Resultado por ruta

| # | Ruta | Entorno | Estado | Tiempo (ms) | Bytes | Shell SPA | Observación |
|---|------|---------|--------|-------------|-------|-----------|-------------|
| 1 | `/` | LOCAL | `200` | 21.1 | 725 | ✅ | OK |
| 2 | `/login` | LOCAL | `200` | 2.12 | 725 | ✅ | OK |
| 3 | `/login/verify` | LOCAL | `200` | 1.11 | 725 | ✅ | OK |
| 4 | `/login/recover` | LOCAL | `200` | 0.97 | 725 | ✅ | OK |
| 5 | `/mercado` | LOCAL | `200` | 0.81 | 725 | ✅ | OK |
| 6 | `/mercado/AAPL` | LOCAL | `200` | 0.98 | 725 | ✅ | OK |
| 7 | `/mercado/BTC/USD` | LOCAL | `200` | 0.73 | 725 | ✅ | OK |
| 8 | `/clientes` | LOCAL | `200` | 0.69 | 725 | ✅ | OK |
| 9 | `/clientes/nuevo` | LOCAL | `200` | 0.68 | 725 | ✅ | OK |
| 10 | `/carteras` | LOCAL | `200` | 0.92 | 725 | ✅ | OK |
| 11 | `/carteras/1` | LOCAL | `200` | 0.74 | 725 | ✅ | OK |
| 12 | `/carteras/1/nuevo-movimiento` | LOCAL | `200` | 0.54 | 725 | ✅ | OK |
| 13 | `/alertas` | LOCAL | `200` | 0.55 | 725 | ✅ | OK |
| 14 | `/alertas/nueva` | LOCAL | `200` | 0.59 | 725 | ✅ | OK |
| 15 | `/reportes` | LOCAL | `200` | 0.55 | 725 | ✅ | OK |
| 16 | `/reportes/1/preview` | LOCAL | `200` | 0.59 | 725 | ✅ | OK |
| 17 | `/auditoria` | LOCAL | `200` | 0.58 | 725 | ✅ | OK |
| 18 | `/ajustes` | LOCAL | `200` | 0.61 | 725 | ✅ | OK |
| 19 | `/ajustes/tema` | LOCAL | `200` | 0.52 | 725 | ✅ | OK |
| 20 | `/aviso-riesgo` | LOCAL | `200` | 0.63 | 725 | ✅ | OK |
| 21 | `/busqueda` | LOCAL | `200` | 0.56 | 725 | ✅ | OK |
| 22 | `/fuentes` | LOCAL | `200` | 0.61 | 725 | ✅ | OK |
| 23 | `/leads` | LOCAL | `200` | 0.76 | 725 | ✅ | OK |
| 24 | `/publicaciones` | LOCAL | `200` | 0.53 | 725 | ✅ | OK |
| 25 | `/movil` | LOCAL | `200` | 0.6 | 725 | ✅ | OK |
| 26 | `/movil/clientes` | LOCAL | `200` | 0.61 | 725 | ✅ | OK |
| 27 | `/ruta-inexistente-xyz` | LOCAL | `200` | 0.97 | 725 | ✅ | OK |
| 28 | `/` | PRODUCCIÓN | `200` | 2022.99 | 552 | ✅ | OK |
| 29 | `/login` | PRODUCCIÓN | `200` | 583.1 | 552 | ✅ | OK |
| 30 | `/login/verify` | PRODUCCIÓN | `200` | 271.02 | 552 | ✅ | OK |
| 31 | `/login/recover` | PRODUCCIÓN | `200` | 106.1 | 552 | ✅ | OK |
| 32 | `/mercado` | PRODUCCIÓN | `200` | 102.5 | 552 | ✅ | OK |
| 33 | `/mercado/AAPL` | PRODUCCIÓN | `200` | 248.9 | 552 | ✅ | OK |
| 34 | `/mercado/BTC/USD` | PRODUCCIÓN | `200` | 122.88 | 552 | ✅ | OK |
| 35 | `/clientes` | PRODUCCIÓN | `200` | 101.15 | 552 | ✅ | OK |
| 36 | `/clientes/nuevo` | PRODUCCIÓN | `200` | 106.51 | 552 | ✅ | OK |
| 37 | `/carteras` | PRODUCCIÓN | `200` | 112.22 | 552 | ✅ | OK |
| 38 | `/carteras/1` | PRODUCCIÓN | `200` | 105.71 | 552 | ✅ | OK |
| 39 | `/carteras/1/nuevo-movimiento` | PRODUCCIÓN | `200` | 107.37 | 552 | ✅ | OK |
| 40 | `/alertas` | PRODUCCIÓN | `200` | 131.88 | 552 | ✅ | OK |
| 41 | `/alertas/nueva` | PRODUCCIÓN | `200` | 111.27 | 552 | ✅ | OK |
| 42 | `/reportes` | PRODUCCIÓN | `200` | 107.16 | 552 | ✅ | OK |
| 43 | `/reportes/1/preview` | PRODUCCIÓN | `200` | 101.99 | 552 | ✅ | OK |
| 44 | `/auditoria` | PRODUCCIÓN | `200` | 113.7 | 552 | ✅ | OK |
| 45 | `/ajustes` | PRODUCCIÓN | `200` | 97.28 | 552 | ✅ | OK |
| 46 | `/ajustes/tema` | PRODUCCIÓN | `200` | 116.11 | 552 | ✅ | OK |
| 47 | `/aviso-riesgo` | PRODUCCIÓN | `200` | 107.13 | 552 | ✅ | OK |
| 48 | `/busqueda` | PRODUCCIÓN | `200` | 115.83 | 552 | ✅ | OK |
| 49 | `/fuentes` | PRODUCCIÓN | `200` | 111.65 | 552 | ✅ | OK |
| 50 | `/leads` | PRODUCCIÓN | `200` | 113 | 552 | ✅ | OK |
| 51 | `/publicaciones` | PRODUCCIÓN | `200` | 113.22 | 552 | ✅ | OK |
| 52 | `/movil` | PRODUCCIÓN | `200` | 128.06 | 552 | ✅ | OK |
| 53 | `/movil/clientes` | PRODUCCIÓN | `200` | 110.17 | 552 | ✅ | OK |
| 54 | `/ruta-inexistente-xyz` | PRODUCCIÓN | `200` | 160.99 | 552 | ✅ | OK |

## Estadísticas por entorno

| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |
|---------|-------|----------|---------------|----------------|---------|
| LOCAL | 27 | 27 | 0 | 0 | 100 % |
| PRODUCCIÓN | 27 | 27 | 0 | 0 | 100 % |

## Tiempos de respuesta por entorno (solo HTTP 200)

| Entorno | Mín (ms) | Prom (ms) | Máx (ms) |
|---------|----------|-----------|----------|
| LOCAL | 0.52 | 1.51 | 21.1 |
| PRODUCCIÓN | 97.28 | 212.22 | 2022.99 |

## Conclusión resiliencia

Todas las rutas auditadas retornaron HTTP 200 en ambos entornos. El comportamiento SPA (cualquier ruta devuelve el shell de index.html) es correcto.