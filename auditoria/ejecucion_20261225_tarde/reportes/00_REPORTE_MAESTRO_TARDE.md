# 📑 REPORTE MAESTRO (TARDE) — AUDITORÍA TEC DATA · 25/12/2026

**Ejecutado:** 25/12/2026 ~10:45–11:00 (America/Bogota) · **Alcance:** features (31 rutas), resiliencia, consistencia y stress contra app local + producción, con datos reales de mercado.
**Relación con la mañana:** la ejecución `auditoria/ejecucion_20261225/` (05:44) ya corrigió y redesplegó H-01/H-05/H-08 (ver `10_verificacion_post_correccion.md` de esa carpeta). Esta corrida de tarde **re-verifica** eso y añade: (a) cambios de hoy —fix de solape en `NuevoCliente`, seed de 5 clientes en Supabase, botones Editar/Eliminar en `Clientes`—, (b) revisión estática profunda de resiliencia/seguridad, (c) E2E Chromium y lint.

> ⚠️ 25/12/2026 es **viernes festivo (Navidad)**: mercados accionarios cerrados. Los timestamps de Finnhub corresponden al cierre del 24/12 (`2026-12-24T21:00:00Z`); cripto y metales sí operan. Las desviaciones contra `mockData` siguen siendo válidas como orden de magnitud.

## Veredicto: 🔴 NO APROBADO PARA PRODUCCIÓN — núcleo sólido, bloqueado por seguridad de claves

| Dimensión | Resultado | Semáforo |
|---|---|---|
| Datos reales obtenidos | 19/22 cotizaciones válidas · 6 proveedores (Gold, Binance, Finnhub, Twelve, TradingView, Yahoo) | 🟢 |
| Salud proveedores | Gold 3/3 · Binance 2/2 · Finnhub 10/10 HTTP (7 con precio, 3 `c=0`) · Twelve 1/1 · TradingView 2/2 scans | 🟢 |
| Disponibilidad rutas | Producción 17/17 HTTP 200 · Local `localhost` 12/12 (ver nota 127.0.0.1) | 🟢 |
| Resiliencia HTTP (8 fallos inducidos) | 8/8 controlados (404, red caída, timeout >8s, 429, 503, JSON corrupto, vacío, `c=0`) | 🟢 |
| Resiliencia navegador (Playwright) | **6/6** escenarios sin `pageErrors` (normal, bloqueo total, JSON malo, 429, latencia > timeout, local) | 🟢 |
| Endpoints `/api/*` producción | JSON fail-closed: GET→405, POST sin token→401 (sin HTML de SPA) | 🟢 |
| Stress / RNF-13 (500 VUs) | 100% OK · 943,5 RPS · p95 440 ms (cumple ≥95% y p95 ≤2000 ms) | 🟢 |
| Cross-provider AAPL | Finnhub 345,71 vs Twelve 345,74 → **0,009%** de diferencia | 🟢 |
| Consistencia catálogo vs real | **13/14** activos con desviación ≥5% (GOOGL mock 168,40 vs real 292,95 = +74%) | 🔴 |
| Supabase `clients` (seed de hoy) | 5 filas, documentos/IDs únicos, **0** violaciones CHECK/formatos; RLS anónimo = 0 filas | 🟢 |
| Vitest | **147 passed / 5 skipped (152)**, 15 archivos | 🟢 |
| E2E Playwright (Chromium) | 22 passed / **2 failed** / 6 skipped (30) — fallos explicados en §6 | 🟡 |
| Lint | 🔴 roto: ESLint 9 sin `eslint.config.*` (exit 2) | 🔴 |
| TypeScript / Build | `tsc` sin errores en archivos tocados hoy (preexistentes en otros); `vite build` ✅ | 🟢 |
| Seguridad claves frontend | 🔴 Claves Finnhub/Twelve literales en el bundle JS | 🔴 |

Radar: el **motor de mercado** (proveedores, caché, rate-limit, `stale`, stress) aprueba con holgura. Bloquean el pase a producción: **T-01 (claves expuestas)**, **T-02/T-03/T-04 (resiliencia/consistencia de código)** y la deuda de mocks indistinguibles.

---

## 1. Inventario de features (31 rutas)

