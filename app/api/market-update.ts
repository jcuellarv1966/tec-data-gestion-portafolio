import type { VercelRequest, VercelResponse } from '@vercel/node';
import { timingSafeEqual } from 'node:crypto';

/**
 * Endpoint para actualización programada de precios de mercado.
 * Diseñado para ser invocado por Vercel Cron Jobs (GET) o llamadas manuales (POST).
 *
 * Consulta proveedores reales (Gold API, Binance, TradingView, Finnhub/Twelve Data)
 * y, cuando SUPABASE_SERVICE_ROLE_KEY y SUPABASE_URL están configuradas, persiste
 * las cotizaciones en la tabla `quotes` de Supabase (importes en centavos BIGINT).
 *
 * Requiere autenticación fail-closed mediante Bearer token (CRON_SECRET o MARKET_UPDATE_SECRET).
 */

function verificarBearer(authHeader: string | string[] | undefined, secret: string | undefined): boolean {
  if (!secret || typeof authHeader !== 'string') return false;
  const esperado = Buffer.from(`Bearer ${secret}`);
  const recibido = Buffer.from(authHeader);
  if (esperado.length !== recibido.length) return false;
  return timingSafeEqual(esperado, recibido);
}

interface CotizacionCapturada {
  simbolo: string;
  precio: number;
  cambioPct: number | null;
  proveedor: string;
}

async function fetchJson(url: string, opts: RequestInit = {}): Promise<any | null> {
  try {
    const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    return await r.json().catch(() => null);
  } catch {
    return null;
  }
}

