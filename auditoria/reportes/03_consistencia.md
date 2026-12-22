# 🔗 PRUEBAS DE CONSISTENCIA

**Objetivo:** Verificar que el shell de la SPA es consistente (HTML válido, assets JS/CSS referenciados y accesibles) en ambos entornos.

## Resultado

| # | Verificación | Entorno | Resultado | Detalle |
|---|--------------|---------|-----------|---------|
| 1 | `HTML root div` | LOCAL | ✅ PASS | presente |
| 2 | `SPA shell (index.html)` | LOCAL | ✅ PASS | status 200 |
| 3 | `Scripts referenciados` | LOCAL | ✅ PASS | 2 script(s) |
| 4 | `CSS referenciado` | LOCAL | ❌ FAIL | 0 css(s) |
| 5 | `Asset JS: client` | LOCAL | ✅ PASS | status 200, 224020 bytes |
| 6 | `Asset JS: main.tsx?t=1797939036806` | LOCAL | ✅ PASS | status 200, 2698 bytes |
| 7 | `HTML root div` | PRODUCCIÓN | ✅ PASS | presente |
| 8 | `SPA shell (index.html)` | PRODUCCIÓN | ✅ PASS | status 200 |
| 9 | `Scripts referenciados` | PRODUCCIÓN | ✅ PASS | 1 script(s) |
| 10 | `CSS referenciado` | PRODUCCIÓN | ✅ PASS | 1 css(s) |
| 11 | `Asset JS: index-DfU7iQoh.js` | PRODUCCIÓN | ✅ PASS | status 200, 0 bytes |

## Observaciones

- Como SPA, todas las rutas comparten el mismo `index.html`. El routing se resuelve en el cliente mediante React Router.
- Los assets estáticos (JS/CSS) deben estar accesibles para que la app funcione tras la carga inicial.
- En producción (Vercel), el `vercel.json` debe incluir el *rewrite* de SPA para que rutas como `/mercado/AAPL` no devuelvan 404.

## Veredicto

⚠️ Se detectaron inconsistencias en la carga de assets o shell SPA.