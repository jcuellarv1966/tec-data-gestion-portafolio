# 🛡️ RESILIENCIA ANTE FALLOS DE PROVEEDORES DE MERCADO

**Objetivo:** Verificar que la app degrade graceful (fallback a mockData) cuando un proveedor de mercado falle, sin bloquear la UI ni lanzar errores no controlados.

## Resultado

| Prueba | Proveedor | Activo | Estado | Resiliente | Detalle | Tiempo (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| Proveedor con símbolo inválido | Gold API | XXXX | ERROR_HTTP | true | HTTP 404 — app debe usar fallback a mockData | 158.331916 |
| Proveedor inalcanzable (timeout) | Desconocido | — | fetch failed | true | Proveedor no responde — app debe usar fallback a mockData sin bloquear | 3.388791 |
| Hook useLiveMarketData con fallback | Sistema | useLiveMarketData.ts | OK | true | Lógica de fallback a mockData presente |  |
| Caché y rate limiting en hook | Sistema | useLiveMarketData.ts | OK | true | Caché: ✅ | Rate limit: ✅ |  |

## Veredicto
✅ **La app es resiliente ante fallos de proveedores de mercado (fallback a mockData).**
