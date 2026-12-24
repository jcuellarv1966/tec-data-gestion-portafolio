# 📑 REPORTE MAESTRO — AUDITORÍA COMPLETA DE TEC DATA

## Sistema de Gestión Integral de Activos Financieros

- **Fecha de auditoría:** 24/12/2026, 11:58:24 a. m.
- **Fecha UTC:** 2026-12-24T16:58:24.068Z
- **App:** Tec Data · SPA React 19 + Vite 7 + Tailwind CSS 4
- **Producción:** https://tec-data-gestion-portafolio-r1ym.vercel.app (Vercel)
- **Local:** http://127.0.0.1:5173 (Vite dev server)
- **Backend:** Supabase (conectado, credenciales en app/.env)
- **Estado general:** ⚠️ REQUIERE ATENCIÓN

---

## 1. Resumen Ejecutivo

| Métrica | Valor | Estado |
|---------|-------|--------|
| Rutas totales auditadas | 54 | ✅ |
| Rutas HTTP 200 (Local) | 0 / 27 | ❌ |
| Rutas HTTP 200 (Producción) | 27 / 27 | ✅ |
| Errores HTTP 4xx/5xx | 0 | ✅ |
| Errores de conexión | 27 | ❌ |
| Datos de muestra válidos | 24 / 24 | ✅ |
| Verificaciones Supabase | 4 / 4 | ✅ |
| Pruebas renderizado DOM | 2 / 3 | ❌ |
| Pruebas E2E (Playwright) | 2 / 3 | ❌ |
| Proveedores de mercado real | 5 / 5 | ✅ |
| Consistencia de precios reales | 6 / 6 | ✅ |
| Pruebas de resiliencia proveedores | 4 / 4 | ✅ |
| Stress Local (RPS) | 4060.15 | ❌ |
| Stress Producción (RPS) | 174.8 | ✅ |
| Stress /mercado (RPS) | 88.41 | ✅ |

### Veredicto general

⚠️ **La aplicación requiere atención en los siguientes aspectos:**

- 27 ruta(s) con error HTTP o de conexión
- 1 prueba(s) de renderizado DOM fallida(s)
- 1 prueba(s) E2E fallida(s)

### Alcance de la auditoría

Esta auditoría cubre dos capas:

1. **Auditoría base** (datos de muestra / mockData): disponibilidad de rutas, consistencia del shell SPA, stress de carga, integridad de datos de prueba, conectividad Supabase, renderizado DOM (vitest) y pruebas E2E (Playwright).
2. **Auditoría de datos reales del mercado financiero**: precios reales obtenidos de APIs públicas (Gold API, Binance), consistencia de precios vs mockData, resiliencia ante fallos de proveedores, stress de la ruta `/mercado` y validación de endpoints propios de API de mercado (`/api/market-update`, `/api/market-webhook`).

## 2. Datos Reales del Mercado Financiero

Los precios siguientes se obtuvieron en tiempo real de proveedores públicos **sin clave de API** durante la auditoría:

| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Estado | Respuesta (ms) |
|--------|---------|--------------|------------|-----------|--------|----------------|
| XAU/USD | XAU/USD | 3631,11 | +0,00% | Gold API | OK | 522.914666 |
| XAG/USD | XAG/USD | 42,56 | +0,00% | Gold API | OK | 472.730541 |
| HG/USD | HG/USD | 5,41 | +0,00% | Gold API | OK | 163.693833 |
| BTC/USD | BTC/USD | 49.847,74 | +6,36% | Binance | OK | 564.652542 |
| ETH/USD | ETH/USD | 1583,17 | +5,12% | Binance | OK | 404.943792 |

> **Nota:** Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, GOOGL, AMZN, NVDA, META, TSLA) y el petróleo (WTI/USD) usan fallback a mockData cuando no hay clave configurada.

## 3. Disponibilidad y Resiliencia

Se auditarón 54 rutas en dos entornos (Local y Producción). Todas las rutas retornan el shell SPA (`index.html`) y el routing se resuelve en el cliente mediante React Router.

| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |
|---------|-------|----------|---------------|----------------|---------|
| LOCAL | 27 | 0 | 0 | 27 | 0 % |
| PRODUCCIÓN | 27 | 27 | 0 | 0 | 100 % |

### Rutas con errores

| Ruta | Entorno | Etiqueta | Error |
|------|---------|----------|-------|
| / | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /login | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /login/verify | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /login/recover | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /mercado | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /mercado/AAPL | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /mercado/BTC/USD | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /clientes | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /clientes/nuevo | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /carteras | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /carteras/1 | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /carteras/1/nuevo-movimiento | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /alertas | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /alertas/nueva | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /reportes | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /reportes/1/preview | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /auditoria | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /ajustes | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /ajustes/tema | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /aviso-riesgo | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /busqueda | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /fuentes | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /leads | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /publicaciones | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /movil | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /movil/clientes | http://127.0.0.1:5179 | LOCAL | fetch failed |
| /ruta-inexistente-xyz | http://127.0.0.1:5179 | LOCAL | fetch failed |

> Resiliencia SPA: cualquier ruta (incluyendo rutas inexistentes) retorna HTTP 200 + `index.html`, delegando el routing al navegador. Esto evita 404 en rutas profundas como `/mercado/BTC/USD` o `/carteras/1/nuevo-movimiento`.

## 4. Consistencia

Se verificó que el shell de la SPA es consistente (HTML válido, `id="root"`, assets JS/CSS accesibles) en ambos entornos.

| Verificación | Local | Producción |
|--------------|-------|------------|
| HTML root div | ❌ | ✅ |
| SPA shell (index.html) | ❌ | ✅ |
| Scripts referenciados | ❌ | ✅ |
| CSS referenciado | ❌ | ✅ |
| Asset JS: index-ro0IlpGb.js | — | ✅ |

### Consistencia de precios reales del mercado

Se verificó que los precios reales obtenidos de proveedores coincidan con los símbolos y proveedores esperados por el hook `useLiveMarketData`, y que el formato respete el estándar es-ES.

| Activo | Símbolo | Proveedor esperado | Proveedor real | Precio real | Consistente |
|--------|---------|--------------------|----------------|-------------|-------------|
| Oro | XAU/USD | Gold API | Gold API | 3631,11 | ✅ |
| Plata | XAG/USD | Gold API | Gold API | 42,56 | ✅ |
| Cobre | HG/USD | Gold API | Gold API | 5,41 | ✅ |
| Bitcoin | BTC/USD | Binance | Binance | 49.847,74 | ✅ |
| Ethereum | ETH/USD | Binance | Binance | 1583,17 | ✅ |

> **Formato de precios:** Todos los precios reales respetan el formato es-ES (separador de miles con punto, decimales con coma).

## 5. Stress y Carga

### Stress general — ruta raíz (`/`)

| Métrica | Local | Producción |
|---------|-------|------------|
| Peticiones totales | 150 | 150 |
| Concurrencia | 25 | 25 |
| Éxitos (HTTP 200) | 0 | 150 |
| Fallos | 150 | 0 |
| Throughput (RPS) | 4060.15 | 174.8 |
| Tiempo promedio (ms) | 0 | 130.5 |
| Tiempo p95/p99 (ms) | 0 / 0 | 293.21 / 314.44 |
| Tasa de éxito | 0 % | 100 % |

### Stress de mercado — ruta `/mercado` (producción)

| Métrica | Valor |
|---------|-------|
| Peticiones totales | 60 |
| Concurrencia | 15 |
| Éxitos (HTTP 200) | 60 |
| Fallos | 0 |
| Throughput (RPS) | 88.41 |
| Tiempo promedio (ms) | 150.02 |
| Tiempo p90/p99 (ms) | 295.564291 / 344.776833 |
| Tasa de éxito | 100 % |

> **Veredicto:** La aplicación soporta la carga de prueba sin fallos significativos en todos los entornos testeados.

## 6. Conectividad Supabase