`app/src/App.tsx` — layout global `Header`+`Sidebar` (desktop), `Navbar` (móvil), `Footer`, `ErrorBoundary` único + `Suspense`. Eager: `Dashboard`, `Mercado`, `DetalleActivo`. Lazy: otras 28 páginas. Todo lo protegido pasa por `ProtectedRoute` (solo verifica que haya sesión, no rol).

| Grupo | Rutas | Estado verificado hoy |
|---|---|---|
| Públicos | `/login`, `/login/verify` (TOTP), `/login/recover`, `/inicio`, `/aviso-riesgo` | 200 en prod/local |
| Mercado | `/`, `/mercado`, `/mercado/:symbol`, `/mercado/nuevo`, `/fuentes` | vivo 14/14 en navegador; detalle y sparklines (ver T-03) |
| Clientes | `/clientes`, `/clientes/nuevo` | **lee Supabase** (captura del usuario: `clients?select=*` = 5 filas); Editar/Eliminar nuevos verificados |
| Carteras | `/carteras`, `/carteras/nueva`, `/carteras/:id`, `/carteras/:id/nuevo-movimiento` | mixto BD/mock (T-06, T-07) |
| Alertas/Reportes | `/alertas`, `/alertas/nueva`, `/reportes`, `/reportes/:id/preview` | preview estático; alertas mock (T-07) |
| Admin/diagnóstico | `/auditoria`, `/salud-supabase`, `/monitor-uptime` | T-02 (loop), T-07 (bitácora fabricada) |
| Ajustes/búsqueda/móvil | `/ajustes`, `/ajustes/tema`, `/busqueda`, `/leads`, `/publicaciones`, `/movil`, `/movil/clientes` | Publicaciones afirma “Conectada” a Meta sin llamada real |
| 404 | `*` dentro de `ProtectedRoute` | sin sesión redirige a login (falla E2E, T-12) |

Detalle completo: `auditoria/ejecucion_20261225_tarde/reportes/02_datos_mercado_real.md`, `03_consistencia.md`, `07_disponibilidad_rutas.md`, `11_supabase_clientes_features.md`.

## 2. Datos reales de mercado (extracto — tabla completa en 02)

| Símbolo | Proveedor | Precio | Cambio | Latencia |
|---|---|---|---|---|
| XAU/USD · XAG/USD · HG/USD | Gold API | 3636,99 · 42,62 · 5,41 | — | 158–515 ms |
| BTC/USD · ETH/USD | Binance | 49.230,91 · 1.566,43 | −0,05% · −0,66% | 265–295 ms |
| AAPL MSFT GOOGL AMZN NVDA META TSLA | Finnhub | 345,71 · 466,67 · 292,95 · 274,25 · 141,86 · 736,93 · 393,56 | −0,12%…+1,40% | ~240 ms |
| SPX · IXIC · WTI/USD | Finnhub directo | `c=0` (no cotiza) | — | 236–560 ms |
| SPX · IXIC · WTI/USD | TradingView | 7430,93 · 25.187,15 · 80,93 | +0,71% · +0,63% · −0,44% | ~345 ms |
| AAPL | Twelve Data | 345,74 | — | 599 ms |
| AAPL | Yahoo directo y proxy prod | HTTP 429 (rate-limit por IP) | — | ~470 ms |

## 3. Consistencia

- **Catálogo `mockData` desactualizado:** 13/14 activos ≥5% vs precio real (peor: GOOGL +74%, SPX mock 5.842,10 vs real 7.430,93). Está etiquetado `stale`, pero ante cualquier fallo de proveedor el usuario ve esas cifras como “referencia”.
- **Cross-provider:** excelente donde hay solape (AAPL Finnhub↔Twelve 0,009%).
- **Supabase `clients`:** 5/5 documentos e IDs únicos, 0 duplicados; `perfil_riesgo`/`estado_kyc`/`estado_cuenta` dentro de CHECK; fechas `YYYY-MM-DD` válidas. Pendientes menores: `profile_id` nulo 5/5 (la política “lectura propia” no aplica; funciona por rol admin) y **3 correos con acentos** generados desde el nombre (`maría.gabriela.rojas@…`).
- **Supabase `assets`:** 1 fila (`SHOP`, acción) — el catálogo en BD está casi vacío frente a las 14 semillas + altas en `localStorage` (divergencia por dispositivo, T-07).
- **Esquema `transactions` inconsistente (verificado):** `Carteras.tsx:62` lee `precio_unitario, comision` pero `NuevoMovimiento.tsx:92` escribe `precio: Math.round(precNum*100)`. Uno de los dos caminos falla o interpreta importes ×100 según la columna real.
- **Formatos:** precios como *string* es-ES re-parseados a mano por página con reglas distintas (p. ej. `NuevoMovimiento.tsx:49` solo quita la coma: `1.000,50` se lee como `1`); filtros de fecha como UTC medianoche sobre inputs locales (desfase TZ); `NuevoCliente.tsx:41` guarda fecha UTC (`toISOString`) que de noche en América puede ser el día anterior.

