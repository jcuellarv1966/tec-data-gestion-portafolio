import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Endpoint agregado de precios de mercado para Vercel Serverless.
 * Consulta todos los proveedores en una sola petición HTTP y devuelve precios normalizados.
 *
 * Ruta: GET /api/prices
 * Respuesta: { actualizado: ISO, precios: [ { simbolo, precio, cambio, up, proveedor, estado, ts } ] }
 */

// Símbolos soportados y su proveedor primario
const SYMBOLS: Array<{ simbolo: string; proveedor: 'gold' | 'binance' | 'finnhub' | 'tradingview' | 'mock' }> = [
  { simbolo: 'XAU/USD', proveedor: 'gold' },
  { simbolo: 'XAG/USD', proveedor: 'gold' },
  { simbolo: 'HG/USD', proveedor: 'gold' },
  { simbolo: 'BTC/USD', proveedor: 'binance' },
  { simbolo: 'SPX', proveedor: 'tradingview' },
  { simbolo: 'IXIC', proveedor: 'tradingview' },
  { simbolo: 'WTI/USD', proveedor: 'tradingview' },
  { simbolo: 'AAPL', proveedor: 'finnhub' },
  { simbolo: 'MSFT', proveedor: 'finnhub' },
  { simbolo: 'GOOGL', proveedor: 'finnhub' },
  { simbolo: 'AMZN', proveedor: 'finnhub' },
  { simbolo: 'NVDA', proveedor: 'finnhub' },
  { simbolo: 'META', proveedor: 'finnhub' },
  { simbolo: 'TSLA', proveedor: 'finnhub' },
];

// Rate limits mínimos entre llamadas al mismo proveedor (ms)
const RATE_LIMITS: Record<string, number> = {
  gold: 10000,       // 10s
  binance: 5000,     // 5s
  finnhub: 60000,    // 60s
  tradingview: 10000, // 10s
};
const lastCallByProvider: Record<string, number> = {};

function puedeLlamar(proveedor: string): boolean {
  const ahora = Date.now();
  const ultima = lastCallByProvider[proveedor] || 0;
  return ahora - ultima >= RATE_LIMITS[proveedor];
}
function registrarLlamada(proveedor: string) {
  lastCallByProvider[proveedor] = Date.now();
}

