import { ACTIVOS as MOCK_ACTIVOS } from '../data/mockData.js';

export interface PuntoHistorico {
  fecha: string; // ISO string
  precio: number; // cierre
  volumen?: number;
  open?: number;
  high?: number;
  low?: number;
}

export interface SerieHistorica {
  simbolo: string;
  nombre: string;
  rango: '1D' | '1S' | '1M' | '1A' | '5A';
  puntos: PuntoHistorico[];
  precioActual: number;
  cambioRango: number;
  cambioPorcentual: number;
  /** 'real' si viene de un proveedor; 'sintetica' si es el respaldo determinista local. */
  fuente: 'real' | 'sintetica';
  /** Nombre legible del proveedor que entregó la serie (ej. Binance, Nasdaq, Yahoo, Twelve Data). */
  proveedorHistorico?: string;
}

/**
 * Genera una serie histórica determinística para un activo dado un rango temporal.
 * Los datos son determinísticos: misma entrada + mismo estado = misma salida.
 * Se basan en el precio actual del activo en mockData y generan variación
 * coherente con el rango solicitado (1 día, 1 semana, 1 mes, 1 año, 5 años).
 *
 * NOTA: Los datos históricos ahora incluyen volumen de mercado real (cuando está disponible) 
 * para alimentar el gráfico de volumen inferior en la vista de detalle.
 * Esta implementación es determinística y no requiere credenciales externas.
 */
export function generarSerieHistorica(
  simbolo: string,
  rango: '1D' | '1S' | '1M' | '1A' | '5A'
): SerieHistorica {
  const mockActivo = MOCK_ACTIVOS.find((a) => a.simbolo === simbolo);
  if (!mockActivo) {
    throw new Error(`Símbolo no encontrado en catálogo: ${simbolo}`);
  }

  const precioBase = parseFloat(mockActivo.precio.replace(/[^0-9.,-]/g, '').replace(/\./g, '').replace(',', '.')) || 100;
  const ahora = new Date();

  // Número de puntos según rango
  let numPuntos: number;
  let intervaloMs: number;
  let fechaInicio: Date;

  switch (rango) {
    case '1D':
      numPuntos = 24; // una punto por hora
      intervaloMs = 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 24 * intervaloMs);
      break;
    case '1S':
      numPuntos = 7; // un punto por día
      intervaloMs = 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 7 * intervaloMs);
      break;
    case '1M':
      numPuntos = 30; // un punto por día
      intervaloMs = 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 30 * intervaloMs);
      break;
    case '1A':
      numPuntos = 52; // un punto por semana
      intervaloMs = 7 * 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 52 * intervaloMs);
      break;
    case '5A':
      numPuntos = 60; // un punto por mes (5 años)
      intervaloMs = 30 * 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 60 * intervaloMs);
      break;
  }

  const puntos: PuntoHistorico[] = [];
  let precioPrev = precioBase;

  // Semilla determinística basada en el símbolo para variación reproducible
  const seed = simbolo.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);

  for (let i = 0; i <= numPuntos; i++) {
    const fecha = new Date(fechaInicio.getTime() + i * intervaloMs);

    // Generar caminata aleatoria determinística (seeded pseudo-random)
    const x = (i * 0.137 + seed * 0.017) % 1;
    const variacion = Math.sin(x * Math.PI * 2) * 0.03; // ±3% máximo por paso
    const tendencia = (i / numPuntos) * 0.02; // ligera tendencia alcista del 2% sobre el rango

    const precio = Math.max(precioPrev * (1 + variacion + tendencia / numPuntos), 0.01);
    const open = precioPrev;
    
    // Volumen de operaciones simulado en unidades monetarias (coherente con el gráfico de mercado)
    const cantidadBase = 500 + Math.sin((i * 0.213 + seed * 0.029) % 1 * Math.PI * 2) * 300;
    const volumen = Math.max(1, Math.round(precio * cantidadBase));
    
    puntos.push({
      fecha: fecha.toISOString(),
      precio: Number(precio.toFixed(2)),
      volumen,
      open: Number(open.toFixed(2)),
      high: Number(Math.max(open, precio).toFixed(2)),
      low: Number(Math.min(open, precio).toFixed(2)),
    });
    precioPrev = precio;
  }

  const precioInicial = puntos[0].precio;
  const precioFinal = puntos[puntos.length - 1].precio;
  const cambioRango = precioFinal - precioInicial;
  const cambioPorcentual = precioInicial > 0 ? (cambioRango / precioInicial) * 100 : 0;

  return {
    simbolo,
    nombre: mockActivo.nombre,
    rango,
    puntos,
    precioActual: precioBase,
    cambioRango: Number(cambioRango.toFixed(2)),
    cambioPorcentual: Number(cambioPorcentual.toFixed(2)),
    fuente: 'sintetica',
  };
}