## 4. Resiliencia

**Probado en vivo (aprueba):** 8/8 fallos HTTP controlados; navegador 6/6 sin errores JS (bloqueo total de 6 proveedores → 0 Live pero UI completa con badges `stale` y banner; 429 en Binance → 13/14 Live; JSON corrupto → 11/14; latencia >8 s → timeout y fallback). Defensas presentes: `AbortSignal.timeout(8000)` en casi todo `fetch`, rate-limit por proveedor, caché 5 min, dedupe in-flight, caché persistida solo si hubo ≥1 dato live.

**Brechas (código, verificadas por lectura/grep):**

- **Sin timeout en la carga masiva:** `useLiveMarketData.ts:489-491` (Gold×3 + Binance en `Promise.all` sin `signal`). Si un endpoint cuelga, `fetchLivePrices` no termina y el dedupe bloquea reintentos.
- **Sin retry/backoff en todo el frontend:** ante 429/red caída se va directo al mock `stale`; no hay `Retry-After` ni cola offline.
- **Símbolos individuales con formato erróneo:** Binance individual usa `BTCUSD` (`:311`, `s.replace('/','')`) pero el bulk correcto es `BTCUSDT` (`:491`); Gold individual usa `price/XAU/USD` (`:294`), el bulk `price/XAU` (`:482`) y una rama duplicada `XAUUSD` (`:367`) — tres formatos, solo uno puede ser correcto.
- **Precio live con contexto inventado:** `construirActivo` (`:88-95`) conserva `cambio`, `up` y `rangoDia` del mock para Gold/Twelve; `ActivoReal` no tiene timestamp por activo y la carga mezcla cosechas (lo no actualizado conserva precio “live” anterior).
- **Serie histórica sintética sin etiquetar:** `useHistoricalData.ts:32-117` genera una caminata determinista (`Math.sin`) reescalada al precio vigente; `SerieHistorica` no tiene campo `fuente` y ni `Mercado` ni `DetalleActivo` avisan si el gráfico es real o sintético (grep: sin mención alguna en ambas páginas).
- **Cron incompatible:** Vercel Cron invoca por **GET** (`app/vercel.json:10-13`, diario por plan Hobby) pero `app/api/market-update.ts:23` exige **POST** → el cron diario siempre recibe 405 (confirmado en la sonda: GET→405 JSON). Además responde `observed_only/persisted:false`: nadie escribe en `quotes`.
- **`force` salta rate-limit:** el bulk de Finnhub (7 símbolos) y el botón de detalle llaman con `force=true`, anulando throttle/caché por construcción.

## 5. Stress (detalle en 05_stress_carga.md)

| Escenario | Conc. | Éxito | RPS | p95 |
|---|---|---|---|---|
| SPA `/mercado` prod | 10 / 25 / 50 / 100 | 100% en todos | 72 → 429 | ~294–308 ms |
| **RNF-13: 500 VUs** | 500 | **100% (500/500)** | **943,5** | **440 ms ≤ 2000 ✅** |
| Rutas mezcladas | 50 | 100% | 393,9 | 106 ms |
| Gold API / Binance / Finnhub reales | 10/10/8 | 100% | 19,8 / 30,6 / 14,3 | ~502 / 322 / 559 ms |

Nota: el stress es contra el HTML/JS servido (CDN/Vite); el coste real por usuario está en las APIs de mercado desde el navegador, acotado por rate-limit/caché (y quemado por T-02).

## 6. Tests

| Suite | Resultado |
|---|---|
| Vitest (15 archivos) | **147 passed / 5 skipped (152)** — 5 skip son “Nivel Rojo” (notificaciones ×3, Meta Graph ×2) |
| Playwright Chromium (`playwright.config.local.ts`) | **22 passed / 2 failed / 6 skipped (30)** en 29,9 s |
| Resiliencia navegador (arnés propio) | **6/6 ✅** |
| Lint | 🔴 exit 2 — falta `eslint.config.*` (flat config de ESLint 9) |
| CI (`.github/workflows/ci.yml`) | solo `tsc` + `build`; **no ejecuta vitest, playwright ni lint** |

