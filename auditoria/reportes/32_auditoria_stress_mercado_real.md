# ⚡ AUDITORÍA DE STRESS Y CARGA — Datos Reales de Mercado

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 23 de diciembre de 2026  
**Alcance:** Pruebas de carga concurrente contra APIs de mercado públicas (datos reales)  
**Configuración:** 150 peticiones totales, 25 conexiones concurrentes, timeout 15s por API

---

## 1. Resumen Ejecutivo

| Métrica | Valor | Estado |
|---------|-------|--------|
| APIs evaluadas | 3 | ✅ |
| Peticiones totales | 450 | ✅ |
| Éxitos totales | 322 | ⚠️ |
| Fallos totales | 128 | ⚠️ |
| Tasa de éxito global | 71,6 % | ⚠️ Por debajo del umbral |
| Throughput global | 112,30 RPS | ✅ Aceptable |
| Veredicto | ❌ REPROBADO | Alta tasa de fallos en Gold API |

**Veredicto general:** ❌ **REPROBADO** — Binance soporta la carga al 100 %, pero Gold API falla en el 85,3 % de las peticiones bajo carga (rate limiting del plan gratuito y fallos de conexión SSL/timeout).

---

## 2. Configuración de Prueba

| Parámetro | Valor |
|-----------|-------|
| Peticiones por API | 150 |
| Concurrencia | 25 conexiones simultáneas |
| Timeout por petición | 15 segundos |
| APIs objetivo | Gold API (XAU/USD), Binance (ping), Binance (BTC/USD ticker) |

---

## 3. Resultado por API

### 3.1 Gold API (XAU/USD) — ❌ FALLA BAJO CARGA

| Métrica | Valor |
|---------|-------|
| Peticiones totales | 150 |
| Exitosas | 22 (14,7 %) |
| Fallidas | 128 (85,3 %) |
| Tasa de éxito | 14,7 % |
| Tiempo total | 33,23 s |
| Throughput | 4,51 RPS |
| Latencia promedio | 820,91 ms |
| Latencia mínima | 639,39 ms |
| Latencia máxima | 1037,70 ms |
| p50 | 918,50 ms |
| p90 | 975,01 ms |
| p99 | 1026,98 ms |

**Errores observados:**
- `HTTP 429` — Rate limiting (plan gratuito: 8 req/min)
- `Connection refused` — Conexión rechazada por el servidor
- `SSL handshake timed out` — Tiempo de espera agotado en handshake TLS
- `timed out` — Timeout general de conexión
- `Remote end closed connection without response` — Conexión cerrada por el servidor sin respuesta

**Interpretación:** Gold API no soporta carga concurrente. El plan gratuito tiene un límite estricto de 8 solicitudes por minuto, y el servidor rechaza o cierra conexiones cuando se excede. Bajo estrés de 25 conexiones concurrentes, la mayoría de peticiones fallan.

---

### 3.2 Binance (ping) — ✅ RESISTENTE

| Métrica | Valor |
|---------|-------|
| Peticiones totales | 150 |
| Exitosas | 150 (100,0 %) |
| Fallidas | 0 (0,0 %) |
| Tasa de éxito | 100,0 % |
| Tiempo total | 2,51 s |
| Throughput | 59,66 RPS |
| Latencia promedio | 368,98 ms |
| Latencia mínima | 293,85 ms |
| Latencia máxima | 1338,27 ms |
| p50 | 348,89 ms |
| p90 | 447,19 ms |
| p99 | 513,48 ms |

**Errores observados:** Ninguno.

**Interpretación:** Binance soporta perfectamente la carga de 25 conexiones concurrentes con 100 % de éxito. La latencia es consistente (p99 < 514 ms) y no hay errores de conexión.

---

### 3.3 Binance (BTC/USD Ticker) — ✅ RESISTENTE

| Métrica | Valor |
|---------|-------|
| Peticiones totales | 150 |
| Exitosas | 150 (100,0 %) |
| Fallidas | 0 (0,0 %) |
| Tasa de éxito | 100,0 % |
| Tiempo total | 3,12 s |
| Throughput | 48,13 RPS |
| Latencia promedio | 392,37 ms |
| Latencia mínima | 299,22 ms |
| Latencia máxima | 1428,62 ms |
| p50 | 345,89 ms |
| p90 | 406,20 ms |
| p99 | 1357,35 ms |

**Errores observados:** Ninguno.

