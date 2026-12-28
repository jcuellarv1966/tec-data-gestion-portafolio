# Tec Data - SPA de Gestión Integral de Activos Financieros

## Descripción

SPA (Single Page Application) responsive, elegante y minimalista para la gestión integral de activos financieros de Tec Data. Construida con React 19, Vite, Tailwind CSS 4, Lucide React y Supabase.

**Producción (Vercel):** https://tec-data-gestion-portafolio-r1ym.vercel.app/

## Stack Tecnológico

| Tecnología | Versión (package.json) | Rol |
|------------|------------------------|-----|
| React | ^19.3.1 | Interfaz declarativa y componentes |
| Vite | ^7.0.0 | Servidor de desarrollo y build |
| Tailwind CSS | ^4.0.0 | Sistema de estilos utility-first |
| @tailwindcss/vite | ^4.0.0 | Integración Tailwind con Vite |
| Lucide React | ^1.94.0 | Iconos SVG tree-shakeable y accesibles |
| React Router DOM | ^6.30.0 | Navegación entre pantallas |
| Supabase JS | ^2.49.0 | Cliente de Auth, DB y Realtime |

## Estructura del Proyecto

```
app/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── data/
│   │   ├── mockData.js
│   │   └── mockData.d.ts
│   └── components/
│       ├── layout/
│       │   ├── Header.tsx
│       │   ├── Navbar.tsx
│       │   └── Sidebar.tsx
│       └── pages/
│           ├── Alertas.tsx
│           ├── Auditoria.tsx
│           ├── AvisoRiesgo.tsx
│           ├── BusquedaGlobal.tsx
│           ├── Carteras.tsx
│           ├── Clientes.tsx
│           ├── ClientesMóvil.tsx
│           ├── CRMLeads.tsx
│           ├── Dashboard.tsx
│           ├── DetalleActivo.tsx
│           ├── DetalleCartera.tsx
│           ├── EstadoFuentes.tsx
│           ├── Login.tsx
│           ├── Mercado.tsx
│           ├── ModoOscuro.tsx
│           ├── NuevaAlerta.tsx
│           ├── NuevoCliente.tsx
│           ├── NuevoMovimiento.tsx
│           ├── PanelMóvil.tsx
│           ├── Preferencias.tsx
│           ├── Publicaciones.tsx
│           ├── RecuperarContrasena.tsx
│           ├── Reportes.tsx
│           ├── VerificacionDosPasos.tsx
│           ├── VistaPreviaReporte.tsx
│           └── index.ts
├── package.json
├── tailwind.config.js
├── vite.config.ts
├── vercel.json
├── tsconfig.json
└── tsconfig.node.json
```

## Instalación y Ejecución

### Prerrequisitos
- Node.js 20.19+ o 22.12+
- npm o yarn

### Instalación

```bash
cd app
npm install
```

### Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

### Build para producción

```bash
npm run build
```

Los archivos se generan en `dist/`.

### Previsualizar build de producción

```bash
npm run preview
```

### Ejecutar pruebas

```bash
npm test
```

### Lint

```bash
npm run lint
```

## Variables de Entorno

Crear un archivo `.env` en la raíz del frontend:

```bash
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
VITE_TWELVE_DATA_API_KEY=tu_api_key_de_twelve_data
```

> **Nota:** Nunca versionar el archivo `.env`. Usar `.env.example` como plantilla.

## Sistema de Diseño

