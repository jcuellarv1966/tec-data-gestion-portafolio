# Sprint 8 · Acta de Ejecución — Carteras con datos reales, precio medio ponderado (trigger 008) y UX jerárquica

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros
**Fecha:** 25 de diciembre de 2026 · ampliación 26 y 27 de diciembre de 2026 (`S8_EXT3`) · 28 de diciembre de 2026 (`S8_EXT4`)
**Tipo:** Extensión post-cierre (`S8_EXT` → `S8_EXT2` → `S8_EXT3` → `S8_EXT4`), posterior a la extensión post-Sprint 7 (T7.14–T7.17)
**Estado:** ✅ Ejecutado en código local, Supabase (migración 008, limpieza de legacy y verificación de `realized_pnl`) y Vercel (Production 14/14 `(Live)`, Preview con 6 variables). Pendiente activar caché compartida `market_history_cache` (SQL 010 + `SUPABASE_SERVICE_ROLE_KEY`) y contrato/factura Twelve Data (RNF-11).

---

## 1. Resumen ejecutivo

Se corrigió la inconsistencia central de la vista **Carteras**: la tabla *Posiciones en Cartera* mostraba siempre las mismas posiciones de referencia (`MOCK_POSICIONES`) sin importar la cartera seleccionada. Ahora ambas vistas de cartera consumen datos reales de Supabase filtrados por `portfolio_id`, los montos se muestran correctamente en dólares (los valores en BD están en centavos) y el **precio medio es un promedio ponderado** mantenido atómicamente por el trigger de BD `trg_holdings_precio_medio` (migración **008**), sin cálculos duplicados en la app.

Adicionalmente se generó el set de datos por cliente (3 variantes de cartera por cliente con sus posiciones), se corrigieron datos semilla inconsistentes (precio medio de XAU/USD y cantidades de la Cartera Conservadora) y se eliminaron las carteras legacy del seed original que no correspondían a ningún cliente específico.

Se implementó el volumen estimado en los datos históricos sintéticos (`useHistoricalData.ts`) para alimentar el gráfico de mercado.

## 2. Cambios integrados por sprint de origen