**Interpretación:** El endpoint de ticker de BTC/USD también soporta la carga al 100 %. Hay un outlier en p99 (1428,62 ms) pero no afecta la tasa de éxito.

---

## 4. Comparativa de Throughput y Latencia

| API | Éxitos | Tasa éxito | Throughput (RPS) | Latencia prom (ms) | p90 (ms) | p99 (ms) |
|-----|--------|------------|------------------|--------------------|----------|----------|
| Gold API | 22 / 150 | 14,7 % | 4,51 | 820,91 | 975,01 | 1026,98 |
| Binance (ping) | 150 / 150 | 100,0 % | 59,66 | 368,98 | 447,19 | 513,48 |
| Binance (ticker) | 150 / 150 | 100,0 % | 48,13 | 392,37 | 406,20 | 1357,35 |

---

## 5. Análisis de Fallos

### 5.1 Distribución de Fallos por API

| API | Fallos por rate limiting (429) | Fallos por conexión | Fallos por timeout | Total fallos |
|-----|-------------------------------|---------------------|--------------------|--------------|
| Gold API | Múltiples | Múltiples | Múltiples | 128 |
| Binance (ping) | 0 | 0 | 0 | 0 |
| Binance (ticker) | 0 | 0 | 0 | 0 |

### 5.2 Muestra de Errores — Gold API

```
<urlopen error _ssl.c:1112: The handshake operation timed out>
<urlopen error timed out>
<urlopen error [Errno 61] Connection refused>
Remote end closed connection without response
HTTP 429
```

---

## 6. Impacto en la Aplicación

### 6.1 Funcionalidades Afectadas

| Funcionalidad | API utilizada | Impacto bajo estrés |
|---------------|---------------|---------------------|
| Precios de oro/plata/cobre | Gold API | ❌ Alta — datos no disponibles |
| Precios de cripto | Binance | ✅ Ninguno — 100 % disponible |
| Precios de acciones/índices | Twelve Data / Finnhub | ⚠️ No probado en stress (requiere clave API) |
| Estado de fuentes | Todas | ⚠️ Gold API mostrará "No disponible" |

### 6.2 Comportamiento de la App ante Fallos de API

La aplicación implementa **fallback a datos de referencia (mock)** cuando una API falla (`useLiveMarketData.ts`):
- Si Gold API falla → se muestra el precio de mockData con proveedor "Gold API" (sin "(Live)")
- Si Binance falla → se muestra el precio de mockData
- El usuario ve una degradación suave: datos de referencia en lugar de datos en vivo

---

## 7. Hallazgos y Recomendaciones

### ✅ Fortalezas
1. **Binance altamente resistente:** 100 % de éxito bajo carga de 25 conexiones concurrentes.
2. **Fallback funcional:** La app degrada gracefulmente a datos de referencia cuando las APIs fallan.
3. **Latencia aceptable:** Binance responde con p90 < 448 ms incluso bajo carga.

### ⚠️ Debilidades
1. **Gold API no soporta carga:** Solo 14,7 % de éxito bajo estrés. El plan gratuito es insuficiente para operaciones en producción.
2. **Dependencia de un solo proveedor para metales:** No hay endpoint de respaldo para precios de oro/plata/cobre.

### 🔧 Recomendaciones
1. **Contratar plan de pago de Gold API** o buscar proveedor alternativo con límite de rate más alto.
2. **Implementar circuit breaker** en `useLiveMarketData.ts`: después de N fallos consecutivos, desactivar temporalmente el proveedor y usar fallback.
3. **Agregar múltiples proveedores para metales preciosos** (ej. kitco.com, investing.com API) como respaldo.
4. **Configurar reintentos con backoff exponencial** en lugar de fallar inmediatamente.
5. **Monitorear rate limiting en producción** y configurar alertas cuando Gold API retorne HTTP 429.

---

## 8. Conclusión

La infraestructura de mercado de la aplicación muestra **resiliencia mixta**. Binance es totalmente resistente bajo carga (100 % de éxito), pero Gold API falla bajo el 85 % de las peticiones concurrentes debido a limitaciones del plan gratuito. La aplicación compensa esto con fallback a datos de referencia, pero para un entorno de producción real se requiere un proveedor de datos de metales con mayor capacidad.

**Estado de stress:** ❌ **REPROBADO** (debido a Gold API) — Binance aprueba al 100 %.

---

*Generado automáticamente por el script de auditoría de stress — 23 de diciembre de 2026*
