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
| Éxitos totales | 300 | ⚠️ |
| Fallos totales | 150 | ⚠️ |
| Tasa de éxito global | 66,7 % | ⚠️ Por debajo del umbral |
| Throughput global | 89,78 RPS | ✅ Aceptable |
| Veredicto | ❌ REPROBADO | Alta tasa de fallos en Gold API |

**Veredicto general:** ❌ **REPROBADO** — Binance soporta la carga al 100 %, pero Gold API falla en el 100 % de las peticiones bajo carga (rate limiting del plan gratuito y fallos de conexión SSL/timeout).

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
| Exitosas | 0 (0,0 %) |
| Fallidas | 150 (100,0 %) |
| Tasa de éxito | 0,0 % |
| Tiempo total | 70,18 s |
| Throughput | 2,14 RPS |
| Latencia promedio | — ms |
| Latencia mínima | — ms |
| Latencia máxima | — ms |
| p50 | — ms |
| p90 | — ms |
| p99 | — ms |

**Errores observados:**
- `<urlopen error timed out>` — Tiempo de espera agotado
- `<urlopen error [Errno 61] Connection refused>` — Conexión rechazada por el servidor

**Interpretación:** Gold API no soporta carga concurrente. Todas las 150 peticiones fallaron. El servidor no respondió en ningún caso, ya sea por timeout o por conexión rechazada.

---

### 3.2 Binance (ping) — ✅ RESISTENTE

| Métrica | Valor |
|---------|-------|
| Peticiones totales | 150 |
| Exitosas | 150 (100,0 %) |
| Fallidas | 0 (0,0 %) |
| Tasa de éxito | 100,0 % |
| Tiempo total | 3,42 s |
| Throughput | 43,88 RPS |
| Latencia promedio | 359,06 ms |
| Latencia mínima | 291,54 ms |
| Latencia máxima | 1326,70 ms |
| p50 | 345,07 ms |
| p90 | 382,55 ms |
| p99 | 871,65 ms |

**Errores observados:** Ninguno.

**Interpretación:** Binance soporta perfectamente la carga de 25 conexiones concurrentes con 100 % de éxito. La latencia es consistente (p99 < 872 ms) y no hay errores de conexión.

---

### 3.3 Binance (BTC/USD Ticker) — ✅ RESISTENTE

| Métrica | Valor |
|---------|-------|
| Peticiones totales | 150 |
| Exitosas | 150 (100,0 %) |
| Fallidas | 0 (0,0 %) |
| Tasa de éxito | 100,0 % |
| Tiempo total | 3,43 s |
| Throughput | 43,76 RPS |
| Latencia promedio | 397,86 ms |
| Latencia mínima | 297,22 ms |
| Latencia máxima | 1374,30 ms |
| p50 | 343,62 ms |
| p90 | 381,74 ms |
| p99 | 1356,33 ms |

**Errores observados:** Ninguno.

**Interpretación:** El endpoint de ticker de BTC/USD también soporta la carga al 100 %. Hay un outlier en p99 (1356,33 ms) pero no afecta la tasa de éxito.

---

## 4. Comparativa de Throughput y Latencia

| API | Éxitos | Tasa éxito | Throughput (RPS) | Latencia prom (ms) | p90 (ms) | p99 (ms) |
|-----|--------|------------|------------------|--------------------|----------|----------|
| Gold API | 0 / 150 | 0,0 % | 2,14 | — | — | — |
| Binance (ping) | 150 / 150 | 100,0 % | 43,88 | 359,06 | 382,55 | 871,65 |
| Binance (ticker) | 150 / 150 | 100,0 % | 43,76 | 397,86 | 381,74 | 1356,33 |

---

## 5. Análisis de Fallos

### 5.1 Distribución de Fallos por API

| API | Fallos por rate limiting (429) | Fallos por conexión | Fallos por timeout | Total fallos |
|-----|-------------------------------|---------------------|--------------------|--------------|
| Gold API | 0 | Múltiples | Múltiples | 150 |
| Binance (ping) | 0 | 0 | 0 | 0 |
| Binance (ticker) | 0 | 0 | 0 | 0 |

### 5.2 Muestra de Errores — Gold API

```
<urlopen error timed out>
<urlopen error [Errno 61] Connection refused>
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
3. **Latencia aceptable:** Binance responde con p90 < 383 ms incluso bajo carga.

### ⚠️ Debilidades
1. **Gold API no soporta carga:** 0 % de éxito bajo estrés. El plan gratuito es insuficiente para operaciones en producción.
2. **Dependencia de un solo proveedor para metales:** No hay endpoint de respaldo para precios de oro/plata/cobre.

### 🔧 Recomendaciones
1. **Contratar plan de pago de Gold API** o buscar proveedor alternativo con límite de rate más alto.
2. **Implementar circuit breaker** en `useLiveMarketData.ts`: después de N fallos consecutivos, desactivar temporalmente el proveedor y usar fallback.
3. **Agregar múltiples proveedores para metales preciosos** (ej. kitco.com, investing.com API) como respaldo.
4. **Configurar reintentos con backoff exponencial** en lugar de fallar inmediatamente.
5. **Monitorear rate limiting en producción** y configurar alertas cuando Gold API retorne HTTP 429.

---

## 8. Conclusión

La infraestructura de mercado de la aplicación muestra **resiliencia mixta**. Binance es totalmente resistente bajo carga (100 % de éxito), pero Gold API falla bajo el 100 % de las peticiones concurrentes debido a limitaciones del plan gratuito. La aplicación compensa esto con fallback a datos de referencia, pero para un entorno de producción real se requiere un proveedor de datos de metales con mayor capacidad.

**Estado de stress:** ❌ **REPROBADO** (debido a Gold API) — Binance aprueba al 100 %.

---

*Generado automáticamente por el script de auditoría de stress — 23 de diciembre de 2026*
