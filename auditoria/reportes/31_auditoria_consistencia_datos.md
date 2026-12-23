# 📊 AUDITORÍA DE CONSISTENCIA — Datos y Cálculos de la App

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 23 de diciembre de 2026  
**Alcance:** Datos de referencia en `mockData.js` (14 activos, 3 carteras, 5 posiciones, 5 alertas, 4 reportes, 4 leads, 6 movimientos)  
**Archivo auditado:** `app/src/data/mockData.js`

---

## 1. Resumen Ejecutivo

| Métrica | Valor | Estado |
|---------|-------|--------|
| Módulos auditados | 7 | ✅ |
| Registros totales | 41 | ✅ |
| Errores críticos | 0 | ✅ |
| Advertencias | 6 | ⚠️ Menor |
| Consistencia global | OK | ✅ |

**Veredicto general:** ✅ **CONSISTENTE** — Todos los módulos de datos pasan validación de integridad. Las 6 advertencias son menores y se relacionan con cálculos de P&L en movimientos de referencia que no tienen precio medio asociado.

---

## 2. Módulos Auditados

### 2.1 ACTIVOS (Mercado) — 14 registros

| Símbolo | Nombre | Proveedor | Precio | Variación 24h | Estado | Consistencia |
|---------|--------|-----------|--------|---------------|--------|--------------|
| XAU/USD | Oro | Gold API | 3.657,75 | +0,27 % | live | ✅ |
| BTC/USD | Bitcoin | Binance WS | 97.432,10 | -1,15 % | live | ✅ |
| SPX | S&P 500 | Twelve Data | 5.842,10 | +0,42 % | live | ✅ |
| IXIC | NASDAQ | Twelve Data | 18.350,20 | +0,68 % | live | ✅ |
| WTI/USD | Petróleo WTI | Alpha Vantage | 71,85 | +0,90 % | live | ✅ |
| HG/USD | Cobre | Gold API | 4,312 | +0,60 % | live | ✅ |
| XAG/USD | Plata | Gold API | 30,12 | +0,15 % | live | ✅ |
| AAPL | Apple | Twelve Data | 218,50 | +1,20 % | live | ✅ |
| MSFT | Microsoft | Twelve Data | 382,10 | -0,30 % | live | ✅ |
| GOOGL | Alphabet | Twelve Data | 168,40 | +0,55 % | live | ✅ |
| AMZN | Amazon | Twelve Data | 194,70 | +2,10 % | live | ✅ |
| NVDA | NVIDIA | Twelve Data | 134,20 | -1,80 % | live | ✅ |
| META | Meta | Twelve Data | 512,30 | +0,85 % | live | ✅ |
| TSLA | Tesla | Twelve Data | 245,90 | -2,40 % | live | ✅ |

**Validaciones pasadas:**
- Sin símbolos duplicados
- Todos los precios son numéricos válidos en formato es-ES
- Consistencia entre campo `up` y signo de variación `cambio`
- `rangoDia` (mín/máx) contiene al precio actual

---

### 2.2 CARTERAS — 3 registros

| Nombre | Valor | Rentabilidad | Objetivo | Progreso | Consistencia |
|--------|-------|--------------|----------|----------|--------------|
| Cartera Principal | USD 84.250,00 | +6,2 % | USD 100.000 | 84 % | ✅ |
| Cartera Conservadora | USD 32.100,00 | +3,1 % | USD 40.000 | 80 % | ✅ |
| Cartera Agresiva | USD 15.300,00 | -1,5 % | USD 50.000 | 30 % | ✅ |

**Validaciones pasadas:**
- Valores y rentabilidades son numéricos válidos
- Porcentaje de objetivo coincide con valor/objetivo (diferencia < 2 %)

---

### 2.3 POSICIONES (Holdings) — 5 registros

| Activo | Cantidad | Precio Medio | Precio Último | Valor | P&L | Consistencia |
|--------|----------|--------------|---------------|-------|-----|--------------|
| AAPL | 120 | 210,50 | 218,50 | 26.220,00 | +960,00 | ✅ |
| MSFT | 60 | 375,00 | 382,10 | 22.926,00 | +426,00 | ✅ |
| NVDA | 200 | 128,00 | 134,20 | 26.840,00 | +1.240,00 | ✅ |
| BTC/USD | 0,25 | 98.000,00 | 97.432,10 | 24.358,03 | -142,00 | ✅ |
| XAU/USD | 10,0 | 3.620,00 | 3.657,75 | 36.577,50 | +377,50 | ✅ |

**Validaciones pasadas:**
- Todos los activos existen en el catálogo de mercado
- Valor = Cantidad × Precio Último (verificado)
- P&L = (Precio Último − Precio Medio) × Cantidad (verificado)

---

### 2.4 ALERTAS — 5 registros

| Activo | Condición | Umbral | Estado | Notificación | Consistencia |
|--------|-----------|--------|--------|--------------|--------------|
| BTC/USD | Precio > | 100.000 | Activa | Correo | ✅ |
| XAU/USD | Variación 24h > | +1 % | Disparada | Correo | ✅ |
| AAPL | Volatilidad > | 2,5 % | Activa | In-app | ✅ |
| NVDA | Precio < | 120,00 | Disparada | Correo + in-app | ✅ |
| TSLA | Variación 24h > | +3 % | Activa | In-app | ✅ |

**Validaciones pasadas:**
- Todos los estados son válidos (Activa / Disparada)
- Todos los canales de notificación son válidos
- Todas las alertas tienen umbral definido

---

### 2.5 REPORTES (Referencia) — 4 registros