function formatearPrecio(precioNum: number): string {
  return precioNum.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatoCambioTV(change: number): string {
  return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`.replace('.', ',');
}

async function fetchConTimeout(url: string, opts: RequestInit = {}): Promise<Response | null> {
  try {
    return await fetch(url, { ...opts, signal: AbortSignal.timeout(8000) }).catch(() => null);
  } catch {
    return null;
  }
}

// Gold API (oro, plata, cobre)
async function consultarGold(simbolo: string): Promise<{ precio: number; cambio?: number } | null> {
  const metal = simbolo.split('/')[0];
  const res = await fetchConTimeout(`https://api.gold-api.com/price/${metal}`);
  if (!res?.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data?.price) return null;
  const precio = parseFloat(data.price);
  const cambio = typeof data.change24h === 'number' ? data.change24h : undefined;
  if (!Number.isFinite(precio) || precio <= 0) return null;
  return { precio, cambio };
}

// Binance (cripto)
async function consultarBinance(simbolo: string): Promise<{ precio: number; cambio: number } | null> {
  const pair = `${simbolo.split('/')[0]}USDT`;
  const res = await fetchConTimeout(`https://api.binance.com/api/v3/ticker/24hr?symbol=${encodeURIComponent(pair)}`);
  if (!res?.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data?.lastPrice) return null;
  const precio = parseFloat(data.lastPrice);
  const cambio = parseFloat(data.priceChangePercent || '0');
  if (!Number.isFinite(precio) || precio <= 0) return null;
  return { precio, cambio };
}

// TradingView scanner (índices en america, crudo/futuros en futures)
async function consultarTradingView(market: 'america' | 'futures', tickers: string[]): Promise<Record<string, { close: number; change: number; high: number; low: number }>> {
  const res = await fetchConTimeout(`https://scanner.tradingview.com/${market}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({
      symbols: { tickers, query: { types: [] } },
      columns: ['name', 'close', 'change', 'high', 'low'],
    }),
  });
  if (!res?.ok) return {};
  const data = await res.json().catch(() => null);
  const filas = Array.isArray(data?.data) ? data.data : [];
  const resultado: Record<string, { close: number; change: number; high: number; low: number }> = {};
  for (const fila of filas) {
    const ticker = fila?.s;
    const d = fila?.d;
    if (!ticker || !Array.isArray(d)) continue;
    const close = d[1];
    const change = d[2];
    const high = d[3];
    const low = d[4];
    if (typeof close === 'number' && Number.isFinite(close) && close > 0) {
      resultado[ticker] = { close, change: typeof change === 'number' ? change : 0, high: typeof high === 'number' ? high : close, low: typeof low === 'number' ? low : close };
    }
  }
  return resultado;
}

// Acciones consultadas directamente contra Finnhub (o Twelve Data como respaldo)
// sin self-fetch a VERCEL_URL (evita Deployment Protection y llamadas circulares).
async function consultarAccionDirecta(simbolo: string): Promise<{ precio: number; cambio?: number; high?: number; low?: number; provider?: string } | null> {
  const finnhubKey = process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY;
  const twelveKey = process.env.TWELVE_DATA_API_KEY || process.env.VITE_TWELVE_DATA_API_KEY;

  if (finnhubKey) {
    const res = await fetchConTimeout(
      `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(simbolo)}&token=${finnhubKey}`,
    );
    if (res?.ok) {
      const data: any = await res.json().catch(() => null);
      const precio = Number(data?.c);
      const prev = Number(data?.pc);
      if (Number.isFinite(precio) && precio > 0) {
        return {
          precio,
          cambio: Number.isFinite(prev) && prev > 0 ? ((precio - prev) / prev) * 100 : undefined,
          high: Number(data?.h) || undefined,
          low: Number(data?.l) || undefined,
          provider: 'Finnhub',
        };
      }
    }
  }

  if (twelveKey) {
    const res = await fetchConTimeout(
      `https://api.twelvedata.com/price?symbol=${encodeURIComponent(simbolo)}&apikey=${twelveKey}`,
    );
    if (res?.ok) {
      const data: any = await res.json().catch(() => null);
      const precio = Number(data?.price);
      if (Number.isFinite(precio) && precio > 0 && !data?.msg) {
        return { precio, provider: 'Twelve Data' };
      }
    }
  }

  return null;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }

  const ahora = Date.now();
  const resultados: Array<{
    simbolo: string;
    precio?: string;
    cambio?: string;
    up?: boolean;
    proveedor?: string;
    estado: 'live' | 'stale';
    ts: number;
    error?: boolean;
  }> = [];

  // Gold API (metales) en paralelo, respetando rate limit
  const goldSyms = SYMBOLS.filter((s) => s.proveedor === 'gold').map((s) => s.simbolo);
  if (puedeLlamar('gold')) {
    registrarLlamada('gold');
    const goldResults = await Promise.all(
      goldSyms.map((s) => consultarGold(s).then((r) => ({ simbolo: s, r })))
    );
    for (const { simbolo, r } of goldResults) {
      if (r) {
        resultados.push({
          simbolo,
          precio: formatearPrecio(r.precio),
          cambio: r.cambio !== undefined ? formatoCambioTV(r.cambio) : undefined,
          up: r.cambio !== undefined ? r.cambio >= 0 : undefined,
          proveedor: 'Gold API (Live)',
          estado: 'live',
          ts: ahora,
        });
      } else {
        resultados.push({ simbolo, estado: 'stale', ts: ahora, error: true });
      }
    }
  } else {
    for (const s of goldSyms) resultados.push({ simbolo: s, estado: 'stale', ts: ahora, error: true });
  }

  // Binance (BTC)
  const btcSym = SYMBOLS.find((s) => s.simbolo === 'BTC/USD')?.simbolo;
  if (btcSym && puedeLlamar('binance')) {
    registrarLlamada('binance');
    const r = await consultarBinance(btcSym);
    if (r) {
      resultados.push({
        simbolo: btcSym,
        precio: formatearPrecio(r.precio),
        cambio: `${r.cambio >= 0 ? '+' : ''}${r.cambio.toFixed(2)}%`.replace('.', ','),
        up: r.cambio >= 0,
        proveedor: 'Binance WS (Live)',
        estado: 'live',
        ts: ahora,
      });
    } else {
      resultados.push({ simbolo: btcSym, estado: 'stale', ts: ahora, error: true });
    }
  } else if (btcSym) {
    resultados.push({ simbolo: btcSym, estado: 'stale', ts: ahora, error: true });
  }

  // TradingView (índices en america, crudo en futures)
  if (puedeLlamar('tradingview')) {
    registrarLlamada('tradingview');
    const [tvAmerica, tvFutures] = await Promise.all([
      consultarTradingView('america', ['SP:SPX', 'NASDAQ:IXIC']),
      consultarTradingView('futures', ['NYMEX:CL1!']),
    ]);
    const tvData = { ...tvAmerica, ...tvFutures };

    const tvMap: Record<string, { simbolo: string; ticker: string }> = {
      'SP:SPX': { simbolo: 'SPX', ticker: 'SP:SPX' },
      'NASDAQ:IXIC': { simbolo: 'IXIC', ticker: 'NASDAQ:IXIC' },
      'NYMEX:CL1!': { simbolo: 'WTI/USD', ticker: 'NYMEX:CL1!' },
    };

    for (const [ticker, d] of Object.entries(tvData)) {
      const conf = tvMap[ticker];
      if (!conf) continue;
      resultados.push({
        simbolo: conf.simbolo,
        precio: formatearPrecio(d.close),
        cambio: formatoCambioTV(d.change),
        up: d.change >= 0,
        proveedor: 'TradingView (Live)',
        estado: 'live',
        ts: ahora,
      });
    }

    const tvSyms = SYMBOLS.filter((s) => s.proveedor === 'tradingview').map((s) => s.simbolo);
    const obtenidos = new Set(Object.keys(tvData).map((t) => tvMap[t]?.simbolo).filter(Boolean));
    for (const s of tvSyms) {
      if (!obtenidos.has(s)) {
        resultados.push({ simbolo: s, estado: 'stale', ts: ahora, error: true });
      }
    }
  } else {
    const tvSyms = SYMBOLS.filter((s) => s.proveedor === 'tradingview').map((s) => s.simbolo);
    for (const s of tvSyms) resultados.push({ simbolo: s, estado: 'stale', ts: ahora, error: true });
  }

  // Acciones consultadas directamente contra Finnhub/Twelve Data en servidor
  const finnhubSyms = SYMBOLS.filter((s) => s.proveedor === 'finnhub').map((s) => s.simbolo);
  if (puedeLlamar('finnhub')) {
    registrarLlamada('finnhub');
    const finResults = await Promise.all(
      finnhubSyms.map((s) => consultarAccionDirecta(s).then((r) => ({ simbolo: s, r })))
    );
    for (const { simbolo, r } of finResults) {
      if (r) {
        resultados.push({
          simbolo,
          precio: formatearPrecio(r.precio),
          cambio: r.cambio !== undefined ? `${r.cambio >= 0 ? '+' : ''}${r.cambio.toFixed(2)}%`.replace('.', ',') : undefined,
          up: r.cambio !== undefined ? r.cambio >= 0 : undefined,
          proveedor: `${r.provider} (Live)`,
          estado: 'live',
          ts: ahora,
        });
      } else {
        resultados.push({ simbolo, estado: 'stale', ts: ahora, error: true });
      }
    }
  } else {
    for (const s of finnhubSyms) resultados.push({ simbolo: s, estado: 'stale', ts: ahora, error: true });
  }

  // Asegurar que todos los símbolos aparezcan
  const simbolosYa = new Set(resultados.map((r) => r.simbolo));
  for (const s of SYMBOLS) {
    if (!simbolosYa.has(s.simbolo)) {
      resultados.push({ simbolo: s.simbolo, estado: 'stale', ts: ahora, error: true });
    }
  }

  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
  res.status(200).json({
    actualizado: new Date(ahora).toISOString(),
    precios: resultados,
  });
}
