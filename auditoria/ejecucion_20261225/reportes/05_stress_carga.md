# ⚡ AUDITORÍA DE STRESS Y CARGA

Objetivo: medir throughput, latencia y tasa de éxito bajo concurrencia creciente contra producción (https://tec-data-gestion-portafolio-r1ym.vercel.app) y ráfagas controladas a proveedores reales.

## 5.1 Escalera de concurrencia y RNF-13

| Escenario | Conc. | Req. | OK | Fallos | Éxito | RPS | Duración ms | Min | p50 | p90 | p95 | p99 | Max |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPA /mercado · concurrencia 10 | 10 | 50 | 50 | 0 | 100% | 44.84 | 1115.01 | 99.69 | 137.85 | 363.65 | 389.03 | 412.9 | 412.9 |
| SPA /mercado · concurrencia 25 | 25 | 100 | 100 | 0 | 100% | 147.28 | 679 | 93.97 | 110.61 | 315.21 | 321.84 | 392.18 | 394.95 |
| SPA /mercado · concurrencia 50 | 50 | 150 | 150 | 0 | 100% | 256.64 | 584.47 | 95.83 | 110.04 | 321.14 | 326.86 | 501.8 | 502.72 |
| SPA /mercado · concurrencia 100 | 100 | 200 | 200 | 0 | 100% | 373.89 | 534.92 | 92.58 | 109.61 | 320.4 | 332.54 | 374.44 | 430.25 |
| RNF-13 · 500 VUs /mercado (ráfaga) | 500 | 500 | 500 | 0 | 100% | 832.89 | 600.32 | 115.16 | 420.33 | 457.44 | 462.14 | 497.71 | 518.4 |
| Rutas mezcladas (50 concurrentes) | 50 | 150 | 150 | 0 | 100% | 340.21 | 440.9 | 94.77 | 108.29 | 136.48 | 140.14 | 193.99 | 210.45 |
| Proveedor real · Gold API (10 concurrentes) | 10 | 10 | 10 | 0 | 100% | 17.3 | 578 | 510.62 | 521.5 | 549.85 | 574.46 | 574.46 | 574.46 |
| Proveedor real · Binance (10 concurrentes) | 10 | 10 | 10 | 0 | 100% | 28.41 | 352.02 | 328.19 | 332.69 | 348.26 | 348.66 | 348.66 | 348.66 |
| Proveedor real · Finnhub (8 concurrentes) | 8 | 8 | 8 | 0 | 100% | 11.86 | 674.47 | 656.3 | 662.8 | 670.5 | 670.5 | 670.5 | 670.5 |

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
- p95 ≤ 2000 ms: **462.14 ms** ✅
- Resultado: **CUMPLE**
