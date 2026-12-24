# 🧪 PRUEBAS DE RENDERIZADO DOM (vitest)

**Objetivo:** Verificar que las páginas de la app renderizan correctamente en el DOM real (jsdom), validando contenido, formularios y navegación.

## Resultado

| # | Verificación | Resultado | Detalle |
|---|--------------|-----------|---------|
| 1 | `Archivo de configuración vitest.config.ts` | ✅ PASS | vitest.config.ts presente |
| 2 | `Archivo de pruebas de renderizado DOM` | ✅ PASS | pages.test.tsx presente |
| 3 | `Ejecución de pruebas de renderizado DOM (vitest)` | ❌ FAIL | ERROR Command failed: npx vitest run --reporter=verbose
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

## Conclusión

⚠️ 1 verificación(es) de pruebas DOM no superó la prueba.
