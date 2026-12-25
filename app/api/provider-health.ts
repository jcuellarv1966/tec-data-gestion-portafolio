import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Health-check serverless de proveedores con clave (Twelve Data, Finnhub,
 * Alpha Vantage).
 *
 * Ruta: GET /api/provider-health?provider=twelve-data|finnhub|alpha-vantage
 * Respuesta: { provider, configured, ok, ms }
 *
 * Las claves viven solo en servidor; el navegador nunca las recibe.
 */
const KEYS: Record<string, string | undefined> = {
  'twelve-data': process.env.TWELVE_DATA_API_KEY || process.env.VITE_TWELVE_DATA_API_KEY,
  finnhub: process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY,
  'alpha-vantage': process.env.ALPHA_VANTAGE_API_KEY || process.env.VITE_ALPHA_VANTAGE_API_KEY,
};

function urlPara(provider: string, key: string): string {
  switch (provider) {
    case 'finnhub':
      return `https://finnhub.io/api/v1/quote?symbol=AAPL&token=${key}`;
    case 'alpha-vantage':
      return `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=${key}`;
    default:
      return `https://api.twelvedata.com/price?symbol=AAPL&apikey=${key}`;
  }
}

async function esUtilizable(provider: string, res: Response): Promise<boolean> {
  if (!res.ok) return false;
  const data: any = await res.json().catch(() => null);
  if (!data) return false;
  if (provider === 'finnhub') return Number(data.c) > 0;
  if (provider === 'alpha-vantage') return Boolean(data['Global Quote']);
  return Number(data.price) > 0 && !data.msg;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }
  const provider = String(req.query.provider || '');
  if (!(provider in KEYS)) {
    res.status(400).json({ error: 'Parámetro provider inválido.' });
    return;
  }
  const key = KEYS[provider];
  if (!key) {
    res.status(200).json({ provider, configured: false, ok: false, ms: 0 });
    return;
  }

  const inicio = Date.now();
  let ok = false;
  try {
    const upstream = await fetch(urlPara(provider, key), { signal: AbortSignal.timeout(8000) });
    ok = await esUtilizable(provider, upstream);
  } catch {
    ok = false;
  }
  res.status(200).json({ provider, configured: true, ok, ms: Date.now() - inicio });
}
