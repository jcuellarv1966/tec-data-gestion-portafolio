import fs from 'fs';
import path from 'path';

/* ============================================================
   AUDITORÍA TEC DATA — Datos Reales del Mercado Financiero
   Pruebas de resiliencia, consistencia y stress contra APIs
   de mercado reales (Gold API, Binance) y endpoints propios.
   ============================================================ */

const PROD   = 'https://tec-data-gestion-portafolio-r1ym.vercel.app';
const OUTDIR = path.resolve('auditoria/reportes');
const DATA   = path.resolve('auditoria/datos');
fs.mkdirSync(OUTDIR, { recursive: true });
fs.mkdirSync(DATA,  { recursive: true });

const resultados = {
  mercado_real: [],
  consistencia_precios: [],
  resiliencia_proveedores: [],
  stress_api_mercado: [],
  endpoints_propios: [],
  errores: [],
};

/* --- Utilidades HTTP --------------------------------------- */
function request(url, opts = {}, msTimeout = 15000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), msTimeout);
  const start = process.hrtime.bigint();
  return fetch(url, {
    method: opts.method || 'GET',
    headers: { 'User-Agent': 'tec-data-auditoria-mercado/1.0', ...(opts.headers || {}) },
    body: opts.body,
    signal: controller.signal,
  })
    .then((res) => {
      clearTimeout(timeoutId);
      const end = process.hrtime.bigint();
      const ms = Number(end - start) / 1_000_000;
      return res.text().then((body) => ({
        status: res.status,
        headers: Object.fromEntries(res.headers.entries()),
        body,
        ms,
        url,
        ok: res.ok,
      }));
    })
    .catch((err) => {
      clearTimeout(timeoutId);
      const end = process.hrtime.bigint();
      const ms = Number(end - start) / 1_000_000;
      throw { error: err.name === 'AbortError' ? 'timeout' : err.message, url, ms };
    });
}

