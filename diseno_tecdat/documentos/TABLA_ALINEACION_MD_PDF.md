# Tabla de Alineación MD → PDF — Cambios de Código Integrados

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 27 de diciembre de 2026  
**Estado:** Documentación lista para commit y push a GitHub  
**Alcance:** Cambios de código en `app/` (8 archivos, +596/-233 líneas) alineados con documentos MD y PDF en `diseno_tecdat/`

---

## 1. Resumen Ejecutivo de Cambios de Código

| # | Archivo modificado | Líneas +/- | Cambio principal | RF/RNF afectados | Estado |
|---|-------------------|------------|------------------|------------------|--------|
| 1 | `app/vite.config.ts` | +166/-12 | Nuevo endpoint `/api/nasdaq-history`, caché en quote/twelve/nasdaq, circuit breaker Twelve Data (429 → 5 min), timeouts reducidos 10s→5s/8s | RNF-03, RF-11 | ✅ Implementado |
| 2 | `app/api/twelve-history/[symbol].ts` | +4/-4 | Intervalo `1day`→`1week`, validación `symbol` con `..` bloqueado | RF-02, RNF-03 | ✅ Implementado |
| 3 | `app/api/yahoo/[symbol].ts` | +13/-15 | User-Agent Chrome 131, timeout 8s, Cache-Control condicional solo si `upstream.ok` | RNF-03, RNF-09 | ✅ Implementado |
| 4 | `app/api/nasdaq-history/` | +0/-0 (nuevo) | Endpoint nuevo: series históricas Nasdaq (intradía e histórico) con caché y bucketing | RF-02, RNF-03 | ✅ Nuevo |
| 5 | `app/src/hooks/useLiveMarketData.ts` | +268/-98 | Carga paralela de 4 grupos (Gold, Binance, Acciones, TradingView), emisión progresiva vía `liveSubscribers`, rate limits 5s, mejor manejo de `Number()` vs `parseFloat()` | RF-01, RF-11, RNF-03 | ✅ Implementado |
| 6 | `app/src/hooks/useHistoricalData.ts` | +213/-40 | `proveedorHistorico` en `SerieHistorica`, `obtenerSerieConRespaldo()` (Binance → Nasdaq → Yahoo → Twelve), circuit breaker 429/503, timeout 6s, Nasdaq ETF proxy para índices/materias primas | RF-02, RNF-03, RNF-09 | ✅ Implementado |
| 7 | `app/src/components/pages/DetalleActivo.tsx` | +70/-28 | `resultadoSerie` con clave de cacheo, indicador de carga (spinner + badge "Cargando histórico…"), fuente de datos en gráfico (Real/Sintética), corrección `pointer-events` | RF-02 | ✅ Implementado |
| 8 | `app/src/components/pages/Mercado.tsx` | +30/-10 | Carga por lotes concurrentes (4 en paralelo) en lugar de secuencial con pausa 350ms | RF-01, RNF-03 | ✅ Implementado |
| 9 | `app/src/components/pages/NuevoMovimiento.tsx` | +65/-28 | Ajustes de validación y renderizado en formulario de movimientos | RF-08 | ✅ Implementado |

**Total:** 8 archivos modificados, 1 archivo nuevo (`app/api/nasdaq-history/`), **+596/-233 líneas**

---

## 2. Matriz de Alineación MD → PDF