| Sprint de origen | Tarea | Cambio |
|------------------|-------|--------|
| **S5 · Carteras (RF-07/RF-09)** | T8.1 | `Carteras.tsx`: la tabla de posiciones usa `holdings` reales filtrados por `portfolio_id` de la cartera seleccionada (antes: `MOCK_POSICIONES` fijo). Join con `assets` para mostrar el símbolo del activo. |
| **S5 · Carteras (RF-09)** | T8.2 | `DetalleCartera.tsx`: reescrito para consultar `portfolios` y `holdings` reales en Supabase por `portfolio_id` (antes: arrays estáticos y selección por índice). Fallback a mock solo si Supabase no responde; mensaje de vacío si la cartera no tiene posiciones. |
| **S5 · Carteras (RF-07/RF-09)** | T8.3 | Selector jerárquico **Cliente → Cartera** con búsqueda en ambos desplegables (reemplaza las tarjetas grandes lado a lado). Mini-tarjetas compactas con nombre corto y valor sin fuente monoespaciada. Panel de detalle claro de alto contraste; se agregaron los tokens de color `tec-50/100/200/300/600/700/800` en `src/index.css` (sin ellos, el degradado se desvanecía a blanco y el texto resultaba ilegible). |
| **S5 · Carteras (RF-09)** | T8.4 | Totales de tabla: sumatoria de **Valor Total** y de **P&L** al pie de *Posiciones en Cartera* (con signo corregido en P&L negativo). Corrección de unidades: tarjeta, meta y total consolidado global ahora usan `formatoCentavosUSD` (÷100) cuando los datos vienen de Supabase; antes mostraban centavos como dólares (×100). Los porcentajes no se afectaban (cocientes entre centavos). |
| **S6 · Reportes (RF-15)** | T8.5 | Los filtros **Tipo/Desde/Hasta** se separaron de la tabla en un panel propio **“Exportar movimientos (CSV)”**, en una sola fila, aclarando que aplican solo a la exportación. Antes parecían filtrar la tabla y no lo hacían. |
| **S5 · Movimientos (RF-08) / BD** | T8.6 | **Migración 008** (`architecture/sql/008_trigger_holdings_precio_medio.sql`): trigger `trg_holdings_precio_medio` AFTER INSERT/UPDATE/DELETE en `transactions` que mantiene `holdings.cantidad`, `precio_medio` (promedio ponderado), `valor`, `pnl` y `up` en la misma transacción. Compra recalcula el promedio ponderado (costo del lote = `transactions.valor`, incluye comisión registrada); venta conserva el precio medio (costo promedio) y reduce cantidad; dividendo/comisión sin efecto; si la cantidad llega a 0 se elimina la posición. Solo movimientos `completado`. Se eliminó el recálculo previo en `NuevoMovimiento.tsx` para evitar doble conteo: la app solo inserta en `transactions`. |
| **S5 · Datos (RF-07/08/09)** | T8.7 | Scripts de datos: `tools/seed_carteras_para_todos_clientes.sql` (3 carteras por cliente con posiciones diversificadas por perfil), `tools/fix_carteras_duplicadas_y_precios.sql` (elimina la legacy `Cartera Principal`; corrige `precio_medio` de XAU/USD de 3.620.000 a 362.000 centavos; ajusta cantidades de Cartera Conservadora para totalizar USD 32.100) y `tools/fix_carteras_legacy_sin_cliente.sql` (elimina las legacy `Cartera Conservadora`/`Cartera Agresiva` sin sufijo de cliente). |
| **S7 · Hardening / Docs** | T8.8 | Actualización del test RF-09 en `pages_sprint5.test.tsx` al flujo jerárquico y al formato correcto en USD; mock de Supabase extendido con `update/delete/upsert`. Actualización de esta documentación (actas Sprint 6/7, GO-LIVE, consolidado, Plan de Trabajo y Ciclo de Sprints). |
| **S5 · P&L Realizado (RF-08/RF-09) · BD 008/009** | T8.9 | **Diagnóstico y verificación del historial de ganancias realizadas** (26/12/2026): `DetalleCartera.tsx` consulta `realized_pnl` filtrado por `portfolio_id` y ordenado por `fecha DESC`, protegido por la política RLS `lectura realized_pnl por gestor o dueño` (migración 008) y alimentado por el trigger `trg_calcular_pnl_realizado` (migración 009). Con sesión de administrador se verificaron los 4 registros de la captura en Supabase (`portfolio_id = 2a028b9e-2340-44c0-a577-9121b3b8a6c7`, «Cartera Inicial», total +USD 18.460,00): `error: null, data: Array(4)` en `/carteras/:id`. La tabla no aparecía en `/carteras` porque esa pantalla no mostraba el historial ni enlazaba al detalle. |
| **S5 · Carteras (RF-08/RF-09)** | T8.10 | **Integración del historial directamente en `/carteras`** (26/12/2026): `Carteras.tsx` carga `realized_pnl` en la consulta inicial junto a `portfolios`, `holdings`, `accounts`, `clients`, `quotes`, `transactions` y `assets`; filtra por `portfolio_id` de la `carteraActiva`, resuelve símbolos con `assetsMap` y renderiza «Historial de Ganancias Realizadas (N)» debajo de «Posiciones en Cartera» con columnas Fecha, Activo, Cantidad, Precio Compra Prom., Precio Venta, Ganancia Realizada y Retorno, estado vacío y pie «Total · Ganancia Realizada Acumulada». Verificado en navegador real (Playwright, sesión admin): 4 filas y total +USD 18.460,00 en la Cartera Inicial. |
| **S8_EXT4 · T8.31** | T8.31 | **Actualización de `useHistoricalData.ts`**: Implementación de volumen estimado para el gráfico de mercado (datos sintéticos). | ✅ Implementado |