async function recolectarCotizaciones(): Promise<CotizacionCapturada[]> {
  const out: CotizacionCapturada[] = [];
  const finnhubKey = process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY;
  const twelveKey = process.env.TWELVE_DATA_API_KEY || process.env.VITE_TWELVE_DATA_API_KEY;

  const goldTask = Promise.all(
    [['XAU/USD', 'XAU'], ['XAG/USD', 'XAG'], ['HG/USD', 'HG']].map(async ([simbolo, code]) => {
      const d = await fetchJson(`https://api.gold-api.com/price/${code}`);
      const precio = Number(d?.price);
      if (Number.isFinite(precio) && precio > 0) {
        out.push({
          simbolo,
          precio,
          cambioPct: typeof d?.change24h === 'number' ? d.change24h : null,
          proveedor: 'Gold API',
        });
      }
    }),
  );

  const btcTask = (async () => {
    const d = await fetchJson('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT');
    const precio = Number(d?.lastPrice);
    if (Number.isFinite(precio) && precio > 0) {
      const c = Number(d?.priceChangePercent);
      out.push({
        simbolo: 'BTC/USD',
        precio,
        cambioPct: Number.isFinite(c) ? c : null,
        proveedor: 'Binance',
      });
    }
  })();

  const tvTask = Promise.all(
    [
      { market: 'america', tickers: ['SP:SPX', 'NASDAQ:IXIC'], map: { 'SP:SPX': 'SPX', 'NASDAQ:IXIC': 'IXIC' } as Record<string, string> },
      { market: 'futures', tickers: ['NYMEX:CL1!'], map: { 'NYMEX:CL1!': 'WTI/USD' } as Record<string, string> },
    ].map(async ({ market, tickers, map }) => {
      const d = await fetchJson(`https://scanner.tradingview.com/${market}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ symbols: { tickers, query: { types: [] } }, columns: ['name', 'close', 'change'] }),
      });
      const filas = Array.isArray(d?.data) ? d.data : [];
      for (const f of filas) {
        const simbolo = map[f?.s];
        const precio = Number(f?.d?.[1]);
        if (simbolo && Number.isFinite(precio) && precio > 0) {
          out.push({
            simbolo,
            precio,
            cambioPct: typeof f?.d?.[2] === 'number' ? f.d[2] : null,
            proveedor: 'TradingView',
          });
        }
      }
    }),
  );

  const equitiesTask = Promise.all(
    ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA'].map(async (simbolo) => {
      if (finnhubKey) {
        const d = await fetchJson(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(simbolo)}&token=${finnhubKey}`);
        const precio = Number(d?.c);
        const prev = Number(d?.pc);
        if (Number.isFinite(precio) && precio > 0) {
          out.push({
            simbolo,
            precio,
            cambioPct: Number.isFinite(prev) && prev > 0 ? ((precio - prev) / prev) * 100 : null,
            proveedor: 'Finnhub',
          });
          return;
        }
      }
      if (twelveKey) {
        const d = await fetchJson(`https://api.twelvedata.com/price?symbol=${encodeURIComponent(simbolo)}&apikey=${twelveKey}`);
        const precio = Number(d?.price);
        if (Number.isFinite(precio) && precio > 0 && !d?.msg) {
          out.push({ simbolo, precio, cambioPct: null, proveedor: 'Twelve Data' });
        }
      }
    }),
  );

  await Promise.allSettled([goldTask, btcTask, tvTask, equitiesTask]);
  return out;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  // Vercel Cron invoca GET; llamadas manuales también pueden usar POST
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido. Use GET o POST.' });
    return;
  }

  const secret = process.env.CRON_SECRET || process.env.MARKET_UPDATE_SECRET;
  if (!verificarBearer(req.headers['authorization'], secret)) {
    res.status(401).json({ error: 'No autorizado. Se requiere Bearer token válido.' });
    return;
  }

  try {
    const executedAt = new Date().toISOString();
    const cotizaciones = await recolectarCotizaciones();
    const providersConsulted = Array.from(new Set(cotizaciones.map((c) => c.proveedor)));

    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      res.status(200).json({
        schema_version: '1.0.0',
        executed_at: executedAt,
        providers_consulted: providersConsulted,
        quotes_fetched: cotizaciones.length,
        status: 'observed_only',
        persisted: false,
        message: 'Cotizaciones recolectadas; configure SUPABASE_SERVICE_ROLE_KEY y SUPABASE_URL para persistir en `quotes`.',
      });
      return;
    }

    const sbHeaders = {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    };

    const assetsRes = await fetch(`${supabaseUrl}/rest/v1/assets?select=id,simbolo`, {
      headers: sbHeaders,
      signal: AbortSignal.timeout(8000),
    });
    if (!assetsRes.ok) {
      throw new Error(`No se pudo leer assets en Supabase (HTTP ${assetsRes.status}).`);
    }
    const assets: Array<{ id: string; simbolo: string }> = await assetsRes.json();
    const assetIdBySymbol = new Map(assets.map((a) => [String(a.simbolo).toUpperCase(), a.id]));

    const filas = cotizaciones
      .map((c) => {
        const assetId = assetIdBySymbol.get(c.simbolo.toUpperCase());
        if (!assetId) return null;
        return {
          asset_id: assetId,
          precio: Math.round(c.precio * 100), // centavos BIGINT (invariante BD)
          cambio_pct: c.cambioPct !== null ? Number(c.cambioPct.toFixed(2)) : null,
          timestamp: executedAt,
          is_simulated: false,
          proveedor: c.proveedor,
        };
      })
      .filter((f): f is NonNullable<typeof f> => f !== null);

    let inserted = 0;
    if (filas.length > 0) {
      const insertRes = await fetch(`${supabaseUrl}/rest/v1/quotes`, {
        method: 'POST',
        headers: { ...sbHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify(filas),
        signal: AbortSignal.timeout(8000),
      });
      if (!insertRes.ok) {
        const errTxt = await insertRes.text().catch(() => '');
        throw new Error(`Error insertando en quotes (HTTP ${insertRes.status}): ${errTxt.slice(0, 140)}`);
      }
      inserted = filas.length;
    }

    res.status(200).json({
      schema_version: '1.0.0',
      executed_at: executedAt,
      providers_consulted: providersConsulted,
      quotes_fetched: cotizaciones.length,
      quotes_persisted: inserted,
      status: 'persisted',
      persisted: inserted > 0,
      message: `Se persistieron ${inserted} cotizaciones reales en Supabase.`,
    });
  } catch (error: any) {
    console.error('[market-update] Error:', error?.message);
    res.status(500).json({
      error: 'Error interno al actualizar precios de mercado.',
      detalle: error?.message || 'Error desconocido',
    });
  }
}
