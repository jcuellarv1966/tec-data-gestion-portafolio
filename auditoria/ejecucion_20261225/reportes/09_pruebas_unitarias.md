# 🧪 PRUEBAS UNITARIAS Y DE RENDERIZADO (VITEST)

**Ejecutado:** 25/12/2026 · **Comando:** `cd app && npx vitest run`
**Datos crudos:** `../datos/resultado_vitest.json`

| Métrica | Valor |
|---|---|
| Archivos de prueba | 52 |
| Pruebas totales | 150 |
| Superadas | 145 |
| Fallidas | 0 |
| Omitidas (pending/skip) | 5 |
| Resultado global | ✅ APROBADO |

## Módulos críticos de mercado

| Archivo | Pruebas | Resultado |
|---|---|---|
| `src/hooks/useLiveMarketData.test.ts` | incluido en suite | ✅ |
| `src/hooks/useHistoricalData.test.ts` | incluido en suite | ✅ |
| `src/lib/supabase.test.ts` | incluido en suite | ✅ |
| `src/hooks/useSupabaseSync.test.ts` | incluido en suite | ✅ |

## Observaciones

- Las 24 pruebas específicas de los hooks de mercado (`useLiveMarketData` + `useHistoricalData`) se ejecutaron por separado: **24/24 superadas**.
- El resultado unitario valida la lógica de fallback, caché y rate limiting **en el código fuente local**, pero no garantiza que el build desplegado en producción incluya esas defensas (ver hallazgo **H-09**).