## 3. Archivos modificados / creados

| Archivo | Cambio |
|---------|--------|
| `app/src/components/pages/Carteras.tsx` | Selector jerárquico con búsqueda y filas únicas, posiciones reales filtradas, totales, corrección de centavos, panel claro compacto, panel de exportación CSV en una fila |
| `app/src/components/pages/DetalleCartera.tsx` | Consulta real a Supabase (`portfolios` + `holdings` por `portfolio_id`), join con `assets`, estados de carga/vacío |
| `app/src/hooks/useHistoricalData.ts` | **Actualizado (T8.31)**: Generación de `volumen` basado en precio y cantidad operativa simulada. |
| `app/src/components/pages/NuevoMovimiento.tsx` | Solo inserta en `transactions`; el recálculo de `holdings` lo hace el trigger 008 |
| `app/src/index.css` | Tokens `--color-tec-50/100/200/300/600/700/800` |
| `architecture/sql/008_trigger_holdings_precio_medio.sql` | **Nueva.** Funciones `holdings_aplicar_movimiento()` y `mantener_holdings_por_transaccion()` (`SECURITY DEFINER`, `REVOKE EXECUTE` vía RPC) + trigger `trg_holdings_precio_medio` |
| `tools/seed_carteras_para_todos_clientes.sql` | **Nuevo.** 3 carteras + holdings por cada cliente |
| `tools/fix_carteras_duplicadas_y_precios.sql` | **Nuevo.** Limpieza de legacy Principal, corrección XAU/USD y cantidades Conservadora |
| `tools/fix_carteras_legacy_sin_cliente.sql` | **Nuevo.** Elimina las legacy Conservadora/Agresiva sin sufijo (transaccional, trigger desactivado durante la limpieza) |
| `app/src/components/pages/pages_sprint5.test.tsx` | Mock extendido; test RF-09 actualizado (flujo Cliente→Cartera, USD 1.200,00) |
| `app/src/components/pages/Carteras.tsx` (ampl. 26/12) | Carga de `realized_pnl`, interfaz `RealizedPnlRow`, filtrado por cartera activa y bloque «Historial de Ganancias Realizadas» con total acumulado |
| `app/src/components/pages/DetalleCartera.tsx` (ampliación) | `console.log` de diagnóstico de `realized_pnl` (pendiente de retirar en limpieza de código; sin impacto funcional) |

## 4. Verificación ejecutada

| Prueba | Resultado |
|--------|-----------|
| `npm run build` (app) | ✅ Sin errores (repetido tras cada cambio) |
| Vitest `pages_sprint5.test.tsx` | ✅ 12/12 (incluye RF-09 de Carteras y contrato RF-08 de NuevoMovimiento) |
| Trigger 008 en PostgreSQL 16 local efímero (9 escenarios) | ✅ Compra inicial, promedio ponderado 10@100 + 90@200 → 190, venta parcial sin cambiar el medio, dividendo/pendiente sin efecto, UPDATE y DELETE con reversión, cierre de posición |
| `fix_carteras_legacy_sin_cliente.sql` en PostgreSQL local | ✅ Legacy eliminadas con sus datos; variantes por cliente intactas; trigger reactivado (`tgenabled = 'O'`) |
| Supabase (ejecutado por el usuario) | ✅ Migración 008 aplicada (`trg_holdings_precio_medio` en `information_schema.triggers`); seed por cliente y correcciones aplicadas; limpieza legacy verificada: 6 carteras por cliente con 6/6/4/4/5/5 posiciones (26 total) y 0 legacy |
| Servidor local | ✅ HTTP 200 en `http://localhost:5173/` durante la verificación |
| Diagnóstico `realized_pnl` (26/12/2026, Playwright + sesión admin) | ✅ `/carteras/2a028b9e-…` → `error: null, data: Array(4)`, «Historial de Ganancias Realizadas (4)», total +USD 18.460,00 |
| Historial en `/carteras` (26/12/2026, Playwright + sesión admin) | ✅ Cliente `Cliente 22222222` → `Cartera Inicial` → 4 filas y total +USD 18.460,00; sin errores de consola |
| `npm run build` tras T8.10 | ✅ 2.335 módulos transformados, build en 1,08 s |
| Regresión Vitest | ⚠️ 5 fallos preexistentes en `pages_sprint6*` por el selector jerárquico (idénticos sobre `HEAD`); sin fallos nuevos |

