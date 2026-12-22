/**
 * AUDITORÍA DE DATOS REALES DE MERCADO FINANCIERO — TEC DATA
 *
 * Consulta APIs reales de mercado (Gold API, Binance, Finnhub) y realiza:
 *  1. Consistencia: esquemas, rangos, tipos, integridad de los datos reales
 *  2. Resiliencia: endpoints inválidos, timeouts, respuestas malformadas, recuperación
 *  3. Stress: peticiones concurrentes contra las APIs de mercado
 *  4. Comparativa: datos reales vs datos mock de la app
 *
 * Requisitos: conectividad a internet. Usa claves de .env (no se imprimen).
 * Ejecutar:  node app/auditoria/mercado-real.js
 */

import { readFileSync } from 'fs';

const hallazgos = [];
let total = 0, pasados = 0, fallidos = 0, informativos = 0;

function check(nombre, condicion, detalle = '', tipo = 'normal') {
  total++;
  if (condicion) {
    pasados++;
    hallazgos.push({ estado: 'PASS', nombre, detalle, tipo });
    console.log('✅ ' + nombre + (detalle ? ' — ' + detalle : ''));
  } else if (tipo === 'informativo') {
    informativos++;
    hallazgos.push({ estado: 'INFO', nombre, detalle, tipo });
    console.log('ℹ️  ' + nombre + (detalle ? ' — ' + detalle : ''));
  } else {
    fallidos++;
    hallazgos.push({ estado: 'FAIL', nombre, detalle, tipo });
    console.log('❌ ' + nombre + (detalle ? ' — ' + detalle : ''));
  }
}

// Cargar credenciales de .env (sin imprimirlas)
const envPath = new URL('../.env', import.meta.url).pathname;
let finnhubKey = '';
try {
  const envText = readFileSync(envPath, 'utf-8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const parts = trimmed.split('=');
    const key = parts[0];
    const value = parts.slice(1).join('=').trim();
    if (key === 'VITE_FINNHUB_API_KEY') finnhubKey = value;
  }
} catch (e) {
  console.error('No se pudo leer .env: ' + e.message);
}

const TIMEOUT_MS = 15000;

async function fetchConTimeout(url, opts = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const inicio = Date.now();
    const res = await fetch(url, { ...opts, signal: controller.signal });
    const duracion = Date.now() - inicio;
    const body = await res.text();
    return { status: res.status, headers: Object.fromEntries(res.headers.entries()), body, duracion, error: null };
  } catch (e) {
    return { status: 0, headers: {}, body: '', duracion: TIMEOUT_MS, error: e.message };
  } finally {
    clearTimeout(timer);
  }
}

function numeroValido(n) {
  return typeof n === 'number' && isFinite(n) && n > 0;
}

const datosReales = {};

console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('1. OBTENCIÓN DE DATOS REALES DE MERCADO (APIs externas)');
console.log('══════════════════════════════════════════════════════════════════════════════');

// 1a. Gold API — Oro (XAU/USD)
console.log('\n▶ Gold API: Oro (XAU/USD)');
const oro = await fetchConTimeout('https://api.gold-api.com/price/XAU');
if (oro.error || oro.status !== 200) {
  check('Gold API XAU — respuesta HTTP 200', false, oro.error || 'status=' + oro.status);
} else {
  try {
    const json = JSON.parse(oro.body);
    datosReales.oro = json;
    const precioNum = parseFloat(String(json.price));
    check('Gold API XAU — precio numérico > 0', numeroValido(precioNum), 'precio=' + json.price);
    check('Gold API XAU — tiene símbolo', typeof json.symbol === 'string' && json.symbol.length > 0, 'symbol=' + json.symbol);
    check('Gold API XAU — tiempo respuesta <= 5000ms', oro.duracion <= 5000, oro.duracion + 'ms');
  } catch (e) {
    check('Gold API XAU — JSON válido', false, e.message);
  }
}

// 1b. Gold API — Plata (XAG/USD)
console.log('\n▶ Gold API: Plata (XAG/USD)');
const plata = await fetchConTimeout('https://api.gold-api.com/price/XAG');
if (plata.error || plata.status !== 200) {
  check('Gold API XAG — respuesta HTTP 200', false, plata.error || 'status=' + plata.status);
} else {
  try {
    const json = JSON.parse(plata.body);
    datosReales.plata = json;
    const precioNum = parseFloat(String(json.price));
    check('Gold API XAG — precio numérico > 0', numeroValido(precioNum), 'precio=' + json.price);
    check('Gold API XAG — tiempo respuesta <= 5000ms', plata.duracion <= 5000, plata.duracion + 'ms');
  } catch (e) {
    check('Gold API XAG — JSON válido', false, e.message);
  }
}

