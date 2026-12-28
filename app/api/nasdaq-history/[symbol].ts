import type { VercelRequest, VercelResponse } from '@vercel/node';
import { guardarHistoricoCompartido, leerHistoricoCompartido } from '../../src/lib/historyCacheServer.js';

/**
 * Proxy serverless a Nasdaq Market Data API para series históricas OHLC reales
 * (acciones y ETFs proxy de índices/commodities) sin requerir clave API.
 *
 * Ruta: GET /api/nasdaq-history/:symbol?range=1D|1S|1M|1A|5A&assetclass=stocks|etf|index
 * Respuesta OK: { symbol, range, provider: 'Nasdaq', points: [{ fecha, precio, open, high, low }] }
 */

const RANGES_PERMITIDOS = ['1D', '1S', '1M', '1A', '5A'] as const;
const CLASSES_PERMITIDAS = ['stocks', 'etf', 'index'] as const;

type Rango = (typeof RANGES_PERMITIDOS)[number];
type AssetClass = (typeof CLASSES_PERMITIDAS)[number];

interface Punto {
  fecha: string;
  precio: number;
  open: number;
  high: number;
  low: number;
}

const HEADERS_NASDAQ = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
};

function parseUsd(val: unknown): number {
  if (typeof val === 'number') return val;
  if (typeof val !== 'string') return NaN;
  return parseFloat(val.replace(/[$,\s]/g, ''));
}

function parseFechaMDY(str: string): string | null {
  // Formato Nasdaq: "MM/DD/YYYY"
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str.trim());
  if (!m) {
    const d = new Date(str);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const [, mm, dd, yyyy] = m;
  return new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), 21, 0, 0)).toISOString();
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

function fechaInicioPara(range: Rango): { fromdate: string; limit: number; maxPuntos: number } {
  const ahora = new Date();
  const dias = range === '1S' ? 10 : range === '1M' ? 35 : range === '1A' ? 370 : 1830;
  const desde = new Date(ahora.getTime() - dias * 86400000);
  const fromdate = desde.toISOString().slice(0, 10);
  const limit = range === '1S' ? 7 : range === '1M' ? 30 : range === '1A' ? 260 : 1300;
  const maxPuntos = range === '5A' ? 120 : range === '1A' ? 104 : limit;
  return { fromdate, limit, maxPuntos };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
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

  const classRaw = String(req.query.assetclass || 'stocks').toLowerCase();
  const assetclass: AssetClass = (CLASSES_PERMITIDAS as readonly string[]).includes(classRaw)
    ? (classRaw as AssetClass)
    : 'stocks';

  const identificador = `${symbol}|${range}|${assetclass}`;
  const compartido = await leerHistoricoCompartido<unknown>('nasdaq', identificador);
  if (compartido) {
    res
      .status(200)
      .setHeader('Content-Type', 'application/json')
      .setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
      .json(compartido);
    return;
  }

  try {
    if (range === '1D') {
      const url = `https://api.nasdaq.com/api/quote/${encodeURIComponent(symbol)}/chart?assetclass=${assetclass}&charttype=rs`;
      const upstream = await fetch(url, {
        headers: HEADERS_NASDAQ,
        signal: AbortSignal.timeout(8000),
      });
      if (!upstream.ok) {
        res.status(upstream.status).json({ error: `Nasdaq respondió HTTP ${upstream.status}` });
        return;
      }
      const data: any = await upstream.json().catch(() => null);
      const chart: any[] = Array.isArray(data?.data?.chart) ? data.data.chart : [];
      const crudos: Punto[] = chart
        .map((pt: any) => {
          const y = typeof pt?.y === 'number' ? pt.y : parseUsd(pt?.z?.price);
          const ts = Number(pt?.x);
          if (!Number.isFinite(y) || y <= 0 || !Number.isFinite(ts) || ts <= 0) return null;
          return { fecha: new Date(ts).toISOString(), precio: y, open: y, high: y, low: y };
        })
        .filter((p): p is Punto => p !== null);

      if (crudos.length < 2) {
        res.status(404).json({ error: 'Sin serie intradía disponible.' });
        return;
      }
      const payload = { symbol, range, provider: 'Nasdaq', points: bucketPoints(crudos, 96) };
      await guardarHistoricoCompartido('nasdaq', identificador, payload);
      res
        .status(200)
        .setHeader('Content-Type', 'application/json')
        .setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300')
        .json(payload);
      return;
    }

    const { fromdate, limit, maxPuntos } = fechaInicioPara(range);
    const url = `https://api.nasdaq.com/api/quote/${encodeURIComponent(symbol)}/historical?assetclass=${assetclass}&fromdate=${fromdate}&limit=${limit}`;
    const upstream = await fetch(url, {
      headers: HEADERS_NASDAQ,
      signal: AbortSignal.timeout(8000),
    });
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: `Nasdaq respondió HTTP ${upstream.status}` });
      return;
    }
    const data: any = await upstream.json().catch(() => null);
    const rows: any[] = Array.isArray(data?.data?.tradesTable?.rows)
      ? data.data.tradesTable.rows
      : [];

    // Nasdaq devuelve filas de más reciente a más antigua -> invertir
    const crudos: Punto[] = rows
      .map((r: any) => {
        const fecha = typeof r?.date === 'string' ? parseFechaMDY(r.date) : null;
        const close = parseUsd(r?.close);
        const open = parseUsd(r?.open);
        const high = parseUsd(r?.high);
        const low = parseUsd(r?.low);
        if (!fecha || !Number.isFinite(close) || close <= 0) return null;
        return {
          fecha,
          precio: close,
          open: Number.isFinite(open) && open > 0 ? open : close,
          high: Number.isFinite(high) && high > 0 ? high : close,
          low: Number.isFinite(low) && low > 0 ? low : close,
        };
      })
      .filter((p): p is Punto => p !== null)
      .reverse();

    if (crudos.length < 2) {
      res.status(404).json({ error: 'Sin serie histórica disponible.' });
      return;
    }
    const payload = { symbol, range, provider: 'Nasdaq', points: bucketPoints(crudos, maxPuntos) };
    await guardarHistoricoCompartido('nasdaq', identificador, payload);
    res
      .status(200)
      .setHeader('Content-Type', 'application/json')
      .setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
      .json(payload);
  } catch {
    res.status(502).json({ error: 'No se pudo contactar a Nasdaq Market Data.' });
  }
}