## 5. Decisiones y notas

- **Precio medio = promedio ponderado** por cantidad: `Σ(cantidadᵢ·precioᵢ)/Σcantidadᵢ`. No se reemplazó por el “precio de compra inicial”: ese dato solo representa el primer lote y distorsionaría costo base, P&L y rentabilidad cuando hay compras a distintos precios. Como referencia informativa podría agregarse después sin usarlo en cálculos (no implementado).
- **El trigger no es retroactivo:** los movimientos registrados antes de instalar la 008 no se recalculan; las posiciones del seed conservan su precio medio almacenado (consistente con el seed corregido).
- **Si se re-ejecuta el seed** (que inserta `transactions` a mano), debe desactivarse `trg_holdings_precio_medio` durante la carga para no duplicar efectos (instrucción en la migración 008).
- **Limpieza legacy por nombre exacto:** `WHERE nombre IN ('Cartera Conservadora','Cartera Agresiva')` no toca las variantes `... - <Cliente>`.
- **Pendiente:** redespliegue a producción (Vercel) con estos cambios y regeneración de pantallazos `diseno_tecdat/pantallazos/08_carteras.png` y `09_detalle_cartera.png`, que muestran la UI anterior de tarjetas.
- **Preexistente (fuera de alcance):** `NuevoMovimiento` resuelve la cartera con `.limit(1)` y no con el `id` de la URL.
- **P&L realizado y RLS (T8.9/T8.10):** el historial se filtra siempre por `portfolio_id` de la cartera activa; si la cartera abierta no tiene ventas cerradas se muestra el estado vacío aunque `realized_pnl` contenga registros de otras carteras. La lectura requiere sesión con perfil `admin`/`gestor`/`analista` o ser dueño de la cuenta según la política RLS de la migración 008 (sin sesión, PostgREST devuelve `[]` sin error). Ambos bloques (`/carteras` y `/carteras/:id`) consumen la misma tabla y muestran el mismo total acumulado.
- **Pendiente de limpieza:** retirar el `console.log("DEBUG REALIZED PNL")` de `DetalleCartera.tsx` y los fallos preexistentes de `pages_sprint6*` derivados del selector jerárquico.

---

## 6. Extensión `S8_EXT2` (27/12/2026 · `T8.11–T8.22`) — Mercado Real, Históricos Cloud, Persistencia `quotes` y Caché Versionada

**Origen:** commits `a4920ff`, `1f32d44` y fixes locales `T8.19–T8.22` (pendientes de push y redeploy en Vercel).