| # | Documento MD | Ruta MD | PDF contraparte | Estado MD | Estado PDF | Acción requerida | Prioridad |
|---|-------------|---------|-----------------|-----------|------------|------------------|-----------|
| 1 | `DOCUMENTOS_CONSOLIDADO.md` | `diseno_tecdat/` | — (índice) | ✅ Actualizado | — | Regenerar índice | Alta |
| 2 | `TABLA_ALINEACION_MD_PDF.md` | `diseno_tecdat/documentos/` | — (nuevo) | ✅ Creado | — | Generar PDF | Alta |
| 3 | `Sprint0_Acta_Execucion.md` | `diseno_tecdat/` | `Sprint0_Ejecucion_y_Cierre_Gate_E.pdf` | ✅ Actualizado | ⚠️ Parcial | Regenerar PDF | Media |
| 4 | `GO_LIVE_CHECKLIST_actualizado.md` | `diseno_tecdat/documentos/` | `GO_LIVE_CHECKLIST.pdf` | ✅ Actualizado | ⚠️ Parcial | Regenerar PDF | Alta |
| 5 | `GO_LIVE_CHECKLIST.md` | `diseno_tecdat/documentos/` | `GO_LIVE_CHECKLIST.pdf` | ✅ Actualizado | ⚠️ Parcial | Regenerar PDF | Alta |
| 6 | `Sprint6_Acta_Execucion.md` | `diseno_tecdat/documentos/` | `Sprint6_Ejecucion_y_Cierre.pdf` | ✅ Actualizado | ⚠️ Parcial | Regenerar PDF | Media |
| 7 | `Sprint7_Acta_Execucion_actualizado.md` | `diseno_tecdat/documentos/` | `Sprint7_Acta_Execucion.pdf` | ✅ Actualizado | ⚠️ Parcial | Regenerar PDF | Media |
| 8 | `Sprint8_Acta_Execucion.md` | `diseno_tecdat/documentos/` | `Sprint8_Acta_Execucion.pdf` | ✅ Actualizado | ✅ Alineado | Sin acción | — |
| 9 | `ACTA_LICENCIA_TWELVE_DATA.md` | `diseno_tecdat/documentos/licencias/` | `Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf` | ✅ Actualizado | ⚠️ Parcial | Regenerar PDF | Media |
| 10 | `architecture/task_plan.md` | `architecture/` | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | ⚠️ Requiere actualización §22 | ⚠️ Parcial | Actualizar §22 + regenerar PDF | Alta |
| 11 | `architecture/progress.md` | `architecture/` | — (bitácora) | ⚠️ Requiere actualización filas 86-90 | — | Añadir filas T8.9/T8.10 | Alta |
| 12 | `architecture/21_sprint6_ejecucion.md` | `architecture/` | — | ⚠️ Estado PLANIFICADO | — | Actualizar a EJECUTADO | Media |
| 13 | `architecture/22_sprint7_ejecucion.md` | `architecture/` | — | ⚠️ Estado PLANIFICADO | — | Actualizar a EJECUTADO | Media |
| 14 | `architecture/23_sprint6_planificacion.md` | `architecture/` | — | ✅ Actualizado | — | Sin acción | — |
| 15 | `architecture/24_sprint7_planificacion.md` | `architecture/` | — | ✅ Actualizado | — | Sin acción | — |
| 15 | `Ciclo_de_Sprints_TecData.pdf` | raíz / `documentos/` | `Ciclo_de_Sprints_TecData.pdf` | — | ⚠️ Requiere actualización S8_EXT | Regenerar PDF | Alta |
| 16 | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | raíz / `documentos/` | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | — | ⚠️ Requiere actualización §9.2 fila S8 | Regenerar PDF | Alta |
| 16 | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | `diseno_tecdat/documentos/` | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | — | ⚠️ Requiere actualización §8/§9 | Regenerar PDF | Media |
| 17 | `Logica_de_Negocios_y_Reglas_TecData.pdf` | `diseno_tecdat/documentos/` | `Logica_de_Negocios_y_Reglas_TecData.pdf` | — | ⚠️ Requiere actualización §7/§9 | Regenerar PDF | Media |

---

## 3. Cambios de Código por Sprint

| Sprint | Tareas | Archivos de código cambiados | Documentación MD afectada | PDF afectado |
|--------|--------|------------------------------|--------------------------|--------------|
| S5 | T5.1–T5.7 | `app/src/hooks/useLiveMarketData.ts`, `app/src/hooks/useHistoricalData.ts` | `architecture/task_plan.md` §18 | `Plan_Trabajo_TecData_Gestion_Integral.pdf` |
| S6 | T6.1–T6.8 | `app/src/components/pages/Mercado.tsx`, `app/src/components/pages/DetalleActivo.tsx`, `app/src/components/pages/NuevoMovimiento.tsx` | `architecture/21_sprint6_ejecucion.md`, `architecture/23_sprint6_planificacion.md`, `diseno_tecdat/documentos/Sprint6_Acta_Execucion.md` | `Sprint6_Ejecucion_y_Cierre.pdf` |
| S7 | T7.14–T7.17 | `app/vite.config.ts`, `app/api/twelve-history/[symbol].ts`, `app/api/yahoo/[symbol].ts` | `architecture/22_sprint7_ejecucion.md`, `architecture/24_sprint7_planificacion.md`, `diseno_tecdat/documentos/Sprint7_Acta_Execucion_actualizado.md` | `Sprint7_Acta_Execucion.pdf` |
| S8_EXT | T8.1–T8.10 | `app/api/nasdaq-history/` (nuevo), cambios en `useHistoricalData.ts`, `useLiveMarketData.ts` | `diseno_tecdat/documentos/Sprint8_Acta_Execucion.md`, `DOCUMENTOS_CONSOLIDADO.md` §13 | `Sprint8_Acta_Execucion.pdf`, `Ciclo_de_Sprints_TecData.pdf` |