/**
 * Devuelve los puntos simplificados para un sparkline (máximo 50 puntos).
 */
export function obtenerPuntosSparkline(serie: SerieHistorica, maxPuntos: number = 50): PuntoHistorico[] {
  if (serie.puntos.length <= maxPuntos) return serie.puntos;
  const paso = Math.ceil(serie.puntos.length / maxPuntos);
  const resultado: PuntoHistorico[] = [];
  for (let i = 0; i < serie.puntos.length; i += paso) {
    resultado.push(serie.puntos[i]);
  }
  // Siempre incluir el último punto
  if (resultado[resultado.length - 1].fecha !== serie.puntos[serie.puntos.length - 1].fecha) {
    resultado.push(serie.puntos[serie.puntos.length - 1]);
  }
  return resultado;
}

/**
 * Calcula el precio mínimo y máximo de una serie para escalar el gráfico.
 */
export function obtenerExtremos(serie: SerieHistorica): { min: number; max: number } {
  const precios = serie.puntos.map((p) => p.precio);
  return {
    min: Math.min(...precios),
    max: Math.max(...precios),
  };
}

/**
 * Construye una SerieHistorica a partir de puntos reales (fecha + cierre).
 */
export function serieDesdePuntos(
  simbolo: string,
  nombre: string,
  rango: SerieHistorica['rango'],
  puntos: PuntoHistorico[],
  fuente: SerieHistorica['fuente'] = 'real',
  proveedorHistorico?: string,
): SerieHistorica {
  const precioInicial = puntos[0]?.precio ?? 0;
  const precioFinal = puntos[puntos.length - 1]?.precio ?? 0;
  const cambioRango = precioFinal - precioInicial;
  return {
    simbolo,
    nombre,
    rango,
    puntos,
    precioActual: precioFinal,
    cambioRango: Number(cambioRango.toFixed(2)),
    cambioPorcentual: Number((precioInicial > 0 ? (cambioRango / precioInicial) * 100 : 0).toFixed(2)),
    fuente,
    ...(proveedorHistorico ? { proveedorHistorico } : {}),
  };
}

/**
 * Reescala una serie para que su último punto coincida con el precio vigente
 * (p. ej. serie PAXG anclada al spot de Gold API, o futuros anclados al índice).
 */
export function reescalarSerie(serie: SerieHistorica, precioVigente: number): SerieHistorica {
  const ultimo = serie.puntos[serie.puntos.length - 1]?.precio;
  if (!precioVigente || !ultimo || precioVigente <= 0) return serie;
  const factor = precioVigente / ultimo;
  if (Math.abs(factor - 1) < 0.000001) return serie;
  const dec = precioVigente < 1 ? 4 : 2;
  const puntos = serie.puntos.map((p) => ({
    ...p,
    precio: Number((p.precio * factor).toFixed(dec)),
    ...(p.open !== undefined ? { open: Number((p.open * factor).toFixed(dec)) } : {}),
    ...(p.high !== undefined ? { high: Number((p.high * factor).toFixed(dec)) } : {}),
    ...(p.low !== undefined ? { low: Number((p.low * factor).toFixed(dec)) } : {}),
  }));
  return serieDesdePuntos(serie.simbolo, serie.nombre, serie.rango, puntos, serie.fuente, serie.proveedorHistorico);
}

