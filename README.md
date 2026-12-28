# tec-data-gestion-portafolio

Sistema de Gestión Integral de Activos Financieros — Tec Data.

## Producción

- **App (Vercel):** https://tec-data-gestion-portafolio-r1ym.vercel.app/
- **Repositorio:** https://github.com/jcuellarv1966/tec-data-gestion-portafolio

## Estructura

| Carpeta | Contenido |
|---------|-----------|
| `app/` | Frontend (React 19 + Vite + Tailwind CSS) |
| `architecture/` | ADRs, SOPs, findings, progress y plan de tareas |
| `diseno_tecdat/` | Documentos de diseño, PDFs, frontend legacy y pantallazos |
| `recursos/` | Figuras, scripts de generación, sprints y documentación UI |
| `tools/` | Scripts de prueba y validación de contratos |

## Frontend (`app/`)

```bash
cd app
npm install
npm run dev
# http://localhost:5173
```

## Despliegue

- Plataforma: **Vercel**
- Root Directory: `app`
- Build: `npm run build`
- Output: `dist`

## Documentación y estado (S8_EXT3 · 27/12/2026)

| Documento | Alberga | Última alineación |
|-----------|---------|-------------------|
| `architecture/task_plan.md` §26 | Plan de trabajo · tareas `T8.23–T8.30` | 27/12/2026 |
| `architecture/progress.md` | Bitácora de ejecución | 27/12/2026 |
| `diseno_tecdat/documentos/TABLA_ALINEACION_MD_PDF.md` | Matriz tabulada MD → PDF | 27/12/2026 |
| `diseno_tecdat/documentos/Sprint8_Acta_Execucion.md` §7 | Acta `S8_EXT3` | 27/12/2026 |
| `diseno_tecdat/documentos/GO_LIVE_CHECKLIST_actualizado.md` | Checklist v1.5 | 27/12/2026 |
| `diseno_tecdat/DOCUMENTOS_CONSOLIDADO.md` §16 | Índice consolidado | 27/12/2026 |
| `Ciclo_de_Sprints_TecData.pdf` / `diseno_tecdat/documentos/Plan_Trabajo_TecData_Gestion_Integral.pdf` | Ciclo y Plan de Trabajo regenerados | 27/12/2026 |

**Cambios integrados:** Actualización de UI/UX (tooltip OHLC limpio, fecha en línea vertical, scroll al inicio en navegación), proxy `/api/finnhub-history` + circuit breakers (Finnhub/Nasdaq), caché compartida Supabase `market_history_cache` (`tools/010_market_history_cache.sql`), filtro dinámico de «Acciones» (ANT/SHOP) y `conCustoms()` en `useLiveMarketData`. Verificación: `vitest` 155 passed · 5 skipped, `vercel build` limpio, Producción 14/14 `(Live)` y 9 acciones.

## Licencia

Privado — Tec Data.
