/**
 * AUDITORÍA DE RESILIENCIA — TEC DATA
 * Pruebas contra la app en ejecución (http://localhost:5173):
 *  1. Carga de rutas principales (shell HTML, status 200)
 *  2. Rutas inexistentes → SPA fallback (index.html) sin romper
 *  3. Endpoints API (/api/*): en dev local son serverless de Vercel → 404 esperado
 *  4. Recuperación: app sigue sirviendo tras peticiones erróneas
 *
 * NOTA: Como SPA, el contenido se renderiza en el cliente (React). El HTML del
 * servidor es el shell. Para verificación de contenido renderizado se usan los
 * tests E2E de Playwright (app/tests/e2e/app.e2e.ts).
 *
 * Ejecutar:  node app/auditoria/resiliencia.js
 * Requisito: servidor en http://localhost:5173
 */

const BASE = 'http://localhost:5173';

const hallazgos = [];
let total = 0, pasados = 0, fallidos = 0, informativos = 0;

function check(nombre, condicion, detalle = '', tipo = 'normal') {
  total++;
  if (condicion) {
    pasados++;
    hallazgos.push({ estado: 'PASS', nombre, detalle, tipo });
    console.log(`✅ ${nombre}${detalle ? ' — ' + detalle : ''}`);
  } else if (tipo === 'informativo') {
    informativos++;
    hallazgos.push({ estado: 'INFO', nombre, detalle, tipo });
    console.log(`ℹ️  ${nombre}${detalle ? ' — ' + detalle : ''}`);
  } else {
    fallidos++;
    hallazgos.push({ estado: 'FAIL', nombre, detalle, tipo });
    console.log(`❌ ${nombre}${detalle ? ' — ' + detalle : ''}`);
  }
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  const text = await res.text();
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), body: text };
}

// ══════════════════════════════════════════════════════════════════════════════
// 1. CARGA DE RUTAS PRINCIPALES (shell HTML)
// ══════════════════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('1. CARGA DE RUTAS PRINCIPALES (shell HTML de la SPA)');
console.log('══════════════════════════════════════════════════════════════════════════════');

const rutas = ['/', '/mercado', '/clientes', '/carteras', '/alertas', '/reportes', '/auditoria', '/login'];
for (const r of rutas) {
  try {
    const res = await get(r);
    const esHTML = res.headers['content-type'] && res.headers['content-type'].includes('text/html');
    check(`GET ${r} → ${res.status}`, res.status === 200 && esHTML,
      `status=${res.status} content-type=${res.headers['content-type'] || '—'}`);
  } catch (e) {
    check(`GET ${r}`, false, `error: ${e.message}`);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 2. RUTA INEXISTENTE → SPA graceful fallback
// ══════════════════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('2. RUTA INEXISTENTE (SPA fallback sin romper)');
console.log('══════════════════════════════════════════════════════════════════════════════');

try {
  const res = await get('/ruta-inexistente-xyz-9999');
  const esHTML = res.headers['content-type'] && res.headers['content-type'].includes('text/html');
  check(`GET /ruta-inexistente → ${res.status}`, (res.status === 200 || res.status === 404) && esHTML,
    `status=${res.status} (SPA devuelve shell, React Router maneja 404 en cliente)`);
} catch (e) {
  check('GET /ruta-inexistente', false, `error: ${e.message}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// 3. ENDPOINTS API — solo informativo en dev local (son serverless de Vercel)
// ══════════════════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('3. ENDPOINTS API (/api/*) — serverless de Vercel (404 esperado en dev)');
console.log('══════════════════════════════════════════════════════════════════════════════');

for (const ep of ['/api/market-update', '/api/market-webhook']) {
  try {
    const res = await get(ep);
    check(`GET ${ep} → ${res.status}`, res.status === 405 || res.status === 404,
      `status=${res.status} (en prod de Vercel requiere POST + auth)`,
      'informativo');
  } catch (e) {
    check(`GET ${ep}`, false, `error: ${e.message}`, 'informativo');
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 4. RECUPERACIÓN tras peticiones erróneas
// ══════════════════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('4. RECUPERACIÓN (app sigue sirviendo tras fallos)');
console.log('══════════════════════════════════════════════════════════════════════════════');

try {
  const res = await get('/');
  check('Recuperación: GET / tras fallos → 200', res.status === 200, `status=${res.status}`);
} catch (e) {
  check('Recuperación: GET /', false, `error: ${e.message}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// RESUMEN
// ══════════════════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('RESUMEN DE RESILIENCIA');
console.log('══════════════════════════════════════════════════════════════════════════════');
console.log(`Total de checks:   ${total}`);
console.log(`Pasados:           ${pasados}`);
console.log(`Fallidos:          ${fallidos}`);
console.log(`Informativos:      ${informativos}`);
console.log(`Estado:            ${fallidos === 0 ? '✅ APROBADO' : '❌ CON FALLOS'}`);

const reporte = {
  modulo: 'Resiliencia',
  fecha: new Date().toISOString(),
  baseURL: BASE,
  total, pasados, fallidos, informativos,
  estado: fallidos === 0 ? 'APROBADO' : 'CON_FALLOS',
  hallazgos,
};

import { writeFileSync } from 'fs';
const reportePath = new URL('./reportes/resiliencia.json', import.meta.url).pathname;
writeFileSync(reportePath, JSON.stringify(reporte, null, 2));
console.log(`\nReporte guardado en: app/auditoria/reportes/resiliencia.json`);
process.exit(fallidos === 0 ? 0 : 1);