/**
 * Agrupa puntos en velas OHLC (open=primero del bucket, close=último,
 * high=máximo, low=mínimo) para que el gráfico de velas tenga a lo sumo
 * maxVelas cuerpos legibles. Rellena OHLC ausente desde el cierre.
 */
export function agruparVelas(
  puntos: PuntoHistorico[],
  maxVelas = 60,
): Array<{ fecha: string; open: number; high: number; low: number; close: number; volumen: number }> {
  const normalizados = puntos.map((p) => ({
    fecha: p.fecha,
    open: p.open ?? p.precio,
    high: p.high ?? p.precio,
    low: p.low ?? p.precio,
    close: p.precio,
    volumen: p.volumen ?? 0,
  }));
  if (normalizados.length <= maxVelas) return normalizados;
  const tamBucket = Math.ceil(normalizados.length / maxVelas);
  const velas: Array<{ fecha: string; open: number; high: number; low: number; close: number; volumen: number }> = [];
  for (let i = 0; i < normalizados.length; i += tamBucket) {
    const bucket = normalizados.slice(i, i + tamBucket);
    velas.push({
      fecha: bucket[0].fecha,
      open: bucket[0].open,
      high: Math.max(...bucket.map((b) => b.high)),
      low: Math.min(...bucket.map((b) => b.low)),
      close: bucket[bucket.length - 1].close,
      volumen: bucket.reduce((sum, b) => sum + b.volumen, 0),
    });
  }
  return velas;
}

const HIST_CACHE_TTL_MS = 5 * 60 * 1000;
const histCache = new Map<string, { serie: SerieHistorica; ts: number }>();
const histInFlight = new Map<string, Promise<SerieHistorica | null>>();
const histFailAt = new Map<string, number>();

const BINANCE_INTERVALS: Record<SerieHistorica['rango'], { interval: string; limit: number }> = {
  '1D': { interval: '1h', limit: 24 },
  '1S': { interval: '4h', limit: 42 },
  '1M': { interval: '1d', limit: 30 },
  '1A': { interval: '1d', limit: 365 },
  '5A': { interval: '1w', limit: 260 },
};

const YAHOO_RANGES: Record<SerieHistorica['rango'], { range: string; interval: string }> = {
  '1D': { range: '1d', interval: '15m' },
  '1S': { range: '5d', interval: '1h' },
  '1M': { range: '1mo', interval: '1d' },
  '1A': { range: '1y', interval: '1d' },
  '5A': { range: '5y', interval: '1wk' },
};

const YAHOO_SYMBOLS: Record<string, string> = {
  SPX: '^GSPC',
  IXIC: '^IXIC',
  'WTI/USD': 'CL=F',
  'XAU/USD': 'GC=F',
  'XAG/USD': 'SI=F',
  'HG/USD': 'HG=F',
  'BTC/USD': 'BTC-USD',
};

// Twelve Data vía proxy serverless /api/twelve-history (la clave vive solo
// en servidor). Si el servidor no tiene credenciales, el proxy responde 503
// y se cae a Binance/Yahoo; la cola de ritmo del cliente se conserva.

const TWELVE_INTERVALS: Record<SerieHistorica['rango'], { interval: string; outputsize: number }> = {
  '1D': { interval: '15min', outputsize: 96 },
  '1S': { interval: '1h', outputsize: 168 },
  '1M': { interval: '1day', outputsize: 30 },
  '1A': { interval: '1day', outputsize: 365 },
  '5A': { interval: '1week', outputsize: 260 },
};

// ETFs en Twelve Data (el plan Basic incluye acciones/ETFs) como proxy de
// historia real para símbolos sin serie directa en ese plan; la serie se
// ancla al precio en vivo de la tarjeta (Gold API / TradingView).
const TWELVE_PROXY_ETFS: Record<string, string> = {
  'XAG/USD': 'SLV',
  'HG/USD': 'CPER',
  'WTI/USD': 'USO',
};