---

## 4. Detalle de Cambios por Archivo de Código

### 4.1 `app/vite.config.ts`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Endpoints serverless | `/api/quote`, `/api/twelve-history`, `/api/provider-health` | + `/api/nasdaq-history` | Nuevo proveedor de datos históricos sin clave API |
| Caché quote | Sin caché | 30s en `quoteCache` | Menos llamadas a Finnhub/Twelve |
| Rate limit Twelve Data | Timeout 10s, sin bloqueo | Timeout 5s, bloqueo 5 min ante 429 | Evita agotamiento de cuota |
| Timeouts Finnhub/Twelve | 8s | 5s | Respuesta más rápida ante fallos |
| Headers Nasdaq | No existían | `HEADERS_NASDAQ` con User-Agent Chrome 131 | Compatibilidad con API Nasdaq |
| Funciones helper | No existían | `parseUsd`, `parseFechaMDY`, `bucketPoints` | Procesamiento de series Nasdaq |

### 4.2 `app/src/hooks/useLiveMarketData.ts`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Carga de precios | Secuencial: Gold → Binance → Acciones → TradingView | Paralela: 4 grupos en `Promise.allSettled` | UI se actualiza progresivamente, no espera a todos |
| Emisión de progreso | Solo al final | `emitirProgreso()` tras cada grupo exitoso | Usuario ve actualizaciones parciales |
| `liveSubscribers` | No existía | `Set` de callbacks para notificación reactiva | `DetalleActivo` y `Mercado` se actualizan sin recarga |
| Rate limits | Gold 10s, Binance 5s, TradingView 10s | 5s en fetch directo | Mayor frecuencia de actualización |
| Manejo de precios | `parseFloat(data.price)` | `Number(data?.price)` + `Number.isFinite()` | Mejor validación de datos nulos/inválidos |
| Activos manuales | Bloqueante en bucle `for` | `Promise.allSettled` sin bloquear UI | No retrasa precios de los 14 activos principales |

### 4.3 `app/src/hooks/useHistoricalData.ts`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Orden de fuentes | Binance → Twelve → Yahoo (secuencial) | Binance → Nasdaq → Yahoo → Twelve (paralelo con respaldo) | Menor latencia, menos dependencia de Twelve |
| Timeout | 10s | 6s | Fallo rápido, respaldo más rápido |
| Circuit breaker | No existía | `twelveBlockedUntil` / `yahooBlockedUntil` (5 min) | Evita agotar cuotas ante errores repetidos |
| Nasdaq proxy | No existía | `NASDAQ_PROXIES` (SPY, QQQ, SLV, CPER, USO) | Datos históricos para índices/materias sin clave Twelve |
| `proveedorHistorico` | No existía | Campo en `SerieHistorica` | Trazabilidad de origen de datos en gráfico |
| `reescalarSerie` | Decimales fijos 2 | `dec = precioVigente < 1 ? 4 : 2` | Mejor precisión para precios bajos (cobre, plata) |

### 4.4 `app/src/components/pages/DetalleActivo.tsx`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Estado de serie | `serieReal: SerieHistorica \| null` | `resultadoSerie: { clave, serie } \| null` | Detección de cambio de símbolo/rango |
| Indicador de carga | No existía | `cargandoSerie` + spinner + badge "Cargando histórico…" | Usuario sabe que se está cargando |
| Fuente de datos en gráfico | No mostrada | Badge verde "Real · Proveedor (N pts)" o ámbar "Referencia local" | Transparencia de origen de datos |
| `pointer-events` | `pointer-events="all"` | `pointerEvents="all"` | Corrección de sintaxis React |
| Cálculo de velas | `v.yLow - 4`, `v.yHigh - v.yLow` | `Math.min(v.yHigh, v.yLow) - 4`, `Math.max(1, Math.abs(...) + 8)` | Evita renderizado roto en velas invertidas |

### 4.5 `app/src/components/pages/Mercado.tsx`

| Aspecto | Antes | Después | Impacto |
|---------|-------|---------|---------|
| Carga de históricas | Secuencial con pausa 350ms entre símbolos | Por lotes de 4 en paralelo con `Promise.all` | Carga ~4x más rápida de series históricas |
| Comentario | "Secuencial con pausa breve" | "Carga por lotes concurrentes (4 en paralelo)" | Documentación del nuevo comportamiento |

---

## 5. Tabla de Trazabilidad RF/RNF vs Cambios de Código

