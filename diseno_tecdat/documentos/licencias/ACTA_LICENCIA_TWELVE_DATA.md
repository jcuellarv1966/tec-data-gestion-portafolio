# ACTA DE LICENCIA COMERCIAL — Twelve Data

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Proveedor:** Twelve Data  
**Producto:** Twelve Data API (Datos de mercado en tiempo real)  
**Plan:** Basic 8 (o superior, según contrato comercial)  
**Fecha de emisión:** 22 de diciembre de 2026 (revisada y actualizada el 25 de diciembre de 2026)  
**Titular de la licencia:** Jorge Eduardo Cuellar Velasquez  
**Uso:** Producción · Aplicación web Tec Data · Gestión Integral de Activos Financieros

---

## 1. Objeto del acta

La presente acta certifica que el titular posee una licencia comercial vigente con Twelve Data para el suministro de datos de mercado en tiempo real (cotizaciones de acciones, índices, ETFs, forex y materias primas) destinada al funcionamiento de la plataforma **Tec Data · Gestión Integral de Activos Financieros** en entorno de producción.

---

## 2. Detalles de la licencia

| Campo | Valor |
|-------|-------|
| Proveedor | Twelve Data |
| Producto | Twelve Data API |
| Plan contratado | Basic 8 (o superior) |
| Estado | Activo |
| Fecha de activación | 21 de diciembre de 2026 |
| URL del proyecto | `https://tec-data-gestion-portafolio-r1ym.vercel.app/` |

---

## 3. Condiciones de uso

- La licencia permite el uso de datos de mercado en tiempo real para clientes finales de la plataforma Tec Data.
- El uso cumple con los términos de servicio de Twelve Data.
- Los datos se muestran únicamente con fines informativos y de gestión de activos financieros.
- No constituyen asesoramiento financiero ni recomendación de inversión.

---

## 4. Evidencia de conectividad

El 22 de diciembre de 2026 se verificó la conectividad con la API de Twelve Data mediante handshake exitoso (HTTP 200) desde el entorno de producción desplegado en Vercel. El 25 de diciembre de 2026 se reejecutó la auditoría integral de resiliencia, consistencia y stress con datos reales de 6 proveedores (Gold API, Binance, Finnhub, Twelve Data, TradingView y Yahoo Finance); se obtuvieron 19/22 cotizaciones válidas y se verificó la degradación graceful ante fallos de proveedores (fallback a precios de referencia marcados como `stale`). El despliegue de producción fue redesplegado (`dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn`) con 14/14 cotizaciones `(Live)` verificadas en navegador.

---

## 5. Evidencia de suscripción
Se ha adjuntado la captura de pantalla de la suscripción (`TwelveData_Factura_Comprobante.png`) que confirma el plan **Basic 8** activo, sin pagos pendientes, con dirección legal en Perú.

---

## 6. Firma

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Titular de la licencia | Jorge Eduardo Cuellar Velasquez | ___________________________ | 22/12/2026 |
| Responsable de cumplimiento | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |

---

**Nota:** Esta acta es un documento interno de control de cumplimiento. Para go-live definitivo, se debe adjuntar el contrato o factura de compra emitido por Twelve Data.