// Proxy ETFs en Nasdaq Market Data (sin clave API y sin límite agresivo)
// para índices y materias primas; la serie se ancla al precio en vivo.
const NASDAQ_PROXIES: Record<string, { symbol: string; assetclass: 'stocks' | 'etf' | 'index'; label: string }> = {
  SPX: { symbol: 'SPY', assetclass: 'etf', label: 'Nasdaq (proxy SPY)' },
  IXIC: { symbol: 'QQQ', assetclass: 'etf', label: 'Nasdaq (proxy QQQ)' },
  'XAG/USD': { symbol: 'SLV', assetclass: 'etf', label: 'Nasdaq (proxy SLV)' },
  'HG/USD': { symbol: 'CPER', assetclass: 'etf', label: 'Nasdaq (proxy CPER)' },
  'WTI/USD': { symbol: 'USO', assetclass: 'etf', label: 'Nasdaq (proxy USO)' },
};

// Timeout corto para fuentes históricas (6s) y pausa automática si Finnhub,
// Nasdaq, Twelve Data, Yahoo o Alpha Vantage fallan para evitar ráfagas de
// peticiones y agotamiento de cuota desde IPs de servidor.
const HIST_FETCH_TIMEOUT_MS = 6000;
let finnhubBlockedUntil = 0;
let nasdaqBlockedUntil = 0;
let twelveBlockedUntil = 0;
let yahooBlockedUntil = 0;
let alphaBlockedUntil = 0;

/** Limpia la caché en memoria y los circuit breakers de series históricas. */
export function limpiarCacheHistoricos(): void {
  histCache.clear();
  histFailAt.clear();
  finnhubBlockedUntil = 0;
  nasdaqBlockedUntil = 0;
  twelveBlockedUntil = 0;
  yahooBlockedUntil = 0;
  alphaBlockedUntil = 0;
}

// ETFs en Finnhub como proxy de historia real para índices y materias primas;
// la serie se ancla al precio en vivo de la tarjeta (Gold API / TradingView).
const FINNHUB_PROXIES: Record<string, { symbol: string; label: string }> = {
  SPX: { symbol: 'SPY', label: 'Finnhub (proxy SPY)' },
  IXIC: { symbol: 'QQQ', label: 'Finnhub (proxy QQQ)' },
  'XAG/USD': { symbol: 'SLV', label: 'Finnhub (proxy SLV)' },
  'HG/USD': { symbol: 'CPER', label: 'Finnhub (proxy CPER)' },
  'WTI/USD': { symbol: 'USO', label: 'Finnhub (proxy USO)' },
};

const ALPHA_PROXIES: Record<string, { symbol: string; label: string }> = {
  SPX: { symbol: 'SPY', label: 'Alpha Vantage (proxy SPY)' },
  IXIC: { symbol: 'QQQ', label: 'Alpha Vantage (proxy QQQ)' },
  'XAG/USD': { symbol: 'SLV', label: 'Alpha Vantage (proxy SLV)' },
  'HG/USD': { symbol: 'CPER', label: 'Alpha Vantage (proxy CPER)' },
  'WTI/USD': { symbol: 'USO', label: 'Alpha Vantage (proxy USO)' },
};

