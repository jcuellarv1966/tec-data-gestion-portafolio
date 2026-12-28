import type { VercelRequest, VercelResponse } from '@vercel/node';
import { guardarHistoricoCompartido, leerHistoricoCompartido } from '../../src/lib/historyCacheServer.js';

/**
 * Proxy serverless a Finnhub Stock Candles (series históricas OHLC reales).
 *
 * Ruta: GET /api/finnhub-history/:symbol?range=1D|1S|1M|1A|5A
 * Respuesta OK: { symbol, range, provider: 'Finnhub', points: [{ fecha, precio, open, high, low }] }
 *
 * Reutiliza FINNHUB_API_KEY (o VITE_FINNHUB_API_KEY) sin exponerla al navegador.
 * En desarrollo local la misma ruta la atiende el middleware de vite.config.ts.
 */

const FINNHUB_KEY = process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY;

const RANGOS: Record<string, { resolution: string; days: number; maxPuntos: number }> = {
  '1D': { resolution: '15', days: 2, maxPuntos: 96 },
  '1S': { resolution: '60', days: 10, maxPuntos: 70 },
  '1M': { resolution: 'D', days: 45, maxPuntos: 32 },
  '1A': { resolution: 'D', days: 370, maxPuntos: 260 },
  '5A': { resolution: 'W', days: 1830, maxPuntos: 260 },
};

interface Punto {
  fecha: string;
  precio: number;
  open: number;
  high: number;
  low: number;
}

const memCache = new Map<string, { payload: unknown; ts: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;
let blockedUntil = 0;

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }
  if (!FINNHUB_KEY) {
    res.status(503).json({ error: 'Sin credenciales de Finnhub en servidor.', code: 'no_configured' });
    return;
  }

  const symbol = String(req.query.symbol || '').trim().toUpperCase();
  if (!symbol || symbol.length > 12 || !/^[A-Z0-9.\-]+$/.test(symbol) || symbol.includes('..')) {
    res.status(400).json({ error: 'Parámetro symbol inválido.' });
    return;
  }
  const rangeRaw = String(req.query.range || '1M').toUpperCase();
  const conf = RANGOS[rangeRaw];
  if (!conf) {
    res.status(400).json({ error: 'Parámetro range inválido.' });
    return;
  }

  const cacheKey = `${symbol}|${rangeRaw}`;
  const cached = memCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).json(cached.payload);
    return;
  }
  const identificador = `${symbol}|${rangeRaw}`;
  const compartido = await leerHistoricoCompartido<unknown>('finnhub', identificador);
  if (compartido) {
    memCache.set(cacheKey, { payload: compartido, ts: Date.now() });
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).json(compartido);
    return;
  }
  if (Date.now() < blockedUntil) {
    res.status(503).json({ error: 'Finnhub en pausa temporal por cuota o permisos.', code: 'unavailable' });
    return;
  }

  const ahoraSeg = Math.floor(Date.now() / 1000);
  const url =
    `https://finnhub.io/api/v1/stock/candle?symbol=${encodeURIComponent(symbol)}` +
    `&resolution=${conf.resolution}&from=${ahoraSeg - conf.days * 86400}&to=${ahoraSeg}` +
    `&token=${FINNHUB_KEY}`;

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (upstream.status === 403 || upstream.status === 429) {
      // El plan gratuito puede no incluir /stock/candle o agotar cuota: pausar 5 min
      // para no repetir el fallo por cada símbolo/rango solicitado.
      blockedUntil = Date.now() + 5 * 60 * 1000;
      res.status(503).json({ error: 'Finnhub no disponible para velas históricas.', code: 'unavailable' });
      return;
    }
    if (!upstream.ok) {
      res.status(502).json({ error: `Finnhub respondió HTTP ${upstream.status}` });
      return;
    }
    const data: any = await upstream.json().catch(() => null);
    if (!data || data.s !== 'ok' || !Array.isArray(data.t) || !Array.isArray(data.c)) {
      res.status(404).json({ error: 'Sin serie histórica disponible en Finnhub.', code: 'no_data' });
      return;
    }
    const puntos: Punto[] = [];
    for (let i = 0; i < data.t.length; i++) {
      const close = Number(data.c[i]);
      const open = Number(data.o?.[i]);
      const high = Number(data.h?.[i]);
      const low = Number(data.l?.[i]);
      const ts = Number(data.t[i]);
      if (!Number.isFinite(close) || close <= 0 || !Number.isFinite(ts) || ts <= 0) continue;
      puntos.push({
        fecha: new Date(ts * 1000).toISOString(),
        precio: close,
        open: Number.isFinite(open) && open > 0 ? open : close,
        high: Number.isFinite(high) && high > 0 ? high : close,
        low: Number.isFinite(low) && low > 0 ? low : close,
      });
    }
    if (puntos.length < 2) {
      res.status(404).json({ error: 'Serie histórica insuficiente en Finnhub.', code: 'no_data' });
      return;
    }
    const slice = puntos.slice(-conf.maxPuntos);
    const payload = { symbol, range: rangeRaw, provider: 'Finnhub', points: slice };
    memCache.set(cacheKey, { payload, ts: Date.now() });
    await guardarHistoricoCompartido('finnhub', identificador, payload);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).json(payload);
  } catch {
    res.status(502).json({ error: 'No se pudo contactar a Finnhub.' });
  }
}
