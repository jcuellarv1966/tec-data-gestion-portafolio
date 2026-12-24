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
}

/**
 * Genera una serie histórica determinística para un activo dado un rango temporal.
 * Los datos son determinísticos: misma entrada + mismo estado = misma salida.
 * Se basan en el precio actual del activo en mockData y generan variación
 * coherente con el rango solicitado (1 día, 1 semana, 1 mes, 1 año, 5 años).
 *
 * NOTA: En producción estos datos deberían venir de una API de mercado real
 * (Twelve Data, Alpha Vantage, etc.) con endpoint de series históricas.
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

  const precioBase = parseFloat(mockActivo.precio.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 100;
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
    puntos.push({
      fecha: fecha.toISOString(),
      precio: Number(precio.toFixed(2)),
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
  const puntos = serie.puntos.map((p) => ({
    ...p,
    precio: Number((p.precio * factor).toFixed(2)),
    ...(p.open !== undefined ? { open: Number((p.open * factor).toFixed(2)) } : {}),
    ...(p.high !== undefined ? { high: Number((p.high * factor).toFixed(2)) } : {}),
    ...(p.low !== undefined ? { low: Number((p.low * factor).toFixed(2)) } : {}),
  }));
  return serieDesdePuntos(serie.simbolo, serie.nombre, serie.rango, puntos);
}

/**
 * Agrupa puntos en velas OHLC (open=primero del bucket, close=último,
 * high=máximo, low=mínimo) para que el gráfico de velas tenga a lo sumo
 * maxVelas cuerpos legibles. Rellena OHLC ausente desde el cierre.
 */
export function agruparVelas(
  puntos: PuntoHistorico[],
  maxVelas = 60,
): Array<{ fecha: string; open: number; high: number; low: number; close: number }> {
  const normalizados = puntos.map((p) => ({
    fecha: p.fecha,
    open: p.open ?? p.precio,
    high: p.high ?? p.precio,
    low: p.low ?? p.precio,
    close: p.precio,
  }));
  if (normalizados.length <= maxVelas) return normalizados;
  const tamBucket = Math.ceil(normalizados.length / maxVelas);
  const velas: Array<{ fecha: string; open: number; high: number; low: number; close: number }> = [];
  for (let i = 0; i < normalizados.length; i += tamBucket) {
    const bucket = normalizados.slice(i, i + tamBucket);
    velas.push({
      fecha: bucket[0].fecha,
      open: bucket[0].open,
      high: Math.max(...bucket.map((b) => b.high)),
      low: Math.min(...bucket.map((b) => b.low)),
      close: bucket[bucket.length - 1].close,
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

// Twelve Data (opcional): si hay clave configurada en .env, es la fuente
// prioritaria de historia real para los 14 símbolos (Plan §4.3). Sin clave
// se usa Binance (BTC/oro) y Yahoo vía proxy como respaldo.
const TWELVE_DATA_KEY = import.meta.env.VITE_TWELVE_DATA_API_KEY;
const TWELVE_DATA_CONFIGURADO = Boolean(TWELVE_DATA_KEY && TWELVE_DATA_KEY.trim().length > 0);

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

// Cola de ritmo para Twelve Data (plan Basic: 8 créditos/min): serializa las
// peticiones de historia con al menos 8,1 s entre llamadas para no agotar
// la cuota en ráfagas; la caché de 5 minutos absorbe los montajes repetidos.
let twelveQueue: Promise<unknown> = Promise.resolve();
let lastTwelveAt = 0;

function encolarTwelve<T>(fn: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const espera = Math.max(0, lastTwelveAt + 8100 - Date.now());
    if (espera > 0) await new Promise((resolve) => setTimeout(resolve, espera));
    lastTwelveAt = Date.now();
    return fn();
  };
  const ejecucion = twelveQueue.then(run, run);
  twelveQueue = ejecucion.catch(() => undefined);
  return ejecucion;
}

async function serieDesdeTwelve(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
  twelveSymbol: string = simbolo,
): Promise<SerieHistorica | null> {
  if (!TWELVE_DATA_CONFIGURADO) return null;
  return encolarTwelve(() => serieDesdeTwelveDirecta(simbolo, rango, nombre, twelveSymbol));
}

async function serieDesdeTwelveDirecta(
  simbolo: string,
  rango: SerieHistorica['rango'],
  nombre: string,
  twelveSymbol: string,
): Promise<SerieHistorica | null> {
  const { interval, outputsize } = TWELVE_INTERVALS[rango];
  const res = await fetch(
    `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(twelveSymbol)}&interval=${interval}&outputsize=${outputsize}&apikey=${TWELVE_DATA_KEY}`,
    { signal: AbortSignal.timeout(10000) },
  ).catch(() => null);
  if (!res?.ok) return null;
  const data = await res.json().catch(() => null);
  const values: any[] = Array.isArray(data?.values) ? data.values : [];
  if (values.length < 2) return null;
  // Twelve Data devuelve las velas de más reciente a más antigua: invertir
  const puntos: PuntoHistorico[] = values
    .map((v: any) => ({
      fecha: new Date(v.datetime).toISOString(),
      precio: parseFloat(v.close),
      open: parseFloat(v.open),
      high: parseFloat(v.high),
      low: parseFloat(v.low),
    }))
    .filter((p: PuntoHistorico) => Number.isFinite(p.precio) && p.precio > 0 && !isNaN(new Date(p.fecha).getTime()))
    .reverse();
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos) : null;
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
    { signal: AbortSignal.timeout(8000) },
  ).catch(() => null);
  if (!res?.ok) return null;
  const filas = await res.json().catch(() => null);
  if (!Array.isArray(filas)) return null;
  const puntos: PuntoHistorico[] = filas
    .map((f: any) => ({
      fecha: new Date(f[0]).toISOString(),
      precio: parseFloat(f[4]),
      open: parseFloat(f[1]),
      high: parseFloat(f[2]),
      low: parseFloat(f[3]),
    }))
    .filter((p: PuntoHistorico) => Number.isFinite(p.precio) && p.precio > 0);
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos) : null;
}

