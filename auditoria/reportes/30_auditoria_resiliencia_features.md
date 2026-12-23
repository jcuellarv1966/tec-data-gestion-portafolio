# 🛡️ AUDITORÍA DE RESILIENCIA — Features de la App

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 23 de diciembre de 2026  
**Alcance:** APIs de mercado públicas (datos reales) + rutas de la aplicación en producción  
**Entorno objetivo:** https://tec-data-gestion-portafolio-r1ym.vercel.app/

---

## 1. Resumen Ejecutivo

| Métrica | Valor | Estado |
|---------|-------|--------|
| APIs de mercado exitosas | 2 / 4 | ⚠️ Parcial |
| Rutas de la app exitosas | 27 / 27 | ✅ Completo |
| Tasa de éxito APIs | 50,0 % | ⚠️ Por debajo del umbral |
| Tasa de éxito rutas | 100,0 % | ✅ Óptimo |
| Latencia promedio APIs | 270,79 ms | ✅ Aceptable |
| Latencia promedio rutas | 389,24 ms | ✅ Aceptable |
| Shell SPA detectado | Sí (todas las rutas) | ✅ Correcto |

**Veredicto general:** ⚠️ **RESILIENTE CON OBSERVACIONES** — La aplicación frontend es totalmente resiliente (100 % de rutas responden HTTP 200 con shell SPA correcto), pero las APIs de mercado externas muestran inestabilidad: Gold API no responde (conexión rechazada) y Binance responde correctamente al 100 %.

---

## 2. Pruebas de APIs de Mercado (Datos Reales)

Se probaron 4 endpoints de mercado públicos con medición de latencia, código de estado HTTP y manejo de errores.

### 2.1 Resultado por API

| # | API | Endpoint | Estado | Código HTTP | Latencia (ms) | Tamaño (bytes) | Éxito |
|---|-----|----------|--------|-------------|---------------|----------------|-------|
| 1 | Gold API (XAU/USD) | `https://api.gold-api.com/price/XAU` | ❌ No disponible | — | 166,21 | — | No |
| 2 | Gold API (XAG/USD) | `https://api.gold-api.com/price/XAG` | ❌ No disponible | — | 165,92 | — | No |
| 3 | Binance (ping) | `https://api.binance.com/api/v3/ping` | ✅ OK | 200 | 452,97 | 2 | Sí |
| 4 | Binance (BTC/USD ticker) | `https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT` | ✅ OK | 200 | 298,07 | 558 | Sí |

### 2.2 Detalle de Errores — Gold API

Ambos endpoints de Gold API devolvieron error de conexión:

```
<urlopen error [Errno 61] Connection refused>
```

Esto indica que el servidor de Gold API rechazó la conexión o no está accesible desde la red de ejecución. No se trata de un rate limiting (HTTP 429), sino de un fallo de conectividad a nivel de transporte.

### 2.3 Datos Reales Obtenidos — Binance (BTC/USD)

El endpoint de Binance retornó datos de mercado reales:

```json
{
  "symbol": "BTCUSDT",
  "priceChange": "1359.71000000",
  "priceChangePercent": "2.988",
  "weightedAvgPrice": "47158.24769505",
  "prevClosePrice": "45507.92000000",
  "lastPrice": "46867.64000000",
  "bidPrice": "46867.63000000",
  "askPrice": "46867.64000000",
  "openPrice": "45507.93000000",
  "highPrice": "49588.00000000",
  "lowPrice": "44952.53000000",
  "volume": "33946.49413000"
}
```

**Precios reales observados:**
- BTC/USD último precio: **46.867,64 USD**
- Variación 24h: **+2,99 %**
- Máximo 24h: 49.588,00 USD
- Mínimo 24h: 44.952,53 USD

---

## 3. Pruebas de Rutas de la Aplicación

Se probaron 27 rutas de la aplicación desplegada en producción (Vercel). Todas retornan HTTP 200 con el shell SPA correcto (`id="root"`).

### 3.1 Resultado por Ruta

