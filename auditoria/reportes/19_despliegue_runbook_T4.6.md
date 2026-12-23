# 🚀 T4.6 — Documentación de Despliegue y Runbook de Operaciones

**Sprint:** S4 · H4 · Producto  
**Tarea:** T4.6 · Documentación de despliegue y runbook de operaciones  
**Estado:** ✅ COMPLETADO  
**Fecha:** 23 de diciembre de 2026  
**Responsable:** DevOps  
**URL de producción:** https://tec-data-gestion-portafolio-r1ym.vercel.app/

---

## 1. Resumen Ejecutivo

Se verificó y actualizó la documentación de despliegue y runbook de operaciones de la aplicación Tec Data. El `RunbookDespliegue.md` existente cubre todos los aspectos críticos: arquitectura de despliegue en Vercel, variables de entorno, procedimiento de despliegue (automático y manual), verificación post-despliegue, monitoreo, mantenimiento y procedimiento de emergencia (rollback).

**Resultado global:** ✅ **COMPLETADO**  
**Archivo principal:** `app/src/components/pages/RunbookDespliegue.md`  
**Archivo de configuración:** `app/vercel.json`  
**Archivo de variables de entorno:** `app/.env.example`

---

## 2. Documentación de Despliegue

### 2.1 Plataforma de Despliegue

| Elemento | Valor |
|----------|-------|
| Proveedor | Vercel |
| URL de producción | `https://tec-data-gestion-portafolio-r1ym.vercel.app/` |
| Root Directory | `app/` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Framework | Vite |
| Despliegue automático | Sí (push a `main`) |

### 2.2 Configuración de Build (`app/vercel.json`)

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "crons": [
    {
      "path": "/api/market-update",
      "schedule": "0 */15 * * *"
    }
  ]
}
```

**Aspectos destacados:**
- **SPA rewrite:** Todas las rutas redirigen a `index.html` (evita 404 en rutas profundas como `/mercado/BTC/USD`)
- **Cron job:** `/api/market-update` se ejecuta cada 15 minutos para actualizar precios de mercado
- **Build optimizado:** Vite con esbuild minificación y code splitting (ver T4.1)

---

## 3. Variables de Entorno

### 3.1 Variables Obligatorias (Producción)

| Variable | Descripción | Configurar en Vercel |
|----------|-------------|---------------------|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase | ✅ Obligatorio |
| `VITE_SUPABASE_ANON_KEY` | Clave anónima de Supabase | ✅ Obligatorio |
| `VITE_FINNHUB_API_KEY` | Clave de API de Finnhub (acciones/índices) | ✅ Obligatorio |
| `VITE_TWELVE_DATA_API_KEY` | Clave de Twelve Data (requiere licencia comercial) | ⚠ Opcional (modo simulación sin ella) |
| `VITE_ALPHA_VANTAGE_API_KEY` | Clave de Alpha Vantage | ⚠ Opcional |
| `MARKET_UPDATE_SECRET` | Secreto para endpoint de actualización de mercado (cron) | ✅ Obligatorio (Nivel Rojo) |
| `MARKET_WEBHOOK_SECRET` | Secreto para webhooks de proveedores de mercado | ✅ Obligatorio (Nivel Rojo) |

### 3.2 Configuración en Vercel

Para configurar las variables en Vercel:

1. Inicia sesión en [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecciona el proyecto `tec-data-gestion-portafolio`
3. Ve a **Settings → Environment Variables**
4. Agrega cada variable con su valor de producción
5. Después de agregar cada variable, haz un **Redeploy**

> ⚠️ **Advertencia de seguridad:** Nunca subas un archivo `.env` con valores reales al repositorio. El archivo `app/.env` está en `.gitignore` y solo debe usarse localmente.

---

## 4. Procedimiento de Despliegue

### 4.1 Despliegue Automático (Recomendado)

Vercel está configurado para desplegar automáticamente cada vez que se hace `push` a la rama `main`:

1. Sube los cambios a GitHub: `git push origin main`
2. Vercel detecta el cambio e inicia un nuevo despliegue
3. Monitorea el despliegue en la pestaña **Deployments** de Vercel
4. Una vez completado (estado: `Ready`), la aplicación está disponible en producción

### 4.2 Despliegue Manual (CLI de Vercel)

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
| `/api/market-update` | Cada 15 minutos | Actualización de precios de mercado |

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

### 6.1 Revertir Despliegue en Vercel

1. Ve a **Vercel Dashboard → Deployments**
2. Selecciona el despliegue anterior estable
3. Haz clic en **Promote to Production**
4. Verifica que la aplicación funcione correctamente

### 6.2 Contactos de Emergencia

- **Administrador del sistema:** Contactar al equipo de TI
- **Soporte de Vercel:** Consola de Vercel → Support
- **Soporte de Supabase:** Consola de Supabase → Support

---

## 7. Checklist Pre-Despliegue

Antes de cada despliegue a producción, verifica:

- [ ] Todos los tests pasan (`npm run test`)
- [ ] El build compila sin errores (`npm run build`)
- [ ] Las variables de entorno están configuradas en Vercel
- [ ] Las rutas críticas responden HTTP 200
- [ ] No hay credenciales expuestas en el código (ver T4.5)
- [ ] Las políticas RLS de Supabase están activas

---

## 8. Archivos Relacionados

| Archivo | Propósito |
|---------|-----------|
| `app/vercel.json` | Configuración de despliegue en Vercel (build, rewrites, crons) |
| `app/.env.example` | Plantilla de variables de entorno (sin valores) |
| `app/src/components/pages/RunbookDespliegue.md` | Runbook completo de despliegue y operaciones |
| `app/src/components/pages/ManualUsuario.md` | Manual de usuario final (ver T4.3) |
| `auditoria/reportes/` | Reportes de auditoría y pruebas |

---

## 9. Verificación de Estado

| Elemento | Estado | Evidencia |
|----------|--------|-----------|
| Build de producción | ✅ Verde | `npm run build` exitoso |
| Despliegue en Vercel | ✅ Activo | `https://tec-data-gestion-portafolio-r1ym.vercel.app/` |
| Rutas verificadas | ✅ 27/27 HTTP 200 | `auditoria/reportes/02_disponibilidad_resiliencia.md` |
| Stress test | ✅ 100 % éxito | `auditoria/reportes/04_stress_carga.md` |
| Variables de entorno documentadas | ✅ | `RunbookDespliegue.md` §3 |
| Procedimiento de rollback | ✅ | `RunbookDespliegue.md` §6 |
| Checklist pre-despliegue | ✅ | `RunbookDespliegue.md` §7 |

---

## 10. Archivos Modificados

- `app/src/components/pages/RunbookDespliegue.md` — Sección 3.4 agregada con instrucciones de configuración de variables en Vercel
- `auditoria/reportes/19_despliegue_runbook_T4.6.md` — Este reporte

---

**Veredicto:** ✅ **T4.6 COMPLETADO** — La documentación de despliegue y runbook de operaciones está completa, verificada y lista para uso en producción.
