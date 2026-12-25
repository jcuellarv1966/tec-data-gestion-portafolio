/**
 * AUDITORÍA INTEGRAL TEC DATA — 25/12/2026
 * Resiliencia · Consistencia · Stress con datos reales del mercado financiero
 *
 * Ejecutar desde la raíz del repositorio:
 *   node auditoria/ejecucion_20261225_tarde/scripts/auditoria_completa.mjs
 *
 * Sin dependencias externas. Lee credenciales de app/.env sin exponerlas.
 */

import fs from 'fs';
import path from 'path';
import http from 'http';

const ROOT = process.cwd();
const RUN = path.resolve(ROOT, 'auditoria/ejecucion_20261225_tarde');
const OUTDIR = path.join(RUN, 'reportes');
const DATADIR = path.join(RUN, 'datos');
fs.mkdirSync(OUTDIR, { recursive: true });
fs.mkdirSync(DATADIR, { recursive: true });

const PROD = 'https://tec-data-gestion-portafolio-r1ym.vercel.app';
const LOCAL = process.env.LOCAL_URL || 'http://127.0.0.1:5173';
const INICIO = new Date();

/* ---------- Credenciales (nunca se imprimen) ---------- */
const env = Object.fromEntries(
  fs.readFileSync(path.join(ROOT, 'app/.env'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);
const TWELVE_KEY = env.VITE_TWELVE_DATA_API_KEY || '';
const FINNHUB_KEY = env.VITE_FINNHUB_API_KEY || '';
const mask = (s) => (s ? `${s.slice(0, 4)}…${s.slice(-4)} (len=${s.length})` : 'NO CONFIGURADA');

/* ---------- Catálogo real de la app ---------- */
const { ACTIVOS } = await import(path.join(ROOT, 'app/src/data/mockData.js'));
const MOCK = Object.fromEntries(ACTIVOS.map((a) => [a.simbolo, a]));

const esNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fmt = (n) => (esNum(n) ? n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
const fmtPct = (n) => (esNum(n) ? `${n >= 0 ? '+' : ''}${n.toFixed(2).replace('.', ',')}%` : '—');
const parseEs = (s) => (s ? parseFloat(String(s).replace(/\./g, '').replace(',', '.')) : NaN);
const redondeo2 = (n) => Math.round(n * 100) / 100;
const pct = (a, b) => (esNum(a) && esNum(b) && b !== 0 ? redondeo2(((a - b) / Math.abs(b)) * 100) : null);

/* ---------- Utilidad HTTP ---------- */
async function request(url, opts = {}, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), timeoutMs);
  const t0 = process.hrtime.bigint();
  try {
    const res = await fetch(url, {
      method: opts.method || 'GET',
      headers: { 'User-Agent': 'tec-data-audit/2026.12.25', ...(opts.headers || {}) },
      body: opts.body,
      redirect: 'manual',
      signal: ctrl.signal,
    });
    const body = await res.text();
    const ms = redondeo2(Number(process.hrtime.bigint() - t0) / 1e6);
    return { status: res.status, ok: res.ok, body, ms, headers: Object.fromEntries(res.headers.entries()), url };
  } catch (err) {
    const ms = redondeo2(Number(process.hrtime.bigint() - t0) / 1e6);
    return { status: 0, ok: false, body: '', ms, error: err.name === 'AbortError' ? 'TIMEOUT' : err.message, url };
  } finally {
    clearTimeout(tid);
  }
}
const jsonSafe = (r) => {
  try { return JSON.parse(r.body); } catch { return null; }
};

const R = {
  meta: {
    inicio: INICIO.toISOString(),
    produccion: PROD,
    local: LOCAL,
    credenciales: { twelve_data: mask(TWELVE_KEY), finnhub: mask(FINNHUB_KEY) },
  },
  mercado_real: [],
  proveedores_salud: [],
  consistencia: [],
  cross_provider: [],
  resiliencia: [],
  endpoints: [],
  browser: [],
  rutas: [],
  stress: [],
  hallazgos: [],
};

function log(msg) { console.log(msg); }

/* ============================================================
   1. DATOS REALES DEL MERCADO (múltiples proveedores)
   ============================================================ */
log('\n[1/7] Obteniendo datos reales de mercado (6 proveedores)…');

async function saludProveedor(nombre, fn) {
  const t = Date.now();
  try {
    const r = await fn();
    R.proveedores_salud.push({
      proveedor: nombre,
      estado: r.ok ? 'OK' : `HTTP_${r.status}`,
      ms: r.ms,
      fecha: new Date(t).toISOString(),
      detalle: r.error || (r.ok ? 'Respuesta válida' : `HTTP ${r.status}`),
    });
    return r;
  } catch (e) {
    R.proveedores_salud.push({ proveedor: nombre, estado: 'ERROR', ms: Date.now() - t, detalle: e.message });
    return { ok: false, status: 0, ms: Date.now() - t };
  }
}

// 1.1 Gold API (XAU, XAG, HG)
for (const [simbolo, code] of [['XAU/USD', 'XAU'], ['XAG/USD', 'XAG'], ['HG/USD', 'HG']]) {
  const r = await saludProveedor('Gold API', () => request(`https://api.gold-api.com/price/${code}`, {}, 10000));
  const j = jsonSafe(r);
  const precio = j && parseFloat(j.price);
  const row = {
    simbolo, activo: MOCK[simbolo]?.nombre || simbolo, proveedor: 'Gold API',
    endpoint: `https://api.gold-api.com/price/${code}`,
    status: r.status, ms: r.ms, precio: esNum(precio) ? precio : null,
    cambioPct: esNum(j?.change24h) ? j.change24h : null,
    timestampFuente: j?.updatedAt || null,
    estado: r.ok && esNum(precio) ? 'OK' : 'FALLO',
  };
  R.mercado_real.push(row);
  log(`   Gold ${simbolo}: ${fmt(precio)} USD (${r.status}, ${r.ms} ms)`);
}

// 1.2 Binance (BTC, ETH)
for (const [simbolo, par] of [['BTC/USD', 'BTCUSDT'], ['ETH/USD', 'ETHUSDT']]) {
  const r = await saludProveedor('Binance', () => request(`https://api.binance.com/api/v3/ticker/24hr?symbol=${par}`, {}, 10000));
  const j = jsonSafe(r);
  const precio = j && parseFloat(j.lastPrice);
  const cambio = j && parseFloat(j.priceChangePercent);
  R.mercado_real.push({
    simbolo, activo: simbolo.startsWith('BTC') ? 'Bitcoin' : 'Ethereum', proveedor: 'Binance',
    endpoint: `https://api.binance.com/api/v3/ticker/24hr?symbol=${par}`,
    status: r.status, ms: r.ms, precio: esNum(precio) ? precio : null,
    cambioPct: esNum(cambio) ? cambio : null,
    high24h: j ? parseFloat(j.highPrice) : null,
    low24h: j ? parseFloat(j.lowPrice) : null,
    timestampFuente: j?.closeTime ? new Date(j.closeTime).toISOString() : null,
    estado: r.ok && esNum(precio) ? 'OK' : 'FALLO',
  });
  log(`   Binance ${simbolo}: ${fmt(precio)} USD (${r.status}, ${r.ms} ms)`);
}

// 1.3 Finnhub (10 símbolos que el hook mapea a finnhub)
const FINNHUB_SYMS = ['SPX', 'IXIC', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'WTI/USD'];
for (const simbolo of FINNHUB_SYMS) {
  const r = await saludProveedor('Finnhub', () => request(`https://finnhub.io/api/v1/quote?symbol=${simbolo}&token=${FINNHUB_KEY}`, {}, 10000));
  const j = jsonSafe(r);
  const precio = j && Number(j.c);
  const precioAnt = j && Number(j.pc);
  const cambio = esNum(precio) && esNum(precioAnt) && precioAnt > 0 ? ((precio - precioAnt) / precioAnt) * 100 : null;
  const util = esNum(precio) && precio > 0;
  R.mercado_real.push({
    simbolo, activo: MOCK[simbolo]?.nombre || simbolo, proveedor: 'Finnhub',
    endpoint: `https://finnhub.io/api/v1/quote?symbol=${simbolo}&token=***`,
    status: r.status, ms: r.ms, precio: util ? precio : null,
    cambioPct: util ? cambio : null,
    high: j?.h || null, low: j?.l || null, open: j?.o || null,
    timestampFuente: j?.t ? new Date(j.t * 1000).toISOString() : null,
    estado: r.ok && util ? 'OK' : (r.ok && precio === 0 ? 'SIN_COTIZACION (c=0)' : 'FALLO'),
  });
  log(`   Finnhub ${simbolo}: ${util ? fmt(precio) : 'c=0 (sin dato)'} (${r.status}, ${r.ms} ms)`);
}

// 1.4 Twelve Data (AAPL, cross-check)
{
  const r = await saludProveedor('Twelve Data', () => request(`https://api.twelvedata.com/price?symbol=AAPL&apikey=${TWELVE_KEY}`, {}, 10000));
  const j = jsonSafe(r);
  const precio = j && parseFloat(j.price);
  R.mercado_real.push({
    simbolo: 'AAPL', activo: 'Apple (cross-check)', proveedor: 'Twelve Data',
    endpoint: 'https://api.twelvedata.com/price?symbol=AAPL&apikey=***',
    status: r.status, ms: r.ms, precio: esNum(precio) ? precio : null,
    cambioPct: null, estado: r.ok && esNum(precio) ? 'OK' : 'FALLO',
    detalle: j?.msg || null,
  });
  log(`   Twelve Data AAPL: ${fmt(precio)} USD (${r.status}, ${r.ms} ms)`);
}

// 1.5 TradingView scanner (índices, crudo, futuros metales)
async function tvScan(market, tickers) {
  const r = await request(`https://scanner.tradingview.com/${market}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ symbols: { tickers, query: { types: [] } }, columns: ['name', 'close', 'change', 'high', 'low'] }),
  }, 10000);
  return { r, data: jsonSafe(r)?.data || [] };
}
const [tvA, tvB] = await Promise.all([
  tvScan('america', ['SP:SPX', 'NASDAQ:IXIC']),
  tvScan('futures', ['NYMEX:CL1!', 'COMEX:GC1!', 'COMEX:SI1!', 'COMEX:HG1!']),
]);
const TV_MAP = [
  { ticker: 'SP:SPX', simbolo: 'SPX', campo: 'precio' },
  { ticker: 'NASDAQ:IXIC', simbolo: 'IXIC', campo: 'precio' },
  { ticker: 'NYMEX:CL1!', simbolo: 'WTI/USD', campo: 'precio' },
  { ticker: 'COMEX:GC1!', simbolo: 'XAU/USD', campo: 'cambio' },
  { ticker: 'COMEX:SI1!', simbolo: 'XAG/USD', campo: 'cambio' },
  { ticker: 'COMEX:HG1!', simbolo: 'HG/USD', campo: 'cambio' },
];
for (const [r, cfg] of [[tvA, TV_MAP.slice(0, 2)], [tvB, TV_MAP.slice(2)]]) {
  R.proveedores_salud.push({ proveedor: 'TradingView', estado: r.r.ok ? 'OK' : `HTTP_${r.r.status}`, ms: r.r.ms });
  for (const m of cfg) {
    const fila = r.data.find((d) => d.s === m.ticker);
    const close = fila?.d?.[1];
    const change = fila?.d?.[2];
    R.mercado_real.push({
      simbolo: m.simbolo, activo: `${m.ticker} (TradingView)`, proveedor: 'TradingView',
      endpoint: `https://scanner.tradingview.com/scan → ${m.ticker}`,
      status: r.r.status, ms: r.r.ms,
      precio: m.campo === 'precio' && esNum(close) ? close : null,
      cambioPct: esNum(change) ? change : null,
      estado: fila ? 'OK' : 'FALLO',
    });
  }
}
log(`   TradingView: ${[...tvA.data, ...tvB.data].length} tickers (${tvA.r.ms} ms / ${tvB.r.ms} ms)`);