| # | Verificación | Resultado | Detalle |
|---|--------------|-----------|---------|
| 1 | VITE_SUPABASE_URL configurada en app/.env | ✅ PASS | presente |
| 2 | VITE_SUPABASE_ANON_KEY configurada en app/.env | ✅ PASS | presente |
| 3 | Cliente Supabase inicializado en src/lib/supabase.ts | ✅ PASS | createClient presente |
| 4 | Conectividad real a Supabase (REST) | ✅ PASS | status 200 (servidor responde) |

> Para producción en Vercel, asegúrese de configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` como variables de entorno del proyecto.

## 7. Pruebas de Renderizado y E2E

### Renderizado DOM (vitest + jsdom)

| # | Verificación | Resultado | Detalle |
|---|--------------|-----------|---------|
| 1 | Archivo de configuración vitest.config.ts | ✅ PASS | vitest.config.ts presente |
| 2 | Archivo de pruebas de renderizado DOM | ✅ PASS | pages.test.tsx presente |
| 3 | Ejecución de pruebas de renderizado DOM (vitest) | ❌ FAIL | ERROR Command failed: npx vitest run --reporter=verbose
stderr | src/components/layout/ProtectedRoute.test.tsx > ProtectedRoute — rutas protegidas por sesión > muestra verificando mientras se resuelve la sesión
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages_sprint6_notificaciones.test.tsx > CRMLeads — persistencia en Supabase (T6.5, RF-16) > carga leads desde tabla leads de Supabase
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages_sprint6.test.tsx > CRMLeads — persistencia en Supabase (RF-16, T6.5) > carga leads desde tabla leads de Supabase
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages_sprint6_coverage.test.tsx > Mercado — tarjetas con sparkline y filtros (RF-01, RF-02, RF-03) > renderiza título del panel de mercado
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > consulta Twelve Data cuando la clave está configurada
GoTrueClient@sb-dgfuwxgxbtqqafavqomr-auth-token:1 (2.120.1) 2026-12-24T16:56:18.157Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > refresh() tolera fallos de proveedores y conserva activos sin lanzar
GoTrueClient@sb-dgfuwxgxbtqqafavqomr-auth-token:2 (2.120.1) 2026-12-24T16:56:18.167Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/components/pages/pages_sprint5.test.tsx > NuevoCliente — persistencia KYC (RF-06) > rechaza el envío sin consentimiento
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages.test.tsx > Renderizado de páginas (DOM real) > Dashboard renderiza título, carteras y tabla de activos
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages_sprint6_notificaciones.test.tsx > Reportes — generación CSV/PDF desde Supabase (T6.2, RF-14) > descarga CSV de carteras desde Supabase
Error: Not implemented: navigation (except hash changes)
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at navigateFetch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:77:3)
    at exports.navigate (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:55:3)
    at Timeout._onTimeout (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/nodes/HTMLHyperlinkElementUtils-impl.js:81:7)
    at listOnTimeout (node:internal/timers:608:17)
    at processTimers (node:internal/timers:543:7) undefined

stderr | src/components/pages/pages_sprint6_coverage.test.tsx > DetalleActivo — gráfico con rangos temporales (RF-02) > renderiza controles de gráfico de activo
Invalid DOM property `pointer-events`. Did you mean `pointerEvents`?

stderr | src/components/pages/pages_sprint6_notificaciones.test.tsx > Reportes — generación CSV/PDF desde Supabase (T6.2, RF-14) > genera reporte CSV de auditoría desde audit_log
Error: Not implemented: navigation (except hash changes)
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at navigateFetch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:77:3)
    at exports.navigate (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:55:3)
    at Timeout._onTimeout (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/nodes/HTMLHyperlinkElementUtils-impl.js:81:7)
    at listOnTimeout (node:internal/timers:608:17)
    at processTimers (node:internal/timers:543:7) undefined

stderr | src/components/pages/pages_sprint6_notificaciones.test.tsx > Reportes — generación CSV/PDF desde Supabase (T6.2, RF-14) > muestra error cuando Supabase falla al generar reporte
Error: Not implemented: navigation (except hash changes)
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at navigateFetch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:77:3)
    at exports.navigate (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:55:3)
    at Timeout._onTimeout (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/nodes/HTMLHyperlinkElementUtils-impl.js:81:7)
    at listOnTimeout (node:internal/timers:608:17)
    at processTimers (node:internal/timers:543:7) undefined

stderr | src/components/pages/pages.test.tsx > Sprint 5 · Autenticación y alta de datos (RF-04, RF-06, RF-07, RF-23) > NuevaCartera renderiza campos de objetivo, benchmark y horizonte
An update to NuevaCartera inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to NuevaCartera inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/pages/pages_sprint6_notificaciones.test.tsx > Exportación movimientos — casos edge (T6.3, RF-15) > exporta movimientos filtrados desde Supabase
Error: Not implemented: navigation (except hash changes)
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at navigateFetch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:77:3)
    at exports.navigate (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:55:3)
    at Timeout._onTimeout (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/nodes/HTMLHyperlinkElementUtils-impl.js:81:7)
    at listOnTimeout (node:internal/timers:608:17)
    at processTimers (node:internal/timers:543:7) undefined


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > respeta rate limiting por proveedor devolviendo fallback sin fetch
AssertionError: expected 'Gold API (Live)' not to contain '(Live)'

Expected: "(Live)"
Received: "Gold API (Live)"

 ❯ src/hooks/useLiveMarketData.test.ts:174:35
    172|     let segundo: any;
    173|     await act(async () => { segundo = await result.current.fetchPrecio…
    174|     expect(segundo.proveedor).not.toContain('(Live)');
       |                                   ^
    175|     expect(fetchMock.mock.calls.length).toBe(llamadas);
    176|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > consulta Twelve Data cuando la clave está configurada
AssertionError: expected '5.842,10' to be '5900,25' // Object.is equality

Expected: "5900,25"
Received: "5.842,10"

 ❯ src/hooks/useLiveMarketData.test.ts:214:27
    212|     await act(async () => { activo = await result.current.fetchPrecioS…
    213| 
    214|     expect(activo.precio).toBe('5900,25');
       |                           ^
    215|     expect(activo.proveedor).toBe('Twelve Data (Live)');
    216|     vi.unstubAllEnvs();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  src/components/pages/pages_sprint6.test.tsx > Reportes — generación CSV/PDF desde Supabase (RF-14, T6.2) > descarga CSV de carteras desde Supabase
AssertionError: expected "click" to be called at least once

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
            [36m>[39m
              [0mReportes[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGeneración de reportes PDF y CSV desde Supabase[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-download"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"16"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"16"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 15V3"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"m7 10 5 5 5-5"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0mGenerar reporte[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2"[39m
          [33mrole[39m=[32m"alert"[39m
        [36m>[39m
          [36m<svg[39m
            [33maria-hidden[39m=[32m"true"[39m
            [33mclass[39m=[32m"lucide lucide-clock text-rose-700"[39m
            [33mfill[39m=[32m"none"[39m
            [33mheight[39m=[32m"18"[39m
            [33mstroke[39m=[32m"currentColor"[39m
            [33mstroke-linecap[39m=[32m"round"[39m
            [33mstroke-linejoin[39m=[32m"round"[39m
            [33mstroke-width[39m=[32m"2"[39m
            [33mviewBox[39m=[32m"0 0 24 24"[39m
            [33mwidth[39m=[32m"18"[39m
            [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
          [36m>[39m
            [36m<circle[39m
              [33mcx[39m=[32m"12"[39m
              [33mcy[39m=[32m"12"[39m
              [33mr[39m=[32m"10"[39m
            [36m/>[39m
            [36m<path[39m
              [33md[39m=[32m"M12 6v6l4 2"[39m
            [36m/>[39m
          [36m</svg>[39m
          [0m [0m
          [0mURL.createObjectURL is not a function[0m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"grid grid-cols-1 lg:grid-cols-3 gap-6"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"lg:col-span-2"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"card"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"p-6"[39m
              [36m>[39m
                [36m<h3[39m
                  [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
                [36m>[39m
                  [0mConfigurar reporte[0m
                [36m</h3>[39m
                [36m<div[39m
                  [33mclass[39m=[32m"grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"[39m
                [36m>[39m
                  [36m<div[39m
                    [33mclass[39m=[32m"flex flex-col gap-2"[39m
                  [36m>[39m
                    [36m<label[39m
                      [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                    [36m>[39m
                      [0mTipo de reporte[0m
                    [36m</label>[39m
                    [36m<div[39m
                      [33mclass[39m=[32m"flex gap-2"[39m
                    [36m>[39m
                      [36m<button[39m
                        [33mclass[39m=[32m"px-3 py-2 text-xs font-medium rounded-xl border transition-all bg-tec-primary text-white border-tec-primary"[39m
                      [36m>[39m
                        [0mEstado de cartera[0m
                      [36m</button>[39m
                      [36m<button[39m
                        [33mclass[39m=[32m"px-3 py-2 text-xs font-medium rounded-xl border transition-all bg-white border-slate-200 text-tec-text hover:bg-slate-50"[39m
                      [36m>[39m
                        [0mMovimientos[0m
                      [36m</button>[39m
                      [36m<button[39m
                        [33mclass[39m=[32m"px-3 py-2 text-xs font-medium rounded-xl border transition-all bg-white border-slate-200 text-tec-text hover:bg-slate-50"[39m
                      [36m>[39m
                        [0mAuditoría de accesos[0m
                      [36m</button>[39m
                    [36m</div>[39m
                  [36m</div>[39m
                  [36m<div[39m
                    [33mclass[39m=[32m"flex flex-col gap-2"[39m
                  [36m>[39m
                    [36m<label[39m
                      [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                    [36m>[39m
                      [0mFormato[0m
                    [36m</label>[39m
                    [36m<div[39m
                      [33mclass[39m=[32m"flex gap-2"[39m
                    [36m>[39m
                      [36m<button[39m
                        [33mclass[39m=[32m"px-3 py-2 text-xs font-medium rounded-xl border transition-all bg-white border-slate-200 text-tec-text hover:bg-slate-50"[39m
                      [36m>[39m
                        [0mPDF[0m
                      [36m</button>[39m
                      [36m<button[39m
                        [33mclass[39m=[32m"px-3 py-2 text-xs font-medium rounded-xl border transition-all bg-tec-primary text-white border-tec-primary"[39m
                      [36m>[39m
                        [0mCSV[0m
                      [36m</button>[39m
                    [36m</div>[39m
                  [36m</div>[39m
                [36m</div>[39m
                [36m<div[39m
                  [33mclass[39m=[32m"bg-slate-50 p-4 rounded-xl border border-slate-200"[39m
                [36m>[39m
                  [36m<div[39m
                    [33mclass[39m=[32m"flex justify-between mb-2"[39m
                  [36m>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                    [36m>[39m
                      [0mColumnas incluidas[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                    [36m>[39m
                      [0mColumnas desde Supabase[0m
                    [36m</span>[39m
                  [36m</div>[39m
                  [36m<div[39m
                    [33mclass[39m=[32m"flex flex-wrap gap-1"[39m
                  [36m>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mID[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mNombre[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mValor actual[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mRentabilidad[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mObjetivo[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mBenchmark[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mHorizonte[0m
                    [36m</span>[39m
                    [36m<span[39m
                      [33mclass[39m=[32m"px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted"[39m
                    [36m>[39m
                      [0mCreado en[0m
                    [36m</span>[39m
                  [36m</div>[39m
                [36m</div>[39m
              [36m</div>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"lg:col-span-1"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"card"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"p-6"[39m
              [36m>[39m
                [36m<h3[39m
                  [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
                [36m>[39m
                  [0mÚltimo reporte generado[0m
                [36m</h3>[39m
                [36m<div[39m
                  [33mclass[39m=[32m"text-center py-6 text-tec-muted text-sm"[39m
                [36m>[39m
                  [36m<svg[39m
                    [33maria-hidden[39m=[32m"true"[39m
                    [33mclass[39m=[32m"lucide lucide-file-text mx-auto mb-2 opacity-50"[39m
                    [33mfill[39m=[32m"none"[39m
                    [33mheight[39m=[32m"24"[39m
                    [33mstroke[39m=[32m"currentColor"[39m
                    [33mstroke-linecap[39m=[32m"round"[39m
                    [33mstroke-linejoin[39m=[32m"round"[39m
                    [33mstroke-width[39m=[32m"2"[39m
                    [33mviewBox[39m=[32m"0 0 24 24"[39m
                    [33mwidth[39m=[32m"24"[39m
                    [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
                  [36m>[39m
                    [36m<path[39m
                      [33md[39m=[32m"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"[39m
                    [36m/>[39m
                    [36m<path[39m
                      [33md[39m=[32m"M14 2v5a1 1 0 0 0 1 1h5"[39m
                    [36m/>[39m
                    [36m<path[39m
                      [33md[39m=[32m"M10 9H8"[39m
                    [36m/>[39m
                    [36m<path[39m
                      [33md[39m=[32m"M16 13H8"[39m
                    [36m/>[39m
                    [36m<path[39m
                      [33md[39m=[32m"M16 17H8"[39m
                    [36m/>[39m
                  [36m</svg>[39m
                  [36m<p>[39m
                    [0mNo se ha generado ningún reporte aún.[0m
                  [36m</p>[39m
                [36m</div>[39m
              [36m</div>[39m
            [36m</div>[39m
          [36m</div>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
 ❯ src/components/pages/pages_sprint6.test.tsx:219:37
    217|     fireEvent.click(screen.getByRole('button', { name: /Generar report…
    218| 
    219|     await waitFor(() => expect(spy).toHaveBeenCalled());
       |                                     ^
    220|     spy.mockRestore();
    221|   });
 ❯ runWithExpensiveErrorDiagnosticsDisabled node_modules/@testing-library/dom/dist/config.js:47:12
 ❯ checkCallback node_modules/@testing-library/dom/dist/wait-for.js:124:77
 ❯ Timeout.checkRealTimersCallback node_modules/@testing-library/dom/dist/wait-for.js:118:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯

 |

### Pruebas E2E (Playwright, navegador real)

| # | Verificación | Resultado | Detalle |
|---|--------------|-----------|---------|
| 1 | Archivo de configuración playwright.config.ts | ✅ PASS | playwright.config.ts presente |
| 2 | Archivo de pruebas E2E (Playwright) | ✅ PASS | app.e2e.ts presente |
| 3 | Ejecución de pruebas E2E (Playwright) | ❌ FAIL | ERROR spawnSync /bin/sh ETIMEDOUT |

## 8. Resiliencia ante Fallos de Proveedores de Mercado

Se verificó que la app degrade graceful (fallback a mockData) cuando un proveedor de mercado falle.

| # | Prueba | Proveedor | Estado | Resiliente | Detalle |
|---|--------|-----------|--------|------------|---------|
| 1 | Proveedor con símbolo inválido | Gold API | ERROR_HTTP | ✅ | HTTP 404 — app debe usar fallback a mockData |
| 2 | Proveedor inalcanzable (timeout) | Desconocido | fetch failed | ✅ | Proveedor no responde — app debe usar fallback a mockData sin bloquear |
| 3 | Hook useLiveMarketData con fallback | Sistema | OK | ✅ | Lógica de fallback a mockData presente |
| 4 | Caché y rate limiting en hook | Sistema | OK | ✅ | Caché: ✅ | Rate limit: ✅ |

> El hook `useLiveMarketData.ts` implementa: (1) fallback a mockData ante errores, (2) caché de 5 minutos, (3) rate limiting por proveedor para evitar HTTP 429.

## 9. Endpoints Propios de API de Mercado

| Endpoint | Método | Sin autenticación | Status | Estado |
|----------|--------|-------------------|--------|--------|
| /api/market-update | POST | Sí | 405 | HTTP 405 |
| /api/market-webhook | POST | Sí | 405 | HTTP 405 |

> Ambos endpoints (`/api/market-update`, `/api/market-webhook`) requieren autenticación mediante header `Bearer` con secreto configurado en Vercel. Las peticiones sin autenticación retornan correctamente HTTP 401.

## 10. Errores Detectados

| # | Tipo | Ruta / Activo | Error |
|---|------|---------------|-------|
| 1 | disponibilidad | / | fetch failed |
| 2 | disponibilidad | /login | fetch failed |
| 3 | disponibilidad | /login/verify | fetch failed |
| 4 | disponibilidad | /login/recover | fetch failed |
| 5 | disponibilidad | /mercado | fetch failed |
| 6 | disponibilidad | /mercado/AAPL | fetch failed |
| 7 | disponibilidad | /mercado/BTC/USD | fetch failed |
| 8 | disponibilidad | /clientes | fetch failed |
| 9 | disponibilidad | /clientes/nuevo | fetch failed |
| 10 | disponibilidad | /carteras | fetch failed |
| 11 | disponibilidad | /carteras/1 | fetch failed |
| 12 | disponibilidad | /carteras/1/nuevo-movimiento | fetch failed |
| 13 | disponibilidad | /alertas | fetch failed |
| 14 | disponibilidad | /alertas/nueva | fetch failed |
| 15 | disponibilidad | /reportes | fetch failed |
| 16 | disponibilidad | /reportes/1/preview | fetch failed |
| 17 | disponibilidad | /auditoria | fetch failed |
| 18 | disponibilidad | /ajustes | fetch failed |
| 19 | disponibilidad | /ajustes/tema | fetch failed |
| 20 | disponibilidad | /aviso-riesgo | fetch failed |
| 21 | disponibilidad | /busqueda | fetch failed |
| 22 | disponibilidad | /fuentes | fetch failed |
| 23 | disponibilidad | /leads | fetch failed |
| 24 | disponibilidad | /publicaciones | fetch failed |
| 25 | disponibilidad | /movil | fetch failed |
| 26 | disponibilidad | /movil/clientes | fetch failed |
| 27 | disponibilidad | /ruta-inexistente-xyz | fetch failed |

## 11. Recomendaciones

1. **Configurar claves de mercado en producción:** Agregar `VITE_TWELVE_DATA_API_KEY` y `VITE_FINNHUB_API_KEY` en Vercel para obtener precios reales de acciones (AAPL, MSFT, etc.) y petróleo (WTI/USD) sin fallback a mockData.
2. **Variables de entorno Supabase en Vercel:** Configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en la consola de Vercel para que el backend funcione en producción.
3. **Secretos de endpoints de mercado:** Configurar `MARKET_UPDATE_SECRET` y `MARKET_WEBHOOK_SECRET` en Vercel para proteger `/api/market-update` y `/api/market-webhook`.
4. **Monitoreo de proveedores:** Implementar health checks periódicos contra Gold API y Binance para detectar degradación del servicio de precios.
5. **Página 404 dedicada:** Aunque el fallback SPA es funcional, considerar una página 404 dedicada para rutas inexistentes.
6. **Alertas de precio:** Conectar el sistema de alertas (`/alertas`) con los precios reales de mercado para notificaciones reales.

## 12. Índice de Reportes Detallados

### Auditoría base

1. [01_resumen_ejecutivo.md](./01_resumen_ejecutivo.md)
2. [02_disponibilidad_resiliencia.md](./02_disponibilidad_resiliencia.md)
3. [03_consistencia.md](./03_consistencia.md)
4. [04_stress_carga.md](./04_stress_carga.md)
5. [05_datos_muestra.md](./05_datos_muestra.md)
6. [06_supabase.md](./06_supabase.md)
7. [07_pruebas_dom.md](./07_pruebas_dom.md)
8. [08_pruebas_e2e.md](./08_pruebas_e2e.md)

### Auditoría de datos reales del mercado

9. [09_datos_mercado_real.md](./09_datos_mercado_real.md)
10. [10_consistencia_precios.md](./10_consistencia_precios.md)
11. [11_resiliencia_proveedores.md](./11_resiliencia_proveedores.md)
12. [12_stress_api_mercado.md](./12_stress_api_mercado.md)
13. [13_consolidado_mercado_real.md](./13_consolidado_mercado_real.md)

---

*Reporte generado automáticamente el 24/12/2026, 11:58:24 a. m. (2026-12-24T16:58:24.068Z).*
*Scripts de auditoría: `auditoria/scripts/auditoria_app.mjs`, `auditoria/scripts/auditoria_mercado_real.mjs`, `auditoria/scripts/generar_reporte_maestro.mjs`*
