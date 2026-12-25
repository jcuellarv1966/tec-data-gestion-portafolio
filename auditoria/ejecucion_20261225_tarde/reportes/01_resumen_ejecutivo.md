# 📋 REPORTE DE AUDITORÍA INTEGRAL — TEC DATA (25/12/2026)

**Ejecutado:** 25/12/2026, 10:46:01 a. m. (America/Bogota) · **Inicio UTC:** 2026-12-25T15:46:01.318Z
**Objetivo:** Auditoría de resiliencia, consistencia y stress contra la app en producción usando datos reales del mercado financiero.

## Veredicto: ⚠️ REQUIERE ATENCIÓN

| Dimensión | Resultado | Semáforo |
|---|---|---|
| Datos reales obtenidos | 19/22 cotizaciones válidas de 6 proveedores | 🟢 |
| Proveedores externos | 18/18 pruebas OK | 🟢 |
| Disponibilidad SPA producción | 17/17 rutas HTTP 200 + root | 🟢 |
| Consistencia catálogo vs real | 1/14 con desviación <5% | 🟡 |
| Cross-provider | 7 comparativas ejecutadas | 🟡 |
| Resiliencia ante fallos | 16/16 controles superados | 🟢 |
| Endpoints propios /api/* | 0 devuelven HTML en lugar de JSON/405 | 🔴 |
| RNF-13 (500 VUs) | 100% OK · p95 440.07ms · 943.5 RPS | 🟢 |
| Resiliencia navegador (Playwright) | No ejecutada | 🟡 |
| Hallazgos | 3 totales (0 críticos, 2 altos) | 🔴 |

## Hallazgos prioritarios

| ID | Severidad | Título |
| --- | --- | --- |
| H-02 | ALTO | Símbolos de índices y crudo mapeados a Finnhub devuelven c=0 |
| H-03 | ALTO | mockData con precios semilla muy desviados del mercado real (fallback silencioso) |
| H-07 | INFORMATIVO | Servidor de desarrollo local no activo durante la auditoría |

## Índice de reportes

1. [Datos reales del mercado](./02_datos_mercado_real.md)
2. [Consistencia de datos y contratos](./03_consistencia.md)
3. [Resiliencia (proveedores, fallback y endpoints)](./04_resiliencia.md)
4. [Stress y pruebas de carga](./05_stress_carga.md)
5. [Hallazgos y plan de remediación](./06_hallazgos_y_remediacion.md)
6. [Disponibilidad de rutas](./07_disponibilidad_rutas.md)
7. [Resiliencia en navegador real (Playwright)](./08_resiliencia_navegador.md)

> Credenciales utilizadas (solo para consultas, nunca impresas): Twelve Data a376…fdf9 (len=32), Finnhub cgpi…lvsg (len=40).