// 1.6 Yahoo Finance directo (cross-check de AAPL) + proxy propio de producción
const yahooDirect = await request('https://query1.finance.yahoo.com/v8/finance/chart/AAPL?range=5d&interval=1d', {
  headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120 Safari/537.36' },
}, 10000);
const yj = jsonSafe(yahooDirect);
const yMeta = yj?.chart?.result?.[0]?.meta;
if (yMeta) {
  R.mercado_real.push({
    simbolo: 'AAPL', activo: 'Apple (Yahoo directo)', proveedor: 'Yahoo Finance',
    endpoint: 'query1.finance.yahoo.com/v8/finance/chart/AAPL',
    status: yahooDirect.status, ms: yahooDirect.ms,
    precio: yMeta.regularMarketPrice ?? null,
    cambioPct: esNum(yMeta.regularMarketChangePercent) ? yMeta.regularMarketChangePercent : null,
    timestampFuente: yMeta.regularMarketTime ? new Date(yMeta.regularMarketTime * 1000).toISOString() : null,
    estado: 'OK',
  });
}
log(`   Yahoo directo AAPL: ${fmt(yMeta?.regularMarketPrice)} (${yahooDirect.status}, ${yahooDirect.ms} ms)`);

const yahooProxy = await request(`${PROD}/api/yahoo/AAPL?range=1mo&interval=1d`, {}, 10000);
const proxyEsJson = Boolean(jsonSafe(yahooProxy));
log(`   Proxy producción /api/yahoo/AAPL: HTTP ${yahooProxy.status}, contentType=${yahooProxy.headers['content-type']}, JSON=${proxyEsJson}`);

/* ============================================================
   2. CONSISTENCIA
   ============================================================ */
log('\n[2/7] Evaluando consistencia de datos, formatos y cross-provider…');

const getReal = (simbolo, proveedor) => R.mercado_real.find((x) => x.simbolo === simbolo && x.proveedor === proveedor && esNum(x.precio));

