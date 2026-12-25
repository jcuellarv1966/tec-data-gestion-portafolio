# 🗄️ CONSISTENCIA SUPABASE + FEATURES (ejecución tarde)

Fecha: 2026-12-25T15:47:35.650Z · Local: http://localhost:5173

## RLS / lectura anónima

- `GET /rest/v1/clients` con ANON_KEY (sin sesión): HTTP 200, filas devueltas: 0 (esperado 0 por RLS sin sesión).

## Tabla `clients` (lectura service role)

- Filas: 5 · Documentos únicos: 5 · Duplicados: ninguno · IDs únicos: 5
- `profile_id` nulo: 5/5
- Valores fuera de CHECK — perfiles: 0, KYC: 0, estado: 0, fechas mal formadas: 0
- Correos con acentos (generados desde el nombre): 3 (maría.gabriela.rojas@tecdata.com; andrés.solís@tecdata.com; lucía.fernández@tecdata.com)

| Cliente | Documento | Perfil | KYC | Estado | Fecha contacto |
|---|---|---|---|---|---|
| María Gabriela Rojas | 12.345.678-A | moderado | verificado | activo | 2026-12-18 |
| Andrés Solís | 23.456.789-D | moderado | rechazado | bloqueado | 2026-12-14 |
| Lucía Fernández | 45.123.789-C | agresivo | verificado | activo | 2026-12-15 |
| Elena Vargas | 67.890.123-E | conservador | verificado | activo | 2026-12-13 |
| Carlos Mendoza | 98.765.432-B | conservador | pendiente | activo | 2026-12-17 |

## Tabla `assets`

- Filas: 1 · Símbolos únicos: 1 · Categorías: accion
- Símbolos: SHOP

## Features verificadas (estático)

- Clientes lee Supabase: sí · fallback mock presente: sí
- Botón Editar: sí · Botón Eliminar: sí · update/delete en Supabase: sí · confirmación previa: sí
- NuevoCliente sin `h-screen` centrado (fix solape header): sí · con padding superior: sí
- Script seed presente: sí (`app/scripts/seed-clients.ts`)

## Disponibilidad local (localhost)

| Ruta | HTTP | ms | HTML root |
|---|---|---|---|
| / | 200 | 4 | sí |
| /mercado | 200 | 4 | sí |
| /clientes | 200 | 4 | sí |
| /clientes/nuevo | 200 | 1 | sí |
| /carteras | 200 | 1 | sí |
| /alertas | 200 | 3 | sí |
| /reportes | 200 | 2 | sí |
| /auditoria | 200 | 2 | sí |
| /ajustes | 200 | 1 | sí |
| /fuentes | 200 | 2 | sí |
| /login | 200 | 1 | sí |
| /inicio | 200 | 1 | sí |

Local OK: 12/12. Nota: el arnés de la mañana usaba `127.0.0.1:5173` y Vite sirve en `localhost` (::1), por eso allí figuró 0/17; con `localhost` responde normal.
