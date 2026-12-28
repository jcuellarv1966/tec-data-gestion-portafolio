import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Devuelve la misma API serverless de producción (app/api/*) en desarrollo,
 * sin exponer claves en el bundle: las lee de .env solo en el servidor Vite.
 * Rutas: /api/quote/:symbol · /api/finnhub-history/:symbol · /api/nasdaq-history/:symbol · /api/alpha-history/:symbol · /api/twelve-history/:symbol · /api/provider-health
 */
function tecDataApiDev(keys: { finnhub?: string; twelve?: string; alpha?: string }): Plugin {
  const quoteCache = new Map<string, { data: unknown; ts: number }>();
  const finnhubCache = new Map<string, { data: unknown; ts: number }>();
  const nasdaqCache = new Map<string, { data: unknown; ts: number }>();
  const alphaCache = new Map<string, { data: unknown; ts: number }>();
  const twelveCache = new Map<string, { status: number; body: string; ts: number }>();
  let finnhubBlockedUntil = 0;
  let twelveBlockedUntil = 0;
  let alphaBlockedUntil = 0;

  const HEADERS_NASDAQ = {
    'User-Agent':
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
  };
  const parseUsd = (val: unknown): number => {
    if (typeof val === 'number') return val;
    if (typeof val !== 'string') return NaN;
    return parseFloat(val.replace(/[$,\s]/g, ''));
  };
  const parseFechaMDY = (str: string): string | null => {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str.trim());
    if (!m) {
      const d = new Date(str);
      return Number.isNaN(d.getTime()) ? null : d.toISOString();
    }
    const [, mm, dd, yyyy] = m;
    return new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), 21, 0, 0)).toISOString();
  };
  const bucketPoints = (puntos: Array<{ fecha: string; precio: number; open: number; high: number; low: number }>, maxPuntos: number) => {
    if (puntos.length <= maxPuntos) return puntos;
    const tam = Math.ceil(puntos.length / maxPuntos);
    const out = [];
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
  };

  const json = (res: any, status: number, obj: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(obj));
  };
  const simboloDe = (url: string) =>
    decodeURIComponent((url || '').split('?')[0].replace(/^\//, '')).toUpperCase();

  const cotizar = async (symbol: string) => {
    const cached = quoteCache.get(symbol);
    if (cached && Date.now() - cached.ts < 30000) return cached.data;

    if (keys.finnhub) {
      try {
        const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${keys.finnhub}`, { signal: AbortSignal.timeout(5000) });
        if (r.ok) {
          const d: any = await r.json().catch(() => null);
          if (d && Number(d.c) > 0) {
            const price = Number(d.c);
            const prev = Number(d.pc);
            const res = { symbol, price, changePct: prev > 0 ? ((price - prev) / prev) * 100 : null, high: Number(d.h) || null, low: Number(d.l) || null, provider: 'Finnhub' };
            quoteCache.set(symbol, { data: res, ts: Date.now() });
            return res;
          }
        }
      } catch { /* siguiente fuente */ }
    }
    if (keys.twelve && Date.now() >= twelveBlockedUntil) {
      try {
        const r = await fetch(`https://api.twelvedata.com/price?symbol=${encodeURIComponent(symbol)}&apikey=${keys.twelve}`, { signal: AbortSignal.timeout(5000) });
        if (r.status === 429) {
          twelveBlockedUntil = Date.now() + 5 * 60 * 1000;
        } else if (r.ok) {
          const d: any = await r.json().catch(() => null);
          const price = Number(d?.price);
          if (Number.isFinite(price) && price > 0 && !d?.msg) {
            const res = { symbol, price, changePct: null, high: null, low: null, provider: 'Twelve Data' };
            quoteCache.set(symbol, { data: res, ts: Date.now() });
            return res;
          }
        }
      } catch { /* sin cotización */ }
    }
    return null;
  };

  return {
    name: 'tec-data-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/quote', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const symbol = simboloDe(req.url || '');
        if (!symbol) return next();
        const cotizacion = await cotizar(symbol);
        if (cotizacion) {
          res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
          return json(res, 200, cotizacion);
        }
        if (!keys.finnhub && !keys.twelve) return json(res, 503, { error: 'Sin credenciales de mercado configuradas en servidor.', code: 'no_configured' });
        return json(res, 404, { error: 'Sin cotización disponible para el símbolo.', code: 'no_data' });
      });

      server.middlewares.use('/api/finnhub-history', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const symbol = simboloDe(req.url || '');
        if (!symbol || !/^[A-Z0-9.\-]+$/.test(symbol) || symbol.includes('..')) {
          return json(res, 400, { error: 'Parámetro symbol inválido.' });
        }
        if (!keys.finnhub) {
          return json(res, 503, { error: 'Sin credenciales de Finnhub en servidor.', code: 'no_configured' });
        }
        const params = new URLSearchParams((req.url || '').split('?')[1] || '');
        const rangeRaw = (params.get('range') || '1M').toUpperCase();
        const conf: Record<string, { resolution: string; days: number; maxPuntos: number }> = {
          '1D': { resolution: '15', days: 2, maxPuntos: 96 },
          '1S': { resolution: '60', days: 10, maxPuntos: 70 },
          '1M': { resolution: 'D', days: 45, maxPuntos: 32 },
          '1A': { resolution: 'D', days: 370, maxPuntos: 260 },
          '5A': { resolution: 'W', days: 1830, maxPuntos: 260 },
        };
        const rangeConf = conf[rangeRaw];
        if (!rangeConf) return json(res, 400, { error: 'Parámetro range inválido.' });
        const cacheKey = `${symbol}|${rangeRaw}`;
        const cached = finnhubCache.get(cacheKey);
        if (cached && Date.now() - cached.ts < 300000) {
          res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
          return json(res, 200, cached.data);
        }
        if (Date.now() < finnhubBlockedUntil) {
          return json(res, 503, { error: 'Finnhub en pausa temporal por cuota o permisos.', code: 'unavailable' });
        }
        const ahoraSeg = Math.floor(Date.now() / 1000);
        const url =
          `https://finnhub.io/api/v1/stock/candle?symbol=${encodeURIComponent(symbol)}` +
          `&resolution=${rangeConf.resolution}&from=${ahoraSeg - rangeConf.days * 86400}&to=${ahoraSeg}` +
          `&token=${keys.finnhub}`;
        try {
          const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
          if (upstream.status === 403 || upstream.status === 429) {
            finnhubBlockedUntil = Date.now() + 5 * 60 * 1000;
            return json(res, 503, { error: 'Finnhub no disponible para velas históricas.', code: 'unavailable' });
          }
          if (!upstream.ok) return json(res, 502, { error: `Finnhub respondió HTTP ${upstream.status}` });
          const data: any = await upstream.json().catch(() => null);
          if (!data || data.s !== 'ok' || !Array.isArray(data.t) || !Array.isArray(data.c)) {
            return json(res, 404, { error: 'Sin serie histórica disponible en Finnhub.', code: 'no_data' });
          }
          const puntos = [];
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
          if (puntos.length < 2) return json(res, 404, { error: 'Serie histórica insuficiente en Finnhub.', code: 'no_data' });
          const payload = { symbol, range: rangeRaw, provider: 'Finnhub', points: puntos.slice(-rangeConf.maxPuntos) };
          finnhubCache.set(cacheKey, { data: payload, ts: Date.now() });
          res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
          return json(res, 200, payload);
        } catch {
          return json(res, 502, { error: 'No se pudo contactar a Finnhub.' });
        }
      });

      server.middlewares.use('/api/nasdaq-history', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const symbol = simboloDe(req.url || '');
        if (!symbol || !/^[A-Z0-9.\-]+$/.test(symbol) || symbol.includes('..')) {
          return json(res, 400, { error: 'Parámetro symbol inválido.' });
        }
        const params = new URLSearchParams((req.url || '').split('?')[1] || '');
        const rangeRaw = (params.get('range') || '1M').toUpperCase();
        const range = ['1D', '1S', '1M', '1A', '5A'].includes(rangeRaw) ? rangeRaw : '1M';
        const classRaw = (params.get('assetclass') || 'stocks').toLowerCase();
        const assetclass = ['stocks', 'etf', 'index'].includes(classRaw) ? classRaw : 'stocks';
        const cacheKey = `${symbol}|${range}|${assetclass}`;
        const ttl = range === '1D' ? 120000 : 300000;
        const cached = nasdaqCache.get(cacheKey);
        if (cached && Date.now() - cached.ts < ttl) {
          res.setHeader('Cache-Control', `public, s-maxage=${ttl / 1000}, stale-while-revalidate=600`);
          return json(res, 200, cached.data);
        }
        try {
          if (range === '1D') {
            const url = `https://api.nasdaq.com/api/quote/${encodeURIComponent(symbol)}/chart?assetclass=${assetclass}&charttype=rs`;
            const upstream = await fetch(url, { headers: HEADERS_NASDAQ, signal: AbortSignal.timeout(8000) });
            if (!upstream.ok) return json(res, upstream.status, { error: `Nasdaq respondió HTTP ${upstream.status}` });
            const data: any = await upstream.json().catch(() => null);
            const chart: any[] = Array.isArray(data?.data?.chart) ? data.data.chart : [];
            const crudos = chart
              .map((pt: any) => {
                const y = typeof pt?.y === 'number' ? pt.y : parseUsd(pt?.z?.price);
                const ts = Number(pt?.x);
                if (!Number.isFinite(y) || y <= 0 || !Number.isFinite(ts) || ts <= 0) return null;
                return { fecha: new Date(ts).toISOString(), precio: y, open: y, high: y, low: y };
              })
              .filter((p): p is { fecha: string; precio: number; open: number; high: number; low: number } => p !== null);
            if (crudos.length < 2) return json(res, 404, { error: 'Sin serie intradía disponible.' });
            const payload = { symbol, range, provider: 'Nasdaq', points: bucketPoints(crudos, 96) };
            nasdaqCache.set(cacheKey, { data: payload, ts: Date.now() });
            res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
            return json(res, 200, payload);
          }
          const dias = range === '1S' ? 10 : range === '1M' ? 35 : range === '1A' ? 370 : 1830;
          const fromdate = new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10);
          const limit = range === '1S' ? 7 : range === '1M' ? 30 : range === '1A' ? 260 : 1300;
          const maxPuntos = range === '5A' ? 120 : range === '1A' ? 104 : limit;
          const url = `https://api.nasdaq.com/api/quote/${encodeURIComponent(symbol)}/historical?assetclass=${assetclass}&fromdate=${fromdate}&limit=${limit}`;
          const upstream = await fetch(url, { headers: HEADERS_NASDAQ, signal: AbortSignal.timeout(8000) });
          if (!upstream.ok) return json(res, upstream.status, { error: `Nasdaq respondió HTTP ${upstream.status}` });
          const data: any = await upstream.json().catch(() => null);
          const rows: any[] = Array.isArray(data?.data?.tradesTable?.rows) ? data.data.tradesTable.rows : [];
          const crudos = rows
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
            .filter((p): p is { fecha: string; precio: number; open: number; high: number; low: number } => p !== null)
            .reverse();
          if (crudos.length < 2) return json(res, 404, { error: 'Sin serie histórica disponible.' });
          const payload = { symbol, range, provider: 'Nasdaq', points: bucketPoints(crudos, maxPuntos) };
          nasdaqCache.set(cacheKey, { data: payload, ts: Date.now() });
          res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
          return json(res, 200, payload);
        } catch {
          return json(res, 502, { error: 'No se pudo contactar a Nasdaq Market Data.' });
        }
      });

      server.middlewares.use('/api/alpha-history', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const symbol = simboloDe(req.url || '');
        if (!symbol || !/^[A-Z0-9.\-]+$/.test(symbol) || symbol.includes('..')) {
          return json(res, 400, { error: 'Parámetro symbol inválido.' });
        }
        if (!keys.alpha) {
          return json(res, 503, { error: 'Sin credenciales de Alpha Vantage en servidor.', code: 'no_configured' });
        }
        const params = new URLSearchParams((req.url || '').split('?')[1] || '');
        const rangeRaw = (params.get('range') || '1M').toUpperCase();
        const range = ['1D', '1S', '1M', '1A', '5A'].includes(rangeRaw) ? rangeRaw : '1M';
        const cacheKey = `${symbol}|${range}`;
        const ttl = range === '1D' ? 30 * 60 * 1000 : 6 * 60 * 60 * 1000;
        const cached = alphaCache.get(cacheKey);
        if (cached && Date.now() - cached.ts < ttl) {
          res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
          return json(res, 200, cached.data);
        }
        if (Date.now() < alphaBlockedUntil) {
          return json(res, 429, { error: 'Alpha Vantage en pausa temporal por límite de cuota.', code: 'rate_limited' });
        }
        const url =
          range === '1D'
            ? `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${encodeURIComponent(symbol)}&interval=15min&outputsize=compact&apikey=${keys.alpha}`
            : range === '5A'
              ? `https://www.alphavantage.co/query?function=TIME_SERIES_WEEKLY&symbol=${encodeURIComponent(symbol)}&apikey=${keys.alpha}`
              : `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(symbol)}&outputsize=compact&apikey=${keys.alpha}`;
        try {
          const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
          if (upstream.status === 429) {
            alphaBlockedUntil = Date.now() + 5 * 60 * 1000;
            return json(res, 429, { error: 'Alpha Vantage devolvió HTTP 429.', code: 'rate_limited' });
          }
          if (!upstream.ok) return json(res, upstream.status, { error: `Alpha Vantage respondió HTTP ${upstream.status}` });
          const data: any = await upstream.json().catch(() => null);
          if (!data) return json(res, 502, { error: 'Respuesta inválida de Alpha Vantage.' });
          if (data.Note || data.Information) {
            alphaBlockedUntil = Date.now() + 5 * 60 * 1000;
            return json(res, 429, { error: 'Límite de cuota de Alpha Vantage alcanzado.', code: 'rate_limited' });
          }
          const rawSeries =
            range === '1D'
              ? data['Time Series (15min)']
              : range === '5A'
                ? data['Weekly Time Series']
                : data['Time Series (Daily)'];
          if (!rawSeries || typeof rawSeries !== 'object') {
            return json(res, 404, { error: 'Sin serie histórica disponible en Alpha Vantage.', code: 'no_data' });
          }
          let points = Object.keys(rawSeries).sort().map((k) => {
            const row = rawSeries[k];
            const d = new Date(range === '1D' ? `${k.replace(' ', 'T')}Z` : `${k}T21:00:00Z`);
            const close = Number(row?.['4. close']);
            if (Number.isNaN(d.getTime()) || !Number.isFinite(close) || close <= 0) return null;
            const open = Number(row?.['1. open']);
            const high = Number(row?.['2. high']);
            const low = Number(row?.['3. low']);
            return {
              fecha: d.toISOString(),
              precio: close,
              open: Number.isFinite(open) && open > 0 ? open : close,
              high: Number.isFinite(high) && high > 0 ? high : close,
              low: Number.isFinite(low) && low > 0 ? low : close,
            };
          }).filter((p): p is { fecha: string; precio: number; open: number; high: number; low: number } => p !== null);
          if (range === '1D') points = points.slice(-48);
          else if (range === '1S') points = points.slice(-7);
          else if (range === '1M') points = points.slice(-23);
          else if (range === '1A') points = points.slice(-100);
          else if (range === '5A') points = bucketPoints(points.slice(-260), 120);
          if (points.length < 2) return json(res, 404, { error: 'Serie histórica insuficiente.', code: 'no_data' });
          const payload = { symbol, range, provider: 'Alpha Vantage', points };
          alphaCache.set(cacheKey, { data: payload, ts: Date.now() });
          res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
          return json(res, 200, payload);
        } catch {
          return json(res, 502, { error: 'No se pudo contactar a Alpha Vantage.' });
        }
      });

      server.middlewares.use('/api/twelve-history', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const symbol = simboloDe(req.url || '');
        if (!symbol) return next();
        if (!keys.twelve) return json(res, 503, { error: 'Sin credenciales de Twelve Data en servidor.', code: 'no_configured' });
        if (Date.now() < twelveBlockedUntil) {
          return json(res, 429, { error: 'Twelve Data en pausa temporal por límite de cuota.', code: 'rate_limited' });
        }
        const params = new URLSearchParams((req.url || '').split('?')[1] || '');
        const intervalRaw = params.get('interval') || '1day';
        const interval = ['15min', '1h', '1day', '1week', '1month'].includes(intervalRaw) ? intervalRaw : '1day';
        const outputsize = params.get('outputsize') || '30';
        const cacheKey = `${symbol}|${interval}|${outputsize}`;
        const cached = twelveCache.get(cacheKey);
        if (cached && Date.now() - cached.ts < 300000) {
          res.statusCode = cached.status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
          return res.end(cached.body);
        }
        const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&outputsize=${encodeURIComponent(outputsize)}&apikey=${keys.twelve}`;
        try {
          const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
          const body = await upstream.text();
          if (upstream.status === 429) {
            twelveBlockedUntil = Date.now() + 5 * 60 * 1000;
          } else if (upstream.ok) {
            twelveCache.set(cacheKey, { status: upstream.status, body, ts: Date.now() });
          }
          res.statusCode = upstream.status;
          res.setHeader('Content-Type', 'application/json');
          if (upstream.ok) res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
          res.end(body);
        } catch {
          json(res, 502, { error: 'No se pudo contactar a Twelve Data.' });
        }
      });

      server.middlewares.use('/api/provider-health', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const provider = new URLSearchParams((req.url || '').split('?')[1] || '').get('provider') || '';
        const key = provider === 'finnhub' ? keys.finnhub : provider === 'alpha-vantage' ? keys.alpha : provider === 'twelve-data' ? keys.twelve : undefined;
        if (provider !== 'finnhub' && provider !== 'alpha-vantage' && provider !== 'twelve-data') return next();
        if (!key) return json(res, 200, { provider, configured: false, ok: false, ms: 0 });
        const url = provider === 'finnhub'
          ? `https://finnhub.io/api/v1/quote?symbol=AAPL&token=${key}`
          : provider === 'alpha-vantage'
            ? `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=${key}`
            : `https://api.twelvedata.com/price?symbol=AAPL&apikey=${key}`;
        const inicio = Date.now();
        let ok = false;
        try {
          const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
          const d: any = r.ok ? await r.json().catch(() => null) : null;
          ok = provider === 'finnhub' ? Number(d?.c) > 0 : provider === 'alpha-vantage' ? Boolean(d?.['Global Quote']) : Number(d?.price) > 0 && !d?.msg;
        } catch { ok = false; }
        return json(res, 200, { provider, configured: true, ok, ms: Date.now() - inicio });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKeys = {
    finnhub: env.FINNHUB_API_KEY || env.VITE_FINNHUB_API_KEY,
    twelve: env.TWELVE_DATA_API_KEY || env.VITE_TWELVE_DATA_API_KEY,
    alpha: env.ALPHA_VANTAGE_API_KEY || env.VITE_ALPHA_VANTAGE_API_KEY,
  };
  return {
  plugins: [react(), tailwindcss(), tecDataApiDev(apiKeys)],
  server: {
    port: 5173,
    open: true,
    proxy: {
      // Yahoo Finance chart API vía proxy propio (sin CORS desde el navegador).
      // En producción (Vercel) la misma ruta la atiende api/yahoo/[symbol].ts.
      '/api/yahoo': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/yahoo/, '/v8/finance/chart'),
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        },
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false, // sourcemaps no necesarios en producción; reduce peso total de despliegue
    minify: 'esbuild',
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Separar librerías de terceros en chunks independientes para mejor caché del navegador
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) {
              return 'vendor-react';
            }
            if (id.includes('react-router-dom')) {
              return 'vendor-router';
            }
            if (id.includes('@supabase/supabase-js')) {
              return 'vendor-supabase';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide';
            }
            if (id.includes('date-fns')) {
              return 'vendor-date-fns';
            }
            if (id.includes('zod')) {
              return 'vendor-zod';
            }
            return 'vendor';
          }
        },
        chunkFileNames: (chunkInfo) => {
          // Nombres deterministas para los chunks de vendor
          if (chunkInfo.name && chunkInfo.name.includes('vendor')) {
            return `assets/vendor-[name]-[hash].js`;
          }
          return `assets/[name]-[hash].js`;
        },
      },
    },
  },
  };
});
