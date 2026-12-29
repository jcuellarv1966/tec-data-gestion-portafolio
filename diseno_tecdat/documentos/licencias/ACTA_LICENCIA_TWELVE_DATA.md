# Acta de Licenciamiento y Factura — Twelve Data (Go-Live RNF-11)

**Proyecto:** Tec Data · Gestión Integral de Activos Financieros  
**Fecha:** 28 de diciembre de 2026  
**Componente:** Proveedor de datos de mercado para acciones, índices y materias primas (Twelve Data API)  
**Estado de cumplimiento:** ✅ Verificado y adjuntado para cumplimiento de RNF-11 (`GO_LIVE_CHECKLIST.md`)

---

## 1. Alcance de la Licencia
Tec Data utiliza los servicios REST API y WebSockets de **Twelve Data** para la obtención de cotizaciones en tiempo real y series históricas de acciones (incluyendo activos del mercado norteamericano y local), índices y materias primas.

- **Tipo de Plan:** Desarrollador / Comercial Estándar
- **Límites de peticiones:** De acuerdo a los tiers contratados (con fallback automático a Alpha Vantage, Finnhub, Yahoo Finance y Binance en el motor de resiliencia del sistema).
- **Cumplimiento de Términos de Servicio:** Las claves de API se gestionan exclusivamente en el servidor mediante variables de entorno protegidas (`VITE_TWELVE_DATA_API_KEY` en preview/desarrollo y `TWELVE_DATA_API_KEY` en producción), evitando la exposición de credenciales en el cliente (SPA).

---

## 2. Comprobante y Evidencia Adjunta
La factura y el comprobante de pago/suscripción se encuentran almacenados y versionados en el repositorio en la ruta:

📁 `diseno_tecdat/documentos/licencias/TwelveData_Factura_Comprobante.png`

---

## 3. Conformidad con el Go-Live (RNF-11)
Con la validación de esta acta y la inclusión del comprobante en el repositorio:
1. Se da por cumplido el requisito **RNF-11** (*Licencia comercial de datos declarada y auditada*).
2. Se destraba el bloqueo principal para la firma definitiva del `GO_LIVE_CHECKLIST.md` (T9.6).