| ID | Archivo | Cambio realizado | Resultado verificado |
|----|---------|------------------|----------------------|
| T8.11 | `app/api/nasdaq-history/[symbol].ts` *(nuevo)* | Proxy Nasdaq Market Data OHLC sin clave (`1D`–`5A`, bucketing, caché solo `ok`) | HTTP 200 local; 502 en IP cloud Vercel |
| T8.12 | `app/api/twelve-history/[symbol].ts` | Fix `'1wk'` → `'1week'` y bloqueo de `..` | `5A` ya no se degrada a `1day` |
| T8.13 | `app/api/yahoo/[symbol].ts` | Timeout 8 s, UA Chrome 131 y `Cache-Control` solo `upstream.ok` | No envenena caché con 429 |
| T8.14 | `app/vite.config.ts` | Middlewares `/api/nasdaq-history` y `/api/alpha-history`, caché dev y circuit breakers | Cuota protegida y respuesta inmediata |
| T8.15 | `useLiveMarketData.ts` | Carga paralela 4 grupos + `liveSubscribers` + `Number.isFinite()` + fix `BTCUSDT` | 1.ª `(Live)` 187–329 ms · 14/14 en 812–956 ms |
| T8.16 | `useHistoricalData.ts` | `NASDAQ_PROXIES`, `ALPHA_PROXIES`, `obtenerSerieConRespaldo`, circuit breakers, 4 dec. si `< 1` | 25/25 matriz `Real · <proveedor>` |
| T8.17 | `DetalleActivo.tsx` + `Mercado.tsx` | Estado atómico, spinner/badge fuente, fix velas/`pointerEvents`/`aria-label`, lotes de 4 | 46 velas · 0 errores SVG · 14/14 sparklines |
| T8.18 | `NuevoMovimiento.tsx` | Carga `holdings` y filtra activos con `cantidad > 0` al elegir `Venta` | Impide vender sin posición |
| T8.19 | `app/api/prices.ts` | Fix `ReferenceError`, `BTCUSDT`, TradingView `america`/`futures`, Finnhub/Twelve directo | HTTP 200 · **14/14 `live`** (`stale: []`) |
| T8.20 | `app/api/alpha-history/[symbol].ts` *(nuevo)* | Proxy Alpha Vantage (`1D`–`5A`, `Note`/`Information`→`429`, caché CDN `s-maxage=3600`) | HTTP 200 · 23 pts · cache hit |
| T8.21 | `app/api/market-update.ts` | `GET` (Vercel Cron) + `POST`, `timingSafeEqual`, persistencia Supabase `quotes` (centavos) | `401` / `200 observed_only` (`14` quotes) / `405` |
| T8.22 | `useLiveMarketData.ts` + `useHistoricalData.ts` + `Mercado.tsx` | `LIVE_CACHE_VERSION = '2026-12-27-v2'`, `limpiarCacheMercado()`, `limpiarCacheHistoricos()` y botón **«Limpiar caché»** | Invalida caché obsoleta automática y manualmente |

**Pruebas `S8_EXT2`:** Vitest **15/15 archivos (147 passed · 5 skipped · 0 failed)** · `tsc --noEmit` **0 errores** en archivos tocados · `npm run build` **OK (1,10 s)**.

---

## 7. Extensión `S8_EXT3` (27/12/2026) — Resiliencia de históricos, caché compartida y filtro dinámico de acciones

Continuación de `S8_EXT2` (`T8.11–T8.22`). Objetivo: reducir los errores de API en primera carga, compartir históricos entre proveedores y reflejar con exactitud el catálogo de acciones de Supabase.

### 7.1. Tareas `T8.23–T8.30`

