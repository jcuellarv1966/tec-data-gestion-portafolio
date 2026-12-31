# 🧪 PRUEBAS DE RENDERIZADO DOM (vitest)

**Objetivo:** Verificar que las páginas de la app renderizan correctamente en el DOM real (jsdom), validando contenido, formularios y navegación.

## Resultado

| # | Verificación | Resultado | Detalle |
|---|--------------|-----------|---------|
| 1 | `Archivo de configuración vitest.config.ts` | ✅ PASS | vitest.config.ts presente |
| 2 | `Archivo de pruebas de renderizado DOM` | ✅ PASS | pages.test.tsx presente |
| 3 | `Ejecución de pruebas de renderizado DOM (vitest)` | ❌ FAIL | ERROR Command failed: npx vitest run --reporter=verbose
stderr | src/components/pages/pages_sprint6_notificaciones.test.tsx > CRMLeads — persistencia en Supabase (T6.5, RF-16) > carga leads desde tabla leads de Supabase
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > muestra título del monitor de uptime
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > muestra el formulario y el aviso en vez de auto-redirigir
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > muestra el formulario y el aviso en vez de auto-redirigir
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/components/pages/Auditoria.test.tsx > Auditoria — filtro por fecha en bitácora (T7.1, RF-18) > renderiza inputs de fecha desde y hasta
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages_sprint6_coverage.test.tsx > Mercado — tarjetas con sparkline y filtros (RF-01, RF-02, RF-03) > renderiza título del panel de mercado
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > permite cerrar la sesión actual desde el aviso
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > muestra servicios críticos en tabla
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/pages/pages_sprint6.test.tsx > CRMLeads — persistencia en Supabase (RF-16, T6.5) > carga leads desde tabla leads de Supabase
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages_sprint6_t67.test.tsx > Reportes T6.7 — casos edge y cobertura de branches (RF-14) > genera reporte CSV de movimientos con datos vacíos y muestra alerta
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > cierra la sesión previa e inicia la nueva con las credenciales ingresadas
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > cierra la sesión previa e inicia la nueva con las credenciales ingresadas
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > redirige a /auditoria cuando el nuevo usuario tiene rol admin
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > redirige a /auditoria cuando el nuevo usuario tiene rol admin
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/components/pages/pages_sprint5.test.tsx > NuevoCliente — persistencia KYC (RF-06) > rechaza el envío sin consentimiento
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

stderr | src/components/pages/pages_sprint6.test.tsx > Reportes — generación CSV/PDF desde Supabase (RF-14, T6.2) > descarga CSV de carteras desde Supabase
Error: Not implemented: navigation (except hash changes)
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at navigateFetch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:77:3)
    at exports.navigate (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:55:3)
    at Timeout._onTimeout (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/nodes/HTMLHyperlinkElementUtils-impl.js:81:7)
    at listOnTimeout (node:internal/timers:608:17)
    at processTimers (node:internal/timers:543:7) undefined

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

stderr | src/components/pages/pages_sprint6.test.tsx > Carteras — export CSV de movimientos con filtros (RF-15, T6.3) > renderiza botón Exportar CSV con filtros de fecha y tipo
Error: Not implemented: navigation (except hash changes)
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at navigateFetch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:77:3)
    at exports.navigate (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/window/navigation.js:55:3)
    at Timeout._onTimeout (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/living/nodes/HTMLHyperlinkElementUtils-impl.js:81:7)
    at listOnTimeout (node:internal/timers:608:17)
    at processTimers (node:internal/timers:543:7) undefined

stderr | src/components/pages/Auditoria.test.tsx > Auditoria — panel de integraciones y secretos (T7.2, RF-19) > rotar secretos persiste en Supabase tabla integrations
Error rotando secretos: TypeError: M.eq is not a function
    at Object.eq (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/src/components/pages/Auditoria.test.tsx:41:17)
    at handleRotarSecretos (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/src/components/pages/Auditoria.tsx:85:10)
    at executeDispatch (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:20804:9)
    at runWithFiberInDEV (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:1048:13)
    at processDispatchQueue (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:20854:19)
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:21423:9
    at batchedUpdates$1 (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:3437:40)
    at dispatchEventForPluginEventSystem (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:21008:7)
    at dispatchEvent (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:26142:11)
    at dispatchDiscreteEvent (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:26110:11)

stderr | src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > usa fallback cuando Twelve Data está configurado pero el símbolo usa otro proveedor
GoTrueClient@sb-dgfuwxgxbtqqafavqomr-auth-token:1 (2.120.1) 2026-12-31T19:56:35.658Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > marca como stale (referencia) el fallback cuando el proveedor falla
GoTrueClient@sb-dgfuwxgxbtqqafavqomr-auth-token:2 (2.120.1) 2026-12-31T19:56:35.662Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/hooks/useLiveMarketData.test.ts > useLiveMarketData — lógica crítica de mercado (RF-10) > consulta TradingView para SPX en vez de Finnhub (que devuelve c=0)
GoTrueClient@sb-dgfuwxgxbtqqafavqomr-auth-token:3 (2.120.1) 2026-12-31T19:56:35.666Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/components/pages/pages_sprint6_coverage.test.tsx > DetalleActivo — gráfico con rangos temporales (RF-02) > renderiza controles de gráfico de activo
Error: Not implemented: window.scrollTo
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/Window.js:960:7
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/src/components/pages/DetalleActivo.tsx:32:12
    at Object.react_stack_bottom_frame (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:28656:20)
    at runWithFiberInDEV (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:1048:13)
    at commitHookEffectListMount (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13748:29)
    at commitHookPassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13835:11)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16906:13)
    at recursivelyTraversePassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16851:13)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:17183:11) undefined

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > muestra estado operativo cuando health check es exitoso
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/pages/Preferencias.test.tsx > Preferencias — persistencia en Supabase (T7.4, RF-24) > carga preferencias desde Supabase al montar
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/pages/pages.test.tsx > Renderizado de páginas (DOM real) > Dashboard renderiza título, carteras y tabla de activos
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/layout/Footer.test.tsx > Footer — aviso de riesgo y licencia (T7.3, RF-22) > muestra aviso de riesgo con Shield icon
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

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

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > muestra estado caído cuando health check falla
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/layout/ProtectedRoute.test.tsx > ProtectedRoute — rutas protegidas por sesión > muestra verificando mientras se resuelve la sesión
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.

stderr | src/components/layout/ProtectedRoute.test.tsx > ProtectedRoute — rutas protegidas por sesión > con sesión muestra el contenido protegido
[useAuth] Usuario sin asignación de rol en BD, fallback a client

stderr | src/lib/supabase.test.ts > supabase.ts — configuración del cliente (T7.6, RNF-04) > tiene métodos básicos de Supabase disponibles
GoTrueClient@sb-dgfuwxgxbtqqafavqomr-auth-token:1 (2.120.1) 2026-12-31T19:56:36.589Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > calcula disponibilidad mensual de servicios
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > muestra alerta cuando disponibilidad está por debajo de la meta
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/pages/MonitorUptime.test.tsx > MonitorUptime — health checks y disponibilidad (T7.5, RNF-01) > muestra latencia de servicios en ms
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to MonitorUptime inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/components/pages/pages_sprint6_t67.test.tsx > DetalleActivo T6.7 — controles de gráfico y rangos (RF-02) > renderiza todos los botones de rango temporal incluyendo 5A
Error: Not implemented: window.scrollTo
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/Window.js:960:7
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/src/components/pages/DetalleActivo.tsx:32:12
    at Object.react_stack_bottom_frame (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:28656:20)
    at runWithFiberInDEV (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:1048:13)
    at commitHookEffectListMount (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13748:29)
    at commitHookPassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13835:11)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16906:13)
    at recursivelyTraversePassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16851:13)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:17183:11) undefined