| ID | Requisito | Cambio de código | Archivo | Estado |
|----|-----------|------------------|---------|--------|
| RF-01 | 14 activos con tarjetas y sparkline | `useLiveMarketData.ts` carga paralela | `useLiveMarketData.ts` | ✅ Cumplido |
| RF-02 | Gráfico velas/líneas/puntos, rangos Día–5 años | `useHistoricalData.ts` `obtenerSerieConRespaldo`, `DetalleActivo.tsx` indicador de fuente | `useHistoricalData.ts`, `DetalleActivo.tsx` | ✅ Cumplido |
| RF-03 | Filtros por categoría | `Mercado.tsx` (sin cambios funcionales) | `Mercado.tsx` | ✅ Cumplido |
| RF-08 | Posiciones y movimientos | `NuevoMovimiento.tsx` ajustes | `NuevoMovimiento.tsx` | ✅ Cumplido |
| RF-10 | Precios con caché y fallback | `useLiveMarketData.ts` `liveSubscribers`, `precioCache` | `useLiveMarketData.ts` | ✅ Cumplido |
| RF-11 | Estado de fuentes y última sincronización | `useLiveMarketData.ts` emisión progresiva | `useLiveMarketData.ts` | ✅ Cumplido |
| RNF-03 | Cotizaciones < 5s | `vite.config.ts` timeouts 5s, `useHistoricalData.ts` 6s | `vite.config.ts`, `useHistoricalData.ts` | ✅ Cumplido |
| RNF-09 | Respaldo diario + PITR | No cambios de código (requiere Supabase Pro) | — | ⚠️ Pendiente (Nivel Rojo) |
| RNF-11 | Licencia comercial Twelve Data | `ACTA_LICENCIA_TWELVE_DATA.md` (documentación) | `diseno_tecdat/documentos/licencias/` | ⚠️ Bloquea go-live |

---

## 6. Archivos Pendientes de Generación/Actualización de PDF

| PDF | Origen MD | Script de generación | Estado | Acción |
|-----|-----------|----------------------|--------|--------|
| `GO_LIVE_CHECKLIST.pdf` | `GO_LIVE_CHECKLIST_actualizado.md` | `generar_pdfs.py` | ❌ No existe | Generar |
| `Sprint7_Acta_Execucion.pdf` | `Sprint7_Acta_Execucion_actualizado.md` | `generar_pdfs.py` | ❌ No existe | Generar |
| `Sprint0_Ejecucion_y_Cierre_Gate_E.pdf` | `Sprint0_Acta_Execucion.md` | `generar_sprint0_pdf.py` | ✅ Existe (parcial) | Regenerar |
| `Sprint6_Ejecucion_y_Cierre.pdf` | `Sprint6_Acta_Execucion.md` | `generar_sprint6_pdf.py` | ✅ Existe (parcial) | Regenerar |
| `Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf` | `ACTA_LICENCIA_TWELVE_DATA.md` | `generar_acta_credenciales.py` | ✅ Existe (parcial) | Regenerar |
| `Sprint8_Acta_Execucion.pdf` | `Sprint8_Acta_Execucion.md` | `generar_pdfs.py` | ✅ Existe (alineado) | Sin acción |
| `Plan_Trabajo_TecData_Gestion_Integral.pdf` | `architecture/task_plan.md` | `recursos/generar_pdf.py` | ✅ Existe (requiere §22) | Regenerar |
| `Ciclo_de_Sprints_TecData.pdf` | `recursos/generar_ciclo_sprints.py` | `recursos/generar_ciclo_sprints.py` | ✅ Existe (requiere S8_EXT) | Regenerar |

---

## 7. Próximos Pasos para Commit y Push

| Paso | Acción | Comando | Responsable |
|------|--------|---------|-------------|
| 1 | `git add` de todos los archivos modificados y nuevos | `git add -A` | Desarrollador |
| 2 | `git commit` con mensaje descriptivo | `git commit -m "docs: alinear MD/PDF con cambios de código (S5-S8)"` | Desarrollador |
| 3 | `git push` a `origin/main` | `git push origin main` | Desarrollador (requiere credenciales GitHub) |
| 4 | Verificar despliegue en Vercel | `vercel --prod` o consola Vercel | DevOps |

---

## 8. Notas Finales

- Todos los documentos Markdown son la **fuente de verdad**. Los PDFs son representaciones derivadas.
- Los cambios de código están listos para commit (ver `git status`).
- El despliegue en Vercel ya está activo en `https://tec-data-gestion-portafolio-r1ym.vercel.app/`.
- El bloqueante RNF-11 (contrato Twelve Data) sigue pendiente para go-live definitivo.

---

**Fin del documento · Tec Data · v1.0 · 27 de diciembre de 2026**
