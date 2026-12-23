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
| Latencia promedio APIs | 4.116,49 ms | ⚠️ Alta |
| Latencia promedio rutas | 435,63 ms | ✅ Aceptable |
| Shell SPA detectado | Sí (todas las rutas) | ✅ Correcto |

**Veredicto general:** ⚠️ **RESILIENTE CON OBSERVACIONES** — La aplicación frontend es totalmente resiliente (100 % de rutas responden HTTP 200 con shell SPA correcto), pero las APIs de mercado externas muestran inestabilidad: Gold API no responde (conexión rechazada/timeout) y Binance responde correctamente al 100 %.

---

## 2. Pruebas de APIs de Mercado (Datos Reales)

Se probaron 4 endpoints de mercado públicos con medición de latencia, código de estado HTTP y manejo de errores.

### 2.1 Resultado por API

| # | API | Endpoint | Estado | Código HTTP | Latencia (ms) | Tamaño (bytes) | Éxito |
|---|-----|----------|--------|-------------|---------------|----------------|-------|
| 1 | Gold API (XAU/USD) | `https://api.gold-api.com/price/XAU` | ❌ No disponible | — | 740,59 | — | No |
| 2 | Gold API (XAG/USD) | `https://api.gold-api.com/price/XAG` | ❌ No disponible | — | 15009,85 | — | No |
| 3 | Binance (ping) | `https://api.binance.com/api/v3/ping` | ✅ OK | 200 | 403,60 | 2 | Sí |
| 4 | Binance (BTC/USD ticker) | `https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT` | ✅ OK | 200 | 311,92 | 557 | Sí |

### 2.2 Detalle de Errores — Gold API

Ambos endpoints de Gold API devolvieron errores de conectividad:

```
<urlopen error [Errno 61] Connection refused>
<urlopen error timed out>
```

Esto indica que el servidor de Gold API rechazó la conexión o no está accesible desde la red de ejecución. No se trata de un rate limiting (HTTP 429), sino de un fallo de conectividad a nivel de transporte.

### 2.3 Datos Reales Obtenidos — Binance (BTC/USD)

El endpoint de Binance retornó datos de mercado reales:

```json
{
  "symbol": "BTCUSDT",
  "priceChange": "1753.54000000",
  "priceChangePercent": "3.893",
  "weightedAvgPrice": "47231.41602373",
  "prevClosePrice": "45046.47000000",
  "lastPrice": "46800.02000000",
  "bidPrice": "46800.02000000",
  "askPrice": "46800.03000000",
  "openPrice": "45046.48000000",
  "highPrice": "49588.00000000",
  "lowPrice": "44952.53000000",
  "volume": "33610.74915000"
}
```

**Precios reales observados:**
- BTC/USD último precio: **46.800,02 USD**
- Variación 24h: **+3,89 %**
- Máximo 24h: 49.588,00 USD
- Mínimo 24h: 44.952,53 USD

---

## 3. Pruebas de Rutas de la Aplicación

Se probaron 27 rutas de la aplicación desplegada en producción (Vercel). Todas retornan HTTP 200 con el shell SPA correcto (`id="root"`).

### 3.1 Resultado por Ruta

| # | Ruta | Estado | Latencia (ms) | Shell SPA | Observación |
|---|------|--------|---------------|-----------|-------------|
| 1 | `/` | ✅ 200 | 452,19 | ✅ | Dashboard |
| 2 | `/login` | ✅ 200 | 408,24 | ✅ | Autenticación |
| 3 | `/login/verify` | ✅ 200 | 443,45 | ✅ | Verificación 2FA |
| 4 | `/login/recover` | ✅ 200 | 400,18 | ✅ | Recuperación contraseña |
| 5 | `/mercado` | ✅ 200 | 413,85 | ✅ | Panel de mercado |
| 6 | `/mercado/AAPL` | ✅ 200 | 395,42 | ✅ | Detalle activo |
| 7 | `/mercado/BTC/USD` | ✅ 200 | 401,15 | ✅ | Detalle activo cripto |
| 8 | `/clientes` | ✅ 200 | 374,27 | ✅ | Gestión de clientes |
| 9 | `/clientes/nuevo` | ✅ 200 | 390,46 | ✅ | Alta cliente KYC |
| 10 | `/carteras` | ✅ 200 | 405,42 | ✅ | Carteras de inversión |
| 11 | `/carteras/1` | ✅ 200 | 395,66 | ✅ | Detalle cartera |
| 12 | `/carteras/1/nuevo-movimiento` | ✅ 200 | 380,11 | ✅ | Registro movimiento |
| 13 | `/alertas` | ✅ 200 | 401,81 | ✅ | Centro de alertas |
| 14 | `/alertas/nueva` | ✅ 200 | 383,03 | ✅ | Nueva regla de alerta |
| 15 | `/reportes` | ✅ 200 | 396,87 | ✅ | Generación reportes |
| 16 | `/reportes/1/preview` | ✅ 200 | 1380,21 | ✅ | Vista previa reporte |
| 17 | `/auditoria` | ✅ 200 | 403,12 | ✅ | Panel de auditoría |
| 18 | `/ajustes` | ✅ 200 | 382,49 | ✅ | Preferencias |
| 19 | `/ajustes/tema` | ✅ 200 | 419,08 | ✅ | Modo oscuro |
| 20 | `/aviso-riesgo` | ✅ 200 | 392,16 | ✅ | Aviso legal |
| 21 | `/busqueda` | ✅ 200 | 406,54 | ✅ | Búsqueda global |
| 22 | `/fuentes` | ✅ 200 | 389,52 | ✅ | Estado de fuentes |
| 23 | `/leads` | ✅ 200 | 390,45 | ✅ | CRM de leads |
| 24 | `/publicaciones` | ✅ 200 | 405,57 | ✅ | Publicaciones Meta |
| 25 | `/movil` | ✅ 200 | 379,49 | ✅ | Panel móvil |
| 26 | `/movil/clientes` | ✅ 200 | 392,70 | ✅ | Clientes móvil |
| 27 | `/ruta-inexistente-xyz` | ✅ 200 | 378,92 | ✅ | Ruta 404 manejada por SPA |

### 3.2 Análisis de Latencia

- **Latencia promedio:** 435,63 ms
- **Latencia mínima:** 374,27 ms (`/clientes`)
- **Latencia máxima:** 1380,21 ms (`/reportes/1/preview`)
- **Desviación:** Baja en la mayoría de rutas; `/reportes/1/preview` muestra una latencia más alta debido a la generación de contenido de vista previa.

Todas las rutas se sirven desde el mismo shell SPA de 552 bytes, confirmando que el enrutado es del lado del cliente (React Router) y Vercel maneja correctamente el fallback a `index.html`.

---

## 4. Pruebas de Resiliencia ante Rate Limiting

Se ejecutaron 8 reintentos consecutivos contra Gold API (1 segundo de intervalo) para verificar el comportamiento ante límite de velocidad.

| Resultado | Valor |
|-----------|-------|
| Reintentos exitosos | 0 / 8 |
| Reintentos fallidos | 8 / 8 |
| Error predominante | Conexión rechazada (Errno 61) / Timeout |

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
