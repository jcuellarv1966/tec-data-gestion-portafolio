# TEC DATA — Runbook de Despliegue y Operaciones

## 1. Visión General

Este documento describe el procedimiento de despliegue y operaciones de la aplicación TEC DATA en entornos de producción.

## 2. Arquitectura de Despliegue

### 2.1 Plataforma
- **Proveedor:** Vercel
- **URL de producción:** `https://tec-data-gestion-portafolio-r1ym.vercel.app/`
- **Root Directory:** `app/`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### 2.2 Arquitectura de la Aplicación
- **Frontend:** React 19 + React Router 6 + Vite 7 + Tailwind CSS 4
- **Backend:** Supabase (PostgreSQL + Auth + Realtime + Edge Functions)
- **Datos de mercado:** Gold API, Binance WS, TradingView, Finnhub, Twelve Data, Alpha Vantage, Nasdaq (con caché compartida en Supabase)
- **Enrutamiento:** SPA con React Router (rewrite en Vercel para rutas profundas)

---

## 3. Variables de Entorno Requeridas

### 3.1 Variables Obligatorias (Producción)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase | `https://xxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Clave anónima de Supabase | `sb_publishable_...` |
| `VITE_FINNHUB_API_KEY` | Clave de API de Finnhub (acciones/índices) | `***REDACTED*** (configurar en Vercel)` |

### 3.2 Variables Opcionales