**Fallo E2E 1 — alta de cliente KYC (`app.e2e.ts:61`):** *bug del test*, no de la app. `getByText('Gold API')` resuelve 2 elementos (celda de tabla + párrafo de proveedores) → *strict mode violation*. La página sí muestra Gold API. Fix: `getByRole('cell', { name: 'Gold API' })`.

**Fallo E2E 2 — 404 sin sesión (`compatibilidad.e2e.ts:66`):** *bug de producto*. La ruta `*` está dentro de `ProtectedRoute`, así que sin sesión un enlace roto redirige a `/login` en vez de mostrar “Página no encontrada”. Mover el 404 fuera del guard.

## 7. Hallazgos priorizados

| ID | Sev. | Hallazgo | Evidencia |
|---|---|---|---|
| T-01 | 🔴 CRÍTICO | **Claves pagadas (Finnhub/Twelve/Alpha) embebidas en el bundle frontend** vía `VITE_*` (`useLiveMarketData.ts:36,39`, `useHistoricalData.ts`, `EstadoFuentes.tsx:41-55`, `MonitorUptime.tsx`). Cualquier visitante las extrae del JS y abusa de cuota/facturación. | Verificado: literales `token=***`/`apikey=` en `app/dist/assets/index-*.js`, `EstadoFuentes-*.js`, `MonitorUptime-*.js`. El proxy Yahoo serverless es el patrón correcto a seguir. |
| T-02 | 🔴 ALTO | **Loops infinitos de polling** que queman cuota: `EstadoFuentes.tsx` — `verificar` depende de `[fuentesPrevias]`, crea un array nuevo en cada corrida y el efecto `[verificar]` se relanza para siempre. Mismo patrón en `MonitorUptime.tsx` (disponibilidad “mensual” calculada solo en memoria desde el montaje). | Verificado en código (líneas 39–98 de EstadoFuentes). |
| T-03 | 🔴 ALTO | **Serie histórica sintética indistinguible de real** + bug de parseo de base (`5.842,10` → `5.842` en `useHistoricalData.ts:41`). | `useHistoricalData.ts:32-117`; sin etiquetas en UI. |
| T-04 | 🔴 ALTO | **Carga masiva sin timeout** (Gold/Binance `:489-491`) puede colgar `fetchLivePrices` y bloquear reintentos vía dedupe. Sin retry/backoff en toda la app. | Lectura de código + ausencia de reintentos en `src`. |
| T-05 | 🔴 ALTO | **Cron nunca ejecuta**: GET (Vercel) vs POST-only (`market-update.ts:23`) y sin persistencia (`observed_only`). `quotes` en BD depende de siembra externa. | `app/vercel.json:10-13`; sonda prod GET→405. |
| T-06 | 🔴 ALTO | **Esquema `transactions` contradictorio** lectura vs escritura (columnas y ×100). | `Carteras.tsx:62,101` vs `NuevoMovimiento.tsx:92`. |
| T-07 | 🟠 ALTO | **Mocks indistinguibles como datos reales** en `Dashboard` (carteras 100% mock), `DetalleCartera` (P&L/efectivo fijos, gráfico estático rotulado “Realtime”), `Alertas` (conteos fijos), `Auditoria` (fabrica bitácora e integraciones; “rotar secretos” no rota nada). Mitigado en `Mercado`/`Clientes`/`Carteras` con etiquetas `stale`/“referencia”. | Revisión estática por página. |
| T-08 | 🟡 MEDIO | **Finnhub `c=0` para SPX/IXIC/WTI/USD** — mitigado en `fetchPrecioSimbolo` vía TradingView (`TV_INDIVIDUAL`), pero el mapeo base sigue apuntando a Finnhub y TradingView scanner es endpoint no oficial. | Sonda tarde: 3× `c=0`; código `:253-282`. |
| T-09 | 🟡 MEDIO | **Sin timestamp/fuente por activo**; mezcla de cosechas; precio live con cambio/rango del mock en Gold/Twelve; `force=true` anula rate-limit. | `useLiveMarketData.ts:14-23,88-95,550-552`. |
| T-10 | 🟡 MEDIO | **Yahoo proxy sin timeout server-side**, acepta cualquier símbolo y cachea también errores upstream (`s-maxage=300`); en prod devolvió 429 por IP en esta corrida. | `app/api/yahoo/[symbol].ts:43-54`; sonda tarde. |
| T-11 | 🟡 MEDIO | **Boundary único global** que atrapa todas las rutas y cuyo `resetError` no resetea al navegar; `supabase.ts` lanza al importar (pantalla blanca sin env vars, ni siquiera carga el diagnóstico); `ProtectedRoute` sin `.catch` → spinner infinito si `getSession` rechaza. | `App.tsx:62-131`, `lib/supabase.ts:6-8`. |
| T-12 | 🟡 MEDIO | **QA rota en CI**: lint inexistente (exit 2), CI sin vitest/playwright; E2E 404 sin sesión imposible por diseño (T-404 arriba). | `npm run lint`; `.github/workflows/ci.yml`. |
| T-13 | 🟢 BAJO | Formatos símbolo inconsistentes (BTCUSD/BTCUSDT, Gold ×3); `proveedorParaSimbolo` nunca devuelve `'twelve'` (rama muerta); parseos numéricos y fechas UTC heterogéneos por página. | `useLiveMarketData.ts:70-76,294,311,367,491`. |
| T-14 | 🟢 BAJO | Seed de clientes: 3 correos con acentos; `profile_id` nulo 5/5. | §3, reporte 11. |
| T-15 | ℹ️ INFO | Arnés con `127.0.0.1:5173` da 0/17 porque Vite sirve en `localhost` (::1); con `localhost` 12/12 OK. Falso positivo del script de la mañana, corregido en esta corrida. | curl 127→000, localhost→200. |