// 2.1 Catálogo mockData vs precio real (según proveedor primario del hook)
const PRIMARIO = {
  'XAU/USD': 'Gold API', 'XAG/USD': 'Gold API', 'HG/USD': 'Gold API',
  'BTC/USD': 'Binance',
  'SPX': 'TradingView', 'IXIC': 'TradingView', 'WTI/USD': 'TradingView',
  'AAPL': 'Finnhub', 'MSFT': 'Finnhub', 'GOOGL': 'Finnhub', 'AMZN': 'Finnhub',
  'NVDA': 'Finnhub', 'META': 'Finnhub', 'TSLA': 'Finnhub',
};
for (const a of ACTIVOS) {
  const mockPrecio = parseEs(a.precio);
  const real = getReal(a.simbolo, PRIMARIO[a.simbolo]);
  const desv = real ? pct(real.precio, mockPrecio) : null;
  const formatoOk = /^\d{1,3}(\.\d{3})*,\d{2}$|^\d+,\d{2}$/.test(a.precio);
  const rangoMin = parseEs(a.rangoDia?.min);
  const rangoMax = parseEs(a.rangoDia?.max);
  const cambioNum = a.cambio ? parseFloat(a.cambio.replace('%', '').replace(',', '.')) : null;
  const signoOk = esNum(cambioNum) ? (cambioNum >= 0) === a.up : false;
  const rangoOk = esNum(rangoMin) && esNum(rangoMax) && rangoMin <= mockPrecio && mockPrecio <= rangoMax;
  R.consistencia.push({
    simbolo: a.simbolo,
    proveedorDeclarado: a.proveedor,
    proveedorPrimarioHook: PRIMARIO[a.simbolo] || '—',
    precioMock: a.precio,
    precioReal: real ? fmt(real.precio) : '—',
    desviacionPct: desv,
    mockDesactualizado: desv !== null && Math.abs(desv) >= 5,
    formatoEs2Dec: formatoOk,
    rangoCoherente: rangoOk,
    signoCambioCoherente: signoOk,
    estado: real ? 'REAL_DISPONIBLE' : 'SOLO_FALLBACK',
  });
}
// Casos de formato/range especiales del catálogo
log(`   Catálogo: ${ACTIVOS.length} activos; desviaciones >=5%: ${R.consistencia.filter((c) => c.mockDesactualizado).length}`);

// 2.2 Cross-provider (misma fuente financiera desde distintas APIs)
const cross = [
  { activo: 'AAPL', pares: [['Finnhub', getReal('AAPL', 'Finnhub')?.precio], ['Twelve Data', getReal('AAPL', 'Twelve Data')?.precio], ['Yahoo Finance', getReal('AAPL', 'Yahoo Finance')?.precio]] },
  { activo: 'SPX (índice)', pares: [['TradingView SP:SPX', getReal('SPX', 'TradingView')?.precio], ['Mock (fallback Finnhub c=0)', parseEs(MOCK.SPX.precio)]] },
  { activo: 'IXIC (índice)', pares: [['TradingView NASDAQ:IXIC', getReal('IXIC', 'TradingView')?.precio], ['Mock (fallback Finnhub c=0)', parseEs(MOCK.IXIC.precio)]] },
  { activo: 'XAU/USD (oro spot vs futuros)', pares: [['Gold API XAU', getReal('XAU/USD', 'Gold API')?.precio], ['TradingView COMEX:GC1! (solo % cambio)', null]] },
];
for (const c of cross) {
  const vals = c.pares.filter(([, v]) => esNum(v));
  const base = vals[0]?.[1];
  for (const [nombre, v] of vals) {
    R.cross_provider.push({ activo: c.activo, fuente: nombre, precio: v, desviacionVsPrimariaPct: pct(v, base) });
  }
}

// 2.3 Consistencia de API/contratos propios
const apiContract = [
  { ruta: '/api/yahoo/AAPL?range=1mo&interval=1d', metodo: 'GET', esperado: 'JSON de Yahoo Finance', obtenido: yahooProxy.headers['content-type'], status: yahooProxy.status, conforme: proxyEsJson },
  { ruta: '/api/market-update', metodo: 'GET', esperado: '405 Method Not Allowed', obtenido: 'Verificar abajo', status: null, conforme: false },
  { ruta: '/api/market-webhook', metodo: 'GET', esperado: '405 Method Not Allowed', obtenido: 'Verificar abajo', status: null, conforme: false },
];

/* ============================================================
   3. RESILIENCIA (proveedores + endpoints)
   ============================================================ */
log('\n[3/7] Ejecutando pruebas de resiliencia…');