### Paleta de Colores
- **Azul petróleo (#064e73)**: Navegación, botones principales
- **Dorado (#d4a017)**: Acentos
- **Teal (#0e9f8e)**: Acciones positivas
- **Verde (#10b981)**: Variaciones al alza, éxito
- **Rojo (#f43f5e)**: Variaciones a la baja, peligro
- **Ámbar (#f59e0b)**: Advertencias

### Tipografía
- Sans-serif: Helvetica/Inter
- Monospace: Para cifras monetarias
- Jerarquía: 20px/16px/14px/12px/11px

### Componentes Principales
- **Card**: Tarjetas con borde slate-200 y radio 12px
- **Botón primario**: bg-blue-600, texto blanco
- **Botón secundario**: bg-white, borde slate-200
- **Input**: bg-slate-100, borde slate-200, foco azul
- **Badge/Píldora**: rounded-full, texto xs
- **Tabla**: Filas zebra (slate-50 / blanco)

## Mapa de Pantallas

| Pantalla | Ruta | Descripción |
|----------|------|-------------|
| Acceso | /login | Inicio de sesión |
| Verificación 2FA | /login/verify | Autenticación de dos factores |
| Panel principal | /panel | Visión ejecutiva del mercado |
| Mercado | /mercado | Cotizaciones con filtros |
| Detalle de activo | /mercado/:symbol | Gráfico y detalles de un activo |
| Clientes | /clientes | Gestión de clientes |
| Nuevo cliente | /clientes/nuevo | Alta con KYC |
| Carteras | /carteras | Gestión de carteras |
| Detalle de cartera | /carteras/:id | Detalle de una cartera |
| Nuevo movimiento | /carteras/:id/movimientos/nuevo | Registrar transacción |
| Reportes | /reportes | Generar reportes PDF/CSV |
| Alertas | /alertas | Reglas de alerta |
| Nueva alerta | /alertas/nueva | Crear regla |
| Búsqueda global | /busqueda | Buscar clientes, activos, movimientos |
| Estado de fuentes | /fuentes | Estado de proveedores de datos |
| Recuperar contraseña | /login/recuperar | Restablecer acceso |
| Nueva regla de alerta | /alertas/nueva | Crear regla |
| Vista previa de reporte | /reportes/:id/preview | Vista previa de reporte |
| CRM de leads | /leads | Gestión de clientes potenciales |
| Publicaciones | /publicaciones | Programar publicaciones Meta |
| Modo oscuro | /ajustes/tema | Tema oscuro |
| Aviso de riesgo | /aviso-riesgo | Información legal |

## Reglas de Negocio Implementadas

1. **Datos primero**: Definir esquema antes de escribir herramientas
2. **Freno de mano**: No crear scripts sin Checkpoint E aprobado
3. **No adivinar**: Preguntar ante ambigüedad de negocio
4. **Determinismo**: Misma entrada, misma salida
5. **Transparencia de origen**: Todo dato externo lleva proveedor, fetched_at, status e is_simulated
6. **Fallar cerrado**: Sin credenciales o sin licencia comercial, detener y reportar
7. **Atomicidad**: Una herramienta = una responsabilidad
8. **Idempotencia**: Repetir misma herramienta con misma entrada produce mismo resultado
9. **Memoria viva**: Cada error y parche se registra en findings.md
10. **SOP antes que código**: Si la lógica cambia, editar SOPs primero

## Invariantes Arquitectónicas

| ID | Invariante |
|----|------------|
| I-01 | Toda tabla de Supabase tiene RLS habilitado |
| I-02 | service_role solo en Edge Functions, nunca en cliente |
| I-03 | Ningún secreto se versiona ni se envía al navegador |
| I-04 | Importes monetarios usan Decimal/centavos, no float |
| I-05 | Timestamps UTC ISO-8601; formato es-ES solo en presentación |
| I-06 | Todo dato de mercado trae procedencia y estado |
| I-07 | Serie determinista es fallback explícito, no verdad contable |
| I-08 | Cambios de esquema/reglas requieren Nivel Rojo |
| I-09 | Ninguna herramienta escribe fuera de .tmp/ sin autorización |
| I-10 | Toda herramienta emite ToolRunResult y código de salida |
| I-11 | Sin licencia comercial vigente no hay datos en vivo para clientes |
| I-12 | Catálogo de 14 activos es semilla, no autoridad de producción |

## Proveedores de mercado y endpoints de históricos (S8_EXT3 · 27/12/2026)

| Ruta | Fuente | Caché / resiliencia |
|------|--------|---------------------|
| `/api/quote/:symbol` | Finnhub → Twelve Data (servidor) | `s-maxage=30`, sin claves en cliente |
| `/api/finnhub-history/:symbol?range=1D\|1S\|1M\|1A\|5A` | Finnhub `/stock/candle` (nuevo) | Memoria 5 min + CDN `s-maxage=300`, breaker 403/429 → `503` |
| `/api/nasdaq-history/:symbol?range=...&assetclass=...` | Nasdaq Market Data | Caché compartida + breaker cliente 5 min ante 502/503 |
| `/api/alpha-history/:symbol?range=...` | Alpha Vantage OHLC | Caché compartida 6 h + breaker 429/503 |
| `/api/twelve-history/:symbol?interval=...&outputsize=...` | Twelve Data `time_series` | Caché compartida 6 h + breaker 429/503 |
| `/api/yahoo/:symbol` | Yahoo Finance chart | Cachea solo respuestas OK |
| `/api/prices` | Agregador (Gold/Binance/TradingView/Finnhub) | `s-maxage=30` |

- **Orden de fuentes históricas** (`useHistoricalData.ts`): Finnhub → Nasdaq → Yahoo → Alpha Vantage → Twelve Data (BTC/XAU usan Binance primero). Circuit breakers de 5 min por proveedor y enfriamiento `histFailAt` de 60 s.
- **Caché compartida** (`app/src/lib/historyCacheServer.ts` + `tools/010_market_history_cache.sql`): tabla Supabase `market_history_cache` con TTL 6 h; lectura pública bajo RLS y escritura **solo** con `SUPABASE_SERVICE_ROLE_KEY` (nunca con prefijo `VITE_`). Si la tabla o la clave faltan, degrada silenciosamente.
- **Catálogo y filtros**: Supabase `assets` aporta activos adicionales (`ANT` Anthropic, `SHOP` Shopify) además de los 14 semilla; «Acciones» usa un filtro dinámico y `conCustoms()` conserva esos activos en cache hits.

## Pruebas

```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar en modo observador
npm run test -- --watch
```

## Despliegue

El despliegue a producción requiere autorización explícita (Nivel Rojo) y debe incluir:
1. Licencias comerciales de datos vigentes
2. Pentest sin hallazgos de severidad alta
3. Prueba de carga de 500 usuarios superada
4. UAT aprobada por al menos tres gestores y un administrador
5. Respaldos, monitoreo y plan de rollback operativos

---

**Fecha de creación**: 19 de diciembre de 2026  
**Última actualización**: 27 de diciembre de 2026 (S8_EXT3: Finnhub candles, breakers, caché compartida y filtro dinámico de acciones)  
**Versión**: v1.1.0  
**Autor**: Piloto del Sistema - Tec Data