async function serieDesdeAlphaVantage(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
  alphaSymbol: string,
  label: string,
): Promise<SerieHistorica | null> {
  if (Date.now() < alphaBlockedUntil) return null;
  const res = await fetch(
    `/api/alpha-history/${encodeURIComponent(alphaSymbol)}?range=${rango}`,
    { signal: AbortSignal.timeout(HIST_FETCH_TIMEOUT_MS) },
  ).catch(() => null);
  if (!res) return null;
  if (res.status === 429 || res.status === 503) {
    alphaBlockedUntil = Date.now() + 5 * 60 * 1000;
    return null;
  }
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const rawPoints: any[] = Array.isArray(data?.points) ? data.points : [];
  if (rawPoints.length < 2) return null;
  const puntos: PuntoHistorico[] = rawPoints
    .map((p: any): PuntoHistorico | null => {
      const precio = Number(p?.precio);
      const d = p?.fecha ? new Date(p.fecha) : null;
      if (!Number.isFinite(precio) || precio <= 0 || !d || Number.isNaN(d.getTime())) return null;
      const open = Number(p?.open);
      const high = Number(p?.high);
      const low = Number(p?.low);
      const volumen = Number(p?.volumen);
      // Fallback: si no hay volumen real, estimar uno basado en volatilidad
      const estimacion = Math.round(precio * 500 * (1 + Math.abs(high - low) / (precio || 1)));
      return {
        fecha: d.toISOString(),
        precio,
        open: Number.isFinite(open) && open > 0 ? open : precio,
        high: Number.isFinite(high) && high > 0 ? high : precio,
        low: Number.isFinite(low) && low > 0 ? low : precio,
        volumen: Number.isFinite(volumen) && volumen > 0 ? volumen : estimacion,
      };
    })
    .filter((p): p is PuntoHistorico => p !== null);
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos, 'real', label) : null;
}

/**
 * Serie histórica vía Finnhub Stock Candles (proxy serverless /api/finnhub-history).
 * Si el plan no incluye velas o la cuota se agota (403/429/503), abre un
 * circuit breaker de 5 min para no repetir el fallo por cada símbolo/rango.
 */
async function serieDesdeFinnhub(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
  finnhubSymbol: string,
  label: string,
): Promise<SerieHistorica | null> {
  if (Date.now() < finnhubBlockedUntil) return null;
  const res = await fetch(
    `/api/finnhub-history/${encodeURIComponent(finnhubSymbol)}?range=${rango}`,
    { signal: AbortSignal.timeout(HIST_FETCH_TIMEOUT_MS) },
  ).catch(() => null);
  if (!res) return null;
  if (res.status === 403 || res.status === 429 || res.status === 503) {
    finnhubBlockedUntil = Date.now() + 5 * 60 * 1000;
    return null;
  }
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const rawPoints: any[] = Array.isArray(data?.points) ? data.points : [];
  if (rawPoints.length < 2) return null;
  const puntos: PuntoHistorico[] = rawPoints
    .map((p: any): PuntoHistorico | null => {
      const precio = Number(p?.precio);
      const d = p?.fecha ? new Date(p.fecha) : null;
      if (!Number.isFinite(precio) || precio <= 0 || !d || Number.isNaN(d.getTime())) return null;
      const open = Number(p?.open);
      const high = Number(p?.high);
      const low = Number(p?.low);
      const volumen = Number(p?.volumen);
      // Fallback: si no hay volumen real, estimar uno basado en volatilidad
      const estimacion = Math.round(precio * 500 * (1 + Math.abs(high - low) / (precio || 1)));
      return {
        fecha: d.toISOString(),
        precio,
        open: Number.isFinite(open) && open > 0 ? open : precio,
        high: Number.isFinite(high) && high > 0 ? high : precio,
        low: Number.isFinite(low) && low > 0 ? low : precio,
        volumen: Number.isFinite(volumen) && volumen > 0 ? volumen : estimacion,
      };
    })
    .filter((p): p is PuntoHistorico => p !== null);
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos, 'real', label) : null;
}

