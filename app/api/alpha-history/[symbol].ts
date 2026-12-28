import type { VercelRequest, VercelResponse } from '@vercel/node';
import { guardarHistoricoCompartido, leerHistoricoCompartido } from '../../src/lib/historyCacheServer.js';

/**
 * Proxy serverless a Alpha Vantage para series históricas OHLC reales.
 * Funciona desde IPs cloud/serverless (Vercel) donde Nasdaq (502) y Yahoo (429)
 * suelen bloquear. Incluye caché en memoria y Cache-Control agresivo en CDN
 * para proteger la cuota gratuita (25 req/día · 5 req/min).
 *
 * Ruta: GET /api/alpha-history/:symbol?range=1D|1S|1M|1A|5A
 * Respuesta OK: { symbol, range, provider: 'Alpha Vantage', points: [{ fecha, precio, open, high, low }] }
 */

const RANGES_PERMITIDOS = ['1D', '1S', '1M', '1A', '5A'] as const;
type Rango = (typeof RANGES_PERMITIDOS)[number];

interface Punto {
  fecha: string;
  precio: number;
  open: number;
  high: number;
  low: number;
}

type PayloadSerie = { symbol: string; range: Rango; provider: string; points: Punto[] };

const memCache = new Map<string, { payload: PayloadSerie; ts: number }>();
let blockedUntil = 0;

function parseSeriesObj(series: Record<string, Record<string, string>>, isIntraday: boolean): Punto[] {
  const fechas = Object.keys(series).sort(); // ascendente (más antigua → más reciente)
  const out: Punto[] = [];
  for (const key of fechas) {
    const row = series[key];
    if (!row) continue;
    const iso = isIntraday ? `${key.replace(' ', 'T')}Z` : `${key}T21:00:00Z`;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) continue;
    const close = Number(row['4. close']);
    const open = Number(row['1. open']);
    const high = Number(row['2. high']);
    const low = Number(row['3. low']);
    if (!Number.isFinite(close) || close <= 0) continue;
    out.push({
      fecha: d.toISOString(),
      precio: close,
      open: Number.isFinite(open) && open > 0 ? open : close,
      high: Number.isFinite(high) && high > 0 ? high : close,
      low: Number.isFinite(low) && low > 0 ? low : close,
    });
  }
  return out;
}

function bucketPoints(puntos: Punto[], maxPuntos: number): Punto[] {
  if (puntos.length <= maxPuntos) return puntos;
  const tam = Math.ceil(puntos.length / maxPuntos);
  const out: Punto[] = [];
  for (let i = 0; i < puntos.length; i += tam) {
    const chunk = puntos.slice(i, i + tam);
    out.push({
      fecha: chunk[chunk.length - 1].fecha,
      open: chunk[0].open,
      high: Math.max(...chunk.map((p) => p.high)),
      low: Math.min(...chunk.map((p) => p.low)),
      precio: chunk[chunk.length - 1].precio,
    });
  }
  return out;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }

  const key = process.env.ALPHA_VANTAGE_API_KEY || process.env.VITE_ALPHA_VANTAGE_API_KEY;
  if (!key) {
    res.status(503).json({ error: 'Sin credenciales de Alpha Vantage en servidor.', code: 'no_configured' });
    return;
  }

  const symbol = String(req.query.symbol || '').trim().toUpperCase();
  if (!symbol || symbol.length > 12 || !/^[A-Z0-9.\-]+$/.test(symbol) || symbol.includes('..')) {
    res.status(400).json({ error: 'Parámetro symbol inválido.' });
    return;
  }

  const rangeRaw = String(req.query.range || '1M').toUpperCase();
  const range: Rango = (RANGES_PERMITIDOS as readonly string[]).includes(rangeRaw)
    ? (rangeRaw as Rango)
    : '1M';

  const ttlMs = range === '1D' ? 30 * 60 * 1000 : 6 * 60 * 60 * 1000;
  const cacheKey = `${symbol}|${range}`;
  const cached = memCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < ttlMs) {
    res
      .status(200)
      .setHeader('Content-Type', 'application/json')
      .setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
      .json(cached.payload);
    return;
  }

  // Caché compartida en Supabase: evita gastar la cuota de 25 req/día por visitante.
  const compartido = await leerHistoricoCompartido<PayloadSerie>('alpha-vantage', `${symbol}|${range}`, ttlMs);
  if (compartido) {
    memCache.set(cacheKey, { payload: compartido, ts: Date.now() });
    res
      .status(200)
      .setHeader('Content-Type', 'application/json')
      .setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
      .json(compartido);
    return;
  }

  if (Date.now() < blockedUntil) {
    res.status(429).json({ error: 'Alpha Vantage en pausa temporal por límite de cuota.', code: 'rate_limited' });
    return;
  }

  const url =
    range === '1D'
      ? `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${encodeURIComponent(symbol)}&interval=15min&outputsize=compact&apikey=${key}`
      : range === '5A'
        ? `https://www.alphavantage.co/query?function=TIME_SERIES_WEEKLY&symbol=${encodeURIComponent(symbol)}&apikey=${key}`
        : `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(symbol)}&outputsize=compact&apikey=${key}`;

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (upstream.status === 429) {
      blockedUntil = Date.now() + 5 * 60 * 1000;
      res.status(429).json({ error: 'Alpha Vantage devolvió HTTP 429.', code: 'rate_limited' });
      return;
    }
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: `Alpha Vantage respondió HTTP ${upstream.status}` });
      return;
    }
    const data: any = await upstream.json().catch(() => null);
    if (!data) {
      res.status(502).json({ error: 'Respuesta inválida de Alpha Vantage.' });
      return;
    }
    if (data.Note || data.Information) {
      blockedUntil = Date.now() + 5 * 60 * 1000;
      res.status(429).json({ error: 'Límite de cuota de Alpha Vantage alcanzado.', code: 'rate_limited' });
      return;
    }

    const rawSeries =
      range === '1D'
        ? data['Time Series (15min)']
        : range === '5A'
          ? data['Weekly Time Series']
          : data['Time Series (Daily)'];

    if (!rawSeries || typeof rawSeries !== 'object') {
      res.status(404).json({ error: 'Sin serie histórica disponible en Alpha Vantage.', code: 'no_data' });
      return;
    }

    let points = parseSeriesObj(rawSeries, range === '1D');
    if (range === '1D') {
      points = points.slice(-48);
    } else if (range === '1S') {
      points = points.slice(-7);
    } else if (range === '1M') {
      points = points.slice(-23);
    } else if (range === '1A') {
      points = points.slice(-100);
    } else if (range === '5A') {
      points = bucketPoints(points.slice(-260), 120);
    }

    if (points.length < 2) {
      res.status(404).json({ error: 'Serie histórica insuficiente.', code: 'no_data' });
      return;
    }

    const payload = { symbol, range, provider: 'Alpha Vantage', points };
    memCache.set(cacheKey, { payload, ts: Date.now() });
    await guardarHistoricoCompartido('alpha-vantage', `${symbol}|${range}`, payload);
    res
      .status(200)
      .setHeader('Content-Type', 'application/json')
      .setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
      .json(payload);
  } catch {
    res.status(502).json({ error: 'No se pudo contactar a Alpha Vantage.' });
  }
}
