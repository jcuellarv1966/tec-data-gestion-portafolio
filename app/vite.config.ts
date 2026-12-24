import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
});