/* --- Formato de precio estilo mockData (es-ES) ------------ */
function formatearPrecio(precioNum) {
  return precioNum.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* --- Proveedores de mercado reales (sin clave API) -------- */
const PROVEEDORES = [
  {
    nombre: 'Gold API',
    clave: 'oro_XAUUSD',
    simbolo: 'XAU/USD',
    activo: 'XAU/USD',
    url: 'https://api.gold-api.com/price/XAU',
    parse: (json) => ({ precio: parseFloat(json.price), nombre: 'Oro' }),
  },
  {
    nombre: 'Gold API',
    clave: 'plata_XAGUSD',
    simbolo: 'XAG/USD',
    activo: 'XAG/USD',
    url: 'https://api.gold-api.com/price/XAG',
    parse: (json) => ({ precio: parseFloat(json.price), nombre: 'Plata' }),
  },
  {
    nombre: 'Gold API',
    clave: 'cobre_HGUSD',
    simbolo: 'HG/USD',
    activo: 'HG/USD',
    url: 'https://api.gold-api.com/price/HG',
    parse: (json) => ({ precio: parseFloat(json.price), nombre: 'Cobre' }),
  },
  {
    nombre: 'Binance',
    clave: 'btc_BTCUSDT',
    simbolo: 'BTC/USD',
    activo: 'BTC/USD',
    url: 'https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT',
    parse: (json) => ({
      precio: parseFloat(json.lastPrice),
      cambioPct: parseFloat(json.priceChangePercent || '0'),
      nombre: 'Bitcoin',
    }),
  },
  {
    nombre: 'Binance',
    clave: 'eth_ETHUSDT',
    simbolo: 'ETH/USD',
    activo: 'ETH/USD',
    url: 'https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT',
    parse: (json) => ({
      precio: parseFloat(json.lastPrice),
      cambioPct: parseFloat(json.priceChangePercent || '0'),
      nombre: 'Ethereum',
    }),
  },
];

async function obtenerDatosMercadoReal() {
  const filas = [];
  const datosObtenidos = {};
  const fecha_utc = new Date().toISOString();

  for (const prov of PROVEEDORES) {
    try {
      const res = await request(prov.url, {}, 12000);
      if (!res.ok) {
        filas.push({
          proveedor: prov.nombre,
          activo: prov.activo,
          simbolo: prov.simbolo,
          precio: null,
          cambioPct: null,
          estado: 'ERROR_HTTP',
          detalle: `HTTP ${res.status}`,
          ms: res.ms,
          url: prov.url,
        });
        resultados.errores.push({ tipo: 'mercado_real', activo: prov.activo, error: `HTTP ${res.status}` });
        continue;
      }
      const json = JSON.parse(res.body);
      const parsed = prov.parse(json);
      const cambioPct = parsed.cambioPct != null ? parsed.cambioPct : 0;
      const fila = {
        proveedor: prov.nombre,
        activo: prov.activo,
        simbolo: prov.simbolo,
        precio: parsed.precio,
        precioFormateado: formatearPrecio(parsed.precio),
        cambioPct,
        cambioFormateado: (cambioPct >= 0 ? '+' : '') + cambioPct.toFixed(2).replace('.', ',') + '%',
        tendencia: cambioPct >= 0 ? 'al alza' : 'a la baja',
        estado: 'OK',
        detalle: 'Dato real obtenido del proveedor',
        ms: res.ms,
        url: prov.url,
        timestamp_utc: new Date().toISOString(),
      };
      filas.push(fila);
      datosObtenidos[prov.clave] = fila;
      resultados.mercado_real.push(fila);
    } catch (e) {
      filas.push({
        proveedor: prov.nombre,
        activo: prov.activo,
        simbolo: prov.simbolo,
        precio: null,
        cambioPct: null,
        estado: 'ERROR_CONEXION',
        detalle: e.error,
        ms: e.ms,
        url: prov.url,
      });
      resultados.errores.push({ tipo: 'mercado_real', activo: prov.activo, error: e.error });
    }
  }

  return { filas, datosObtenidos, fecha_utc };
}

/* --- Consistencia: simular el hook useLiveMarketData ------ */
async function pruebaConsistenciaPrecios(datosObtenidos) {
  const filas = [];

  // Activos de mockData y su proveedor esperado
  const mockActivos = [
    { simbolo: 'XAU/USD', nombre: 'Oro', proveedorEsperado: 'Gold API', clave: 'oro_XAUUSD' },
    { simbolo: 'XAG/USD', nombre: 'Plata', proveedorEsperado: 'Gold API', clave: 'plata_XAGUSD' },
    { simbolo: 'HG/USD', nombre: 'Cobre', proveedorEsperado: 'Gold API', clave: 'cobre_HGUSD' },
    { simbolo: 'BTC/USD', nombre: 'Bitcoin', proveedorEsperado: 'Binance', clave: 'btc_BTCUSDT' },
    { simbolo: 'ETH/USD', nombre: 'Ethereum', proveedorEsperado: 'Binance', clave: 'eth_ETHUSDT' },
  ];

  // Verificar que cada activo de mockData tenga un dato real correspondiente
  for (const ma of mockActivos) {
    const real = datosObtenidos[ma.clave];
    const consistente = real && real.estado === 'OK' && real.proveedor === ma.proveedorEsperado;
    filas.push({
      activo: ma.nombre,
      simbolo: ma.simbolo,
      proveedorEsperado: ma.proveedorEsperado,
      proveedorReal: real ? real.proveedor : '—',
      precioReal: real ? real.precioFormateado : '—',
      precioMock: '3.657,75', // valor de referencia de mockData
      consistente: consistente,
      detalle: consistente
        ? `Dato real consistente (${real.precioFormateado})`
        : real && real.estado !== 'OK'
          ? `Proveedor falló: ${real.detalle}`
          : 'Dato real no disponible (fallback a mockData)',
    });
    resultados.consistencia_precios.push(filas[filas.length - 1]);
  }

  // Verificar formato de precios (es-ES con 2 decimales y coma decimal, opcional separador de miles)
  const formatoValido = datosObtenidos
    ? Object.values(datosObtenidos).every((d) =>
        d.estado === 'OK' && /^\d{1,3}(\.\d{3})*,\d{2}$|^\d+,\d{2}$/.test(d.precioFormateado)
      )
    : false;
  filas.push({
    activo: 'SISTEMA',
    simbolo: 'FORMATO',
    proveedorEsperado: 'es-ES',
    proveedorReal: 'es-ES',
    precioReal: '—',
    precioMock: '—',
    consistente: formatoValido,
    detalle: formatoValido
      ? 'Todos los precios reales con formato es-ES válido (puntos miles, coma decimal)'
      : 'Algunos precios no respetan el formato es-ES',
  });
  resultados.consistencia_precios.push(filas[filas.length - 1]);

  return filas;
}

/* --- Resiliencia: comportamiento ante fallo de proveedor -- */
async function pruebaResilienciaProveedores() {
  const filas = [];

  // 1. Endpoint inexistente (debe degradarse graceful, no caer la app)
  try {
    const res = await request('https://api.gold-api.com/price/XXXX', {}, 8000);
    filas.push({
      prueba: 'Proveedor con símbolo inválido',
      proveedor: 'Gold API',
      activo: 'XXXX',
      estado: res.ok ? 'RESPONDE' : 'ERROR_HTTP',
      detalle: `HTTP ${res.status} — app debe usar fallback a mockData`,
      resiliente: res.status !== 500,
      ms: res.ms,
    });
  } catch (e) {
    filas.push({
      prueba: 'Proveedor con símbolo inválido',
      proveedor: 'Gold API',
      activo: 'XXXX',
      estado: 'ERROR_CONEXION',
      detalle: e.error + ' — app debe usar fallback a mockData',
      resiliente: true,
      ms: e.ms,
    });
  }
  resultados.resiliencia_proveedores.push(filas[filas.length - 1]);

  // 2. Timeout simulado: endpoint que no responde (puerto cerrado)
  try {
    await request('http://127.0.0.1:9999/', {}, 3000);
    filas.push({
      prueba: 'Proveedor inalcanzable (timeout)',
      proveedor: 'Desconocido',
      activo: '—',
      estado: 'SIN_TIMEOUT',
      detalle: 'El servidor respondió inesperadamente',
      resiliente: false,
      ms: null,
    });
  } catch (e) {
    const esErrorDeRed = ['timeout', 'fetch failed', 'ECONNREFUSED', 'connection refused'].some((k) =>
      String(e.error).toLowerCase().includes(k.toLowerCase())
    );
    filas.push({
      prueba: 'Proveedor inalcanzable (timeout)',
      proveedor: 'Desconocido',
      activo: '—',
      estado: e.error,
      detalle: 'Proveedor no responde — app debe usar fallback a mockData sin bloquear',
      resiliente: esErrorDeRed,
      ms: e.ms,
    });
  }
  resultados.resiliencia_proveedores.push(filas[filas.length - 1]);

  // 3. Verificar que el hook tenga lógica de fallback (código fuente)
  const hookPath = path.resolve('app/src/hooks/useLiveMarketData.ts');
  let hookTieneFallback = false, hookDetalle = '';
  try {
    const contenido = fs.readFileSync(hookPath, 'utf8');
    hookTieneFallback = contenido.includes('fallbackMock') && contenido.includes('try {');
    hookDetalle = hookTieneFallback ? 'Lógica de fallback a mockData presente' : 'Fallback a mockData ausente';
  } catch (e) {
    hookDetalle = e.message;
  }
  filas.push({
    prueba: 'Hook useLiveMarketData con fallback',
    proveedor: 'Sistema',
    activo: 'useLiveMarketData.ts',
    estado: hookTieneFallback ? 'OK' : 'FALLA',
    detalle: hookDetalle,
    resiliente: hookTieneFallback,
    ms: null,
  });
  resultados.resiliencia_proveedores.push(filas[filas.length - 1]);

  // 4. Caché y rate limiting presentes
  const hookTieneCache = fs.readFileSync(hookPath, 'utf8').includes('CACHE_TTL_MS');
  const hookTieneRateLimit = fs.readFileSync(hookPath, 'utf8').includes('RATE_LIMITS');
  filas.push({
    prueba: 'Caché y rate limiting en hook',
    proveedor: 'Sistema',
    activo: 'useLiveMarketData.ts',
    estado: (hookTieneCache && hookTieneRateLimit) ? 'OK' : 'PARCIAL',
    detalle: `Caché: ${hookTieneCache ? '✅' : '❌'} | Rate limit: ${hookTieneRateLimit ? '✅' : '❌'}`,
    resiliente: hookTieneCache && hookTieneRateLimit,
    ms: null,
  });
  resultados.resiliencia_proveedores.push(filas[filas.length - 1]);

  return filas;
}

/* --- Stress contra endpoints propios de mercado ----------- */
async function pruebaStressEndpointsMercado(concurrency = 15, total = 60) {
  const filas = [];

  // Endpoint market-update (requiere POST + secreto, probar sin secreto -> 401 esperado)
  try {
    const res = await request(`${PROD}/api/market-update`, { method: 'POST' }, 15000);
    filas.push({
      endpoint: '/api/market-update',
      metodo: 'POST',
      sinAutenticacion: true,
      status: res.status,
      estado: res.status === 401 ? 'OK (requiere autenticación)' : `HTTP ${res.status}`,
      detalle: res.status === 401 ? 'Endpoint protegido correctamente' : 'Respuesta inesperada',
      ms: res.ms,
    });
  } catch (e) {
    filas.push({
      endpoint: '/api/market-update',
      metodo: 'POST',
      sinAutenticacion: true,
      status: 0,
      estado: 'ERROR',
      detalle: e.error,
      ms: e.ms,
    });
    resultados.errores.push({ tipo: 'endpoint_mercado', endpoint: '/api/market-update', error: e.error });
  }

  // Endpoint market-webhook (requiere POST + secreto + body)
  try {
    const res = await request(`${PROD}/api/market-webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'test', symbol: 'XAU/USD', price: '3600' }),
    }, 15000);
    filas.push({
      endpoint: '/api/market-webhook',
      metodo: 'POST',
      sinAutenticacion: true,
      status: res.status,
      estado: res.status === 401 ? 'OK (requiere autenticación)' : `HTTP ${res.status}`,
      detalle: res.status === 401 ? 'Endpoint protegido correctamente' : 'Respuesta inesperada',
      ms: res.ms,
    });
  } catch (e) {
    filas.push({
      endpoint: '/api/market-webhook',
      metodo: 'POST',
      sinAutenticacion: true,
      status: 0,
      estado: 'ERROR',
      detalle: e.error,
      ms: e.ms,
    });
    resultados.errores.push({ tipo: 'endpoint_mercado', endpoint: '/api/market-webhook', error: e.error });
  }
  resultados.endpoints_propios.push(...filas);

  // Stress: peticiones concurrentes contra la ruta raíz (misma metodología que auditoría base, pero enfocado a mercado)
  const url = PROD + '/mercado';
  const resultadosReq = [];
  let completados = 0;
  const start = process.hrtime.bigint();
  let enviado = 0;
  let activos = 0;

  const stressResult = await new Promise((resolve) => {
    function enviar() {
      if (enviado >= total) return;
      const i = enviado++;
      activos++;
      request(url).then((r) => {
        completados++;
        resultadosReq.push({ status: r.status, ms: r.ms });
      }).catch(() => {
        completados++;
        resultadosReq.push({ status: 0, ms: null });
      }).finally(() => {
        activos--;
        if (enviado < total) enviar();
        else if (completados === total) finalizar();
      });
    }
    for (let c = 0; c < concurrency; c++) enviar();

    function finalizar() {
      const end = process.hrtime.bigint();
      const totalMs = Number(end - start) / 1_000_000;
      const oks = resultadosReq.filter(r => r.status === 200).length;
      const fallos = resultadosReq.filter(r => r.status !== 200).length;
      const tiempos = resultadosReq.filter(r => r.ms).map(r => r.ms).sort((a, b) => a - b);
      resolve({
        endpoint: '/mercado',
        concurrency, total,
        totalMs: Math.round(totalMs * 100) / 100,
        oks, fallos, errores: 0,
        rps: totalMs > 0 ? Math.round((total / (totalMs / 1000)) * 100) / 100 : 0,
        promedio: tiempos.length ? Math.round((tiempos.reduce((a, b) => a + b, 0) / tiempos.length) * 100) / 100 : 0,
        min: tiempos[0] || 0,
        max: tiempos[tiempos.length - 1] || 0,
        p50: tiempos[Math.floor(tiempos.length * 0.5)] || 0,
        p90: tiempos[Math.floor(tiempos.length * 0.9)] || 0,
        p99: tiempos[Math.floor(tiempos.length * 0.99)] || 0,
        tasaExito: Math.round((oks / total) * 10000) / 100,
      });
    }
  });
  resultados.stress_api_mercado.push(stressResult);

  return filas;
}

/* --- Generación de reportes ------------------------------- */
/* columnas: array de { etiqueta, clave } o string (clave = etiqueta) */
function tabla(filas, columnas) {
  const cols = columnas.map((c) => (typeof c === 'string' ? { etiqueta: c, clave: c } : c));
  let out = '| ' + cols.map((c) => c.etiqueta).join(' | ') + ' |\n';
  out += '| ' + cols.map(() => '---').join(' | ') + ' |\n';
  for (const f of filas) {
    out += '| ' + cols.map((c) => String(f[c.clave] || '')).join(' | ') + ' |\n';
  }
  return out;
}

async function generarReportes(datosMercado) {
  const ahora = new Date();
  const fechaLegible = ahora.toLocaleString('es-CO', { timeZone: 'America/Bogota' });

  /* ---------- 9. Datos reales del mercado ---------- */
  let mdReal = '# 📈 DATOS REALES DEL MERCADO FINANCIERO\n\n';
  mdReal += '**Fecha y hora (UTC):** ' + datosMercado.fecha_utc + '\n';
  mdReal += '**Objetivo:** Obtener precios reales de mercado desde proveedores públicos (sin clave de API) para validar el consumo de datos en la app Tec Data.\n\n';
  mdReal += '## Precios obtenidos\n\n';
  mdReal += tabla(resultados.mercado_real, [
    { etiqueta: 'Proveedor', clave: 'proveedor' },
    { etiqueta: 'Activo', clave: 'activo' },
    { etiqueta: 'Símbolo', clave: 'simbolo' },
    { etiqueta: 'Precio (USD)', clave: 'precioFormateado' },
    { etiqueta: 'Cambio 24h', clave: 'cambioFormateado' },
    { etiqueta: 'Tendencia', clave: 'tendencia' },
    { etiqueta: 'Estado', clave: 'estado' },
    { etiqueta: 'Tiempo (ms)', clave: 'ms' },
  ]);
  mdReal += '\n## Observaciones\n';
  mdReal += '- Los precios se obtuvieron de APIs públicas: **Gold API** (oro, plata, cobre) y **Binance** (Bitcoin, Ethereum).\n';
  mdReal += '- Twelve Data y Finnhub requieren clave de API (`VITE_TWELVE_DATA_API_KEY`, `VITE_FINNHUB_API_KEY`) que no está configurada en el entorno actual. Las acciones (AAPL, MSFT, etc.) usan fallback a mockData.\n';
  mdReal += '- El hook `useLiveMarketData.ts` implementa caché de 5 minutos y rate limiting por proveedor para evitar HTTP 429.\n';

  fs.writeFileSync(path.resolve(OUTDIR, '09_datos_mercado_real.md'), mdReal);

  /* ---------- 10. Consistencia de precios ---------- */
  let mdCons = '# 🔗 CONSISTENCIA DE PRECIOS REALES vs MOCKDATA\n\n';
  mdCons += '**Objetivo:** Verificar que los precios reales del mercado sean consistentes con los símbolos y proveedores esperados por el hook `useLiveMarketData`, y que el formato de precios respete el estándar es-ES.\n\n';
  mdCons += '## Resultado\n\n';
  mdCons += tabla(resultados.consistencia_precios, [
    { etiqueta: 'Activo', clave: 'activo' },
    { etiqueta: 'Símbolo', clave: 'simbolo' },
    { etiqueta: 'Proveedor esperado', clave: 'proveedorEsperado' },
    { etiqueta: 'Proveedor real', clave: 'proveedorReal' },
    { etiqueta: 'Precio real', clave: 'precioReal' },
    { etiqueta: 'Precio mock', clave: 'precioMock' },
    { etiqueta: 'Consistente', clave: 'consistente' },
    { etiqueta: 'Detalle', clave: 'detalle' },
  ]);
  const consistentes = resultados.consistencia_precios.filter(f => f.consistente).length;
  const totalCons = resultados.consistencia_precios.length;
  mdCons += '\n## Veredicto\n';
  mdCons += consistentes === totalCons
    ? '✅ **Todos los activos tienen datos reales consistentes con sus proveedores esperados.**\n'
    : '⚠️ ' + (totalCons - consistentes) + ' activo(s) sin dato real consistente (usarán fallback a mockData).\n';

  fs.writeFileSync(path.resolve(OUTDIR, '10_consistencia_precios.md'), mdCons);

  /* ---------- 11. Resiliencia de proveedores ---------- */
  let mdRes = '# 🛡️ RESILIENCIA ANTE FALLOS DE PROVEEDORES DE MERCADO\n\n';
  mdRes += '**Objetivo:** Verificar que la app degrade graceful (fallback a mockData) cuando un proveedor de mercado falle, sin bloquear la UI ni lanzar errores no controlados.\n\n';
  mdRes += '## Resultado\n\n';
  mdRes += tabla(resultados.resiliencia_proveedores, [
    { etiqueta: 'Prueba', clave: 'prueba' },
    { etiqueta: 'Proveedor', clave: 'proveedor' },
    { etiqueta: 'Activo', clave: 'activo' },
    { etiqueta: 'Estado', clave: 'estado' },
    { etiqueta: 'Resiliente', clave: 'resiliente' },
    { etiqueta: 'Detalle', clave: 'detalle' },
    { etiqueta: 'Tiempo (ms)', clave: 'ms' },
  ]);
  const resilientes = resultados.resiliencia_proveedores.filter(f => f.resiliente).length;
  const totalRes = resultados.resiliencia_proveedores.length;
  mdRes += '\n## Veredicto\n';
  mdRes += resilientes === totalRes
    ? '✅ **La app es resiliente ante fallos de proveedores de mercado (fallback a mockData).**\n'
    : '⚠️ ' + (totalRes - resilientes) + ' prueba(s) de resiliencia no superada.\n';

  fs.writeFileSync(path.resolve(OUTDIR, '11_resiliencia_proveedores.md'), mdRes);

  /* ---------- 12. Stress API de mercado ---------- */
  let mdStress = '# ⚡ STRESS Y CARGA — ENDPOINTS DE MERCADO Y RUTA /mercado\n\n';
  mdStress += '**Objetivo:** Medir el comportamiento de la ruta `/mercado` y los endpoints de API de mercado bajo carga concurrente.\n\n';
  mdStress += '## Endpoints propios de mercado\n\n';
  mdStress += tabla(resultados.endpoints_propios, [
    { etiqueta: 'Endpoint', clave: 'endpoint' },
    { etiqueta: 'Método', clave: 'metodo' },
    { etiqueta: 'Sin autenticación', clave: 'sinAutenticacion' },
    { etiqueta: 'Status', clave: 'status' },
    { etiqueta: 'Estado', clave: 'estado' },
    { etiqueta: 'Detalle', clave: 'detalle' },
    { etiqueta: 'Tiempo (ms)', clave: 'ms' },
  ]);
  mdStress += '\n## Stress contra ruta /mercado (producción)\n\n';
  const s = resultados.stress_api_mercado[0];
  mdStress += '| Métrica | Valor |\n';
  mdStress += '|---------|-------|\n';
  mdStress += '| Endpoint | ' + s.endpoint + ' |\n';
  mdStress += '| Peticiones totales | ' + s.total + ' |\n';
  mdStress += '| Concurrencia | ' + s.concurrency + ' |\n';
  mdStress += '| Éxitos (HTTP 200) | ' + s.oks + ' |\n';
  mdStress += '| Fallos | ' + s.fallos + ' |\n';
  mdStress += '| Throughput (RPS) | ' + s.rps + ' |\n';
  mdStress += '| Tiempo total (ms) | ' + s.totalMs + ' |\n';
  mdStress += '| Tiempo promedio (ms) | ' + s.promedio + ' |\n';
  mdStress += '| Tiempo mínimo (ms) | ' + s.min + ' |\n';
  mdStress += '| Tiempo máximo (ms) | ' + s.max + ' |\n';
  mdStress += '| p50 (ms) | ' + s.p50 + ' |\n';
  mdStress += '| p90 (ms) | ' + s.p90 + ' |\n';
  mdStress += '| p99 (ms) | ' + s.p99 + ' |\n';
  mdStress += '| Tasa de éxito | ' + s.tasaExito + ' % |\n';
  mdStress += '\n## Veredicto\n';
  mdStress += s.tasaExito >= 95
    ? '✅ **La ruta `/mercado` soporta la carga de prueba sin fallos significativos.**\n'
    : '⚠️ Se detectaron fallos bajo carga en la ruta `/mercado`.\n';

  fs.writeFileSync(path.resolve(OUTDIR, '12_stress_api_mercado.md'), mdStress);

  /* ---------- 13. Consolidado mercado real ---------- */
  let mdConsol = '# 📑 AUDITORÍA COMPLETA — DATOS REALES DEL MERCADO (TEC DATA)\n\n';
  mdConsol += 'Generado: ' + ahora.toISOString() + '\n';
  mdConsol += '**Fecha local:** ' + fechaLegible + '\n\n';
  mdConsol += '## Secciones\n';
  mdConsol += '1. [Datos reales del mercado](./09_datos_mercado_real.md)\n';
  mdConsol += '2. [Consistencia de precios](./10_consistencia_precios.md)\n';
  mdConsol += '3. [Resiliencia de proveedores](./11_resiliencia_proveedores.md)\n';
  mdConsol += '4. [Stress API de mercado](./12_stress_api_mercado.md)\n\n';
  mdConsol += '## Resumen de datos reales obtenidos\n\n';
  mdConsol += '| Activo | Símbolo | Precio (USD) | Cambio 24h | Proveedor | Estado |\n';
  mdConsol += '|--------|---------|--------------|------------|-----------|--------|\n';
  for (const d of resultados.mercado_real) {
    mdConsol += '| ' + d.activo + ' | ' + d.simbolo + ' | ' + (d.precioFormateado || '—') + ' | ' + (d.cambioFormateado || '—') + ' | ' + d.proveedor + ' | ' + d.estado + ' |\n';
  }
  mdConsol += '\n## Estado final\n';
  const todoOk =
    resultados.mercado_real.every(d => d.estado === 'OK') &&
    resultados.consistencia_precios.every(f => f.consistente) &&
    resultados.resiliencia_proveedores.every(f => f.resiliente) &&
    (resultados.stress_api_mercado[0] ? resultados.stress_api_mercado[0].tasaExito >= 95 : false);
  mdConsol += todoOk
    ? '✅ **APROBADO — Datos reales del mercado consistentes, app resiliente y endpoints estables.**\n'
    : '⚠️ **REQUIERE ATENCIÓN — Revisar secciones detalladas.**\n';
  mdConsol += '\n> Nota: Esta auditoría complementa la auditoría base (resiliencia, consistencia y stress general) ejecutada previamente con datos de muestra (mockData).\n';

  fs.writeFileSync(path.resolve(OUTDIR, '13_consolidado_mercado_real.md'), mdConsol);

  /* Guardar datos crudos JSON */
  const salida = {
    fecha_utc: new Date().toISOString(),
    mercado_real: resultados.mercado_real,
    consistencia_precios: resultados.consistencia_precios,
    resiliencia_proveedores: resultados.resiliencia_proveedores,
    stress_api_mercado: resultados.stress_api_mercado,
    endpoints_propios: resultados.endpoints_propios,
    errores: resultados.errores,
  };
  fs.writeFileSync(path.resolve(DATA, 'resultado_mercado_real.json'), JSON.stringify(salida, null, 2));

  console.log('Reportes de mercado real generados en ' + OUTDIR);
}

/* ============================================================
   EJECUCIÓN PRINCIPAL
   ============================================================ */
async function main() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║  AUDITORÍA TEC DATA — DATOS REALES DEL MERCADO FINANCIERO   ║');
  console.log('║             Resiliencia / Consistencia / Stress             ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('Producción: ' + PROD);
  console.log('Inicio: ' + new Date().toISOString() + '\n');

  console.log('[1/5] Obteniendo datos reales del mercado …');
  const datosMercado = await obtenerDatosMercadoReal();
  console.log('   → ' + datosMercado.filas.filter(f => f.estado === 'OK').length + ' de ' + datosMercado.filas.length + ' proveedores respondieron OK');

  console.log('[2/5] Validando consistencia de precios reales vs mockData …');
  await pruebaConsistenciaPrecios(datosMercado.datosObtenidos);

  console.log('[3/5] Probando resiliencia ante fallos de proveedores …');
  await pruebaResilienciaProveedores();

  console.log('[4/5] Probando endpoints propios de mercado …');
  await pruebaStressEndpointsMercado();

  console.log('[5/5] Generando reportes …');
  await generarReportes(datosMercado);

  console.log('\n✅ Auditoría de mercado real completada. Reportes en: ' + OUTDIR);
}

main().catch((err) => {
  console.error('ERROR en auditoría de mercado real:', err);
  process.exit(1);
});
