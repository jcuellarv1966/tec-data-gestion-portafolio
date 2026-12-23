import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: true,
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
