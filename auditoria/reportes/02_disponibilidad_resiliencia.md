# 🌐 PRUEBAS DE DISPONIBILIDAD Y RESILIENCIA

**Objetivo:** Verificar que cada ruta de la app retorna HTTP 200 y el shell SPA correcto, tanto en local como en producción.

**Metodología:** Petición GET HTTP a cada ruta, medición de código de estado, tiempo de respuesta (ms), tamaño de respuesta y detección de shell SPA (`id="root"`).

## Resultado por ruta

| # | Ruta | Entorno | Estado | Tiempo (ms) | Bytes | Shell SPA | Observación |
|---|------|---------|--------|-------------|-------|-----------|-------------|
| 1 | `/` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 2 | `/login` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 3 | `/login/verify` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 4 | `/login/recover` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 5 | `/mercado` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 6 | `/mercado/AAPL` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 7 | `/mercado/BTC/USD` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 8 | `/clientes` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 9 | `/clientes/nuevo` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 10 | `/carteras` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 11 | `/carteras/1` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 12 | `/carteras/1/nuevo-movimiento` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 13 | `/alertas` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 14 | `/alertas/nueva` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 15 | `/reportes` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 16 | `/reportes/1/preview` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 17 | `/auditoria` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 18 | `/ajustes` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 19 | `/ajustes/tema` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 20 | `/aviso-riesgo` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 21 | `/busqueda` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 22 | `/fuentes` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 23 | `/leads` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 24 | `/publicaciones` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 25 | `/movil` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 26 | `/movil/clientes` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 27 | `/ruta-inexistente-xyz` | LOCAL | `ERROR` | — | 0 | ❌ | Error de conexión |
| 28 | `/` | PRODUCCIÓN | `200` | 300.81 | 552 | ✅ | OK |
| 29 | `/login` | PRODUCCIÓN | `200` | 273.38 | 552 | ✅ | OK |
| 30 | `/login/verify` | PRODUCCIÓN | `200` | 93.96 | 552 | ✅ | OK |
| 31 | `/login/recover` | PRODUCCIÓN | `200` | 90.89 | 552 | ✅ | OK |
| 32 | `/mercado` | PRODUCCIÓN | `200` | 91.57 | 552 | ✅ | OK |
| 33 | `/mercado/AAPL` | PRODUCCIÓN | `200` | 95.24 | 552 | ✅ | OK |
| 34 | `/mercado/BTC/USD` | PRODUCCIÓN | `200` | 91.89 | 552 | ✅ | OK |
| 35 | `/clientes` | PRODUCCIÓN | `200` | 94.89 | 552 | ✅ | OK |
| 36 | `/clientes/nuevo` | PRODUCCIÓN | `200` | 94.51 | 552 | ✅ | OK |
| 37 | `/carteras` | PRODUCCIÓN | `200` | 92.1 | 552 | ✅ | OK |
| 38 | `/carteras/1` | PRODUCCIÓN | `200` | 91.88 | 552 | ✅ | OK |
| 39 | `/carteras/1/nuevo-movimiento` | PRODUCCIÓN | `200` | 99.04 | 552 | ✅ | OK |
| 40 | `/alertas` | PRODUCCIÓN | `200` | 91.73 | 552 | ✅ | OK |
| 41 | `/alertas/nueva` | PRODUCCIÓN | `200` | 96.31 | 552 | ✅ | OK |
| 42 | `/reportes` | PRODUCCIÓN | `200` | 92.02 | 552 | ✅ | OK |
| 43 | `/reportes/1/preview` | PRODUCCIÓN | `200` | 91.45 | 552 | ✅ | OK |
| 44 | `/auditoria` | PRODUCCIÓN | `200` | 93.01 | 552 | ✅ | OK |
| 45 | `/ajustes` | PRODUCCIÓN | `200` | 100.88 | 552 | ✅ | OK |
| 46 | `/ajustes/tema` | PRODUCCIÓN | `200` | 91.69 | 552 | ✅ | OK |
| 47 | `/aviso-riesgo` | PRODUCCIÓN | `200` | 92.49 | 552 | ✅ | OK |
| 48 | `/busqueda` | PRODUCCIÓN | `200` | 92.14 | 552 | ✅ | OK |
| 49 | `/fuentes` | PRODUCCIÓN | `200` | 98.75 | 552 | ✅ | OK |
| 50 | `/leads` | PRODUCCIÓN | `200` | 93.35 | 552 | ✅ | OK |
| 51 | `/publicaciones` | PRODUCCIÓN | `200` | 93.76 | 552 | ✅ | OK |
| 52 | `/movil` | PRODUCCIÓN | `200` | 91.72 | 552 | ✅ | OK |
| 53 | `/movil/clientes` | PRODUCCIÓN | `200` | 92.13 | 552 | ✅ | OK |
| 54 | `/ruta-inexistente-xyz` | PRODUCCIÓN | `200` | 94.49 | 552 | ✅ | OK |

## Estadísticas por entorno

| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |
|---------|-------|----------|---------------|----------------|---------|
| LOCAL | 27 | 0 | 0 | 27 | 0 % |
| PRODUCCIÓN | 27 | 27 | 0 | 0 | 100 % |

## Tiempos de respuesta por entorno (solo HTTP 200)

| Entorno | Mín (ms) | Prom (ms) | Máx (ms) |
|---------|----------|-----------|----------|
| LOCAL | — | — | — |
| PRODUCCIÓN | 90.89 | 108 | 300.81 |

## Conclusión resiliencia

Se detectaron 27 ruta(s) con problemas. Revisar los detalles de error arriba.