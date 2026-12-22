# 🌐 PRUEBAS DE DISPONIBILIDAD Y RESILIENCIA

**Objetivo:** Verificar que cada ruta de la app retorna HTTP 200 y el shell SPA correcto, tanto en local como en producción.

**Metodología:** Petición GET HTTP a cada ruta, medición de código de estado, tiempo de respuesta (ms), tamaño de respuesta y detección de shell SPA (`id="root"`).

## Resultado por ruta

| # | Ruta | Entorno | Estado | Tiempo (ms) | Bytes | Shell SPA | Observación |
|---|------|---------|--------|-------------|-------|-----------|-------------|
| 1 | `/` | LOCAL | `200` | 17.66 | 725 | ✅ | OK |
| 2 | `/login` | LOCAL | `200` | 2.14 | 725 | ✅ | OK |
| 3 | `/login/verify` | LOCAL | `200` | 1.07 | 725 | ✅ | OK |
| 4 | `/login/recover` | LOCAL | `200` | 1 | 725 | ✅ | OK |
| 5 | `/mercado` | LOCAL | `200` | 2.31 | 725 | ✅ | OK |
| 6 | `/mercado/AAPL` | LOCAL | `200` | 0.85 | 725 | ✅ | OK |
| 7 | `/mercado/BTC/USD` | LOCAL | `200` | 1.03 | 725 | ✅ | OK |
| 8 | `/clientes` | LOCAL | `200` | 0.78 | 725 | ✅ | OK |
| 9 | `/clientes/nuevo` | LOCAL | `200` | 0.98 | 725 | ✅ | OK |
| 10 | `/carteras` | LOCAL | `200` | 1.26 | 725 | ✅ | OK |
| 11 | `/carteras/1` | LOCAL | `200` | 0.65 | 725 | ✅ | OK |
| 12 | `/carteras/1/nuevo-movimiento` | LOCAL | `200` | 0.57 | 725 | ✅ | OK |
| 13 | `/alertas` | LOCAL | `200` | 0.54 | 725 | ✅ | OK |
| 14 | `/alertas/nueva` | LOCAL | `200` | 0.57 | 725 | ✅ | OK |
| 15 | `/reportes` | LOCAL | `200` | 0.57 | 725 | ✅ | OK |
| 16 | `/reportes/1/preview` | LOCAL | `200` | 0.51 | 725 | ✅ | OK |
| 17 | `/auditoria` | LOCAL | `200` | 0.5 | 725 | ✅ | OK |
| 18 | `/ajustes` | LOCAL | `200` | 0.49 | 725 | ✅ | OK |
| 19 | `/ajustes/tema` | LOCAL | `200` | 0.59 | 725 | ✅ | OK |
| 20 | `/aviso-riesgo` | LOCAL | `200` | 0.45 | 725 | ✅ | OK |
| 21 | `/busqueda` | LOCAL | `200` | 0.52 | 725 | ✅ | OK |
| 22 | `/fuentes` | LOCAL | `200` | 0.55 | 725 | ✅ | OK |
| 23 | `/leads` | LOCAL | `200` | 0.51 | 725 | ✅ | OK |
| 24 | `/publicaciones` | LOCAL | `200` | 0.62 | 725 | ✅ | OK |
| 25 | `/movil` | LOCAL | `200` | 0.61 | 725 | ✅ | OK |
| 26 | `/movil/clientes` | LOCAL | `200` | 0.53 | 725 | ✅ | OK |
| 27 | `/ruta-inexistente-xyz` | LOCAL | `200` | 0.75 | 725 | ✅ | OK |
| 28 | `/` | PRODUCCIÓN | `200` | 2126.95 | 552 | ✅ | OK |
| 29 | `/login` | PRODUCCIÓN | `200` | 713.83 | 552 | ✅ | OK |
| 30 | `/login/verify` | PRODUCCIÓN | `200` | 246.98 | 552 | ✅ | OK |
| 31 | `/login/recover` | PRODUCCIÓN | `200` | 238.11 | 552 | ✅ | OK |
| 32 | `/mercado` | PRODUCCIÓN | `200` | 108.89 | 552 | ✅ | OK |
| 33 | `/mercado/AAPL` | PRODUCCIÓN | `200` | 98.33 | 552 | ✅ | OK |
| 34 | `/mercado/BTC/USD` | PRODUCCIÓN | `200` | 253.19 | 552 | ✅ | OK |
| 35 | `/clientes` | PRODUCCIÓN | `200` | 93.73 | 552 | ✅ | OK |
| 36 | `/clientes/nuevo` | PRODUCCIÓN | `200` | 100.68 | 552 | ✅ | OK |
| 37 | `/carteras` | PRODUCCIÓN | `200` | 96.18 | 552 | ✅ | OK |
| 38 | `/carteras/1` | PRODUCCIÓN | `200` | 107.99 | 552 | ✅ | OK |
| 39 | `/carteras/1/nuevo-movimiento` | PRODUCCIÓN | `200` | 239.92 | 552 | ✅ | OK |
| 40 | `/alertas` | PRODUCCIÓN | `200` | 101.99 | 552 | ✅ | OK |
| 41 | `/alertas/nueva` | PRODUCCIÓN | `200` | 94.21 | 552 | ✅ | OK |
| 42 | `/reportes` | PRODUCCIÓN | `200` | 103.26 | 552 | ✅ | OK |
| 43 | `/reportes/1/preview` | PRODUCCIÓN | `200` | 91.43 | 552 | ✅ | OK |
| 44 | `/auditoria` | PRODUCCIÓN | `200` | 99.88 | 552 | ✅ | OK |
| 45 | `/ajustes` | PRODUCCIÓN | `200` | 95.58 | 552 | ✅ | OK |
| 46 | `/ajustes/tema` | PRODUCCIÓN | `200` | 103.81 | 552 | ✅ | OK |
| 47 | `/aviso-riesgo` | PRODUCCIÓN | `200` | 95.24 | 552 | ✅ | OK |
| 48 | `/busqueda` | PRODUCCIÓN | `200` | 103.31 | 552 | ✅ | OK |
| 49 | `/fuentes` | PRODUCCIÓN | `200` | 97.43 | 552 | ✅ | OK |
| 50 | `/leads` | PRODUCCIÓN | `200` | 123.51 | 552 | ✅ | OK |
| 51 | `/publicaciones` | PRODUCCIÓN | `200` | 96.53 | 552 | ✅ | OK |
| 52 | `/movil` | PRODUCCIÓN | `200` | 108.44 | 552 | ✅ | OK |
| 53 | `/movil/clientes` | PRODUCCIÓN | `200` | 96.18 | 552 | ✅ | OK |
| 54 | `/ruta-inexistente-xyz` | PRODUCCIÓN | `200` | 100.72 | 552 | ✅ | OK |

## Estadísticas por entorno

| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |
|---------|-------|----------|---------------|----------------|---------|
| LOCAL | 27 | 27 | 0 | 0 | 100 % |
| PRODUCCIÓN | 27 | 27 | 0 | 0 | 100 % |

## Tiempos de respuesta por entorno (solo HTTP 200)

| Entorno | Mín (ms) | Prom (ms) | Máx (ms) |
|---------|----------|-----------|----------|
| LOCAL | 0.45 | 1.43 | 17.66 |
| PRODUCCIÓN | 91.43 | 219.86 | 2126.95 |

## Conclusión resiliencia

Todas las rutas auditadas retornaron HTTP 200 en ambos entornos. El comportamiento SPA (cualquier ruta devuelve el shell de index.html) es correcto.