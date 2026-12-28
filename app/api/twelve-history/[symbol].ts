import type { VercelRequest, VercelResponse } from '@vercel/node';
import { guardarHistoricoCompartido, leerHistoricoCompartido } from '../../src/lib/historyCacheServer.js';

/**
 * Proxy serverless a Twelve Data time_series (históricos reales).
 *
 * Ruta: GET /api/twelve-history/:symbol?interval=1day&outputsize=30
 * Devuelve el JSON de Twelve Data tal cual (el cliente ya lo parsea).
 * La clave vive solo en servidor (TWELVE_DATA_API_KEY, sin prefijo VITE_).
 * En desarrollo local la misma ruta la atiende vite.config.ts.
 */
const TWELVE_KEY = process.env.TWELVE_DATA_API_KEY || process.env.VITE_TWELVE_DATA_API_KEY;
const INTERVALS_PERMITIDOS = ['15min', '1h', '1day', '1week', '1month'];

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }
  if (!TWELVE_KEY) {
    res.status(503).json({ error: 'Sin credenciales de Twelve Data en servidor.', code: 'no_configured' });
    return;
  }

  const symbol = String(req.query.symbol || '').toUpperCase();
  if (!symbol || symbol.length > 12 || !/^[A-Z0-9.\-/]+$/.test(symbol) || symbol.includes('..')) {
    res.status(400).json({ error: 'Parámetro symbol inválido.' });
    return;
  }
  const intervalRaw = String(req.query.interval || '1day');
  const interval = INTERVALS_PERMITIDOS.includes(intervalRaw) ? intervalRaw : '1day';
  const outputsizeRaw = parseInt(String(req.query.outputsize || '30'), 10);
  const outputsize = Number.isFinite(outputsizeRaw) ? Math.min(Math.max(outputsizeRaw, 1), 500) : 30;

  const identificador = `${symbol}|${interval}|${outputsize}`;
  const compartido = await leerHistoricoCompartido<unknown>('twelve', identificador);
  if (compartido) {
    res
      .status(200)
      .setHeader('Content-Type', 'application/json')
      .setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
      .json(compartido);
    return;
  }

  const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${interval}&outputsize=${outputsize}&apikey=${TWELVE_KEY}`;

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(10000) });
    const body = await upstream.text();
    if (upstream.ok) {
      const parsed = await Promise.resolve(JSON.parse(body)).catch(() => null);
      if (parsed && !parsed.msg) {
        await guardarHistoricoCompartido('twelve', identificador, parsed);
      }
    }
    const response = res
      .status(upstream.status)
      .setHeader('Content-Type', 'application/json');
    if (upstream.ok) response.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    response.send(body);
  } catch {
    res.status(502).json({ error: 'No se pudo contactar a Twelve Data.' });
  }
}