| Variable | Descripción |
|----------|-------------|
| `VITE_TWELVE_DATA_API_KEY` | Clave de Twelve Data (requiere licencia comercial) |
| `VITE_ALPHA_VANTAGE_API_KEY` | Clave de Alpha Vantage (interfaz de estado de fuentes) |
| `ALPHA_VANTAGE_API_KEY` | Clave de Alpha Vantage **solo servidor** (`/api/alpha-history`) — Secret en Preview |
| `FINNHUB_API_KEY` | Clave Finnhub **solo servidor** (alias de `VITE_FINNHUB_API_KEY`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Escritura de la caché compartida `market_history_cache` y persistencia en `quotes`; **nunca** con prefijo `VITE_` |
| `MARKET_UPDATE_SECRET` | Secreto para endpoint de actualización de mercado (cron) |
| `MARKET_WEBHOOK_SECRET` | Secreto para webhooks de proveedores de mercado |

**Importante:** Ninguna de estas variables debe versionarse en Git. Configúralas en la consola de Vercel (Settings → Environment Variables). Las claves con prefijo `VITE_` se embeben en el bundle del navegador; las claves de servidor deben ir sin prefijo y como **Secret**.

### 3.4 Configuración de Variables en Vercel (Producción)

Para configurar las variables de entorno en Vercel:

1. Inicia sesión en [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecciona el proyecto `tec-data-gestion-portafolio`
3. Ve a **Settings → Environment Variables**
4. Agrega cada variable con su valor de producción:
   - `VITE_SUPABASE_URL` — URL del proyecto Supabase
   - `VITE_SUPABASE_ANON_KEY` — Clave anónima de Supabase
   - `VITE_FINNHUB_API_KEY` — Clave de API de Finnhub (acciones/índices)
   - `VITE_TWELVE_DATA_API_KEY` — Clave de Twelve Data (requiere licencia comercial)
   - `VITE_ALPHA_VANTAGE_API_KEY` — Clave de Alpha Vantage (cliente)
   - `ALPHA_VANTAGE_API_KEY` — Clave de Alpha Vantage (servidor, Secret)
   - `SUPABASE_SERVICE_ROLE_KEY` — Escritura de caché compartida (servidor, Secret)
   - `MARKET_UPDATE_SECRET` — Secreto para endpoint de actualización de mercado (cron)
   - `MARKET_WEBHOOK_SECRET` — Secreto para webhooks de proveedores de mercado
5. Después de agregar cada variable, haz un **Redeploy** para aplicar los cambios

### 3.5 Caché compartida de históricos y réplica a Preview (S8_EXT3)

1. Ejecutar `tools/010_market_history_cache.sql` en el SQL Editor de Supabase (crea `market_history_cache` con RLS SELECT público; sin política INSERT para anon).
2. Configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel (Production y Preview) y redesplegar.
3. Para replicar variables de `app/.env` a Preview:
   ```bash
   cd app
   npx vercel@latest env set --file .env --environment preview --force
   ```
4. Verificación: `GET /api/alpha-history/USO?range=1M` → `200`, `GET /api/finnhub-history/AAPL?range=1M` → `503` si el plan no incluye `/stock/candle`, `GET /api/quote/AAPL` → `200 Finnhub`.

> ⚠️ **Advertencia de seguridad:** Nunca subas un archivo `.env` con valores reales al repositorio. El archivo `app/.env` está en `.gitignore` y solo debe usarse localmente.

---

## 4. Procedimiento de Despliegue

### 4.1 Despliegue Automático (Recomendado)

Vercel está configurado para desplegar automáticamente cada vez que se hace `push` a la rama `main` del repositorio GitHub:

1. Sube los cambios a GitHub: `git push origin main`
2. Vercel detecta el cambio e inicia un nuevo despliegue
3. Monitorea el despliegue en la pestaña **Deployments** de Vercel
4. Una vez completado (estado: `Ready`), la aplicación está disponible en producción

### 4.2 Despliegue Manual (CLI de Vercel)

Si necesitas desplegar manualmente desde tu máquina local:

```bash
# 1. Instalar la CLI de Vercel (si no está instalada)
npm install -g vercel

# 2. Iniciar sesión
vercel login

# 3. Vincular el proyecto (primera vez solo)
vercel link

# 4. Desplegar a producción
vercel --prod
```

### 4.3 Verificación Post-Despliegue

Después de cada despliegue, verifica:

1. ✅ La aplicación carga correctamente en `https://tec-data-gestion-portafolio-r1ym.vercel.app/`
2. ✅ Todas las rutas principales responden HTTP 200
3. ✅ Las variables de entorno están configuradas en Vercel
4. ✅ Las pruebas de smoke pasan (login, mercado, detalle de activo)

---

## 5. Monitoreo y Mantenimiento

### 5.1 Cron Jobs Configurados

| Endpoint | Frecuencia | Propósito |
|----------|------------|-----------|
| `/api/market-update` | Diario 06:00 UTC (`0 6 * * *`, `app/vercel.json`) | Actualización programada de precios de mercado |

### 5.2 Webhooks Configurados

| Endpoint | Proveedor | Propósito |
|----------|-----------|-----------|
| `/api/market-webhook` | Varios (Gold API, Binance, Finnhub) | Recepción de notificaciones push de precios |

### 5.3 Logs y Auditoría

- Los logs de aplicación están disponibles en la consola de Vercel
- Los eventos de auditoría se registran en la tabla `audit_log` de Supabase
- Las acciones de usuarios se registran automáticamente mediante triggers de base de datos

---

## 6. Procedimiento de Emergencia (Rollback)

En caso de incidente crítico en producción:

### 5.1 Revertir Despliegue en Vercel

1. Ve a **Vercel Dashboard → Deployments**
2. Selecciona el despliegue anterior estable
3. Haz clic en **Promote to Production**
4. Verifica que la aplicación funcione correctamente

### 5.2 Contactos de Emergencia

- **Administrador del sistema:** Contactar al equipo de TI
- **Soporte de Vercel:** Consola de Vercel → Support
- **Soporte de Supabase:** Consola de Supabase → Support

---

## 6. Checklist Pre-Despliegue

Antes de cada despliegue a producción, verifica:

- [ ] Todos los tests pasan (`npm run test`)
- [ ] El build compila sin errores (`npm run build`)
- [ ] Las variables de entorno están configuradas en Vercel
- [ ] Las rutas críticas responden HTTP 200
- [ ] No hay credenciales expuestas en el código
- [ ] Las políticas RLS de Supabase están activas

---

**Última actualización:** 22 de diciembre de 2026  
**Versión:** 1.0.0