async function serieDesdeNasdaq(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
  nasdaqSymbol: string,
  assetclass: 'stocks' | 'etf' | 'index',
  label: string,
): Promise<SerieHistorica | null> {
  if (Date.now() < nasdaqBlockedUntil) return null;
  const res = await fetch(
    `/api/nasdaq-history/${encodeURIComponent(nasdaqSymbol)}?range=${rango}&assetclass=${assetclass}`,
    { signal: AbortSignal.timeout(HIST_FETCH_TIMEOUT_MS) },
  ).catch(() => null);
  if (!res) return null;
  if (res.status === 502 || res.status === 503) {
    nasdaqBlockedUntil = Date.now() + 5 * 60 * 1000;
    return null;
  }
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const rawPoints: any[] = Array.isArray(data?.points) ? data.points : [];
  if (rawPoints.length < 2) return null;
  const puntos: PuntoHistorico[] = rawPoints
    .map((p: any): PuntoHistorico | null => {
      const precio = Number(p?.precio);
      const d = p?.fecha ? new Date(p.fecha) : null;
      if (!Number.isFinite(precio) || precio <= 0 || !d || Number.isNaN(d.getTime())) return null;
      const open = Number(p?.open);
      const high = Number(p?.high);
      const low = Number(p?.low);
      const volumen = Number(p?.volumen);
      // Fallback: si no hay volumen real, estimar uno basado en volatilidad
      const estimacion = Math.round(precio * 500 * (1 + Math.abs(high - low) / (precio || 1)));
      return {
        fecha: d.toISOString(),
        precio,
        open: Number.isFinite(open) && open > 0 ? open : precio,
        high: Number.isFinite(high) && high > 0 ? high : precio,
        low: Number.isFinite(low) && low > 0 ? low : precio,
        volumen: Number.isFinite(volumen) && volumen > 0 ? volumen : estimacion,
      };
    })
    .filter((p): p is PuntoHistorico => p !== null);
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos, 'real', label) : null;
}

async function serieDesdeTwelveDirecta(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
  twelveSymbol: string,
): Promise<SerieHistorica | null> {
  if (Date.now() < twelveBlockedUntil) return null;
  const { interval, outputsize } = TWELVE_INTERVALS[rango];
  const res = await fetch(
    `/api/twelve-history/${encodeURIComponent(twelveSymbol)}?interval=${interval}&outputsize=${outputsize}`,
    { signal: AbortSignal.timeout(HIST_FETCH_TIMEOUT_MS) },
  ).catch(() => null);
  if (!res) return null;
  if (res.status === 429 || res.status === 503) {
    twelveBlockedUntil = Date.now() + 5 * 60 * 1000;
    return null;
  }
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const values: any[] = Array.isArray(data?.values) ? data.values : [];
  if (values.length < 2) return null;
  // Twelve Data devuelve las velas de más reciente a más antigua: invertir
  const puntos: PuntoHistorico[] = values
    .map((v: any): PuntoHistorico | null => {
      const d = v?.datetime ? new Date(v.datetime) : null;
      const precio = parseFloat(v?.close);
      if (!d || Number.isNaN(d.getTime()) || !Number.isFinite(precio) || precio <= 0) return null;
      const open = parseFloat(v?.open);
      const high = parseFloat(v?.high);
      const low = parseFloat(v?.low);
      return {
        fecha: d.toISOString(),
        precio,
        open: Number.isFinite(open) && open > 0 ? open : precio,
        high: Number.isFinite(high) && high > 0 ? high : precio,
        low: Number.isFinite(low) && low > 0 ? low : precio,
      };
    })
    .filter((p): p is PuntoHistorico => p !== null)
    .reverse();
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos, 'real', 'Twelve Data') : null;
}

async function serieDesdeBinance(
  pair: string,
  rango: SerieHistorica['rango'],
  simbolo: string,
  nombre: string,
): Promise<SerieHistorica | null> {
  const { interval, limit } = BINANCE_INTERVALS[rango];
  const res = await fetch(
    `https://api.binance.com/api/v3/klines?symbol=${pair}&interval=${interval}&limit=${limit}`,
    { signal: AbortSignal.timeout(HIST_FETCH_TIMEOUT_MS) },
  ).catch(() => null);
  if (!res?.ok) return null;
  const filas = await res.json().catch(() => null);
  if (!Array.isArray(filas)) return null;
  const label = pair === 'PAXGUSDT' ? 'Binance (PAXG)' : 'Binance';
  const puntos: PuntoHistorico[] = filas
    .map((f: any) => ({
      fecha: new Date(f[0]).toISOString(),
      precio: parseFloat(f[4]),
      open: parseFloat(f[1]),
      high: parseFloat(f[2]),
      low: parseFloat(f[3]),
      volumen: parseFloat(f[5]),
    }))
    .filter((p: PuntoHistorico) => Number.isFinite(p.precio) && p.precio > 0);
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos, 'real', label) : null;
}