stderr | src/components/pages/pages_sprint6_t67.test.tsx > DetalleActivo T6.7 — controles de gráfico y rangos (RF-02) > cambia el tipo de gráfico a velas
Error: Not implemented: window.scrollTo
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/Window.js:960:7
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/src/components/pages/DetalleActivo.tsx:32:12
    at Object.react_stack_bottom_frame (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:28656:20)
    at runWithFiberInDEV (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:1048:13)
    at commitHookEffectListMount (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13748:29)
    at commitHookPassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13835:11)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16906:13)
    at recursivelyTraversePassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16851:13)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:17183:11) undefined

stderr | src/components/pages/pages_sprint6_t67.test.tsx > DetalleActivo T6.7 — controles de gráfico y rangos (RF-02) > cambia el rango temporal a 5 años
Error: Not implemented: window.scrollTo
    at module.exports (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/jsdom/lib/jsdom/browser/Window.js:960:7
    at /Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/src/components/pages/DetalleActivo.tsx:32:12
    at Object.react_stack_bottom_frame (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:28656:20)
    at runWithFiberInDEV (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:1048:13)
    at commitHookEffectListMount (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13748:29)
    at commitHookPassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:13835:11)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16906:13)
    at recursivelyTraversePassiveMountEffects (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:16851:13)
    at commitPassiveMountOnFiber (/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-portafolio/app/node_modules/react-dom/cjs/react-dom-client.development.js:17183:11) undefined


⎯⎯⎯⎯⎯⎯ Failed Tests 15 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/hooks/useHistoricalData.test.ts > serieDesdePuntos y reescalarSerie (fuentes reales) > agruparVelas agrega OHLC por buckets
AssertionError: expected { fecha: 'a', open: 9, high: 15, …(3) } to deeply equal { fecha: 'a', open: 9, high: 15, …(2) }

- Expected
+ Received

@@ -2,6 +2,7 @@
    "close": 14,
    "fecha": "a",
    "high": 15,
    "low": 8,
    "open": 9,
