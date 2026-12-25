/**
 * RESILIENCIA EN NAVEGADOR REAL (Playwright / Chromium) — TEC DATA
 * Verifica degradación graceful ante fallos de proveedores de mercado.
 *
 * Ejecutar desde la raíz:
 *   node auditoria/ejecucion_20261225_tarde/scripts/resiliencia_navegador.mjs
 */

import fs from 'fs';
import path from 'path';
const ROOT = process.cwd();
const { chromium } = await import(path.join(ROOT, 'app/node_modules/playwright/index.mjs'));

const PROD = 'https://tec-data-gestion-portafolio-r1ym.vercel.app';
const LOCAL = process.env.LOCAL_URL || 'http://127.0.0.1:5173';
const OUT = path.resolve(ROOT, 'auditoria/ejecucion_20261225_tarde');

/* Sesión sintética SOLO para el arnés de pruebas de UI: ProtectedRoute exige
   una sesión en localStorage antes de montar /mercado. El token no es válido
   en Supabase (no se usan credenciales reales ni se elude autenticación del
   backend); únicamente permite ejercitar el flujo client-side de mercado. */
const appEnv = Object.fromEntries(
  fs.readFileSync(path.join(ROOT, 'app/.env'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }),
);
const ref = new URL(appEnv.VITE_SUPABASE_URL).hostname.split('.')[0];
const SESSION_KEY = `sb-${ref}-auth-token`;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const JWT_TEST = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: 'audit-ui-harness', role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 86400 })}.audit-harness-signature`;

const PROVIDER_PATTERNS = [
  '**/api.gold-api.com/**',
  '**/api.binance.com/**',
  '**/finnhub.io/**',
  '**/api.twelvedata.com/**',
  '**/scanner.tradingview.com/**',
  '**/query1.finance.yahoo.com/**',
];

const resultados = [];
const browser = await chromium.launch({ headless: true });

async function escenario({ nombre, target, interceptar }) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(({ key, jwt }) => {
    localStorage.setItem(key, JSON.stringify({
      access_token: jwt, token_type: 'bearer', expires_in: 86400,
      expires_at: Math.floor(Date.now() / 1000) + 86400, refresh_token: 'audit-harness',
      user: { id: 'audit-ui-harness', aud: 'authenticated', role: 'authenticated', email: 'audit@local.test' },
    }));
  }, { key: SESSION_KEY, jwt: JWT_TEST });
  const page = await ctx.newPage();
  const pageErrors = [], consoleErrors = [], blocked = [], networkFailures = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('requestfailed', (r) => {
    if (PROVIDER_PATTERNS.some((p) => r.url().includes(p.replace('**/', '').replace('/**', '')))) networkFailures.push(r.url());
  });
  if (interceptar) await interceptar(page, blocked);

  const t0 = Date.now();
  let navegacion = 'OK';
  try {
    await page.goto(`${target}/mercado`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    // Producción desplegada usa tabla; el código actual usa tarjetas. Soportar ambos layouts.
    await page.waitForFunction(() =>
      document.querySelectorAll('[aria-label^="Cotización de "]').length >= 14 ||
      document.querySelectorAll('table tbody tr').length >= 14, { timeout: 20000 });
    await page.waitForTimeout(4500); // permite completar el refresh de datos reales
  } catch (e) {
    navegacion = `ERROR: ${e.message}`;
  }
  const elapsed = Date.now() - t0;
  const cards = Math.max(
    await page.locator('[aria-label^="Cotización de "]').count(),
    await page.locator('table tbody tr').count(),
  );
  const textos = await page.locator('[aria-label^="Cotización de "], table tbody tr').allInnerTexts();
  const live = textos.filter((t) => t.includes('(Live)')).length;
  const bodyText = await page.locator('body').innerText();
  const bodyLen = bodyText.length;
  const layout = (await page.locator('table tbody tr').count()) >= 14 ? 'tabla (build anterior)' : 'tarjetas (build actual)';
  const ariaLabels = await page.locator('[aria-label]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || '').join(' '));
  const simbolosVisibles = ((bodyText + ' ' + ariaLabels).match(/XAU\/USD|BTC\/USD|SPX|IXIC|WTI\/USD|HG\/USD|XAG\/USD|AAPL|MSFT|GOOGL|AMZN|NVDA|META|TSLA/g) || []).length;

  const aprobado = navegacion === 'OK' && cards >= 14 && simbolosVisibles >= 14 && pageErrors.length === 0 && bodyLen > 300;
  const fila = {
    nombre, target, layout, interceptadas: blocked.length, navegacion, elapsedMs: elapsed,
    tarjetas: cards, cotizacionesLive: live, fallback: cards - live,
    paginaVacia: bodyLen <= 300, pageErrors, consoleErrors: consoleErrors.slice(0, 3),
    redFallidaProveedores: networkFailures.length, aprobado,
    muestraPrecios: textos.slice(0, 3).map((t) => t.replace(/\s+/g, ' ').trim().slice(0, 90)),
  };
  resultados.push(fila);
  console.log(`   ${aprobado ? '✅' : '❌'} ${nombre}: ${cards} tarjetas, ${live} Live, ${elapsed} ms, pageErrors=${pageErrors.length}`);
  await ctx.close();
}

console.log('Resiliencia en navegador real (Chromium)…');

// 1. Carga normal en producción (datos reales)
await escenario({ nombre: 'Producción · carga normal con datos reales', target: PROD });

// 2. Bloqueo total de proveedores externos → debe caer a mockData sin romperse
await escenario({
  nombre: 'Producción · bloqueo total de 6 proveedores (fallback completo)',
  target: PROD,
  interceptar: async (page, blocked) => {
    await page.route('**/*', (route) => {
      const u = route.request().url();
      if (PROVIDER_PATTERNS.some((p) => u.includes(p.replace('**/', '').replace('/**', '')))) {
        blocked.push(u);
        return route.abort('failed');
      }
      return route.continue();
    });
  },
});

// 3. JSON malformado de Gold API
await escenario({
  nombre: 'Producción · JSON malformado en Gold API',
  target: PROD,
  interceptar: async (page, blocked) => {
    await page.route('**/api.gold-api.com/**', (route) => {
      blocked.push(route.request().url());
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{json-corrupto<<<' });
    });
  },
});

// 4. HTTP 429 de Binance
await escenario({
  nombre: 'Producción · HTTP 429 (rate limit) en Binance',
  target: PROD,
  interceptar: async (page, blocked) => {
    await page.route('**/api.binance.com/**', (route) => {
      blocked.push(route.request().url());
      return route.fulfill({ status: 429, contentType: 'application/json', body: '{"code":-1003,"msg":"Too many requests"}' });
    });
  },
});

// 5. Proveedor lento (Gold API > timeout de 8s)
await escenario({
  nombre: 'Producción · proveedor Gold API con latencia > timeout (8s)',
  target: PROD,
  interceptar: async (page, blocked) => {
    await page.route('**/api.gold-api.com/**', async (route) => {
      blocked.push(route.request().url());
      await new Promise((r) => setTimeout(r, 11000));
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"price":9999}' });
    });
  },
});

// 6. Carga normal en entorno local (Vite + claves .env)
await escenario({ nombre: 'Local (Vite) · carga normal con datos reales', target: LOCAL });

await browser.close();

/* Reporte */
const tabla = (filas, cols) => {
  let s = '| ' + cols.map((c) => c.label).join(' | ') + ' |\n| ' + cols.map(() => '---').join(' | ') + ' |\n';
  for (const f of filas) s += '| ' + cols.map((c) => String(f[c.key] ?? '—').replace(/\|/g, '\\|')).join(' | ') + ' |\n';
  return s;
};
let md = `# 🧪 RESILIENCIA EN NAVEGADOR REAL (PLAYWRIGHT / CHROMIUM)\n\n`;
md += `Ejecutado: ${new Date().toISOString()} · Objetivo: comprobar degradación graceful en el DOM real ante fallos y latencia de proveedores.\n\n`;
md += `> **Arnés de prueba:** \`ProtectedRoute\` exige sesión en localStorage para montar \`/mercado\`. Se inyecta una sesión sintética de prueba (JWT no válido contra Supabase, sin credenciales reales) únicamente para exercisear el flujo client-side de cotizaciones; las llamadas a Supabase no forman parte de esta prueba.\n\n`;
md += tabla(resultados, [
  { label: 'Escenario', key: 'nombre' }, { label: 'Layout', key: 'layout' }, { label: 'Interceptadas', key: 'interceptadas' },
  { label: 'Filas/Tarjetas', key: 'tarjetas' }, { label: '(Live)', key: 'cotizacionesLive' },
  { label: 'Fallback', key: 'fallback' }, { label: 'ms', key: 'elapsedMs' },
  { label: 'PageErrors', key: 'pageErrors' }, { label: 'Veredicto', key: 'aprobado' },
]);
md += `\n## Detalle de errores de consola y red\n\n`;
for (const r of resultados) {
  md += `### ${r.nombre}\n`;
  md += `- Navegación: ${r.navegacion}\n`;
  md += `- Errores JS no capturados: ${r.pageErrors.length ? r.pageErrors.join('; ') : 'ninguno'}\n`;
  md += `- Errores de consola (máx. 3): ${r.consoleErrors.length ? r.consoleErrors.join(' | ') : 'ninguno'}\n`;
  md += `- Fallos de red a proveedores: ${r.redFallidaProveedores}\n`;
  md += `- Precios visibles (muestra): ${r.muestraPrecios.join(', ') || '—'}\n\n`;
}
md += `## Veredicto\n\n`;
const ok = resultados.filter((r) => r.aprobado).length;
md += `${ok}/${resultados.length} escenarios superados: ${ok === resultados.length ? '✅ **La UI degrada graceful sin errores no controlados ni pantallas vacías.**' : '⚠️ Revisar escenarios fallidos.'}\n`;
fs.writeFileSync(path.join(OUT, 'reportes/08_resiliencia_navegador.md'), md);
fs.writeFileSync(path.join(OUT, 'datos/resultado_resiliencia_navegador.json'), JSON.stringify({ fecha: new Date().toISOString(), resultados }, null, 2));
console.log(`✅ Reporte navegador: ${ok}/${resultados.length} escenarios OK`);
