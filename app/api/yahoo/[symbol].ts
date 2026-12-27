import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Proxy serverless a Yahoo Finance chart API para series históricas reales
 * (sparklines de Mercado y gráfico de DetalleActivo).
 *
 * Ruta: GET /api/yahoo/:symbol?range=1mo&interval=1d
 * En desarrollo local la misma ruta la atiende el proxy de Vite
 * (ver vite.config.ts > server.proxy).
 *
 * Nota: Yahoo limita por IP (HTTP 429) tras ráfagas; el cliente mantiene
 * caché de 5 minutos por símbolo+rango y respaldo determinista si la
 * fuente no responde.
 */

const RANGES_PERMITIDOS = ['1d', '5d', '1mo', '3mo', '6mo', '1y', '5y', 'max'];
const INTERVALS_PERMITIDOS = ['15m', '1h', '1d', '1wk'];

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }

  const symbol = String(req.query.symbol || '');
  const rangeRaw = String(req.query.range || '1mo');
  const intervalRaw = String(req.query.interval || '1d');
  if (!symbol) {
    res.status(400).json({ error: 'Parámetro symbol requerido.' });
    return;
  }
  const range = RANGES_PERMITIDOS.includes(rangeRaw) ? rangeRaw : '1mo';
  const interval = INTERVALS_PERMITIDOS.includes(intervalRaw) ? intervalRaw : '1d';

  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol,
  )}?range=${encodeURIComponent(range)}&interval=${encodeURIComponent(interval)}`;

  try {
    const upstream = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(8000),
    });
    const body = await upstream.text();
    res.status(upstream.status).setHeader('Content-Type', 'application/json');
    if (upstream.ok) {
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    }
    res.send(body);
  } catch {
    res.status(502).json({ error: 'No se pudo contactar a Yahoo Finance.' });
  }
}