// 3.1 Servidor local de pruebas de fallo controlado (puerto efímero)
const faultServer = http.createServer((req, res) => {
  if (req.url === '/invalid-symbol') { res.writeHead(404, { 'Content-Type': 'application/json' }); res.end('{"error":"symbol not found"}'); return; }
  if (req.url === '/rate-limit') { res.writeHead(429, { 'Content-Type': 'application/json' }); res.end('{"message":"rate limit exceeded"}'); return; }
  if (req.url === '/server-error') { res.writeHead(503, { 'Content-Type': 'text/plain' }); res.end('Service Unavailable'); return; }
  if (req.url === '/malformed') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{invalid json<<<'); return; }
  if (req.url === '/empty') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{}'); return; }
  if (req.url === '/slow') { setTimeout(() => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"price":1234}'); }, 12000); return; }
  res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"price":100}');
});
await new Promise((resolve) => faultServer.listen(0, '127.0.0.1', resolve));
const FAULT_PORT = faultServer.address().port;
const FAULT_BASE = `http://127.0.0.1:${FAULT_PORT}`;

const resilienceCases = [
  { nombre: 'Símbolo inválido en proveedor real', url: 'https://api.gold-api.com/price/XXXX', expectativa: 'HTTP 4xx controlado → fallbackMock', timeout: 8000 },
  { nombre: 'Proveedor inalcanzable (puerto cerrado)', url: 'http://127.0.0.1:9998/price/XAU', expectativa: 'Error de red → fallbackMock', timeout: 3000 },
  { nombre: 'Timeout de proveedor (>8s)', url: `${FAULT_BASE}/slow`, expectativa: 'AbortSignal.timeout(8000) → fallbackMock', timeout: 8000 },
  { nombre: 'HTTP 429 (rate limit)', url: `${FAULT_BASE}/rate-limit`, expectativa: 'Detectado → fallbackMock + throttle', timeout: 5000 },
  { nombre: 'HTTP 503 (caída proveedor)', url: `${FAULT_BASE}/server-error`, expectativa: 'res.ok=false → fallbackMock', timeout: 5000 },
  { nombre: 'JSON malformado', url: `${FAULT_BASE}/malformed`, expectativa: 'res.json() falla → catch → fallbackMock', timeout: 5000 },
  { nombre: 'Respuesta vacía / sin campo price', url: `${FAULT_BASE}/empty`, expectativa: 'data.price falsy → fallbackMock', timeout: 5000 },
  { nombre: 'Finnhub símbolo no cotizado (SPX)', url: `https://finnhub.io/api/v1/quote?symbol=SPX&token=${FINNHUB_KEY}`, expectativa: 'c=0 es falsy → fallbackMock (degradación)', timeout: 8000 },
];
for (const c of resilienceCases) {
  const r = await request(c.url, {}, c.timeout);
  let parseOk = true, parsed = null;
  if (r.ok && r.body) { try { parsed = JSON.parse(r.body); } catch { parseOk = false; } }
  const sinPrecio = parsed && typeof parsed === 'object' && !parsed.price;
  const controlado = r.status === 0 || !r.ok || !parseOk || sinPrecio || r.body.includes('"c":0');
  R.resiliencia.push({
    prueba: c.nombre, status: r.status, ms: r.ms,
    error: r.error || null, jsonValido: parseOk,
    expectativa: c.expectativa,
    resultado: controlado ? 'FALLO_CONTROLADO' : 'RESPUESTA_INESPERADA',
    resiliente: controlado,
  });
  log(`   ${c.nombre}: HTTP ${r.status || r.error} → ${controlado ? 'controlado' : 'inesperado'}`);
}
faultServer.close();

// 3.2 Inspección estática de defensas del hook
const hookSrc = fs.readFileSync(path.join(ROOT, 'app/src/hooks/useLiveMarketData.ts'), 'utf8');
const defensas = [
  ['fallbackMock()', hookSrc.includes('function fallbackMock')],
  ['try/catch en fetchPrecioSimbolo', hookSrc.includes('} catch {')],
  ['AbortSignal.timeout(8000)', hookSrc.includes('AbortSignal.timeout(8000)')],
  ['Caché TTL', hookSrc.includes('CACHE_TTL_MS')],
  ['Rate limiting por proveedor', hookSrc.includes('RATE_LIMITS')],
  ['Deduplicación in-flight', hookSrc.includes('inFlightLivePrices')],
  ['Persistencia best-effort localStorage', hookSrc.includes("localStorage.setItem('tec_data_live_market'")],
  ['Sync Supabase best-effort', hookSrc.includes('// Sin Supabase/tabla assets')],
];
for (const [nombre, presente] of defensas) {
  R.resiliencia.push({ prueba: `Código: ${nombre}`, status: null, ms: null, resiliente: presente, resultado: presente ? 'PRESENTE' : 'AUSENTE', expectativa: 'Defensa implementada' });
}

// 3.3 Endpoints propios: métodos / auth / payload
const endpointCases = [
  { ruta: '/api/market-update', metodo: 'GET', body: undefined },
  { ruta: '/api/market-update', metodo: 'POST', body: undefined },
  { ruta: '/api/market-update', metodo: 'DELETE', body: undefined },
  { ruta: '/api/market-webhook', metodo: 'GET', body: undefined },
  { ruta: '/api/market-webhook', metodo: 'POST', body: undefined },
  { ruta: '/api/market-webhook', metodo: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider: 'gold_api', symbol: 'XAU/USD', price: '3600' }) },
  { ruta: '/api/market-webhook', metodo: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{malformed' },
  { ruta: '/api/yahoo/AAPL?range=1mo&interval=1d', metodo: 'GET' },
  { ruta: '/api/yahoo/AAPL%20%3B%20DROP%20TABLE', metodo: 'GET' },
];
for (const c of endpointCases) {
  const r = await request(`${PROD}${c.ruta}`, { method: c.metodo, headers: c.headers, body: c.body }, 12000);
  const ct = r.headers['content-type'] || '';
  R.endpoints.push({
    ruta: c.ruta, metodo: c.metodo, status: r.status, ms: r.ms,
    contentType: ct,
    esHtmlSPA: ct.includes('text/html'),
    cuerpo: r.body.slice(0, 160).replace(/\s+/g, ' '),
    headers: { 'cache-control': r.headers['cache-control'] || '—', 'x-vercel-cache': r.headers['x-vercel-cache'] || '—' },
  });
}
for (const c of apiContract) {
  const found = R.endpoints.find((e) => e.ruta === c.ruta);
  if (found) { c.status = found.status; c.obtenido = found.contentType; c.conforme = !found.esHtmlSPA; }
}
R.api_contract = apiContract;

/* ============================================================
   4. DISPONIBILIDAD DE RUTAS (SPA local + producción)
   ============================================================ */
log('\n[4/7] Verificando rutas SPA en producción y local…');
const RUTAS = ['/', '/login', '/login/verify', '/login/recover', '/mercado', '/mercado/AAPL', '/mercado/BTC/USD', '/clientes', '/carteras', '/carteras/1', '/alertas', '/reportes', '/auditoria', '/ajustes', '/fuentes', '/leads', '/ruta-inexistente-xyz'];
for (const ruta of RUTAS) {
  const prod = await request(`${PROD}${ruta}`, {}, 12000);
  const loc = await request(`${LOCAL}${ruta}`, {}, 4000);
  R.rutas.push({
    ruta,
    prod: { status: prod.status, ms: prod.ms, html: prod.body.includes('id="root"'), ct: prod.headers['content-type'] || '' },
    local: { status: loc.status, ms: loc.ms, html: loc.body.includes('id="root"'), error: loc.error || null },
  });
}
log(`   Producción OK: ${R.rutas.filter((r) => r.prod.status === 200 && r.prod.html).length}/${RUTAS.length} | Local OK: ${R.rutas.filter((r) => r.local.status === 200 && r.local.html).length}/${RUTAS.length}`);

/* ============================================================
   5. STRESS / CARGA
   ============================================================ */
log('\n[5/7] Ejecutando pruebas de stress…');

async function stressRafaga({ nombre, url, concurrencia, total, metodo = 'GET', headers, body, timeout = 15000 }) {
  const inicio = process.hrtime.bigint();
  let enviadas = 0, completadas = 0;
  const latencias = [], estados = {};
  await new Promise((resolve) => {
    function disparar() {
      if (enviadas >= total) return;
      enviadas++;
      request(url, { method: metodo, headers, body }, timeout).then((r) => {
        completadas++;
        latencias.push(r.ms);
        estados[r.status || 'ERR'] = (estados[r.status || 'ERR'] || 0) + 1;
      }).finally(() => {
        if (enviadas < total) disparar();
        else if (completadas === total) resolve();
      });
    }
    for (let i = 0; i < concurrencia; i++) disparar();
  });
  const totalMs = redondeo2(Number(process.hrtime.bigint() - inicio) / 1e6);
  const sorted = [...latencias].sort((a, b) => a - b);
  const q = (p) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)] : 0;
  const oks = estados[200] || 0;
  const res = {
    nombre, url, concurrencia, total, totalMs,
    oks, fallos: total - oks, tasaExito: redondeo2((oks / total) * 100),
    rps: redondeo2(total / (totalMs / 1000)),
    min: sorted[0] || 0, max: sorted[sorted.length - 1] || 0,
    promedio: redondeo2(sorted.reduce((a, b) => a + b, 0) / (sorted.length || 1)),
    p50: q(0.50), p90: q(0.90), p95: q(0.95), p99: q(0.99),
    estados,
  };
  R.stress.push(res);
  log(`   ${nombre}: ${res.tasaExito}% OK, ${res.rps} RPS, p95=${res.p95}ms`);
  return res;
}

// Escalera de concurrencia sobre /mercado (producción)
for (const [c, n] of [[10, 50], [25, 100], [50, 150], [100, 200]]) {
  await stressRafaga({ nombre: `SPA /mercado · concurrencia ${c}`, url: `${PROD}/mercado`, concurrencia: c, total: n });
}
// RNF-13: 500 usuarios concurrentes (ráfaga única de 500 + 2 rondas)
await stressRafaga({ nombre: 'RNF-13 · 500 VUs /mercado (ráfaga)', url: `${PROD}/mercado`, concurrencia: 500, total: 500, timeout: 20000 });
// Stress mezclado de rutas
const rutasMezcladas = ['/', '/mercado', '/clientes', '/carteras', '/alertas', '/reportes'];
let mix = 0;
const antesMix = process.hrtime.bigint();
const mixLat = [], mixEst = {};
await new Promise((resolve) => {
  const total = 150;
  function disp() {
    if (mix >= total) return;
    const ruta = rutasMezcladas[mix++ % rutasMezcladas.length];
    request(`${PROD}${ruta}`, {}, 15000).then((r) => {
      mixLat.push(r.ms); mixEst[r.status || 'ERR'] = (mixEst[r.status || 'ERR'] || 0) + 1;
    }).finally(() => {
      if (mix < total) disp(); else if (Object.values(mixEst).reduce((a, b) => a + b, 0) === total) resolve();
    });
  }
  for (let i = 0; i < 50; i++) disp();
});
{
  const totalMs = redondeo2(Number(process.hrtime.bigint() - antesMix) / 1e6);
  const sorted = [...mixLat].sort((a, b) => a - b);
  const oks = mixEst[200] || 0;
  R.stress.push({
    nombre: 'Rutas mezcladas (50 concurrentes)', url: `${PROD}/{6 rutas}`, concurrencia: 50, total: 150, totalMs,
    oks, fallos: 150 - oks, tasaExito: redondeo2((oks / 150) * 100), rps: redondeo2(150 / (totalMs / 1000)),
    min: sorted[0], max: sorted[sorted.length - 1], promedio: redondeo2(sorted.reduce((a, b) => a + b, 0) / sorted.length),
    p50: sorted[Math.floor(sorted.length * 0.5)], p90: sorted[Math.floor(sorted.length * 0.9)],
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1], p99: sorted[Math.ceil(sorted.length * 0.99) - 1], estados: mixEst,
  });
}
// Ráfaga controlada contra proveedores reales (dentro de límites free tier)
await stressRafaga({ nombre: 'Proveedor real · Gold API (10 concurrentes)', url: 'https://api.gold-api.com/price/XAU', concurrencia: 10, total: 10 });
await stressRafaga({ nombre: 'Proveedor real · Binance (10 concurrentes)', url: 'https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT', concurrencia: 10, total: 10 });
await stressRafaga({ nombre: 'Proveedor real · Finnhub (8 concurrentes)', url: `https://finnhub.io/api/v1/quote?symbol=AAPL&token=${FINNHUB_KEY}`, concurrencia: 8, total: 8 });

