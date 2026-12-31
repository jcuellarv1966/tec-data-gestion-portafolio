# 🔗 PRUEBAS DE CONSISTENCIA

**Objetivo:** Verificar que el shell de la SPA es consistente (HTML válido, assets JS/CSS referenciados y accesibles) en ambos entornos.

## Resultado

| # | Verificación | Entorno | Resultado | Detalle |
|---|--------------|---------|-----------|---------|
| 1 | `HTML root div` | LOCAL | ❌ FAIL | ERROR fetch failed |
| 2 | `SPA shell (index.html)` | LOCAL | ❌ FAIL | ERROR fetch failed |
| 3 | `Scripts referenciados` | LOCAL | ❌ FAIL | ERROR fetch failed |
| 4 | `CSS referenciado` | LOCAL | ❌ FAIL | ERROR fetch failed |
| 5 | `HTML root div` | PRODUCCIÓN | ✅ PASS | presente |
| 6 | `SPA shell (index.html)` | PRODUCCIÓN | ✅ PASS | status 200 |
| 7 | `Scripts referenciados` | PRODUCCIÓN | ✅ PASS | 1 script(s) |
| 8 | `CSS referenciado` | PRODUCCIÓN | ✅ PASS | 1 css(s) |
| 9 | `Asset JS: index-BpYxn2bf.js` | PRODUCCIÓN | ✅ PASS | status 200, 0 bytes |

## Observaciones

- Como SPA, todas las rutas comparten el mismo `index.html`. El routing se resuelve en el cliente mediante React Router.
- Los assets estáticos (JS/CSS) deben estar accesibles para que la app funcione tras la carga inicial.
- En producción (Vercel), el `vercel.json` debe incluir el *rewrite* de SPA para que rutas como `/mercado/AAPL` no devuelvan 404.

## Veredicto

⚠️ Se detectaron inconsistencias en la carga de assets o shell SPA.