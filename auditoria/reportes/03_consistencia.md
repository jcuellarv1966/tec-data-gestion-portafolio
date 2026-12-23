# 🔗 PRUEBAS DE CONSISTENCIA

**Objetivo:** Verificar que el shell de la SPA es consistente (HTML válido, assets JS/CSS referenciados y accesibles) en ambos entornos.

## Resultado

| # | Verificación | Entorno | Resultado | Detalle |
|---|--------------|---------|-----------|---------|
| 1 | `HTML root div` | LOCAL | ✅ PASS | presente |
| 2 | `SPA shell (index.html)` | LOCAL | ✅ PASS | status 200 |
| 3 | `Scripts referenciados` | LOCAL | ✅ PASS | 2 script(s) |
| 4 | `CSS referenciado` | LOCAL | ✅ PASS | inyectado vía JS (Vite dev) |
| 5 | `Asset JS: client` | LOCAL | ✅ PASS | status 200, 178928 bytes |
| 6 | `Asset JS: main.tsx?t=1798036964104` | LOCAL | ✅ PASS | status 200, 3112 bytes |
| 7 | `HTML root div` | PRODUCCIÓN | ✅ PASS | presente |
| 8 | `SPA shell (index.html)` | PRODUCCIÓN | ✅ PASS | status 200 |
| 9 | `Scripts referenciados` | PRODUCCIÓN | ✅ PASS | 1 script(s) |
| 10 | `CSS referenciado` | PRODUCCIÓN | ✅ PASS | 1 css(s) |
| 11 | `Asset JS: index-ro0IlpGb.js` | PRODUCCIÓN | ✅ PASS | status 200, 0 bytes |

## Observaciones

- Como SPA, todas las rutas comparten el mismo `index.html`. El routing se resuelve en el cliente mediante React Router.
- Los assets estáticos (JS/CSS) deben estar accesibles para que la app funcione tras la carga inicial.
- En producción (Vercel), el `vercel.json` debe incluir el *rewrite* de SPA para que rutas como `/mercado/AAPL` no devuelvan 404.

## Veredicto

✅ **Consistencia válida en ambos entornos.**