# 🚨 HALLAZGOS Y PLAN DE REMEDIACIÓN

## H-01 · [CRÍTICO] Endpoints /api/* no desplegados: rewrite catch-all delante de las Functions

- **Evidencia:** 4 rutas /api/* devuelven text/html (index.html) en producción. vercel.json y app/vercel.json tienen { "source": "/(.*)", "destination": "/index.html" } sin excluir /api/(.*).
- **Impacto:** El proxy Yahoo (series históricas), /api/market-update (cron cada 15 min) y /api/market-webhook no ejecutan lógica alguna; el frontend depende de fallback determinista local para gráficos.
- **Remediación:** Añadir exclusión antes del catch-all: { "source": "/api/(.*)", "destination": "/api/$1" } o mover las funciones a la raíz del proyecto y quitar el rewrite duplicado; verificar despliegue con curl -H "Accept: application/json".

## H-02 · [ALTO] Símbolos de índices y crudo mapeados a Finnhub devuelven c=0

- **Evidencia:** Finnhub devuelve c=0 para: SPX, IXIC, WTI/USD. useLiveMarketData.ts:71 los asigna a 'finnhub' y :351 exige data.c truthy.
- **Impacto:** fetchPrecioSimbolo(simbolo) cae siempre a mockData obsoleto para esos 3 activos (p. ej. SPX mock 5.842,10 vs TradingView real 7.430,93). El refresh completo los corrige vía TradingView, pero el detalle individual no.
- **Remediación:** Usar TradingView como proveedor primario de SPX/IXIC/WTI/USD dentro de fetchPrecioSimbolo, o añadir mapeo a símbolos válidos de Finnhub/OANDA antes de consultar.

## H-03 · [ALTO] mockData con precios semilla muy desviados del mercado real (fallback silencioso)

- **Evidencia:** 13/14 activos con desviación >=5% respecto al precio real. Caso extremo: GOOGL mock 168,40 vs real 292,91 (73.94%).
- **Impacto:** Cuando un proveedor falla o está rate-limited, el usuario ve precios falsos etiquetados como estado "live" sin aviso de staleness.
- **Remediación:** Marcar los activos en fallback con estado="stale"/"fallback" y mostrar aviso; actualizar semillas o eliminar precios semilla en favor de "—" hasta obtener dato real.

## H-04 · [BAJO] Formato inconsistente de HG/USD en mockData (3 decimales)

- **Evidencia:** mockData.js declara HG/USD = 4,312 (3 decimales) y rangoDia 4,280–4,350, mientras formatearPrecio() siempre emite 2 decimales es-ES.
- **Impacto:** Cambio de precisión al pasar de semilla a dato real; posible confusión en comparaciones y redondeo.
- **Remediación:** Normalizar mockData a 2 decimales o parametrizar decimales por activo en formatearPrecio().

## H-05 · [CRÍTICO (latente)] Autenticación condicional en endpoints de mercado (fail-open si falta secreto)

- **Evidencia:** app/api/market-update.ts:30 y app/api/market-webhook.ts:31 usan if (MARKET_UPDATE_SECRET && ...). Si la variable no está configurada en Vercel, la validación se omite y cualquier POST sería aceptado. Hoy no es explotable porque las Functions no están desplegadas (H-01), pero quedará expuesto al corregir el rewrite.
- **Impacto:** Una vez desplegadas las Functions, riesgo de inyección de precios falsos o activación no autorizada del cron de actualización.
- **Remediación:** Invertir la condición: if (!SECRET || authHeader !== `Bearer ${SECRET}`) return 401; validar y persistir el payload con zod.

## H-08 · [ALTO] Contrato roto en /api/yahoo/:symbol

- **Evidencia:** GET /api/yahoo/AAPL?range=1mo&interval=1d devuelve HTTP 200 con text/html; charset=utf-8 en lugar de JSON del chart de Yahoo Finance.
- **Impacto:** useHistoricalData.ts recibe HTML, falla el parseo y usa serie determinista de respaldo: los gráficos no muestran datos históricos reales.
- **Remediación:** Corregir el routing/rewrite de Vercel para que /api/yahoo/[symbol].ts se despliegue como Serverless Function.

## H-09 · [ALTO] Despliegue de producción desincronizado con el código fuente actual

- **Evidencia:** En navegador real, producción muestra layout tabla (build anterior) con 2/14 cotizaciones "(Live)" (solo Gold API y Binance), mientras que el código local (Vite) muestra layout tarjetas (build actual) con 14/14 (Live) incluyendo Finnhub y TradingView.
- **Impacto:** Los usuarios de producción no reciben las mejoras de ingesta multi-proveedor ni las correcciones de índices/crudo; la auditoría de código no equivale a la del build desplegado.
- **Remediación:** Redesplegar la versión actual desde la rama principal (vercel --prod / CI), verificar el hash del bundle y los 14 proveedores "(Live)" tras el despliegue.