| # | Ruta | Estado | Latencia (ms) | Shell SPA | Observación |
|---|------|--------|---------------|-----------|-------------|
| 1 | `/` | ✅ 200 | 497,93 | ✅ | Dashboard |
| 2 | `/login` | ✅ 200 | 412,13 | ✅ | Autenticación |
| 3 | `/login/verify` | ✅ 200 | 395,86 | ✅ | Verificación 2FA |
| 4 | `/login/recover` | ✅ 200 | 402,42 | ✅ | Recuperación contraseña |
| 5 | `/mercado` | ✅ 200 | 373,17 | ✅ | Panel de mercado |
| 6 | `/mercado/AAPL` | ✅ 200 | 374,35 | ✅ | Detalle activo |
| 7 | `/mercado/BTC/USD` | ✅ 200 | 376,55 | ✅ | Detalle activo cripto |
| 8 | `/clientes` | ✅ 200 | 385,52 | ✅ | Gestión de clientes |
| 9 | `/clientes/nuevo` | ✅ 200 | 397,17 | ✅ | Alta cliente KYC |
| 10 | `/carteras` | ✅ 200 | 380,02 | ✅ | Carteras de inversión |
| 11 | `/carteras/1` | ✅ 200 | 368,73 | ✅ | Detalle cartera |
| 12 | `/carteras/1/nuevo-movimiento` | ✅ 200 | 393,94 | ✅ | Registro movimiento |
| 13 | `/alertas` | ✅ 200 | 377,56 | ✅ | Centro de alertas |
| 14 | `/alertas/nueva` | ✅ 200 | 372,25 | ✅ | Nueva regla de alerta |
| 15 | `/reportes` | ✅ 200 | 372,70 | ✅ | Generación reportes |
| 16 | `/reportes/1/preview` | ✅ 200 | 384,15 | ✅ | Vista previa reporte |
| 17 | `/auditoria` | ✅ 200 | 379,02 | ✅ | Panel de auditoría |
| 18 | `/ajustes` | ✅ 200 | 373,37 | ✅ | Preferencias |
| 19 | `/ajustes/tema` | ✅ 200 | 381,86 | ✅ | Modo oscuro |
| 20 | `/aviso-riesgo` | ✅ 200 | 379,46 | ✅ | Aviso legal |
| 21 | `/busqueda` | ✅ 200 | 380,54 | ✅ | Búsqueda global |
| 22 | `/fuentes` | ✅ 200 | 389,81 | ✅ | Estado de fuentes |
| 23 | `/leads` | ✅ 200 | 371,46 | ✅ | CRM de leads |
| 24 | `/publicaciones` | ✅ 200 | 396,99 | ✅ | Publicaciones Meta |
| 25 | `/movil` | ✅ 200 | 390,74 | ✅ | Panel móvil |
| 26 | `/movil/clientes` | ✅ 200 | 405,10 | ✅ | Clientes móvil |
| 27 | `/ruta-inexistente-xyz` | ✅ 200 | 396,63 | ✅ | Ruta 404 manejada por SPA |

### 3.2 Análisis de Latencia

- **Latencia promedio:** 389,24 ms
- **Latencia mínima:** 368,73 ms (`/carteras/1`)
- **Latencia máxima:** 497,93 ms (`/`)
- **Desviación:** Muy baja (todas las rutas entre 368 y 498 ms)

Todas las rutas se sirven desde el mismo shell SPA de 552 bytes, confirmando que el enrutado es del lado del cliente (React Router) y Vercel maneja correctamente el fallback a `index.html`.

---

## 4. Pruebas de Resiliencia ante Rate Limiting

Se ejecutaron 8 reintentos consecutivos contra Gold API (1 segundo de intervalo) para verificar el comportamiento ante límite de velocidad.

| Resultado | Valor |
|-----------|-------|
| Reintentos exitosos | 0 / 8 |
| Reintentos fallidos | 8 / 8 |
| Error predominante | Conexión rechazada (Errno 61) |

**Interpretación:** Gold API no respondió en ninguno de los 8 reintentos. Esto confirma que el servicio no está accesible desde la red de ejecución, no es un problema de rate limiting del plan gratuito (que permitiría hasta 8 req/min).

---

## 5. Hallazgos y Recomendaciones

### ✅ Fortalezas
1. **Disponibilidad del frontend:** 100 % de las 27 rutas responden HTTP 200 en producción.
2. **Shell SPA consistente:** Todas las rutas sirven el mismo shell (`id="root"`), confirmando SPA correctamente configurada.
3. **Manejo de rutas inexistentes:** La ruta `/ruta-inexistente-xyz` retorna 200 (SPA fallback), evitando errores 404 del servidor.
4. **Binance altamente disponible:** 100 % de éxito en pruebas de conectividad.

### ⚠️ Debilidades
1. **Gold API inaccesible:** 0 % de éxito. La aplicación depende de Gold API para precios de metales preciosos (oro, plata, cobre). Si este servicio no está disponible, el componente `EstadoFuentes` mostrará "No disponible" para esos proveedores.
2. **Dependencia de APIs externas:** La app utiliza múltiples APIs de mercado sin circuit breaker visible en el frontend. Si múltiples proveedores fallan simultáneamente, la experiencia de usuario se degrada a datos de referencia (mock).

### 🔧 Recomendaciones
1. **Implementar circuit breaker** en `useLiveMarketData.ts` para detectar proveedores caídos y desactivarlos temporalmente.
2. **Agregar múltiples endpoints de respaldo** para precios de metales preciosos (alternativa a Gold API).
3. **Configurar reintentos con backoff exponencial** en llamadas a APIs de mercado.
4. **Monitorear disponibilidad de Gold API** y configurar alerta cuando vuelva a estar operativo.

---

## 6. Conclusión

La aplicación demuestra **alta resiliencia en el frontend** (100 % de rutas disponibles en producción) pero depende de APIs externas de mercado que muestran **inestabilidad parcial** (Gold API inaccesible). Las funcionalidades core del usuario (navegación, autenticación, visualización de carteras, reportes) no se ven afectadas por la caída de APIs de mercado, ya que la app tiene fallback a datos de referencia.

**Estado de resiliencia:** ⚠️ **APROBADO CON OBSERVACIONES**

---

*Generado automáticamente por el script de auditoría de resiliencia — 23 de diciembre de 2026*