async function serieDesdeYahoo(
  yahooSymbol: string,
  rango: SerieHistorica['rango'],
  simbolo: string,
  nombre: string,
): Promise<SerieHistorica | null> {
  const { range, interval } = YAHOO_RANGES[rango];
  const res = await fetch(
    `/api/yahoo/${encodeURIComponent(yahooSymbol)}?range=${range}&interval=${interval}`,
    { signal: AbortSignal.timeout(10000) },
  ).catch(() => null);
  if (!res?.ok) return null;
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
      });
    }
  });
  return puntos.length >= 2 ? serieDesdePuntos(simbolo, nombre, rango, puntos) : null;
}

/**
 * Obtiene la serie histórica REAL para un símbolo y rango.
 * Fuentes por símbolo: Twelve Data si hay clave configurada (.env);
 * Binance klines (BTC y oro vía PAXG) y Yahoo Finance vía proxy propio
 * (/api/yahoo: proxy de Vite en desarrollo, función serverless en Vercel
 * en producción) como respaldos. Devuelve null si
 * ninguna fuente responde con datos; el llamador debe usar
 * generarSerieHistorica() como respaldo. Cachea 5 minutos por
 * símbolo+rango y deduplica peticiones en vuelo.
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
  // Enfriamiento tras fallo: no reintentar en ráfaga (el llamador usa respaldo)
  const ultimoFallo = histFailAt.get(clave);
  if (ultimoFallo && Date.now() - ultimoFallo < 60000) {
    return Promise.resolve(null);
  }
  const enVuelo = histInFlight.get(clave);
  if (enVuelo) return enVuelo;

  const nombre = MOCK_ACTIVOS.find((a) => a.simbolo === simbolo)?.nombre ?? simbolo;
  const promesa = (async (): Promise<SerieHistorica | null> => {
    try {
      let serie: SerieHistorica | null = null;
      // Orden de fuentes: Binance directo para BTC/oro (sin límite de créditos);
      // Twelve Data ritmada para el resto, excepto índices SPX/IXIC que el
      // plan Basic no incluye (van directo a Yahoo vía proxy).
      const esIndice = simbolo === 'SPX' || simbolo === 'IXIC';
      if (simbolo === 'BTC/USD') {
        serie = await serieDesdeBinance('BTCUSDT', rango, simbolo, nombre);
      } else if (simbolo === 'XAU/USD') {
        serie = await serieDesdeBinance('PAXGUSDT', rango, simbolo, nombre);
      }
      if (!serie && TWELVE_DATA_CONFIGURADO && !esIndice) {
        serie = await serieDesdeTwelve(simbolo, rango, nombre);
      }
      if (!serie && TWELVE_DATA_CONFIGURADO && TWELVE_PROXY_ETFS[simbolo]) {
        serie = await serieDesdeTwelve(simbolo, rango, nombre, TWELVE_PROXY_ETFS[simbolo]);
      }
      if (!serie) {
        serie = await serieDesdeYahoo(YAHOO_SYMBOLS[simbolo] ?? simbolo, rango, simbolo, nombre);
      }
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
