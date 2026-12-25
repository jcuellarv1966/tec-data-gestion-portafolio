# ⚡ AUDITORÍA DE STRESS Y CARGA

Objetivo: medir throughput, latencia y tasa de éxito bajo concurrencia creciente contra producción (https://tec-data-gestion-portafolio-r1ym.vercel.app) y ráfagas controladas a proveedores reales.

## 5.1 Escalera de concurrencia y RNF-13

| Escenario | Conc. | Req. | OK | Fallos | Éxito | RPS | Duración ms | Min | p50 | p90 | p95 | p99 | Max |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPA /mercado · concurrencia 10 | 10 | 50 | 50 | 0 | 100% | 72 | 694.48 | 90.25 | 96.25 | 284.14 | 295.94 | 323.88 | 323.88 |
| SPA /mercado · concurrencia 25 | 25 | 100 | 100 | 0 | 100% | 166.8 | 599.53 | 90.11 | 96.26 | 286.86 | 293.04 | 295.87 | 296.09 |
| SPA /mercado · concurrencia 50 | 50 | 150 | 150 | 0 | 100% | 305.64 | 490.77 | 89.81 | 97.67 | 299.08 | 306.5 | 318.82 | 320.94 |
| SPA /mercado · concurrencia 100 | 100 | 200 | 200 | 0 | 100% | 429.26 | 465.92 | 90.05 | 107.53 | 302.71 | 307.97 | 326.12 | 355.93 |
| RNF-13 · 500 VUs /mercado (ráfaga) | 500 | 500 | 500 | 0 | 100% | 943.5 | 529.94 | 102.64 | 399.05 | 431.54 | 440.07 | 449.57 | 503.31 |
| Rutas mezcladas (50 concurrentes) | 50 | 150 | 150 | 0 | 100% | 393.91 | 380.8 | 91.43 | 96.68 | 103.12 | 106.15 | 174.24 | 240.65 |
| Proveedor real · Gold API (10 concurrentes) | 10 | 10 | 10 | 0 | 100% | 19.8 | 505.07 | 472.02 | 486.88 | 498.31 | 502.18 | 502.18 | 502.18 |
| Proveedor real · Binance (10 concurrentes) | 10 | 10 | 10 | 0 | 100% | 30.61 | 326.67 | 312.01 | 313.97 | 319.73 | 321.77 | 321.77 | 321.77 |
| Proveedor real · Finnhub (8 concurrentes) | 8 | 8 | 8 | 0 | 100% | 14.27 | 560.81 | 542.39 | 549.04 | 559.44 | 559.44 | 559.44 | 559.44 |

## 5.2 Distribución de códigos HTTP

| Escenario | Estados |
| --- | --- |
| SPA /mercado · concurrencia 10 | {"200":50} |
| SPA /mercado · concurrencia 25 | {"200":100} |
| SPA /mercado · concurrencia 50 | {"200":150} |
| SPA /mercado · concurrencia 100 | {"200":200} |
| RNF-13 · 500 VUs /mercado (ráfaga) | {"200":500} |
| Rutas mezcladas (50 concurrentes) | {"200":150} |
| Proveedor real · Gold API (10 concurrentes) | {"200":10} |
| Proveedor real · Binance (10 concurrentes) | {"200":10} |
| Proveedor real · Finnhub (8 concurrentes) | {"200":8} |

## 5.3 Veredicto RNF-13 (500 usuarios concurrentes)

- Tasa de éxito ≥ 95%: **100%** ✅
- p95 ≤ 2000 ms: **440.07 ms** ✅
- Resultado: **CUMPLE**