async function serieDesdeYahoo(
  yahooSymbol: string,
  rango: SerieHistorica['rango'],
  simbolo: string,
  nombre: string,
): Promise<SerieHistorica | null> {
  if (Date.now() < yahooBlockedUntil) return null;
  
  // Mapeo explícito de rangos cortos a los valores que Yahoo Finance espera
  const mapRango = (r: string) => {
    if (r === '3M') return '3mo';
    if (r === '6M') return '6mo';
    return YAHOO_RANGES[r as keyof typeof YAHOO_RANGES]?.range || '1mo';
  };
  
  const range = mapRango(rango);
  const interval = '1d';
  
  const res = await fetch(
    `/api/yahoo/${encodeURIComponent(yahooSymbol)}?range=${range}&interval=${interval}`,
    { signal: AbortSignal.timeout(HIST_FETCH_TIMEOUT_MS) },
  ).catch(() => null);
  if (!res) return null;
  if (res.status === 429) {
    yahooBlockedUntil = Date.now() + 60 * 1000;
    return null;
  }
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const result = data?.chart?.result?.[0];
  const timestamps: number[] = Array.isArray(result?.timestamp) ? result.timestamp : [];
  const quote = result?.indicators?.quote?.[0] ?? {};
  const closes: Array<number | null> = quote.close ?? [];
  const opens: Array<number | null> = quote.open ?? [];
  const highs: Array<number | null> = quote.high ?? [];
  const lows: Array<number | null> = quote.low ?? [];
  const puntos: PuntoHistorico[] = [];
  timestamps.forEach((ts: number, i: number) => {
    const c = closes[i];
    if (typeof c === 'number' && Number.isFinite(c) && c > 0) {
      puntos.push({
        fecha: new Date(ts * 1000).toISOString(),
        precio: Number(c.toFixed(2)),
        ...(typeof opens[i] === 'number' ? { open: Number(opens[i]!.toFixed(2)) } : {}),
        ...(typeof highs[i] === 'number' ? { high: Number(highs[i]!.toFixed(2)) } : {}),
        ...(typeof lows[i] === 'number' ? { low: Number(lows[i]!.toFixed(2)) } : {}),
        ...(typeof quote.volume?.[i] === 'number' ? { volumen: Number(quote.volume[i]!.toFixed(2)) } : {}),
      });
    }
  });
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos, 'real', 'Yahoo Finance') : null;
}

/**
 * Obtiene la serie histórica REAL con fuentes rápidas primero y respaldos
 * con circuit breaker para no agotar cuotas de Twelve Data, Yahoo ni Alpha Vantage:
 *   - BTC/USD, XAU/USD: Binance (directo, ilimitado) -> Yahoo
 *   - SPX, IXIC, XAG/USD, HG/USD, WTI/USD: Finnhub ETF proxy -> Nasdaq ETF proxy -> Yahoo -> Alpha Vantage proxy -> Twelve
 *   - Acciones / manuales: Finnhub -> Nasdaq -> Yahoo -> Alpha Vantage -> Twelve Data
 */