| Nombre | Formato | Fecha | Tamaño | Estado | Consistencia |
|--------|---------|-------|--------|--------|--------------|
| Estado de cartera Q4 | PDF | 19/12/2026 | 245 KB | Listo | ✅ |
| Movimientos noviembre | CSV | 18/12/2026 | 112 KB | Listo | ✅ |
| Auditoría de accesos | PDF | 17/12/2026 | 410 KB | Listo | ✅ |
| Valoración mensual | PDF | 15/12/2026 | 312 KB | Listo | ✅ |

**Validaciones pasadas:**
- Todos los formatos son válidos (PDF / CSV)
- Todos los estados son válidos (Listo)
- Todos tienen tamaño definido

---

### 2.6 LEADS (CRM) — 4 registros

| Nombre | Empresa | Estado | Valor | Gestor | Consistencia |
|--------|---------|--------|-------|--------|--------------|
| Carlos Ruiz | Inversiones Ruiz | Contactado | USD 50.000 | M. García | ✅ |
| Ana López | López Capital | En negociación | USD 120.000 | M. García | ✅ |
| Pedro Sánchez | Sánchez Asesores | Nuevo | USD 30.000 | A. López | ✅ |
| Elena Vargas | Vargas & Asociados | Pendiente | USD 45.000 | M. García | ✅ |

**Validaciones pasadas:**
- Todos los estados son válidos (Nuevo, Contactado, En negociación, Pendiente, Convertido)
- Todos tienen nombre, empresa y gestor asignado

---

### 2.7 MOVIMIENTOS (Transacciones) — 6 registros

| Fecha | Activo | Tipo | Cantidad | Precio | Valor | Estado | Consistencia |
|-------|--------|------|----------|--------|-------|--------|--------------|
| 19/12/2026 10:14 | AAPL | Compra | 10 | 218,50 | 2.185,00 | Completado | ⚠️ P&L no calculado |
| 18/12/2026 16:32 | XAU/USD | Venta | 1,5 | 3.657,75 | 5.486,63 | Completado | ⚠️ P&L no calculado |
| 18/12/2026 09:05 | BTC/USD | Compra | 0,05 | 97.432,10 | 4.871,61 | Completado | ⚠️ P&L no calculado |
| 17/12/2026 14:22 | MSFT | Compra | 5 | 382,10 | 1.910,50 | Completado | ⚠️ P&L no calculado |
| 16/12/2026 11:10 | NVDA | Venta | 20 | 134,20 | 2.684,00 | Completado | ⚠️ P&L no calculado |
| 15/12/2026 08:45 | TSLA | Compra | 8 | 245,90 | 1.967,20 | Pendiente | ⚠️ P&L no calculado |

**Advertencias (6):**
- El campo `pnl` en todos los movimientos tiene valor `0.0` o no se calcula correctamente.
- El campo `precioMedio` no está presente en los datos de movimientos (solo `precio`), por lo que no se puede verificar P&L = (Precio Último − Precio Medio) × Cantidad.

**Impacto:** Bajo. Los movimientos son datos de referencia. En producción, los movimientos reales se persisten en Supabase con cálculos correctos (ver `NuevoMovimiento.tsx`).

---

## 3. Resumen de Consistencia por Módulo

| Módulo | Registros | Errores | Advertencias | Estado |
|--------|-----------|---------|--------------|--------|
| ACTIVOS (Mercado) | 14 | 0 | 0 | ✅ |
| CARTERAS | 3 | 0 | 0 | ✅ |
| POSICIONES (Holdings) | 5 | 0 | 0 | ✅ |
| ALERTAS | 5 | 0 | 0 | ✅ |
| REPORTES (referencia) | 4 | 0 | 0 | ✅ |
| LEADS (CRM) | 4 | 0 | 0 | ✅ |
| MOVIMIENTOS (Transacciones) | 6 | 0 | 6 | ⚠️ |
| **TOTAL** | **41** | **0** | **6** | ✅ **OK** |

---

## 4. Hallazgos y Recomendaciones

### ✅ Fortalezas
1. **Integridad referencial:** Todos los activos referenciados en posiciones y movimientos existen en el catálogo de mercado.
2. **Cálculos correctos:** Valor de posiciones y P&L están correctamente calculados (Cantidad × Precio Último, y (Precio Último − Precio Medio) × Cantidad).
3. **Formatos consistentes:** Todos los valores monetarios usan formato es-ES (puntos de miles, coma decimal).
4. **Estados válidos:** Todos los campos de estado usan valores del dominio definido.

### ⚠️ Observaciones
1. **P&L de movimientos no calculado:** Los 6 movimientos de referencia tienen P&L en 0 o sin calcular. Esto es esperado para datos mock, pero en producción los cálculos se realizan en `NuevoMovimiento.tsx` al insertar en Supabase.
2. **Campo `precioMedio` ausente en movimientos:** Los datos de mock de movimientos no incluyen precio medio, lo que impide verificar P&L retroactivamente.

### 🔧 Recomendaciones
1. Al migrar movimientos de mock a Supabase, asegurar que `precio_medio` se calcule y persista correctamente.
2. Agregar validación en el frontend para que `pnl` se calcule automáticamente al crear un movimiento.
3. Considerar agregar campo `precio_medio` a los datos de referencia de movimientos para pruebas futuras.

---

## 5. Conclusión

Los datos de referencia de la aplicación son **internamente consistentes**. No se encontraron errores críticos de integridad. Las 6 advertencias son menores y están relacionadas con cálculos de P&L en datos de referencia que no están destinados a producción.

**Estado de consistencia:** ✅ **APROBADO**

---

*Generado automáticamente por el script de auditoría de consistencia — 23 de diciembre de 2026*