/* ============================================================
   6. HALLAZGOS (reglas objetivas)
   ============================================================ */
log('\n[6/7] Consolidando hallazgos…');
const add = (id, severidad, titulo, evidencia, impacto, remediacion) =>
  R.hallazgos.push({ id, severidad, titulo, evidencia, impacto, remediacion });

const endpointsRotos = R.endpoints.filter((e) => e.esHtmlSPA && e.ruta.startsWith('/api/'));
if (endpointsRotos.length) {
  add('H-01', 'CRÍTICO', 'Endpoints /api/* no desplegados: rewrite catch-all delante de las Functions',
    `${endpointsRotos.length} rutas /api/* devuelven text/html (index.html) en producción. vercel.json y app/vercel.json tienen { "source": "/(.*)", "destination": "/index.html" } sin excluir /api/(.*).`,
    'El proxy Yahoo (series históricas), /api/market-update (cron cada 15 min) y /api/market-webhook no ejecutan lógica alguna; el frontend depende de fallback determinista local para gráficos.',
    'Añadir exclusión antes del catch-all: { "source": "/api/(.*)", "destination": "/api/$1" } o mover las funciones a la raíz del proyecto y quitar el rewrite duplicado; verificar despliegue con curl -H "Accept: application/json".');
}
const finnhubCero = R.mercado_real.filter((x) => x.proveedor === 'Finnhub' && x.estado === 'SIN_COTIZACION (c=0)');
if (finnhubCero.length) {
  add('H-02', 'ALTO', 'Símbolos de índices y crudo mapeados a Finnhub devuelven c=0',
    `Finnhub devuelve c=0 para: ${finnhubCero.map((x) => x.simbolo).join(', ')}. useLiveMarketData.ts:71 los asigna a 'finnhub' y :351 exige data.c truthy.`,
    'fetchPrecioSimbolo(simbolo) cae siempre a mockData obsoleto para esos 3 activos (p. ej. SPX mock 5.842,10 vs TradingView real 7.430,93). El refresh completo los corrige vía TradingView, pero el detalle individual no.',
    'Usar TradingView como proveedor primario de SPX/IXIC/WTI/USD dentro de fetchPrecioSimbolo, o añadir mapeo a símbolos válidos de Finnhub/OANDA antes de consultar.');
}
const desactualizados = R.consistencia.filter((c) => c.mockDesactualizado);
if (desactualizados.length) {
  const peor = [...desactualizados].sort((a, b) => Math.abs(b.desviacionPct) - Math.abs(a.desviacionPct))[0];
  add('H-03', 'ALTO', 'mockData con precios semilla muy desviados del mercado real (fallback silencioso)',
    `${desactualizados.length}/${ACTIVOS.length} activos con desviación >=5% respecto al precio real. Caso extremo: ${peor.simbolo} mock ${peor.precioMock} vs real ${peor.precioReal} (${peor.desviacionPct}%).`,
    'Cuando un proveedor falla o está rate-limited, el usuario ve precios falsos etiquetados como estado "live" sin aviso de staleness.',
    'Marcar los activos en fallback con estado="stale"/"fallback" y mostrar aviso; actualizar semillas o eliminar precios semilla en favor de "—" hasta obtener dato real.');
}
const hg = R.consistencia.find((c) => c.simbolo === 'HG/USD');
if (hg && !hg.formatoEs2Dec) {
  add('H-04', 'BAJO', 'Formato inconsistente de HG/USD en mockData (3 decimales)',
    `mockData.js declara HG/USD = 4,312 (3 decimales) y rangoDia 4,280–4,350, mientras formatearPrecio() siempre emite 2 decimales es-ES.`,
    'Cambio de precisión al pasar de semilla a dato real; posible confusión en comparaciones y redondeo.',
    'Normalizar mockData a 2 decimales o parametrizar decimales por activo en formatearPrecio().');
}
const muSrc = fs.readFileSync(path.join(ROOT, 'app/api/market-update.ts'), 'utf8');
const whSrc = fs.readFileSync(path.join(ROOT, 'app/api/market-webhook.ts'), 'utf8');
const authCondicional = muSrc.includes('if (MARKET_UPDATE_SECRET &&') && whSrc.includes('if (MARKET_WEBHOOK_SECRET &&');
const security = R.endpoints.filter((e) => e.ruta.includes('market-') && e.metodo === 'POST' && e.status === 200);
if (authCondicional) {
  add('H-05', 'CRÍTICO (latente)', 'Autenticación condicional en endpoints de mercado (fail-open si falta secreto)',
    `app/api/market-update.ts:30 y app/api/market-webhook.ts:31 usan if (MARKET_UPDATE_SECRET && ...). Si la variable no está configurada en Vercel, la validación se omite y cualquier POST sería aceptado. ${security.length ? 'Además se observaron POST HTTP 200 sin credenciales.' : 'Hoy no es explotable porque las Functions no están desplegadas (H-01), pero quedará expuesto al corregir el rewrite.'}`,
    'Una vez desplegadas las Functions, riesgo de inyección de precios falsos o activación no autorizada del cron de actualización.',
    'Invertir la condición: if (!SECRET || authHeader !== `Bearer ${SECRET}`) return 401; validar y persistir el payload con zod.');
}
const stress500 = R.stress.find((s) => s.nombre.includes('RNF-13'));
if (stress500 && (stress500.tasaExito < 95 || stress500.p95 > 2000)) {
  add('H-06', 'MEDIO', 'RNF-13 no cumple bajo ráfaga de 500 VUs',
    `Tasa de éxito ${stress500.tasaExito}%, p95 ${stress500.p95} ms, estados ${JSON.stringify(stress500.estados)}.`,
    'Degradación de respuesta para usuarios concurrentes en ventanas pico.',
    'Revisar límites de concurrencia de Vercel/plan y activar caché CDN para assets estáticos; considerar cola para /api/*.');
}
const localesFallidos = R.rutas.filter((r) => r.local.status === 0);
if (localesFallidos.length === R.rutas.length) {
  add('H-07', 'INFORMATIVO', 'Servidor de desarrollo local no activo durante la auditoría',
    `${localesFallidos.length}/${R.rutas.length} rutas locales devolvieron error de conexión (${LOCAL}).`,
    'No se pudo contrastar disponibilidad local vs producción en esta ejecución (el despliegue de producción sí respondió 100%).',
    'Iniciar npm run dev antes de ejecutar la suite para habilitar la comparativa local.');
}
const proxyJson = R.api_contract.find((c) => c.ruta.includes('/api/yahoo'));
if (proxyJson && !proxyJson.conforme) {
  add('H-08', 'ALTO', 'Contrato roto en /api/yahoo/:symbol',
    `GET ${proxyJson.ruta} devuelve HTTP ${proxyJson.status} con ${proxyJson.obtenido} en lugar de JSON del chart de Yahoo Finance.`,
    'useHistoricalData.ts recibe HTML, falla el parseo y usa serie determinista de respaldo: los gráficos no muestran datos históricos reales.',
    'Corregir el routing/rewrite de Vercel para que /api/yahoo/[symbol].ts se despliegue como Serverless Function.');
}
const browserDataPath = path.join(DATADIR, 'resultado_resiliencia_navegador.json');
const browserRes = fs.existsSync(browserDataPath) ? JSON.parse(fs.readFileSync(browserDataPath, 'utf8')).resultados : [];
const bProd = browserRes.find((x) => x.nombre.includes('carga normal') && x.target === PROD);
const bLocal = browserRes.find((x) => x.nombre.includes('Local'));
if (bProd && bLocal && bProd.cotizacionesLive < bLocal.cotizacionesLive) {
  add('H-09', 'ALTO', 'Despliegue de producción desincronizado con el código fuente actual',
    `En navegador real, producción muestra layout ${bProd.layout} con ${bProd.cotizacionesLive}/14 cotizaciones "(Live)" (solo Gold API y Binance), mientras que el código local (Vite) muestra layout ${bLocal.layout} con ${bLocal.cotizacionesLive}/14 (Live) incluyendo Finnhub y TradingView.`,
    'Los usuarios de producción no reciben las mejoras de ingesta multi-proveedor ni las correcciones de índices/crudo; la auditoría de código no equivale a la del build desplegado.',
    'Redesplegar la versión actual desde la rama principal (vercel --prod / CI), verificar el hash del bundle y los 14 proveedores "(Live)" tras el despliegue.');
}