+   "volumen": 0,
  }

 ❯ src/hooks/useHistoricalData.test.ts:137:22
    135|     const velas = agruparVelas(puntos, 2);
    136|     expect(velas.length).toBe(2);
    137|     expect(velas[0]).toEqual({ fecha: 'a', open: 9, high: 15, low: 8, …
       |                      ^
    138|     expect(velas[1]).toEqual({ fecha: 'c', open: 14, high: 16, low: 11…
    139|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/15]⎯

 FAIL  src/components/pages/Login.test.tsx > Login — cambio de cuenta con sesión activa > redirige a /auditoria cuando el nuevo usuario tiene rol admin
TestingLibraryElementError: Unable to find an element with the text: AUDITORIA. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div>[39m
      [0mDASHBOARD[0m
    [36m</div>[39m
  [36m</div>[39m
[36m</body>[39m

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div>[39m
        [0mDASHBOARD[0m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ src/components/pages/Login.test.tsx:130:11
    128|     fireEvent.click(screen.getByRole('button', { name: /^Entrar$/i }));
    129| 
    130|     await waitFor(() => expect(screen.getByText('AUDITORIA')).toBeInTh…
       |           ^
    131|   });
    132| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/15]⎯

 FAIL  src/components/pages/pages_sprint5.test.tsx > NuevoCliente — persistencia KYC (RF-06) > rechaza el envío sin consentimiento
TestingLibraryElementError: Unable to find role="alert"

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"flex flex-col items-center justify-start min-h-full py-8 md:py-12 sm:py-16"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"mb-8 text-center"[39m
        [36m>[39m
          [36m<div[39m
            [33maria-label[39m=[32m"Logo Tec Data"[39m
            [33mclass[39m=[32m"w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-white font-bold text-lg"[39m
            [36m>[39m
              [0mTEC[0m
            [36m</span>[39m
          [36m</div>[39m
          [36m<h2[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
          [36m>[39m
            [0mNuevo cliente[0m
          [36m</h2>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-sm text-tec-muted mt-2"[39m
          [36m>[39m
            [0mRegistro con KYC y consentimiento (RF-06)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex justify-between items-center mb-6"[39m
        [36m>[39m
          [36m<h3[39m
            [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider"[39m
          [36m>[39m
            [0mFlujo de Alta[0m
          [36m</h3>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-center gap-2"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-tec-primary text-white"[39m
            [36m>[39m
              [0m1[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-text"[39m
            [36m>[39m
              [0mCliente[0m
            [36m</span>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-6 h-0.5 bg-slate-200"[39m
            [36m/>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-slate-200 text-tec-muted"[39m
            [36m>[39m
              [0m2[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-muted"[39m
            [36m>[39m
              [0mCartera[0m
            [36m</span>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<form[39m
          [33mclass[39m=[32m"space-y-6"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"grid grid-cols-2 gap-6"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"nombre"[39m
              [36m>[39m
                [0mNombres y apellidos[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"nombre"[39m
                [33mplaceholder[39m=[32m"María Gabriela Rojas"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"Ana Pérez"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"correo"[39m
              [36m>[39m
                [0mCorreo electrónico[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"correo"[39m
                [33mplaceholder[39m=[32m"m.rojas@tecdata.com"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"email"[39m
                [33mvalue[39m=[32m"ana@tecdata.com"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"password"[39m
              [36m>[39m
                [0mContraseña de acceso[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"password"[39m
                [33mplaceholder[39m=[32m"············"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"password"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"documento"[39m
              [36m>[39m
                [0mDocumento de identidad[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"documento"[39m
                [33mplaceholder[39m=[32m"12.345.678-A"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"12.345.678-A"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [0mPerfil de riesgo[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"Perfil de riesgo"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"conservador"[39m
                [36m>[39m
                  [0mConservador[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"moderado"[39m
                [36m>[39m
                  [0mModerado[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"agresivo"[39m
                [36m>[39m
                  [0mAgresivo[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"telefono"[39m
              [36m>[39m
                [0mTeléfono[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"telefono"[39m
                [33mplaceholder[39m=[32m"+506 0000 0000"[39m
                [33mtype[39m=[32m"tel"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"pais"[39m
              [36m>[39m
                [0mPaís de residencia[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"País de residencia"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"pais"[39m
              [36m>[39m
                [36m<option>[39m
                  [0mCosta Rica[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mMéxico[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mColombia[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mPerú[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mChile[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"border border-slate-200 rounded-xl p-6"[39m
          [36m>[39m
            [36m<h3[39m
              [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
            [36m>[39m
              [0mDocumentos KYC[0m
            [36m</h3>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-2 gap-4 mb-6"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mIdentificación oficial[0m
                [36m</p>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mComprobante de domicilio[0m
                [36m</p>[39m
              [36m</div>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-start gap-3 mb-6"[39m
          [36m>[39m
            [36m<input[39m
              [33mclass[39m=[32m"w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1"[39m
              [33mid[39m=[32m"consentimiento"[39m
              [33mtype[39m=[32m"checkbox"[39m
            [36m/>[39m
            [36m<label[39m
              [33mclass[39m=[32m"text-sm text-tec-muted leading-relaxed"[39m
              [33mfor[39m=[32m"consentimiento"[39m
            [36m>[39m
              [0mAutorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.[0m
            [36m</label>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"[39m
              [33mtype[39m=[32m"button"[39m
            [36m>[39m
              [0mCancelar[0m
            [36m</button>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"[39m
              [33mtype[39m=[32m"submit"[39m
            [36m>[39m
              [0mSiguiente: Crear Cartera →[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</form>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</div>[39m
[36m</body>[39m

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"flex flex-col items-center justify-start min-h-full py-8 md:py-12 sm:py-16"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"mb-8 text-center"[39m
        [36m>[39m
          [36m<div[39m
            [33maria-label[39m=[32m"Logo Tec Data"[39m
            [33mclass[39m=[32m"w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-white font-bold text-lg"[39m
            [36m>[39m
              [0mTEC[0m
            [36m</span>[39m
          [36m</div>[39m
          [36m<h2[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
          [36m>[39m
            [0mNuevo cliente[0m
          [36m</h2>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-sm text-tec-muted mt-2"[39m
          [36m>[39m
            [0mRegistro con KYC y consentimiento (RF-06)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex justify-between items-center mb-6"[39m
        [36m>[39m
          [36m<h3[39m
            [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider"[39m
          [36m>[39m
            [0mFlujo de Alta[0m
          [36m</h3>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-center gap-2"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-tec-primary text-white"[39m
            [36m>[39m
              [0m1[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-text"[39m
            [36m>[39m
              [0mCliente[0m
            [36m</span>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-6 h-0.5 bg-slate-200"[39m
            [36m/>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-slate-200 text-tec-muted"[39m
            [36m>[39m
              [0m2[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-muted"[39m
            [36m>[39m
              [0mCartera[0m
            [36m</span>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<form[39m
          [33mclass[39m=[32m"space-y-6"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"grid grid-cols-2 gap-6"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"nombre"[39m
              [36m>[39m
                [0mNombres y apellidos[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"nombre"[39m
                [33mplaceholder[39m=[32m"María Gabriela Rojas"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"Ana Pérez"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"correo"[39m
              [36m>[39m
                [0mCorreo electrónico[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"correo"[39m
                [33mplaceholder[39m=[32m"m.rojas@tecdata.com"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"email"[39m
                [33mvalue[39m=[32m"ana@tecdata.com"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"password"[39m
              [36m>[39m
                [0mContraseña de acceso[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"password"[39m
                [33mplaceholder[39m=[32m"············"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"password"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"documento"[39m
              [36m>[39m
                [0mDocumento de identidad[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"documento"[39m
                [33mplaceholder[39m=[32m"12.345.678-A"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"12.345.678-A"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [0mPerfil de riesgo[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"Perfil de riesgo"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"conservador"[39m
                [36m>[39m
                  [0mConservador[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"moderado"[39m
                [36m>[39m
                  [0mModerado[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"agresivo"[39m
                [36m>[39m
                  [0mAgresivo[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"telefono"[39m
              [36m>[39m
                [0mTeléfono[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"telefono"[39m
                [33mplaceholder[39m=[32m"+506 0000 0000"[39m
                [33mtype[39m=[32m"tel"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"pais"[39m
              [36m>[39m
                [0mPaís de residencia[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"País de residencia"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"pais"[39m
              [36m>[39m
                [36m<option>[39m
                  [0mCosta Rica[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mMéxico[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mColombia[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mPerú[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mChile[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"border border-slate-200 rounded-xl p-6"[39m
          [36m>[39m
            [36m<h3[39m
              [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
            [36m>[39m
              [0mDocumentos KYC[0m
            [36m</h3>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-2 gap-4 mb-6"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mIdentificación oficial[0m
                [36m</p>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mComprobante de domicilio[0m
                [36m</p>[39m
              [36m</div>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-start gap-3 mb-6"[39m
          [36m>[39m
            [36m<input[39m
              [33mclass[39m=[32m"w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1"[39m
              [33mid[39m=[32m"consentimiento"[39m
              [33mtype[39m=[32m"checkbox"[39m
            [36m/>[39m
            [36m<label[39m
              [33mclass[39m=[32m"text-sm text-tec-muted leading-relaxed"[39m
              [33mfor[39m=[32m"consentimiento"[39m
            [36m>[39m
              [0mAutorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.[0m
            [36m</label>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"[39m
              [33mtype[39m=[32m"button"[39m
            [36m>[39m
              [0mCancelar[0m
            [36m</button>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"[39m
              [33mtype[39m=[32m"submit"[39m
            [36m>[39m
              [0mSiguiente: Crear Cartera →[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</form>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</div>[39m
[36m</body>[39m
 ❯ waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:86:33
 ❯ src/components/pages/pages_sprint5.test.tsx:101:25
     99|     fireEvent.click(screen.getByRole('button', { name: /Siguiente: Cre…
    100| 
    101|     expect(await screen.findByRole('alert')).toHaveTextContent(/autori…
       |                         ^
    102|     expect(M.insert).not.toHaveBeenCalled();
    103|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/15]⎯

 FAIL  src/components/pages/pages_sprint5.test.tsx > NuevoCliente — persistencia KYC (RF-06) > inserta cliente en clients con perfil de riesgo y estado kyc pendiente
AssertionError: expected "spy" to be called at least once

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col items-center justify-start min-h-full py-8 md:py-12 sm:py-16"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"mb-8 text-center"[39m
          [36m>[39m
            [36m<div[39m
              [33maria-label[39m=[32m"Logo Tec Data"[39m
              [33mclass[39m=[32m"w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-white font-bold text-lg"[39m
              [36m>[39m
                [0mTEC[0m
              [36m</span>[39m
            [36m</div>[39m
            [36m<h2[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
            [36m>[39m
              [0mNuevo cliente[0m
            [36m</h2>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-sm text-tec-muted mt-2"[39m
            [36m>[39m
              [0mRegistro con KYC y consentimiento (RF-06)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex justify-between items-center mb-6"[39m
          [36m>[39m
            [36m<h3[39m
              [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider"[39m
            [36m>[39m
              [0mFlujo de Alta[0m
            [36m</h3>[39m
            [36m<div[39m
              [33mclass[39m=[32m"flex items-center gap-2"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-tec-primary text-white"[39m
              [36m>[39m
                [0m1[0m
              [36m</div>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs font-medium text-tec-text"[39m
              [36m>[39m
                [0mCliente[0m
              [36m</span>[39m
              [36m<div[39m
                [33mclass[39m=[32m"w-6 h-0.5 bg-slate-200"[39m
              [36m/>[39m
              [36m<div[39m
                [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-slate-200 text-tec-muted"[39m
              [36m>[39m
                [0m2[0m
              [36m</div>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs font-medium text-tec-muted"[39m
              [36m>[39m
                [0mCartera[0m
              [36m</span>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<form[39m
            [33mclass[39m=[32m"space-y-6"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-2 gap-6"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"nombre"[39m
                [36m>[39m
                  [0mNombres y apellidos[0m
                [36m</label>[39m
                [36m<input[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"nombre"[39m
                  [33mplaceholder[39m=[32m"María Gabriela Rojas"[39m
                  [33mrequired[39m=[32m""[39m
                  [33mtype[39m=[32m"text"[39m
                  [33mvalue[39m=[32m"Ana Pérez"[39m
                [36m/>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"correo"[39m
                [36m>[39m
                  [0mCorreo electrónico[0m
                [36m</label>[39m
                [36m<input[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"correo"[39m
                  [33mplaceholder[39m=[32m"m.rojas@tecdata.com"[39m
                  [33mrequired[39m=[32m""[39m
                  [33mtype[39m=[32m"email"[39m
                  [33mvalue[39m=[32m"ana@tecdata.com"[39m
                [36m/>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"password"[39m
                [36m>[39m
                  [0mContraseña de acceso[0m
                [36m</label>[39m
                [36m<input[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"password"[39m
                  [33mplaceholder[39m=[32m"············"[39m
                  [33mrequired[39m=[32m""[39m
                  [33mtype[39m=[32m"password"[39m
                  [33mvalue[39m=[32m""[39m
                [36m/>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"documento"[39m
                [36m>[39m
                  [0mDocumento de identidad[0m
                [36m</label>[39m
                [36m<input[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"documento"[39m
                  [33mplaceholder[39m=[32m"12.345.678-A"[39m
                  [33mrequired[39m=[32m""[39m
                  [33mtype[39m=[32m"text"[39m
                  [33mvalue[39m=[32m"12.345.678-A"[39m
                [36m/>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"perfil-riesgo"[39m
                [36m>[39m
                  [0mPerfil de riesgo[0m
                [36m</label>[39m
                [36m<select[39m
                  [33maria-label[39m=[32m"Perfil de riesgo"[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"perfil-riesgo"[39m
                [36m>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"conservador"[39m
                  [36m>[39m
                    [0mConservador[0m
                  [36m</option>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"moderado"[39m
                  [36m>[39m
                    [0mModerado[0m
                  [36m</option>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"agresivo"[39m
                  [36m>[39m
                    [0mAgresivo[0m
                  [36m</option>[39m
                [36m</select>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"telefono"[39m
                [36m>[39m
                  [0mTeléfono[0m
                [36m</label>[39m
                [36m<input[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"telefono"[39m
                  [33mplaceholder[39m=[32m"+506 0000 0000"[39m
                  [33mtype[39m=[32m"tel"[39m
                  [33mvalue[39m=[32m""[39m
                [36m/>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                  [33mfor[39m=[32m"pais"[39m
                [36m>[39m
                  [0mPaís de residencia[0m
                [36m</label>[39m
                [36m<select[39m
                  [33maria-label[39m=[32m"País de residencia"[39m
                  [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mid[39m=[32m"pais"[39m
                [36m>[39m
                  [36m<option>[39m
                    [0mCosta Rica[0m
                  [36m</option>[39m
                  [36m<option>[39m
                    [0mMéxico[0m
                  [36m</option>[39m
                  [36m<option>[39m
                    [0mColombia[0m
                  [36m</option>[39m
                  [36m<option>[39m
                    [0mPerú[0m
                  [36m</option>[39m
                  [36m<option>[39m
                    [0mChile[0m
                  [36m</option>[39m
                [36m</select>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"border border-slate-200 rounded-xl p-6"[39m
            [36m>[39m
              [36m<h3[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
              [36m>[39m
                [0mDocumentos KYC[0m
              [36m</h3>[39m
              [36m<div[39m
                [33mclass[39m=[32m"grid grid-cols-2 gap-4 mb-6"[39m
              [36m>[39m
                [36m<div[39m
                  [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
                [36m>[39m
                  [36m<div[39m
                    [33maria-hidden[39m=[32m"true"[39m
                    [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                  [36m>[39m
                    [0m📄[0m
                  [36m</div>[39m
                  [36m<p[39m
                    [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                  [36m>[39m
                    [0mIdentificación oficial[0m
                  [36m</p>[39m
                [36m</div>[39m
                [36m<div[39m
                  [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
                [36m>[39m
                  [36m<div[39m
                    [33maria-hidden[39m=[32m"true"[39m
                    [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                  [36m>[39m
                    [0m📄[0m
                  [36m</div>[39m
                  [36m<p[39m
                    [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                  [36m>[39m
                    [0mComprobante de domicilio[0m
                  [36m</p>[39m
                [36m</div>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"flex items-start gap-3 mb-6"[39m
            [36m>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1"[39m
                [33mid[39m=[32m"consentimiento"[39m
                [33mtype[39m=[32m"checkbox"[39m
              [36m/>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-sm text-tec-muted leading-relaxed"[39m
                [33mfor[39m=[32m"consentimiento"[39m
              [36m>[39m
                [0mAutorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.[0m
              [36m</label>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"flex gap-2"[39m
            [36m>[39m
              [36m<button[39m
                [33mclass[39m=[32m"w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"[39m
                [33mtype[39m=[32m"button"[39m
              [36m>[39m
                [0mCancelar[0m
              [36m</button>[39m
              [36m<button[39m
                [33mclass[39m=[32m"w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"[39m
                [33mtype[39m=[32m"submit"[39m
              [36m>[39m
                [0mSiguiente: Crear Cartera →[0m
              [36m</button>[39m
            [36m</div>[39m
          [36m</form>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
 ❯ src/components/pages/pages_sprint5.test.tsx:114:42
    112|     fireEvent.click(screen.getByRole('button', { name: /Siguiente: Cre…
    113| 
    114|     await waitFor(() => expect(M.insert).toHaveBeenCalled());
       |                                          ^
    115|     const [tabla, filas] = M.insert.mock.calls[0];
    116|     expect(tabla).toBe('clients');
 ❯ runWithExpensiveErrorDiagnosticsDisabled node_modules/@testing-library/dom/dist/config.js:47:12
 ❯ checkCallback node_modules/@testing-library/dom/dist/wait-for.js:124:77
 ❯ Timeout.checkRealTimersCallback node_modules/@testing-library/dom/dist/wait-for.js:118:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/15]⎯

 FAIL  src/components/pages/pages_sprint5.test.tsx > NuevoCliente — persistencia KYC (RF-06) > propaga error de Supabase en lugar de simular éxito
TestingLibraryElementError: Unable to find role="alert"

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"flex flex-col items-center justify-start min-h-full py-8 md:py-12 sm:py-16"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"mb-8 text-center"[39m
        [36m>[39m
          [36m<div[39m
            [33maria-label[39m=[32m"Logo Tec Data"[39m
            [33mclass[39m=[32m"w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-white font-bold text-lg"[39m
            [36m>[39m
              [0mTEC[0m
            [36m</span>[39m
          [36m</div>[39m
          [36m<h2[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
          [36m>[39m
            [0mNuevo cliente[0m
          [36m</h2>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-sm text-tec-muted mt-2"[39m
          [36m>[39m
            [0mRegistro con KYC y consentimiento (RF-06)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex justify-between items-center mb-6"[39m
        [36m>[39m
          [36m<h3[39m
            [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider"[39m
          [36m>[39m
            [0mFlujo de Alta[0m
          [36m</h3>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-center gap-2"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-tec-primary text-white"[39m
            [36m>[39m
              [0m1[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-text"[39m
            [36m>[39m
              [0mCliente[0m
            [36m</span>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-6 h-0.5 bg-slate-200"[39m
            [36m/>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-slate-200 text-tec-muted"[39m
            [36m>[39m
              [0m2[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-muted"[39m
            [36m>[39m
              [0mCartera[0m
            [36m</span>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<form[39m
          [33mclass[39m=[32m"space-y-6"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"grid grid-cols-2 gap-6"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"nombre"[39m
              [36m>[39m
                [0mNombres y apellidos[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"nombre"[39m
                [33mplaceholder[39m=[32m"María Gabriela Rojas"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"Ana Pérez"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"correo"[39m
              [36m>[39m
                [0mCorreo electrónico[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"correo"[39m
                [33mplaceholder[39m=[32m"m.rojas@tecdata.com"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"email"[39m
                [33mvalue[39m=[32m"ana@tecdata.com"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"password"[39m
              [36m>[39m
                [0mContraseña de acceso[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"password"[39m
                [33mplaceholder[39m=[32m"············"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"password"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"documento"[39m
              [36m>[39m
                [0mDocumento de identidad[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"documento"[39m
                [33mplaceholder[39m=[32m"12.345.678-A"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"12.345.678-A"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [0mPerfil de riesgo[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"Perfil de riesgo"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"conservador"[39m
                [36m>[39m
                  [0mConservador[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"moderado"[39m
                [36m>[39m
                  [0mModerado[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"agresivo"[39m
                [36m>[39m
                  [0mAgresivo[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"telefono"[39m
              [36m>[39m
                [0mTeléfono[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"telefono"[39m
                [33mplaceholder[39m=[32m"+506 0000 0000"[39m
                [33mtype[39m=[32m"tel"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"pais"[39m
              [36m>[39m
                [0mPaís de residencia[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"País de residencia"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"pais"[39m
              [36m>[39m
                [36m<option>[39m
                  [0mCosta Rica[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mMéxico[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mColombia[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mPerú[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mChile[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"border border-slate-200 rounded-xl p-6"[39m
          [36m>[39m
            [36m<h3[39m
              [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
            [36m>[39m
              [0mDocumentos KYC[0m
            [36m</h3>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-2 gap-4 mb-6"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mIdentificación oficial[0m
                [36m</p>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mComprobante de domicilio[0m
                [36m</p>[39m
              [36m</div>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-start gap-3 mb-6"[39m
          [36m>[39m
            [36m<input[39m
              [33mclass[39m=[32m"w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1"[39m
              [33mid[39m=[32m"consentimiento"[39m
              [33mtype[39m=[32m"checkbox"[39m
            [36m/>[39m
            [36m<label[39m
              [33mclass[39m=[32m"text-sm text-tec-muted leading-relaxed"[39m
              [33mfor[39m=[32m"consentimiento"[39m
            [36m>[39m
              [0mAutorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.[0m
            [36m</label>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"[39m
              [33mtype[39m=[32m"button"[39m
            [36m>[39m
              [0mCancelar[0m
            [36m</button>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"[39m
              [33mtype[39m=[32m"submit"[39m
            [36m>[39m
              [0mSiguiente: Crear Cartera →[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</form>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</div>[39m
[36m</body>[39m

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"flex flex-col items-center justify-start min-h-full py-8 md:py-12 sm:py-16"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"mb-8 text-center"[39m
        [36m>[39m
          [36m<div[39m
            [33maria-label[39m=[32m"Logo Tec Data"[39m
            [33mclass[39m=[32m"w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-white font-bold text-lg"[39m
            [36m>[39m
              [0mTEC[0m
            [36m</span>[39m
          [36m</div>[39m
          [36m<h2[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
          [36m>[39m
            [0mNuevo cliente[0m
          [36m</h2>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-sm text-tec-muted mt-2"[39m
          [36m>[39m
            [0mRegistro con KYC y consentimiento (RF-06)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex justify-between items-center mb-6"[39m
        [36m>[39m
          [36m<h3[39m
            [33mclass[39m=[32m"text-sm font-semibold text-tec-muted uppercase tracking-wider"[39m
          [36m>[39m
            [0mFlujo de Alta[0m
          [36m</h3>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-center gap-2"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-tec-primary text-white"[39m
            [36m>[39m
              [0m1[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-text"[39m
            [36m>[39m
              [0mCliente[0m
            [36m</span>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-6 h-0.5 bg-slate-200"[39m
            [36m/>[39m
            [36m<div[39m
              [33mclass[39m=[32m"w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-slate-200 text-tec-muted"[39m
            [36m>[39m
              [0m2[0m
            [36m</div>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs font-medium text-tec-muted"[39m
            [36m>[39m
              [0mCartera[0m
            [36m</span>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<form[39m
          [33mclass[39m=[32m"space-y-6"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"grid grid-cols-2 gap-6"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"nombre"[39m
              [36m>[39m
                [0mNombres y apellidos[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"nombre"[39m
                [33mplaceholder[39m=[32m"María Gabriela Rojas"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"Ana Pérez"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"correo"[39m
              [36m>[39m
                [0mCorreo electrónico[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"correo"[39m
                [33mplaceholder[39m=[32m"m.rojas@tecdata.com"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"email"[39m
                [33mvalue[39m=[32m"ana@tecdata.com"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"password"[39m
              [36m>[39m
                [0mContraseña de acceso[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"password"[39m
                [33mplaceholder[39m=[32m"············"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"password"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"documento"[39m
              [36m>[39m
                [0mDocumento de identidad[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"documento"[39m
                [33mplaceholder[39m=[32m"12.345.678-A"[39m
                [33mrequired[39m=[32m""[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"12.345.678-A"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [0mPerfil de riesgo[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"Perfil de riesgo"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"perfil-riesgo"[39m
              [36m>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"conservador"[39m
                [36m>[39m
                  [0mConservador[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"moderado"[39m
                [36m>[39m
                  [0mModerado[0m
                [36m</option>[39m
                [36m<option[39m
                  [33mvalue[39m=[32m"agresivo"[39m
                [36m>[39m
                  [0mAgresivo[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"telefono"[39m
              [36m>[39m
                [0mTeléfono[0m
              [36m</label>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"telefono"[39m
                [33mplaceholder[39m=[32m"+506 0000 0000"[39m
                [33mtype[39m=[32m"tel"[39m
                [33mvalue[39m=[32m""[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [33mfor[39m=[32m"pais"[39m
              [36m>[39m
                [0mPaís de residencia[0m
              [36m</label>[39m
              [36m<select[39m
                [33maria-label[39m=[32m"País de residencia"[39m
                [33mclass[39m=[32m"w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mid[39m=[32m"pais"[39m
              [36m>[39m
                [36m<option>[39m
                  [0mCosta Rica[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mMéxico[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mColombia[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mPerú[0m
                [36m</option>[39m
                [36m<option>[39m
                  [0mChile[0m
                [36m</option>[39m
              [36m</select>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"border border-slate-200 rounded-xl p-6"[39m
          [36m>[39m
            [36m<h3[39m
              [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4"[39m
            [36m>[39m
              [0mDocumentos KYC[0m
            [36m</h3>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-2 gap-4 mb-6"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mIdentificación oficial[0m
                [36m</p>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors"[39m
              [36m>[39m
                [36m<div[39m
                  [33maria-hidden[39m=[32m"true"[39m
                  [33mclass[39m=[32m"w-10 h-10 text-tec-muted"[39m
                [36m>[39m
                  [0m📄[0m
                [36m</div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted"[39m
                [36m>[39m
                  [0mComprobante de domicilio[0m
                [36m</p>[39m
              [36m</div>[39m
            [36m</div>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex items-start gap-3 mb-6"[39m
          [36m>[39m
            [36m<input[39m
              [33mclass[39m=[32m"w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1"[39m
              [33mid[39m=[32m"consentimiento"[39m
              [33mtype[39m=[32m"checkbox"[39m
            [36m/>[39m
            [36m<label[39m
              [33mclass[39m=[32m"text-sm text-tec-muted leading-relaxed"[39m
              [33mfor[39m=[32m"consentimiento"[39m
            [36m>[39m
              [0mAutorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.[0m
            [36m</label>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"[39m
              [33mtype[39m=[32m"button"[39m
            [36m>[39m
              [0mCancelar[0m
            [36m</button>[39m
            [36m<button[39m
              [33mclass[39m=[32m"w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"[39m
              [33mtype[39m=[32m"submit"[39m
            [36m>[39m
              [0mSiguiente: Crear Cartera →[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</form>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</div>[39m
[36m</body>[39m
 ❯ waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:86:33
 ❯ src/components/pages/pages_sprint5.test.tsx:132:25
    130|     fireEvent.click(screen.getByRole('button', { name: /Siguiente: Cre…
    131| 
    132|     expect(await screen.findByRole('alert')).toHaveTextContent(/duplic…
       |                         ^
    133|   });
    134| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/15]⎯

 FAIL  src/components/pages/pages_sprint5.test.tsx > NuevoMovimiento — contrato transactions (RF-08) > inserta con UUIDs reales, tipo en minúsculas e importes en centavos
AssertionError: expected "spy" to be called at least once

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"max-w-2xl mx-auto py-8 space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex items-center gap-3"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"text-tec-muted hover:text-tec-primary transition-colors"[39m
            [33mhref[39m=[32m"/carteras/1"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-arrow-left"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"20"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"20"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"m12 19-7-7 7-7"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M19 12H5"[39m
              [36m/>[39m
            [36m</svg>[39m
          [36m</a>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text"[39m
            [36m>[39m
              [0mRegistrar Nuevo Movimiento[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mCartera #1[0m
              [0m · Transacciones y sincronización Supabase (T2.3)[0m
            [36m</p>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-8"[39m
        [36m>[39m
          [36m<form[39m
            [33mclass[39m=[32m"space-y-6"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2"[39m
              [33mrole[39m=[32m"alert"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-circle-exclamation-point lucide-alert-circle lucide-circle-alert"[39m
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
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"8"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12.01"[39m
                  [33my1[39m=[32m"16"[39m
                  [33my2[39m=[32m"16"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m [0m
              [0mEfectivo insuficiente: se requieren USD 7315,50, disponible USD 0,00.[0m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"bg-emerald-50/70 border border-emerald-200 rounded-xl px-4 py-3 flex items-center justify-between"[39m
            [36m>[39m
              [36m<div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-[11px] font-bold text-emerald-800 uppercase tracking-wider"[39m
                [36m>[39m
                  [0mEfectivo disponible en la cartera[0m
                [36m</p>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-emerald-700 mt-0.5"[39m
                [36m>[39m
                  [0mSe actualiza automáticamente con cada compra, venta o dividendo.[0m
                [36m</p>[39m
              [36m</div>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-lg font-extrabold text-emerald-900 font-mono whitespace-nowrap"[39m
              [36m>[39m
                [0mUSD [0m
                [0m0,00[0m
              [36m</p>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-1 sm:grid-cols-2 gap-4"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [36m>[39m
                  [0mTipo de Movimiento[0m
                [36m</label>[39m
                [36m<select[39m
                  [33maria-label[39m=[32m"Tipo de Movimiento"[39m
                  [33mclass[39m=[32m"w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"[39m
                [36m>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"Compra"[39m
                  [36m>[39m
                    [0mCompra[0m
                  [36m</option>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"Venta"[39m
                  [36m>[39m
                    [0mVenta[0m
                  [36m</option>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"Dividendo"[39m
                  [36m>[39m
                    [0mDividendo[0m
                  [36m</option>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"Comisión"[39m
                  [36m>[39m
                    [0mComisión[0m
                  [36m</option>[39m
                [36m</select>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [36m>[39m
                  [0mActivo Financiero[0m
                [36m</label>[39m
                [36m<select[39m
                  [33maria-label[39m=[32m"Activo Financiero"[39m
                  [33mclass[39m=[32m"w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"[39m
                [36m>[39m
                  [36m<option[39m
                    [33mvalue[39m=[32m"XAU/USD"[39m
                  [36m>[39m
                    [0mXAU/USD[0m
                    [0m - [0m
                    [0mXAU/USD[0m
                  [36m</option>[39m
                [36m</select>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"grid grid-cols-1 sm:grid-cols-2 gap-4"[39m
            [36m>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [36m>[39m
                  [0mCantidad / Unidades[0m
                [36m</label>[39m
                [36m<input[39m
                  [33maria-label[39m=[32m"Cantidad / Unidades"[39m
                  [33mclass[39m=[32m"w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mplaceholder[39m=[32m"0.00"[39m
                  [33mrequired[39m=[32m""[39m
                  [33mstep[39m=[32m"any"[39m
                  [33mtype[39m=[32m"number"[39m
                  [33mvalue[39m=[32m"2"[39m
                [36m/>[39m
              [36m</div>[39m
              [36m<div[39m
                [33mclass[39m=[32m"space-y-2"[39m
              [36m>[39m
                [36m<label[39m
                  [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
                [36m>[39m
                  [0mPrecio Unitario (USD)[0m
                [36m</label>[39m
                [36m<input[39m
                  [33maria-label[39m=[32m"Precio Unitario (USD)"[39m
                  [33mclass[39m=[32m"w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                  [33mplaceholder[39m=[32m"0,00"[39m
                  [33mrequired[39m=[32m""[39m
                  [33mtype[39m=[32m"text"[39m
                  [33mvalue[39m=[32m"3657.75"[39m
                [36m/>[39m
              [36m</div>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-2"[39m
            [36m>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-semibold text-tec-muted uppercase tracking-wider"[39m
              [36m>[39m
                [0mComisión / Gastos (USD)[0m
              [36m</label>[39m
              [36m<input[39m
                [33maria-label[39m=[32m"Comisión / Gastos (USD)"[39m
                [33mclass[39m=[32m"w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"[39m
                [33mplaceholder[39m=[32m"0,00"[39m
                [33mtype[39m=[32m"text"[39m
                [33mvalue[39m=[32m"0"[39m
              [36m/>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"bg-blue-50/50 p-5 rounded-2xl border border-blue-100 flex items-center justify-between"[39m
            [36m>[39m
              [36m<div>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs font-bold text-tec-primary uppercase tracking-wider"[39m
                [36m>[39m
                  [0mImporte Total Estimado[0m
                [36m</p>[39m
                [36m<p[39m
                  [33mclass[39m=[32m"text-xs text-tec-muted mt-0.5"[39m
                [36m>[39m
                  [0mCalculado con base en cantidad y precio unitario[0m
                [36m</p>[39m
              [36m</div>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-2xl font-extrabold text-tec-text font-mono"[39m
              [36m>[39m
                [0mUSD [0m
                [0m7315,50[0m
              [36m</p>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"flex items-center gap-3 pt-2"[39m
            [36m>[39m
              [36m<input[39m
                [33mclass[39m=[32m"w-5 h-5 rounded border-slate-300 text-tec-primary focus:ring-tec-primary"[39m
                [33mid[39m=[32m"_r_0_"[39m
                [33mtype[39m=[32m"checkbox"[39m
              [36m/>[39m
              [36m<label[39m
                [33mclass[39m=[32m"text-xs font-medium text-tec-text"[39m
                [33mfor[39m=[32m"_r_0_"[39m
              [36m>[39m
                [0mHe verificado los datos de la transacción y ratifico su exactitud bajo las normas de cumplimiento del sistema.[0m
              [36m</label>[39m
            [36m</div>[39m
            [36m<div[39m
              [33mclass[39m=[32m"flex gap-3 pt-4 border-t border-slate-100"[39m
            [36m>[39m
              [36m<a[39m
                [33mclass[39m=[32m"w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-center text-sm"[39m
                [33mhref[39m=[32m"/carteras/1"[39m
              [36m>[39m
                [0mCancelar[0m
              [36m</a>[39m
              [36m<button[39m
                [33mclass[39m=[32m"w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm disabled:opacity-50"[39m
                [33mtype[39m=[32m"submit"[39m
              [36m>[39m
                [0mConfirmar Movimiento[0m
              [36m</button>[39m
            [36m</div>[39m
          [36m</form>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex items-center justify-between text-xs text-tec-muted px-2"[39m
        [36m>[39m
          [36m<span[39m
            [33mclass[39m=[32m"flex items-center gap-1"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-shield text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"14"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"14"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Transacciones auditadas con RLS y validación estricta de esquemas.[0m
          [36m</span>[39m
          [36m<span[39m
            [33mclass[39m=[32m"font-mono"[39m
          [36m>[39m
            [0mSprint 2 · H2[0m
          [36m</span>[39m
        [36m</div>[39m
      [36m</div>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
 ❯ src/components/pages/pages_sprint5.test.tsx:155:42
    153|     fireEvent.click(screen.getByRole('button', { name: /Confirmar Movi…
    154| 
    155|     await waitFor(() => expect(M.insert).toHaveBeenCalled());
       |                                          ^
    156|     const [tabla, filas] = M.insert.mock.calls[0];
    157|     expect(tabla).toBe('transactions');
 ❯ runWithExpensiveErrorDiagnosticsDisabled node_modules/@testing-library/dom/dist/config.js:47:12
 ❯ checkCallback node_modules/@testing-library/dom/dist/wait-for.js:124:77
 ❯ Timeout.checkRealTimersCallback node_modules/@testing-library/dom/dist/wait-for.js:118:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/15]⎯

 FAIL  src/components/pages/pages_sprint5.test.tsx > NuevoMovimiento — contrato transactions (RF-08) > propaga error de Supabase al usuario
Error: expect(element).toHaveTextContent()

Expected element to have text content:
  /violates foreign key constraint/
Received:
  Efectivo insuficiente: se requieren USD 3657,75, disponible USD 0,00.
 ❯ src/components/pages/pages_sprint5.test.tsx:191:46
    189|     fireEvent.click(screen.getByRole('button', { name: /Confirmar Movi…
    190| 
    191|     expect(await screen.findByRole('alert')).toHaveTextContent(/violat…
       |                                              ^
    192|   });
    193| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/15]⎯

 FAIL  src/components/pages/pages_sprint5.test.tsx > Carteras — valoración real desde Supabase (RF-09) > calcula valor total y rentabilidad desde holdings
TestingLibraryElementError: Unable to find an element with the text: /USD\s1\.?200,00/. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-tec-700 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/p1/nuevo-movimiento"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</a>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
       ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-tec-700 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/p1/nuevo-movimiento"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</a>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUS...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ src/components/pages/pages_sprint5.test.tsx:296:11
    294| 
    295|     // 10 uds. × 12000 centavos = 120000 centavos = USD 1.200,00 (form…
    296|     await waitFor(() => expect(screen.getAllByText(/USD\s1\.?200,00/).…
       |           ^
    297|     expect(screen.getAllByText('+20,00%').length).toBeGreaterThanOrEqu…
    298|     expect(screen.getByText('S&P 500')).toBeInTheDocument();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/15]⎯

 FAIL  src/components/pages/pages_sprint6.test.tsx > Carteras — export CSV de movimientos con filtros (RF-15, T6.3) > renderiza botón Exportar CSV con filtros de fecha y tipo
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6.test.tsx:265:11
    263|     const selects = await screen.findAllByRole('combobox');
    264|     fireEvent.change(selects[0], { target: { value: '0' } });
    265|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    266|   }
    267| 
 ❯ src/components/pages/pages_sprint6.test.tsx:270:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/15]⎯

 FAIL  src/components/pages/pages_sprint6.test.tsx > Carteras — export CSV de movimientos con filtros (RF-15, T6.3) > exporta movimientos filtrados desde Supabase
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6.test.tsx:265:11
    263|     const selects = await screen.findAllByRole('combobox');
    264|     fireEvent.change(selects[0], { target: { value: '0' } });
    265|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    266|   }
    267| 
 ❯ src/components/pages/pages_sprint6.test.tsx:287:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/15]⎯

 FAIL  src/components/pages/pages_sprint6_notificaciones.test.tsx > Exportación movimientos — casos edge (T6.3, RF-15) > exporta movimientos filtrados desde Supabase
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6_notificaciones.test.tsx:342:11
    340|     const selects = await screen.findAllByRole('combobox');
    341|     fireEvent.change(selects[0], { target: { value: '0' } });
    342|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    343|   }
    344| 
 ❯ src/components/pages/pages_sprint6_notificaciones.test.tsx:355:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/15]⎯

 FAIL  src/components/pages/pages_sprint6_notificaciones.test.tsx > Exportación movimientos — casos edge (T6.3, RF-15) > muestra alerta cuando Supabase falla al exportar movimientos
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6_notificaciones.test.tsx:342:11
    340|     const selects = await screen.findAllByRole('combobox');
    341|     fireEvent.change(selects[0], { target: { value: '0' } });
    342|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    343|   }
    344| 
 ❯ src/components/pages/pages_sprint6_notificaciones.test.tsx:368:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/15]⎯

 FAIL  src/components/pages/pages_sprint6_t67.test.tsx > Carteras T6.7 — exportación CSV y casos edge (RF-15) > exporta movimientos desde Supabase con datos
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6_t67.test.tsx:204:11
    202|     const selects = await screen.findAllByRole('combobox');
    203|     fireEvent.change(selects[0], { target: { value: '0' } });
    204|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    205|   }
    206| 
 ❯ src/components/pages/pages_sprint6_t67.test.tsx:217:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/15]⎯

 FAIL  src/components/pages/pages_sprint6_t67.test.tsx > Carteras T6.7 — exportación CSV y casos edge (RF-15) > muestra alerta cuando Supabase falla al exportar movimientos
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6_t67.test.tsx:204:11
    202|     const selects = await screen.findAllByRole('combobox');
    203|     fireEvent.change(selects[0], { target: { value: '0' } });
    204|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    205|   }
    206| 
 ❯ src/components/pages/pages_sprint6_t67.test.tsx:230:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/15]⎯

 FAIL  src/components/pages/pages_sprint6_t67.test.tsx > Carteras T6.7 — exportación CSV y casos edge (RF-15) > muestra alerta cuando no hay movimientos con los filtros seleccionados
TestingLibraryElementError: Unable to find role="button" and name `/Exportar CSV/i`

Ignored nodes: comments, script, style
[36m<body>[39m
  [36m<div>[39m
    [36m<div[39m
      [33mclass[39m=[32m"space-y-6"[39m
    [36m>[39m
      [36m<div[39m
        [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
      [36m>[39m
        [36m<div>[39m
          [36m<h1[39m
            [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"26"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"26"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
              [36m/>[39m
              [36m<rect[39m
                [33mheight[39m=[32m"14"[39m
                [33mrx[39m=[32m"2"[39m
                [33mwidth[39m=[32m"20"[39m
                [33mx[39m=[32m"2"[39m
                [33my[39m=[32m"6"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Carteras de Inversión[0m
          [36m</h1>[39m
          [36m<p[39m
            [33mclass[39m=[32m"text-tec-muted text-sm"[39m
          [36m>[39m
            [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
            [0mdesde Supabase (datos reales)[0m
          [36m</p>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex gap-2"[39m
        [36m>[39m
          [36m<a[39m
            [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
            [33mhref[39m=[32m"/carteras/nueva"[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nueva cartera[0m
          [36m</a>[39m
          [36m<button[39m
            [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
            [33mdisabled[39m=[32m""[39m
          [36m>[39m
            [36m<svg[39m
              [33maria-hidden[39m=[32m"true"[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
            [0m Nuevo movimiento[0m
          [36m</button>[39m
        [36m</div>[39m
      [36m</div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"space-y-1"[39m
          [36m>[39m
            [36m<span[39m
              [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
            [36m>[39m
              [36m<svg[39m
                [33mclass[39m=[32m""[39m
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
                [36m<circle[39m
                  [33mcx[39m=[32m"12"[39m
                  [33mcy[39m=[32m"12"[39m
                  [33mr[39m=[32m"10"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"12"[39m
                  [33mx2[39m=[32m"12"[39m
                  [33my1[39m=[32m"2"[39m
                  [33my2[39m=[32m"22"[39m
                [36m/>[39m
                [36m<line[39m
                  [33mx1[39m=[32m"2"[39m
                  [33mx2[39m=[32m"22"[39m
                  [33my1[39m=[32m"12"[39m
                  [33my2[39m=[32m"12"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Valor Total Consolidado[0m
            [36m</span>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
            [36m>[39m
              [0mUSD 0,00[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-xs text-tec-200"[39m
            [36m>[39m
              [0mPortafolios valorados desde holdings, transacciones y cotizaciones de Supabase.[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-3"[39m
          [36m>[39m
     ...

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<div[39m
        [33mclass[39m=[32m"space-y-6"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2"[39m
        [36m>[39m
          [36m<div>[39m
            [36m<h1[39m
              [33mclass[39m=[32m"text-2xl font-bold text-tec-text flex items-center gap-2"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-briefcase text-tec-primary"[39m
                [33mfill[39m=[32m"none"[39m
                [33mheight[39m=[32m"26"[39m
                [33mstroke[39m=[32m"currentColor"[39m
                [33mstroke-linecap[39m=[32m"round"[39m
                [33mstroke-linejoin[39m=[32m"round"[39m
                [33mstroke-width[39m=[32m"2"[39m
                [33mviewBox[39m=[32m"0 0 24 24"[39m
                [33mwidth[39m=[32m"26"[39m
                [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
              [36m>[39m
                [36m<path[39m
                  [33md[39m=[32m"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"[39m
                [36m/>[39m
                [36m<rect[39m
                  [33mheight[39m=[32m"14"[39m
                  [33mrx[39m=[32m"2"[39m
                  [33mwidth[39m=[32m"20"[39m
                  [33mx[39m=[32m"2"[39m
                  [33my[39m=[32m"6"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Carteras de Inversión[0m
            [36m</h1>[39m
            [36m<p[39m
              [33mclass[39m=[32m"text-tec-muted text-sm"[39m
            [36m>[39m
              [0mGestión de portafolios, posiciones consolidadas y rentabilidad [0m
              [0mdesde Supabase (datos reales)[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex gap-2"[39m
          [36m>[39m
            [36m<a[39m
              [33mclass[39m=[32m"bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"[39m
              [33mhref[39m=[32m"/carteras/nueva"[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nueva cartera[0m
            [36m</a>[39m
            [36m<button[39m
              [33mclass[39m=[32m"bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"[39m
              [33mdisabled[39m=[32m""[39m
            [36m>[39m
              [36m<svg[39m
                [33maria-hidden[39m=[32m"true"[39m
                [33mclass[39m=[32m"lucide lucide-plus"[39m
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
                  [33md[39m=[32m"M5 12h14"[39m
                [36m/>[39m
                [36m<path[39m
                  [33md[39m=[32m"M12 5v14"[39m
                [36m/>[39m
              [36m</svg>[39m
              [0m Nuevo movimiento[0m
            [36m</button>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"space-y-1"[39m
            [36m>[39m
              [36m<span[39m
                [33mclass[39m=[32m"text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5"[39m
              [36m>[39m
                [36m<svg[39m
                  [33mclass[39m=[32m""[39m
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
                  [36m<circle[39m
                    [33mcx[39m=[32m"12"[39m
                    [33mcy[39m=[32m"12"[39m
                    [33mr[39m=[32m"10"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"12"[39m
                    [33mx2[39m=[32m"12"[39m
                    [33my1[39m=[32m"2"[39m
                    [33my2[39m=[32m"22"[39m
                  [36m/>[39m
                  [36m<line[39m
                    [33mx1[39m=[32m"2"[39m
                    [33mx2[39m=[32m"22"[39m
                    [33my1[39m=[32m"12"[39m
                    [33my2[39m=[32m"12"[39m
                  [36m/>[39m
                [36m</svg>[39m
                [0m Valor Total Consolidado[0m
              [36m</span>[39m
              [36m<p[39m
                [33mclass[39m=[32m"text-3xl font-extrabold font-mono"[39m
              [36m>[39m
                [0mUSD 0,00[0m
              [36m</p>[39m
              [36m<p[39m
    ...
 ❯ Proxy.waitForWrapper node_modules/@testing-library/dom/dist/wait-for.js:163:27
 ❯ seleccionarCarteraMock src/components/pages/pages_sprint6_t67.test.tsx:204:11
    202|     const selects = await screen.findAllByRole('combobox');
    203|     fireEvent.change(selects[0], { target: { value: '0' } });
    204|     await waitFor(() => expect(screen.getByRole('button', { name: /Exp…
       |           ^
    205|   }
    206| 
 ❯ src/components/pages/pages_sprint6_t67.test.tsx:243:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/15]⎯

 |

## Conclusión

⚠️ 1 verificación(es) de pruebas DOM no superó la prueba.