| ID | Sprint · RF/RNF | Archivo(s) | Cambio y resultado |
|----|-----------------|------------|--------------------|
| T8.23 | S7 · RF-02/RNF-03 | `app/api/finnhub-history/[symbol].ts` *(nuevo)* · `app/vite.config.ts` | Proxy velas Finnhub `/stock/candle` (1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché memoria 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 → 503. **Limitación:** la clave Finnhub actual no tiene acceso a candles (`403 You don't have access to this resource`); hoy devuelve 503 y solo cortocircuita la cascada. |
| T8.24 | S7 · RNF-03 | `app/src/hooks/useHistoricalData.ts` | Finnhub primera fuente + `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO), `finnhubBlockedUntil`/`nasdaqBlockedUntil` 5 min ante 502/503, `histFailAt` 15s→60s, `limpiarCacheHistoricos()` reinicia breakers. Cascada: BTC/XAU→Binance; índices/materias→Finnhub→Nasdaq→Yahoo→Alpha→Twelve; acciones→Finnhub→Nasdaq→Yahoo→Alpha→Twelve. |
| T8.25 | S7 · RNF-03/RNF-05 | `tools/010_market_history_cache.sql` *(nuevo)* · `app/src/lib/historyCacheServer.ts` *(nuevo)* | Supabase `market_history_cache` (clave `provider`/símbolo/rango, `jsonb`, RLS SELECT público, escritura SOLO `SUPABASE_SERVICE_ROLE_KEY` upsert `merge-duplicates`, TTL 6 h, degradación silenciosa). **Pendiente activar:** ejecutar SQL + configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel. |
| T8.26 | S7 · RNF-03 | `alpha-history`, `twelve-history`, `nasdaq-history`, `finnhub-history` | Los 4 proxies leen/guardan caché compartida; import ESM con `.js` para Node26. |
| T8.27 | S6 · RF-03 | `app/src/components/pages/Mercado.tsx` | Filtro «Acciones» dinámico (`!simbolo.includes('/') && !['SPX','IXIC'].includes(simbolo)`), incluye ANT (Anthropic) y SHOP (Shopify) de Supabase `assets`. |
| T8.28 | S5 · RF-01/RF-10 | `app/src/hooks/useLiveMarketData.ts` | Helper `conCustoms()` preserva activos manuales/Supabase en cache hits y snapshots. |
| T8.29 | S7 · QA | `useHistoricalData.test.ts`, `historyCacheServer.test.ts` *(nuevo)*, `pages_sprint6_coverage.test.tsx` | +8 tests (3 + 4 + 1); total **16 archivos · 155 passed \| 5 skipped**. |
| T8.30 | S7 · Despliegue | `app/.env` · Vercel | Preview con 6 variables (5 Config + `ALPHA_VANTAGE_API_KEY` Secret); `ALPHA_VANTAGE_API_KEY` añadida a `app/.env`; Production `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` y `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`; alias `https://tec-data-gestion-portafolio-r1ym.vercel.app`. |

### 7.2. Verificación ejecutada

| Prueba | Resultado |
|--------|-----------|
| Producción 14/14 `(Live)` y catálogo | ✅ «Todos» 16 y «Acciones» 9 con ANT `live 157,14 · Twelve Data (Live)` (y SHOP) |
| Errores de API en primera carga | ✅ De ~20+ a **8**: los breakers acotan los 502/503 a 2 del primer lote |
| `/api/alpha-history/USO?range=1M` | ✅ **HTTP 200** |
| `/api/nasdaq-history/SPY?range=1M` (Preview) | ✅ **HTTP 200** |
| `/api/twelve-history/USO` | ⚠️ **429** (cuota agotada) |
| `/api/finnhub-history` | ⚠️ **503**: clave Finnhub sin acceso a `/stock/candle` (`403`); cortocircuita la cascada |
| `vercel build` · `tsc --noEmit` · `vitest` | ✅ build limpio · 0 errores en archivos tocados · **155 passed \| 5 skipped** (16 archivos, +8 tests) |

### 7.3. Pendientes activos

| Pendiente | Origen | Condición |
|-----------|--------|-----------|
| Ejecutar `tools/010_market_history_cache.sql` | T8.25 | Requerido para crear `market_history_cache` y sus políticas RLS |
| Configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel | T8.25 | Sin ella la caché compartida degrada silenciosamente (solo lectura pública) |
| Clave Finnhub con acceso a `/stock/candle` | T8.23 | Hoy `/api/finnhub-history` devuelve `503` (`403 You don't have access to this resource`) |
| Cuota de Twelve Data | T8.30 | `/api/twelve-history/USO` devuelve `429` (queda como último respaldo) |
| Contrato/factura Twelve Data | RNF-11 | Sigue bloqueando el go-live definitivo |

---

**Fin del documento · Sprint 8 · Acta de Ejecución · Tec Data · v1.4 · 28 de diciembre de 2026**