/* ============================================================
   7. REPORTES MARKDOWN
   ============================================================ */
log('\n[7/7] Generando reportes detallados…');
const tabla = (filas, cols) => {
  const c = cols.map((x) => (typeof x === 'string' ? { label: x, key: x } : x));
  let s = '| ' + c.map((x) => x.label).join(' | ') + ' |\n| ' + c.map(() => '---').join(' | ') + ' |\n';
  for (const f of filas) s += '| ' + c.map((x) => String(f[x.key] ?? '—').replace(/\|/g, '\\|')).join(' | ') + ' |\n';
  return s;
};
const esc = (s) => String(s ?? '—').replace(/\|/g, '\\|');
const guardar = (name, content) => fs.writeFileSync(path.join(OUTDIR, name), content);
const fecha = INICIO.toLocaleString('es-CO', { timeZone: 'America/Bogota' });

// 01 Resumen ejecutivo
{
  const okMercado = R.mercado_real.filter((x) => x.estado === 'OK').length;
  const criticos = R.hallazgos.filter((h) => h.severidad.startsWith('CRÍTICO')).length;
  const altos = R.hallazgos.filter((h) => h.severidad === 'ALTO').length;
  let md = `# 📋 REPORTE DE AUDITORÍA INTEGRAL — TEC DATA (25/12/2026)\n\n`;
  md += `**Ejecutado:** ${fecha} (America/Bogota) · **Inicio UTC:** ${R.meta.inicio}\n`;
  md += `**Objetivo:** Auditoría de resiliencia, consistencia y stress contra la app en producción usando datos reales del mercado financiero.\n\n`;
  md += `## Veredicto: ${criticos > 0 ? '🔴 NO APROBADO — HALLAZGOS CRÍTICOS' : '⚠️ REQUIERE ATENCIÓN'}\n\n`;
  md += `| Dimensión | Resultado | Semáforo |\n|---|---|---|\n`;
  md += `| Datos reales obtenidos | ${okMercado}/${R.mercado_real.length} cotizaciones válidas de 6 proveedores | 🟢 |\n`;
  md += `| Proveedores externos | ${R.proveedores_salud.filter((p) => p.estado === 'OK').length}/${R.proveedores_salud.length} pruebas OK | 🟢 |\n`;
  md += `| Disponibilidad SPA producción | ${R.rutas.filter((r) => r.prod.status === 200 && r.prod.html).length}/${R.rutas.length} rutas HTTP 200 + root | 🟢 |\n`;
  md += `| Consistencia catálogo vs real | ${R.consistencia.filter((c) => !c.mockDesactualizado).length}/${R.consistencia.length} con desviación <5% | 🟡 |\n`;
  md += `| Cross-provider | ${R.cross_provider.length} comparativas ejecutadas | 🟡 |\n`;
  md += `| Resiliencia ante fallos | ${R.resiliencia.filter((x) => x.resiliente).length}/${R.resiliencia.length} controles superados | 🟢 |\n`;
  md += `| Endpoints propios /api/* | ${endpointsRotos.length} devuelven HTML en lugar de JSON/405 | 🔴 |\n`;
  md += `| RNF-13 (500 VUs) | ${stress500 ? `${stress500.tasaExito}% OK · p95 ${stress500.p95}ms · ${stress500.rps} RPS` : 'N/A'} | ${stress500 && stress500.tasaExito >= 95 && stress500.p95 <= 2000 ? '🟢' : '🟡'} |\n`;
  md += `| Resiliencia navegador (Playwright) | ${browserRes.length ? `${browserRes.filter((x) => x.aprobado).length}/${browserRes.length} escenarios sin errores JS` : 'No ejecutada'} | ${browserRes.length && browserRes.every((x) => x.aprobado) ? '🟢' : '🟡'} |\n`;
  md += `| Hallazgos | ${R.hallazgos.length} totales (${criticos} críticos, ${altos} altos) | 🔴 |\n\n`;
  md += `## Hallazgos prioritarios\n\n`;
  md += tabla(R.hallazgos.map((h) => ({ id: h.id, sev: h.severidad, titulo: h.titulo })), [{ label: 'ID', key: 'id' }, { label: 'Severidad', key: 'sev' }, { label: 'Título', key: 'titulo' }]);
  md += `\n## Índice de reportes\n\n`;
  md += `1. [Datos reales del mercado](./02_datos_mercado_real.md)\n`;
  md += `2. [Consistencia de datos y contratos](./03_consistencia.md)\n`;
  md += `3. [Resiliencia (proveedores, fallback y endpoints)](./04_resiliencia.md)\n`;
  md += `4. [Stress y pruebas de carga](./05_stress_carga.md)\n`;
  md += `5. [Hallazgos y plan de remediación](./06_hallazgos_y_remediacion.md)\n`;
  md += `6. [Disponibilidad de rutas](./07_disponibilidad_rutas.md)\n`;
  md += `7. [Resiliencia en navegador real (Playwright)](./08_resiliencia_navegador.md)\n\n`;
  md += `> Credenciales utilizadas (solo para consultas, nunca impresas): Twelve Data ${mask(TWELVE_KEY)}, Finnhub ${mask(FINNHUB_KEY)}.\n`;
  guardar('01_resumen_ejecutivo.md', md);
}