async function obtenerSerieConRespaldo(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
): Promise<SerieHistorica | null> {
  // 1) Cripto y oro vía Binance directo (~300 ms, sin límite agresivo)
  if (simbolo === 'BTC/USD') {
    const b = await serieDesdeBinance('BTCUSDT', rango, simbolo, nombre);
    if (b) return b;
    return serieDesdeYahoo(YAHOO_SYMBOLS[simbolo], rango, simbolo, nombre);
  }
  if (simbolo === 'XAU/USD') {
    const b = await serieDesdeBinance('PAXGUSDT', rango, simbolo, nombre);
    if (b) return b;
    return serieDesdeYahoo(YAHOO_SYMBOLS[simbolo], rango, simbolo, nombre);
  }

  // 2) Índices y materias primas: Finnhub ETF proxy -> Nasdaq ETF proxy -> Yahoo -> Alpha -> Twelve
  const proxy = NASDAQ_PROXIES[simbolo];
  if (proxy) {
    const fhProxy = FINNHUB_PROXIES[simbolo];
    if (fhProxy) {
      const f = await serieDesdeFinnhub(simbolo, rango, nombre, fhProxy.symbol, fhProxy.label);
      if (f) return f;
    }
    const n = await serieDesdeNasdaq(simbolo, rango, nombre, proxy.symbol, proxy.assetclass, proxy.label);
    if (n) return n;
    const y = await serieDesdeYahoo(YAHOO_SYMBOLS[simbolo] ?? simbolo, rango, simbolo, nombre);
    if (y) return y;
    const alphaProxy = ALPHA_PROXIES[simbolo];
    if (alphaProxy) {
      const av = await serieDesdeAlphaVantage(simbolo, rango, nombre, alphaProxy.symbol, alphaProxy.label);
      if (av) return av;
    }
    if (TWELVE_PROXY_ETFS[simbolo]) {
      return serieDesdeTwelveDirecta(simbolo, rango, nombre, TWELVE_PROXY_ETFS[simbolo]);
    }
    return null;
  }

  // 3) Acciones (y tickers personalizados): Alpha Vantage (volumen confiable) -> Finnhub -> Nasdaq -> Yahoo -> Twelve
  if (!simbolo.includes('/') && !simbolo.startsWith('^')) {
    const av = await serieDesdeAlphaVantage(simbolo, rango, nombre, simbolo, 'Alpha Vantage');
    if (av) return av;
    const f = await serieDesdeFinnhub(simbolo, rango, nombre, simbolo, 'Finnhub');
    if (f) return f;
    const n = await serieDesdeNasdaq(simbolo, rango, nombre, simbolo, 'stocks', 'Nasdaq');
    if (n) return n;
  }
  const y = await serieDesdeYahoo(YAHOO_SYMBOLS[simbolo] ?? simbolo, rango, simbolo, nombre);
  if (y) return y;
  if (!simbolo.includes('/') && !simbolo.startsWith('^')) {
    const av = await serieDesdeAlphaVantage(simbolo, rango, nombre, simbolo, 'Alpha Vantage');
    if (av) return av;
  }
  return serieDesdeTwelveDirecta(simbolo, rango, nombre, simbolo);
}

/**
 * Obtiene la serie histórica REAL para un símbolo y rango.
 * Cachea 5 minutos por símbolo+rango y deduplica peticiones en vuelo.
 * Devuelve null si ninguna fuente responde; el llamador usa respaldo local.
 */
export function fetchSerieReal(
  simbolo: string,
  rango: SerieHistorica['rango'],
): Promise<SerieHistorica | null> {
  const clave = `${simbolo}|${rango}`;
  const cacheada = histCache.get(clave);
  if (cacheada && Date.now() - cacheada.ts < HIST_CACHE_TTL_MS) {
    return Promise.resolve(cacheada.serie);
  }
  // Enfriamiento tras fallo para no reintentar en ráfaga (ni en otros rangos)
  const ultimoFallo = histFailAt.get(clave);
  if (ultimoFallo && Date.now() - ultimoFallo < 60000) {
    return Promise.resolve(null);
  }
  const enVuelo = histInFlight.get(clave);
  if (enVuelo) return enVuelo;

  const nombre = MOCK_ACTIVOS.find((a) => a.simbolo === simbolo)?.nombre ?? simbolo;
  const promesa = (async (): Promise<SerieHistorica | null> => {
    try {
      const serie = await obtenerSerieConRespaldo(simbolo, rango, nombre);
      if (serie) {
        histCache.set(clave, { serie, ts: Date.now() });
        histFailAt.delete(clave);
      } else {
        histFailAt.set(clave, Date.now());
      }
      return serie;
    } catch {
      return null;
    } finally {
      histInFlight.delete(clave);
    }
  })();

  histInFlight.set(clave, promesa);
  return promesa;
}
