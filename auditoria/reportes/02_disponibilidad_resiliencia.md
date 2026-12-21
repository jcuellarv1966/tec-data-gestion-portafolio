# 🌐 PRUEBAS DE DISPONIBILIDAD Y RESILIENCIA

**Objetivo:** Verificar que cada ruta de la app retorna HTTP 200 y el shell SPA correcto, tanto en local como en producción.

**Metodología:** Petición GET HTTP a cada ruta, medición de código de estado, tiempo de respuesta (ms), tamaño de respuesta y detección de shell SPA (`id="root"`).

## Resultado por ruta

| # | Ruta | Entorno | Estado | Tiempo (ms) | Bytes | Shell SPA | Observación |
|---|------|---------|--------|-------------|-------|-----------|-------------|
| 1 | `/` | LOCAL | `200` | 17.17 | 709 | ✅ | OK |
| 2 | `/login` | LOCAL | `200` | 2.45 | 709 | ✅ | OK |
| 3 | `/login/verify` | LOCAL | `200` | 1.25 | 709 | ✅ | OK |
| 4 | `/login/recover` | LOCAL | `200` | 1.42 | 709 | ✅ | OK |
| 5 | `/mercado` | LOCAL | `200` | 1.03 | 709 | ✅ | OK |
| 6 | `/mercado/AAPL` | LOCAL | `200` | 0.92 | 709 | ✅ | OK |
| 7 | `/mercado/BTC/USD` | LOCAL | `200` | 0.88 | 709 | ✅ | OK |
| 8 | `/clientes` | LOCAL | `200` | 0.92 | 709 | ✅ | OK |
| 9 | `/clientes/nuevo` | LOCAL | `200` | 0.98 | 709 | ✅ | OK |
| 10 | `/carteras` | LOCAL | `200` | 1.95 | 709 | ✅ | OK |
| 11 | `/carteras/1` | LOCAL | `200` | 0.89 | 709 | ✅ | OK |
| 12 | `/carteras/1/nuevo-movimiento` | LOCAL | `200` | 0.66 | 709 | ✅ | OK |
| 13 | `/alertas` | LOCAL | `200` | 0.8 | 709 | ✅ | OK |
| 14 | `/alertas/nueva` | LOCAL | `200` | 0.64 | 709 | ✅ | OK |
| 15 | `/reportes` | LOCAL | `200` | 0.61 | 709 | ✅ | OK |
| 16 | `/reportes/1/preview` | LOCAL | `200` | 0.56 | 709 | ✅ | OK |
| 17 | `/auditoria` | LOCAL | `200` | 0.63 | 709 | ✅ | OK |
| 18 | `/ajustes` | LOCAL | `200` | 0.67 | 709 | ✅ | OK |
| 19 | `/ajustes/tema` | LOCAL | `200` | 0.58 | 709 | ✅ | OK |
| 20 | `/aviso-riesgo` | LOCAL | `200` | 0.57 | 709 | ✅ | OK |
| 21 | `/busqueda` | LOCAL | `200` | 0.57 | 709 | ✅ | OK |
| 22 | `/fuentes` | LOCAL | `200` | 0.63 | 709 | ✅ | OK |
| 23 | `/leads` | LOCAL | `200` | 0.58 | 709 | ✅ | OK |
| 24 | `/publicaciones` | LOCAL | `200` | 0.53 | 709 | ✅ | OK |
| 25 | `/movil` | LOCAL | `200` | 0.83 | 709 | ✅ | OK |
| 26 | `/movil/clientes` | LOCAL | `200` | 1.03 | 709 | ✅ | OK |
| 27 | `/ruta-inexistente-xyz` | LOCAL | `200` | 0.77 | 709 | ✅ | OK |
| 28 | `/` | PRODUCCIÓN | `200` | 537.68 | 552 | ✅ | OK |
| 29 | `/login` | PRODUCCIÓN | `200` | 804.69 | 552 | ✅ | OK |
| 30 | `/login/verify` | PRODUCCIÓN | `200` | 244.53 | 552 | ✅ | OK |
| 31 | `/login/recover` | PRODUCCIÓN | `200` | 263.61 | 552 | ✅ | OK |
| 32 | `/mercado` | PRODUCCIÓN | `200` | 100.84 | 552 | ✅ | OK |
| 33 | `/mercado/AAPL` | PRODUCCIÓN | `200` | 249.12 | 552 | ✅ | OK |
| 34 | `/mercado/BTC/USD` | PRODUCCIÓN | `200` | 99.85 | 552 | ✅ | OK |
| 35 | `/clientes` | PRODUCCIÓN | `200` | 106.56 | 552 | ✅ | OK |
| 36 | `/clientes/nuevo` | PRODUCCIÓN | `200` | 97.93 | 552 | ✅ | OK |
| 37 | `/carteras` | PRODUCCIÓN | `200` | 108.6 | 552 | ✅ | OK |
| 38 | `/carteras/1` | PRODUCCIÓN | `200` | 98.27 | 552 | ✅ | OK |
| 39 | `/carteras/1/nuevo-movimiento` | PRODUCCIÓN | `200` | 102.4 | 552 | ✅ | OK |
| 40 | `/alertas` | PRODUCCIÓN | `200` | 98.7 | 552 | ✅ | OK |
| 41 | `/alertas/nueva` | PRODUCCIÓN | `200` | 106.26 | 552 | ✅ | OK |
| 42 | `/reportes` | PRODUCCIÓN | `200` | 106.83 | 552 | ✅ | OK |
| 43 | `/reportes/1/preview` | PRODUCCIÓN | `200` | 107.91 | 552 | ✅ | OK |
| 44 | `/auditoria` | PRODUCCIÓN | `200` | 115.63 | 552 | ✅ | OK |
| 45 | `/ajustes` | PRODUCCIÓN | `200` | 106.9 | 552 | ✅ | OK |
| 46 | `/ajustes/tema` | PRODUCCIÓN | `200` | 99.9 | 552 | ✅ | OK |
| 47 | `/aviso-riesgo` | PRODUCCIÓN | `200` | 104.1 | 552 | ✅ | OK |
| 48 | `/busqueda` | PRODUCCIÓN | `200` | 98.93 | 552 | ✅ | OK |
| 49 | `/fuentes` | PRODUCCIÓN | `200` | 112.79 | 552 | ✅ | OK |
| 50 | `/leads` | PRODUCCIÓN | `200` | 108.41 | 552 | ✅ | OK |
| 51 | `/publicaciones` | PRODUCCIÓN | `200` | 122.89 | 552 | ✅ | OK |
| 52 | `/movil` | PRODUCCIÓN | `200` | 99.51 | 552 | ✅ | OK |
| 53 | `/movil/clientes` | PRODUCCIÓN | `200` | 103.63 | 552 | ✅ | OK |
| 54 | `/ruta-inexistente-xyz` | PRODUCCIÓN | `200` | 96.6 | 552 | ✅ | OK |

## Estadísticas por entorno

| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |
|---------|-------|----------|---------------|----------------|---------|
| LOCAL | 27 | 27 | 0 | 0 | 100 % |
| PRODUCCIÓN | 27 | 27 | 0 | 0 | 100 % |

## Tiempos de respuesta por entorno (solo HTTP 200)

| Entorno | Mín (ms) | Prom (ms) | Máx (ms) |
|---------|----------|-----------|----------|
| LOCAL | 0.53 | 1.5 | 17.17 |
| PRODUCCIÓN | 96.6 | 163.08 | 804.69 |

## Conclusión resiliencia

Todas las rutas auditadas retornaron HTTP 200 en ambos entornos. El comportamiento SPA (cualquier ruta devuelve el shell de index.html) es correcto.