// 1c. Binance — Bitcoin (BTC/USDT)
console.log('\n▶ Binance: Bitcoin (BTC/USDT)');
const btc = await fetchConTimeout('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
if (btc.error || btc.status !== 200) {
  check('Binance BTCUSDT — respuesta HTTP 200', false, btc.error || 'status=' + btc.status);
} else {
  try {
    const json = JSON.parse(btc.body);
    datosReales.btc = json;
    const precioNum = parseFloat(json.price);
    check('Binance BTCUSDT — precio numérico > 0', numeroValido(precioNum), 'precio=' + json.price);
    check('Binance BTCUSDT — tiene símbolo', typeof json.symbol === 'string' && json.symbol.length > 0, 'symbol=' + json.symbol);
    check('Binance BTCUSDT — tiempo respuesta <= 5000ms', btc.duracion <= 5000, btc.duracion + 'ms');
  } catch (e) {
    check('Binance BTCUSDT — JSON válido', false, e.message);
  }
}

// 1d. Finnhub — Apple (AAPL)
console.log('\n▶ Finnhub: Apple (AAPL)');
if (finnhubKey) {
  const aapl = await fetchConTimeout('https://finnhub.io/api/v1/quote?symbol=AAPL&token=' + finnhubKey);
  if (aapl.error || aapl.status !== 200) {
    check('Finnhub AAPL — respuesta HTTP 200', false, aapl.error || 'status=' + aapl.status);
  } else {
    try {
      const json = JSON.parse(aapl.body);
      datosReales.aapl = json;
      check('Finnhub AAPL — precio actual (c) numérico > 0', numeroValido(json.c), 'c=' + json.c);
      check('Finnhub AAPL — máx (h) numérico > 0', numeroValido(json.h), 'h=' + json.h);
      check('Finnhub AAPL — mín (l) numérico > 0', numeroValido(json.l), 'l=' + json.l);
      check('Finnhub AAPL — open (o) numérico > 0', numeroValido(json.o), 'o=' + json.o);
      check('Finnhub AAPL — tiempo respuesta <= 5000ms', aapl.duracion <= 5000, aapl.duracion + 'ms');
    } catch (e) {
      check('Finnhub AAPL — JSON válido', false, e.message);
    }
  }
} else {
  check('Finnhub AAPL — clave configurada', false, 'VITE_FINNHUB_API_KEY no encontrada');
  check('Finnhub AAPL — respuesta HTTP 200', false, 'sin clave');
}

// 1e. Finnhub — S&P 500 (SPX)
console.log('\n▶ Finnhub: S&P 500 (SPX)');
if (finnhubKey) {
  const spx = await fetchConTimeout('https://finnhub.io/api/v1/quote?symbol=SPX&token=' + finnhubKey);
  if (spx.error || spx.status !== 200) {
    check('Finnhub SPX — respuesta HTTP 200', false, spx.error || 'status=' + spx.status);
  } else {
    try {
      const json = JSON.parse(spx.body);
      datosReales.spx = json;
      check('Finnhub SPX — precio actual (c) numérico > 0', numeroValido(json.c), 'c=' + json.c);
      check('Finnhub SPX — tiempo respuesta <= 5000ms', spx.duracion <= 5000, spx.duracion + 'ms');
    } catch (e) {
      check('Finnhub SPX — JSON válido', false, e.message);
    }
  }
} else {
  check('Finnhub SPX — clave configurada', false, 'VITE_FINNHUB_API_KEY no encontrada');
}

console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('2. COMPARATIVA: DATOS REALES vs MOCK DE LA APP');
console.log('══════════════════════════════════════════════════════════════════════════════');

const MOCK = {
  oro: { precio: '3.657,75' },
  btc: { precio: '97.432,10' },
  aapl: { precio: '218,50' },
  spx: { precio: '5.842,10' },
};

function precioMockANumero(s) {
  return parseFloat(String(s).replace(/[^0-9.,-]/g, '').replace('.', '').replace(',', '.'));
}

function precioRealANumero(json, campo) {
  if (!json) return null;
  const v = json[campo];
  return typeof v === 'number' ? v : parseFloat(String(v));
}

if (datosReales.oro && numeroValido(precioRealANumero(datosReales.oro, 'price'))) {
  const precioReal = precioRealANumero(datosReales.oro, 'price');
  const precioMock = precioMockANumero(MOCK.oro.precio);
  const diffPct = Math.abs((precioReal - precioMock) / precioMock) * 100;
  check('Oro real vs mock — diferencia < 50%', diffPct < 50, 'real=$' + precioReal.toFixed(2) + ' mock=$' + precioMock.toFixed(2) + ' diff=' + diffPct.toFixed(1) + '%');
  console.log('   📊 Oro: real=$' + precioReal.toFixed(2) + ' | mock=$' + precioMock.toFixed(2));
}

if (datosReales.btc && numeroValido(precioRealANumero(datosReales.btc, 'price'))) {
  const precioReal = precioRealANumero(datosReales.btc, 'price');
  const precioMock = precioMockANumero(MOCK.btc.precio);
  const diffPct = Math.abs((precioReal - precioMock) / precioMock) * 100;
  check('BTC real vs mock — diferencia < 100%', diffPct < 100, 'real=$' + precioReal.toFixed(2) + ' mock=$' + precioMock.toFixed(2) + ' diff=' + diffPct.toFixed(1) + '%');
  console.log('   📊 BTC: real=$' + precioReal.toFixed(2) + ' | mock=$' + precioMock.toFixed(2));
}

if (datosReales.aapl && numeroValido(datosReales.aapl.c)) {
  const precioReal = datosReales.aapl.c;
  const precioMock = precioMockANumero(MOCK.aapl.precio);
  const diffPct = Math.abs((precioReal - precioMock) / precioMock) * 100;
  check('AAPL real vs mock — diferencia < 50%', diffPct < 50, 'real=$' + precioReal.toFixed(2) + ' mock=$' + precioMock.toFixed(2) + ' diff=' + diffPct.toFixed(1) + '%');
  console.log('   📊 AAPL: real=$' + precioReal.toFixed(2) + ' | mock=$' + precioMock.toFixed(2));
}

console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('3. RESILIENCIA DE APIS DE MERCADO');
console.log('══════════════════════════════════════════════════════════════════════════════');

const binanceInvalido = await fetchConTimeout('https://api.binance.com/api/v3/ticker/price?symbol=INVALIDXXX');
check('Binance símbolo inexistente → error o 4xx/5xx', binanceInvalido.status >= 400 || binanceInvalido.status === 0, 'status=' + binanceInvalido.status + ' error=' + (binanceInvalido.error || '—'));

const goldInvalido = await fetchConTimeout('https://api.gold-api.com/price/XXXYYY');
check('Gold API símbolo inexistente → error o 4xx/5xx', goldInvalido.status >= 400 || goldInvalido.status === 0, 'status=' + goldInvalido.status + ' error=' + (goldInvalido.error || '—'));

if (finnhubKey) {
  const finnhubInvalido = await fetchConTimeout('https://finnhub.io/api/v1/quote?symbol=AAPL&token=clave_invalida_12345');
  check('Finnhub clave inválida → 401/403 o error', finnhubInvalido.status >= 400 || finnhubInvalido.status === 0, 'status=' + finnhubInvalido.status + ' error=' + (finnhubInvalido.error || '—'));
} else {
  check('Finnhub clave inválida', false, 'sin clave de Finnhub', 'informativo');
}

const timeoutTest = await fetchConTimeout('https://httpbin.org/delay/20');
check('Timeout > 15s detectado y abortado', timeoutTest.status === 0 && timeoutTest.error !== null, 'status=' + timeoutTest.status + ' error=' + (timeoutTest.error || '—'));

const oroRecuperado = await fetchConTimeout('https://api.gold-api.com/price/XAU');
check('Recuperación: Gold API XAU tras fallos → 200', oroRecuperado.status === 200 && !oroRecuperado.error, 'status=' + oroRecuperado.status + ' error=' + (oroRecuperado.error || '—'));

console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('4. STRESS CONTRA APIS DE MERCADO (concurrencia)');
console.log('══════════════════════════════════════════════════════════════════════════════');

async function rondaStressAPI(nombre, url, vueltas, concurrencia) {
  console.log('\n▶ ' + nombre + ': ' + vueltas + ' vueltas × ' + concurrencia + ' concurrentes');
  const peticiones = [];
  for (let v = 0; v < vueltas; v++) {
    for (let c = 0; c < concurrencia; c++) {
      peticiones.push(url);
    }
  }
  const resultados = [];
  const inicio = Date.now();
  const tamLote = concurrencia;
  for (let i = 0; i < peticiones.length; i += tamLote) {
    const lote = peticiones.slice(i, i + tamLote);
    const resLote = await Promise.all(lote.map((u) => fetchConTimeout(u)));
    resultados.push(...resLote);
  }
  const duracion = (Date.now() - inicio) / 1000;
  const exitos = resultados.filter((r) => r.status === 200 && !r.error).length;
  const fallos = resultados.length - exitos;
  const tiempos = resultados.filter((r) => !r.error).map((r) => r.duracion);
  const min = tiempos.length ? Math.min(...tiempos) : 0;
  const max = tiempos.length ? Math.max(...tiempos) : 0;
  const prom = tiempos.length ? (tiempos.reduce((a, b) => a + b, 0) / tiempos.length) : 0;
  const sorted = tiempos.slice().sort((a, b) => a - b);
  const p95 = sorted.length ? sorted[Math.min(Math.ceil(0.95 * sorted.length) - 1, sorted.length - 1)] : 0;
  const throughput = (resultados.length / duracion).toFixed(2);
  console.log('   Total=' + resultados.length + ' OK=' + exitos + ' ERR=' + fallos + ' dur=' + duracion.toFixed(2) + 's');
  console.log('   Throughput=' + throughput + ' req/s min=' + min + 'ms max=' + max + 'ms prom=' + prom.toFixed(1) + 'ms p95=' + p95 + 'ms');
  check(nombre + ' — tasa éxito >= 90%', (exitos / resultados.length) * 100 >= 90, ((exitos / resultados.length) * 100).toFixed(1) + '%');
  check(nombre + ' — p95 <= 10000ms', p95 <= 10000, p95 + 'ms');
  check(nombre + ' — solo status 200 o errores de red', resultados.every((r) => r.status === 200 || r.status === 0 || r.status >= 400), 'status distintos: ' + [...new Set(resultados.map((r) => r.status))].join(', '));
  return { nombre, total: resultados.length, exitos, fallos, duracion, throughput, p95 };
}

await rondaStressAPI('Gold API XAU', 'https://api.gold-api.com/price/XAU', 3, 10);
await rondaStressAPI('Binance BTCUSDT', 'https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT', 3, 10);
if (finnhubKey) {
  await rondaStressAPI('Finnhub AAPL', 'https://finnhub.io/api/v1/quote?symbol=AAPL&token=' + finnhubKey, 2, 5);
} else {
  check('Finnhub stress', false, 'sin clave', 'informativo');
}

console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('RESUMEN — AUDITORÍA DATOS REALES DE MERCADO');
console.log('══════════════════════════════════════════════════════════════════════════════');
console.log('Total de checks:   ' + total);
console.log('Pasados:           ' + pasados);
console.log('Fallidos:          ' + fallidos);
console.log('Informativos:      ' + informativos);
console.log('Estado:            ' + (fallidos === 0 ? '✅ APROBADO' : '❌ CON FALLOS'));

const reporte = {
  modulo: 'Datos Reales de Mercado',
  fecha: new Date().toISOString(),
  total, pasados, fallidos, informativos,
  estado: fallidos === 0 ? 'APROBADO' : 'CON_FALLOS',
  datosRealesObtenidos: {
    oro: datosReales.oro ? { simbolo: datosReales.oro.symbol, precio: datosReales.oro.price } : null,
    plata: datosReales.plata ? { simbolo: datosReales.plata.symbol, precio: datosReales.plata.price } : null,
    btc: datosReales.btc ? { simbolo: datosReales.btc.symbol, precio: datosReales.btc.price } : null,
    aapl: datosReales.aapl ? { precio: datosReales.aapl.c } : null,
    spx: datosReales.spx ? { precio: datosReales.spx.c } : null,
  },
  hallazgos,
};

import { writeFileSync } from 'fs';
const reportePath = new URL('./reportes/mercado-real.json', import.meta.url).pathname;
writeFileSync(reportePath, JSON.stringify(reporte, null, 2));
console.log('\nReporte JSON guardado en: app/auditoria/reportes/mercado-real.json');
process.exit(fallidos === 0 ? 0 : 1);