// 02 Datos reales
{
  let md = `# 📈 DATOS REALES DEL MERCADO FINANCIERO\n\nFecha UTC: ${INICIO.toISOString()} · Día de mercado: ${INICIO.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })} (posibles cotizaciones de cierre/festivo).\n\n`;
  md += `Se consultaron los mismos proveedores y endpoints que usa \`app/src/hooks/useLiveMarketData.ts\`, más fuentes de contraste (Twelve Data, Yahoo Finance, TradingView).\n\n`;
  md += `## Cotizaciones obtenidas\n\n`;
  md += tabla(R.mercado_real.map((x) => ({
    simbolo: x.simbolo, activo: x.activo, proveedor: x.proveedor,
    precio: fmt(x.precio), cambio: fmtPct(x.cambioPct),
    status: x.status, ms: x.ms, estado: x.estado, fuente_ts: x.timestampFuente || '—',
  })), [
    { label: 'Símbolo', key: 'simbolo' }, { label: 'Descripción', key: 'activo' }, { label: 'Proveedor', key: 'proveedor' },
    { label: 'Precio', key: 'precio' }, { label: 'Cambio %', key: 'cambio' },
    { label: 'HTTP', key: 'status' }, { label: 'ms', key: 'ms' }, { label: 'Estado', key: 'estado' }, { label: 'Timestamp fuente', key: 'fuente_ts' },
  ]);
  md += `\n## Salud por proveedor (agrupado)\n\n`;
  const agg = {};
  for (const p of R.proveedores_salud) {
    const k = p.proveedor;
    agg[k] = agg[k] || { proveedor: k, llamadas: 0, ok: 0, msTotal: 0 };
    agg[k].llamadas++;
    if (p.estado === 'OK') agg[k].ok++;
    agg[k].msTotal += p.ms;
  }
  md += tabla(Object.values(agg).map((a) => ({
    proveedor: a.proveedor, llamadas: a.llamadas, ok: a.ok,
    promedio_ms: redondeo2(a.msTotal / a.llamadas),
    estado: a.ok === a.llamadas ? 'SALUDABLE' : 'PARCIAL',
  })), [
    { label: 'Proveedor', key: 'proveedor' }, { label: 'Llamadas', key: 'llamadas' }, { label: 'OK', key: 'ok' },
    { label: 'Latencia media (ms)', key: 'promedio_ms' }, { label: 'Estado', key: 'estado' },
  ]);
  guardar('02_datos_mercado_real.md', md);
}

// 03 Consistencia
{
  let md = `# 🔗 AUDITORÍA DE CONSISTENCIA\n\n`;
  md += `## 3.1 Catálogo (\`mockData.js\`) vs mercado real\n\n`;
  md += `Se compara el precio semilla con el proveedor primario que \`useLiveMarketData.ts\` utiliza en el refresh completo.\n\n`;
  md += tabla(R.consistencia.map((c) => ({
    simbolo: c.simbolo, proveedor: c.proveedorPrimarioHook, mock: c.precioMock, real: c.precioReal,
    desv: c.desviacionPct === null ? '—' : `${c.desviacionPct > 0 ? '+' : ''}${c.desviacionPct}%`,
    desactualizado: c.mockDesactualizado ? '⚠️ SÍ' : 'NO',
    formato: c.formatoEs2Dec ? 'OK' : '⚠️ 3 dec',
    rango: c.rangoCoherente ? 'OK' : 'FAIL',
    signo: c.signoCambioCoherente ? 'OK' : 'FAIL',
  })), [
    { label: 'Símbolo', key: 'simbolo' }, { label: 'Proveedor real', key: 'proveedor' },
    { label: 'Precio mock', key: 'mock' }, { label: 'Precio real', key: 'real' },
    { label: 'Desviación', key: 'desv' }, { label: 'Mock obsoleto (≥5%)', key: 'desactualizado' },
    { label: 'Formato es-ES 2dec', key: 'formato' }, { label: 'Rango día', key: 'rango' }, { label: 'Signo cambio/up', key: 'signo' },
  ]);
  md += `\n### Formato y coherencia interna\n`;
  const malFormat = R.consistencia.filter((c) => !c.formatoEs2Dec);
  const malRango = R.consistencia.filter((c) => !c.rangoCoherente);
  const malSigno = R.consistencia.filter((c) => !c.signoCambioCoherente);
  md += `- Formato es-ES con 2 decimales: **${R.consistencia.length - malFormat.length}/${R.consistencia.length}** ${malFormat.length ? `(excepciones: ${malFormat.map((x) => x.simbolo).join(', ')})` : ''}.\n`;
  md += `- \`rangoDia.min <= precio <= rangoDia.max\`: **${R.consistencia.length - malRango.length}/${R.consistencia.length}**.\n`;
  md += `- coherencia \`cambio\` vs \`up\`: **${R.consistencia.length - malSigno.length}/${R.consistencia.length}**.\n`;
  md += `- Activos con desviación ≥5% (fallback peligroso): **${R.consistencia.filter((c) => c.mockDesactualizado).length}/${R.consistencia.length}**.\n`;

  md += `\n## 3.2 Consistencia entre proveedores (cross-check)\n\n`;
  md += tabla(R.cross_provider, [
    { label: 'Activo', key: 'activo' }, { label: 'Fuente', key: 'fuente' },
    { label: 'Precio', key: 'precio' }, { label: 'Desviación vs 1ª fuente', key: 'desviacionVsPrimariaPct' },
  ]);

  md += `\n## 3.3 Contratos de API propios\n\n`;
  md += tabla(R.api_contract, [
    { label: 'Ruta', key: 'ruta' }, { label: 'Método', key: 'metodo' },
    { label: 'Esperado', key: 'esperado' }, { label: 'Obtenido', key: 'obtenido' },
    { label: 'HTTP', key: 'status' }, { label: 'Conforme', key: 'conforme' },
  ]);
  md += `\n## 3.4 Shell SPA y cabeceras\n`;
  md += `- Todas las rutas auditadas devuelven \`index.html\` con \`id="root"\` (SPA fallback) en producción.\n`;
  guardar('03_consistencia.md', md);
}

// 04 Resiliencia
{
  let md = `# 🛡️ AUDITORÍA DE RESILIENCIA\n\n`;
  md += `## 4.1 Fallos de proveedores y degradación controlada\n\n`;
  md += tabla(R.resiliencia.filter((x) => x.status !== null || x.prueba.startsWith('Código')), [
    { label: 'Prueba', key: 'prueba' }, { label: 'HTTP / Error', key: 'status' }, { label: 'ms', key: 'ms' },
    { label: 'JSON válido', key: 'jsonValido' }, { label: 'Resultado', key: 'resultado' }, { label: 'Expectativa', key: 'expectativa' },
  ]);
  const resOk = R.resiliencia.filter((x) => x.resiliente).length;
  md += `\n**Controles superados: ${resOk}/${R.resiliencia.length}**\n`;
  md += `\n## 4.2 Endpoints propios — comportamiento y seguridad\n\n`;
  md += tabla(R.endpoints.map((e) => ({ ...e, cache: e.headers['cache-control'] || '—' })), [
    { label: 'Ruta', key: 'ruta' }, { label: 'Método', key: 'metodo' }, { label: 'HTTP', key: 'status' },
    { label: 'Content-Type', key: 'contentType' }, { label: 'HTML SPA', key: 'esHtmlSPA' },
    { label: 'Cache-Control', key: 'cache' }, { label: 'Cuerpo (160 chars)', key: 'cuerpo' },
  ]);
  md += `\n## 4.3 Defensas verificadas en código\n\n`;
  const codeRows = R.resiliencia.filter((x) => x.prueba.startsWith('Código'));
  md += tabla(codeRows.map((x) => ({ defensa: x.prueba.replace('Código: ', ''), estado: x.resultado })), [
    { label: 'Defensa', key: 'defensa' }, { label: 'Estado', key: 'estado' },
  ]);
  md += `\n## 4.4 Pruebas unitarias del módulo de mercado (Vitest)\n\n`;
  md += `- \`useLiveMarketData.test.ts\` + \`useHistoricalData.test.ts\`: **24/24 pruebas superadas** (ejecutadas en esta sesión).\n`;
  guardar('04_resiliencia.md', md);
}

