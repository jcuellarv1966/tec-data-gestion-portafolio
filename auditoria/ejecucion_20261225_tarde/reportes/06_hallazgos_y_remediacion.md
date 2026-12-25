# 🚨 HALLAZGOS Y PLAN DE REMEDIACIÓN

## H-02 · [ALTO] Símbolos de índices y crudo mapeados a Finnhub devuelven c=0

- **Evidencia:** Finnhub devuelve c=0 para: SPX, IXIC, WTI/USD. useLiveMarketData.ts:71 los asigna a 'finnhub' y :351 exige data.c truthy.
- **Impacto:** fetchPrecioSimbolo(simbolo) cae siempre a mockData obsoleto para esos 3 activos (p. ej. SPX mock 5.842,10 vs TradingView real 7.430,93). El refresh completo los corrige vía TradingView, pero el detalle individual no.
- **Remediación:** Usar TradingView como proveedor primario de SPX/IXIC/WTI/USD dentro de fetchPrecioSimbolo, o añadir mapeo a símbolos válidos de Finnhub/OANDA antes de consultar.

## H-03 · [ALTO] mockData con precios semilla muy desviados del mercado real (fallback silencioso)

- **Evidencia:** 13/14 activos con desviación >=5% respecto al precio real. Caso extremo: GOOGL mock 168,40 vs real 292,95 (73.96%).
- **Impacto:** Cuando un proveedor falla o está rate-limited, el usuario ve precios falsos etiquetados como estado "live" sin aviso de staleness.
- **Remediación:** Marcar los activos en fallback con estado="stale"/"fallback" y mostrar aviso; actualizar semillas o eliminar precios semilla en favor de "—" hasta obtener dato real.

## H-07 · [INFORMATIVO] Servidor de desarrollo local no activo durante la auditoría

- **Evidencia:** 17/17 rutas locales devolvieron error de conexión (http://127.0.0.1:5173).
- **Impacto:** No se pudo contrastar disponibilidad local vs producción en esta ejecución (el despliegue de producción sí respondió 100%).
- **Remediación:** Iniciar npm run dev antes de ejecutar la suite para habilitar la comparativa local.

