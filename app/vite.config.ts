import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Devuelve la misma API serverless de producción (app/api/*) en desarrollo,
 * sin exponer claves en el bundle: las lee de .env solo en el servidor Vite.
 * Rutas: /api/quote/:symbol · /api/twelve-history/:symbol · /api/provider-health
 */
function tecDataApiDev(keys: { finnhub?: string; twelve?: string; alpha?: string }): Plugin {
  const json = (res: any, status: number, obj: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(obj));
  };
  const simboloDe = (url: string) =>
    decodeURIComponent((url || '').split('?')[0].replace(/^\//, '')).toUpperCase();

  const cotizar = async (symbol: string) => {
    if (keys.finnhub) {
      try {
        const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${keys.finnhub}`, { signal: AbortSignal.timeout(8000) });
        if (r.ok) {
          const d: any = await r.json().catch(() => null);
          if (d && Number(d.c) > 0) {
            const price = Number(d.c);
            const prev = Number(d.pc);
            return { symbol, price, changePct: prev > 0 ? ((price - prev) / prev) * 100 : null, high: Number(d.h) || null, low: Number(d.l) || null, provider: 'Finnhub' };
          }
        }
      } catch { /* siguiente fuente */ }
    }
    if (keys.twelve) {
      try {
        const r = await fetch(`https://api.twelvedata.com/price?symbol=${encodeURIComponent(symbol)}&apikey=${keys.twelve}`, { signal: AbortSignal.timeout(8000) });
        if (r.ok) {
          const d: any = await r.json().catch(() => null);
          const price = Number(d?.price);
          if (Number.isFinite(price) && price > 0 && !d?.msg) return { symbol, price, changePct: null, high: null, low: null, provider: 'Twelve Data' };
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

      server.middlewares.use('/api/twelve-history', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const symbol = simboloDe(req.url || '');
        if (!symbol) return next();
        if (!keys.twelve) return json(res, 503, { error: 'Sin credenciales de Twelve Data en servidor.', code: 'no_configured' });
        const params = new URLSearchParams((req.url || '').split('?')[1] || '');
        const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(params.get('interval') || '1day')}&outputsize=${encodeURIComponent(params.get('outputsize') || '30')}&apikey=${keys.twelve}`;
        try {
          const upstream = await fetch(url, { signal: AbortSignal.timeout(10000) });
          const body = await upstream.text();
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