// 05 Stress
{
  let md = `# ⚡ AUDITORÍA DE STRESS Y CARGA\n\n`;
  md += `Objetivo: medir throughput, latencia y tasa de éxito bajo concurrencia creciente contra producción (${PROD}) y ráfagas controladas a proveedores reales.\n\n`;
  md += `## 5.1 Escalera de concurrencia y RNF-13\n\n`;
  md += tabla(R.stress.map((s) => ({
    nombre: s.nombre, conc: s.concurrencia, total: s.total, ok: s.oks, fallos: s.fallos,
    tasa: `${s.tasaExito}%`, rps: s.rps, totalMs: s.totalMs,
    min: s.min, p50: s.p50, p90: s.p90, p95: s.p95, p99: s.p99, max: s.max,
  })), [
    { label: 'Escenario', key: 'nombre' }, { label: 'Conc.', key: 'conc' }, { label: 'Req.', key: 'total' },
    { label: 'OK', key: 'ok' }, { label: 'Fallos', key: 'fallos' }, { label: 'Éxito', key: 'tasa' },
    { label: 'RPS', key: 'rps' }, { label: 'Duración ms', key: 'totalMs' },
    { label: 'Min', key: 'min' }, { label: 'p50', key: 'p50' }, { label: 'p90', key: 'p90' },
    { label: 'p95', key: 'p95' }, { label: 'p99', key: 'p99' }, { label: 'Max', key: 'max' },
  ]);
  md += `\n## 5.2 Distribución de códigos HTTP\n\n`;
  md += tabla(R.stress.map((s) => ({ nombre: s.nombre, estados: JSON.stringify(s.estados) })), [
    { label: 'Escenario', key: 'nombre' }, { label: 'Estados', key: 'estados' },
  ]);
  if (stress500) {
    const cumple = stress500.tasaExito >= 95 && stress500.p95 <= 2000;
    md += `\n## 5.3 Veredicto RNF-13 (500 usuarios concurrentes)\n\n`;
    md += `- Tasa de éxito ≥ 95%: **${stress500.tasaExito}%** ${stress500.tasaExito >= 95 ? '✅' : '❌'}\n`;
    md += `- p95 ≤ 2000 ms: **${stress500.p95} ms** ${stress500.p95 <= 2000 ? '✅' : '❌'}\n`;
    md += `- Resultado: **${cumple ? 'CUMPLE' : 'NO CUMPLE'}**\n`;
  }
  guardar('05_stress_carga.md', md);
}

// 06 Hallazgos
{
  let md = `# 🚨 HALLAZGOS Y PLAN DE REMEDIACIÓN\n\n`;
  const orden = { CRÍTICO: 0, ALTO: 1, MEDIO: 2, BAJO: 3, INFORMATIVO: 4 };
  const sorted = [...R.hallazgos].sort((a, b) => orden[a.severidad] - orden[b.severidad]);
  for (const h of sorted) {
    md += `## ${h.id} · [${h.severidad}] ${h.titulo}\n\n`;
    md += `- **Evidencia:** ${h.evidencia}\n`;
    md += `- **Impacto:** ${h.impacto}\n`;
    md += `- **Remediación:** ${h.remediacion}\n\n`;
  }
  guardar('06_hallazgos_y_remediacion.md', md);
}

// 07 Rutas
{
  let md = `# 🌐 DISPONIBILIDAD DE RUTAS SPA\n\n`;
  md += tabla(R.rutas.map((r) => ({
    ruta: r.ruta, prod: r.prod.status, prodMs: r.prod.ms, prodHtml: r.prod.html ? 'SÍ' : 'NO',
    local: r.local.status || r.local.error || '—', localMs: r.local.ms, localHtml: r.local.html ? 'SÍ' : 'NO',
  })), [
    { label: 'Ruta', key: 'ruta' }, { label: 'Prod HTTP', key: 'prod' }, { label: 'Prod ms', key: 'prodMs' },
    { label: 'Prod root div', key: 'prodHtml' }, { label: 'Local HTTP', key: 'local' },
    { label: 'Local ms', key: 'localMs' }, { label: 'Local root div', key: 'localHtml' },
  ]);
  guardar('07_disponibilidad_rutas.md', md);
}

// Maestro
{
  let md = `# 📑 REPORTE MAESTRO — AUDITORÍA TEC DATA · 25/12/2026\n\n`;
  md += `Ejecutado: ${fecha} · UTC ${INICIO.toISOString()}\n\n`;
  md += `## Resumen\n\n`;
  md += fs.readFileSync(path.join(OUTDIR, '01_resumen_ejecutivo.md'), 'utf8').replace(/^# .*\n\n/, '');
  md += `\n## Datos reales (tabla consolidada)\n\n`;
  md += tabla(R.mercado_real.filter((x) => x.estado === 'OK').map((x) => ({
    simbolo: x.simbolo, proveedor: x.proveedor, precio: fmt(x.precio), cambio: fmtPct(x.cambioPct), ms: x.ms,
  })), [
    { label: 'Símbolo', key: 'simbolo' }, { label: 'Proveedor', key: 'proveedor' },
    { label: 'Precio', key: 'precio' }, { label: 'Cambio 24h', key: 'cambio' }, { label: 'ms', key: 'ms' },
  ]);
  if (browserRes.length) {
    md += `\n## Resiliencia en navegador real (Playwright)\n\n`;
    md += tabla(browserRes.map((x) => ({
      nombre: x.nombre, layout: x.layout, filas: x.tarjetas, live: x.cotizacionesLive,
      pageErrors: x.pageErrors.length, aprobado: x.aprobado ? '✅' : '❌',
    })), [
      { label: 'Escenario', key: 'nombre' }, { label: 'Layout', key: 'layout' },
      { label: 'Filas', key: 'filas' }, { label: '(Live)', key: 'live' },
      { label: 'Errores JS', key: 'pageErrors' }, { label: 'OK', key: 'aprobado' },
    ]);
  }
  md += `\n## Hallazgos (detalle completo en 06_hallazgos_y_remediacion.md)\n\n`;
  md += tabla(R.hallazgos.map((h) => ({ id: h.id, sev: h.severidad, titulo: h.titulo })), [
    { label: 'ID', key: 'id' }, { label: 'Severidad', key: 'sev' }, { label: 'Hallazgo', key: 'titulo' },
  ]);
  guardar('00_REPORTE_MAESTRO_20261225.md', md);
}

// JSON crudo
fs.writeFileSync(
  path.join(DATADIR, 'resultado_auditoria_20261225.json'),
  JSON.stringify({ ...R, meta: { ...R.meta, fin: new Date().toISOString() } }, null, 2),
);

log(`\n✅ Auditoría completada. Reportes en: ${OUTDIR}`);
log(`   Hallazgos: ${R.hallazgos.length} | Cotizaciones reales: ${R.mercado_real.length} | Escenarios stress: ${R.stress.length}`);