> Nota sobre la mañana: los hallazgos H-01 (rewrite `/api/*`), H-05 (fail-open) y H-08 (contrato Yahoo) de la ejecución 05:44 **siguen corregidos** en la sonda de tarde (405/401 JSON). El `06_hallazgos_y_remediacion.md` automático de esta tarde conserva textos de remediación ya aplicados (p. ej. H-03): prevalece este reporte maestro para severidades/impactos.

> Despliegue: producción sirve el build corregido de la mañana; los cambios locales de hoy (`NuevoCliente`, seed, Editar/Eliminar) **aún no están desplegados**.

## 8. Plan de remediación sugerido

1. **Inmediato (T-01):** mover Finnhub/Twelve/Alpha tras endpoints serverless (patrón `api/yahoo`), rotar las claves actuales y quitar health-checks con clave del cliente.
2. **Corto (T-02…T-06):** cortar loops de polling (dependencias estables + `setInterval` único); timeout en bulk Gold/Binance; campo `fuente`+`timestamp` en `ActivoReal`/`SerieHistorica` y etiquetar la serie sintética (o retirarla); unificar símbolo Binance/Gold; alinear cron (aceptar GET firmado o invocación POST externa) y persistir en `quotes`; unificar esquema `transactions` (una columna, una unidad) contra la BD real.
3. **Medio (T-07…T-12):** prohibir mocks sin banner (Auditoria/Dashboard/DetalleCartera/Alertas); boundary por ruta + que `supabase.ts` no lance al importar; `.catch` en `ProtectedRoute`; 404 fuera del guard; flat config de ESLint y CI con vitest+playwright.
4. **Higiene (T-13/T-14):** unificar parseo numérico (helper único es-ES), fechas locales sin UTC medianoche, correos del seed sin acentos y `profile_id` cuando haya usuario dueño.

## 9. Evidencia generada en esta ejecución

- Reportes: `01_resumen_ejecutivo.md`, `02_datos_mercado_real.md`, `03_consistencia.md`, `04_resiliencia.md`, `05_stress_carga.md`, `06_hallazgos_y_remediacion.md` (automáticos), `07_disponibilidad_rutas.md`, `08_resiliencia_navegador.md`, `11_supabase_clientes_features.md` (suplementario) y este maestro.
- Datos: `datos/resultado_auditoria_20261225.json`, `datos/resultado_resiliencia_navegador.json`, `datos/resultado_supabase_clientes_tarde.json`.
- Scripts: `scripts/auditoria_completa.mjs`, `scripts/resiliencia_navegador.mjs`, `scripts/auditoria_supabase_clientes.mjs`.
- E2E: artefactos en `app/test-results/` (2 fallos documentados arriba).
