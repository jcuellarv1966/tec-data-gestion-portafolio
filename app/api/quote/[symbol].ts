import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Proxy serverless de cotización puntual (Finnhub → Twelve Data).
 *
 * Ruta: GET /api/quote/:symbol
 * Respuesta OK: { symbol, price, changePct, high, low, provider }
 *
 * Las claves viven SOLO en el servidor (FINNHUB_API_KEY / TWELVE_DATA_API_KEY,
 * sin prefijo VITE_): nunca se embeben en el bundle del navegador.
 * En desarrollo local la misma ruta la atiende el middleware de vite.config.ts.
 */
const FINNHUB_KEY = process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY;
const TWELVE_KEY = process.env.TWELVE_DATA_API_KEY || process.env.VITE_TWELVE_DATA_API_KEY;

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }

  const symbol = String(req.query.symbol || '').toUpperCase();
  if (!symbol || symbol.length > 12 || !/^[A-Z0-9.\-/]+$/.test(symbol)) {
    res.status(400).json({ error: 'Parámetro symbol inválido.' });
    return;
  }

  // 1) Finnhub (acciones). c=0 significa símbolo no cotizado (p. ej. SPX).
  if (FINNHUB_KEY) {
    try {
      const upstream = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${FINNHUB_KEY}`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (upstream.ok) {
        const data: any = await upstream.json().catch(() => null);
        if (data && Number(data.c) > 0) {
          const price = Number(data.c);
          const prev = Number(data.pc);
          res
            .status(200)
            .setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
            .json({
              symbol,
              price,
              changePct: prev > 0 ? ((price - prev) / prev) * 100 : null,
              high: Number(data.h) || null,
              low: Number(data.l) || null,
              provider: 'Finnhub',
            });
          return;
        }
      }
    } catch {
      // Seguir con la fuente secundaria
    }
  }

  // 2) Twelve Data (respaldo)
  if (TWELVE_KEY) {
    try {
      const upstream = await fetch(
        `https://api.twelvedata.com/price?symbol=${encodeURIComponent(symbol)}&apikey=${TWELVE_KEY}`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (upstream.ok) {
        const data: any = await upstream.json().catch(() => null);
        const price = Number(data?.price);
        if (Number.isFinite(price) && price > 0 && !data?.msg) {
          res
            .status(200)
            .setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
            .json({ symbol, price, changePct: null, high: null, low: null, provider: 'Twelve Data' });
          return;
        }
      }
    } catch {
      // Sin cotización utilizable
    }
  }

  if (!FINNHUB_KEY && !TWELVE_KEY) {
    res.status(503).json({ error: 'Sin credenciales de mercado configuradas en servidor.', code: 'no_configured' });
    return;
  }
  res.status(404).json({ error: 'Sin cotización disponible para el símbolo.', code: 'no_data' });
}
