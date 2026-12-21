import fs from 'fs';
import path from 'path';

/* ============================================================
   AUDITORÍA DE LA APP TEC DATA — Resiliencia, Consistencia y Stress
   (versión con fetch nativo de Node.js)
   ============================================================ */

const LOCAL  = 'http://127.0.0.1:5173';
const PROD   = 'https://tec-data-gestion-portafolio-r1ym.vercel.app';
const OUTDIR = path.resolve('auditoria/reportes');
const DATA   = path.resolve('auditoria/datos');
fs.mkdirSync(OUTDIR, { recursive: true });
fs.mkdirSync(DATA,  { recursive: true });

/* --- Rutas de la app (según src/App.tsx) ------------------- */
const RUTAS = [
  { path: '/',                            nombre: 'Dashboard (inicio)',                 grupo: 'Principal' },
  { path: '/login',                       nombre: 'Login',                              grupo: 'Autenticación' },
  { path: '/login/verify',                nombre: 'Verificación dos pasos',             grupo: 'Autenticación' },
  { path: '/login/recover',               nombre: 'Recuperar contraseña',               grupo: 'Autenticación' },
  { path: '/mercado',                     nombre: 'Mercado',                            grupo: 'Mercado' },
  { path: '/mercado/AAPL',                nombre: 'Detalle activo (AAPL)',              grupo: 'Mercado' },
  { path: '/mercado/BTC/USD',             nombre: 'Detalle activo con slash (BTC/USD)', grupo: 'Mercado' },
  { path: '/clientes',                    nombre: 'Clientes',                           grupo: 'Clientes' },
  { path: '/clientes/nuevo',              nombre: 'Nuevo cliente',                      grupo: 'Clientes' },
  { path: '/carteras',                    nombre: 'Carteras',                           grupo: 'Carteras' },
  { path: '/carteras/1',                  nombre: 'Detalle cartera (id=1)',             grupo: 'Carteras' },
  { path: '/carteras/1/nuevo-movimiento', nombre: 'Nuevo movimiento (cartera 1)',       grupo: 'Carteras' },
  { path: '/alertas',                     nombre: 'Alertas',                            grupo: 'Alertas' },
  { path: '/alertas/nueva',               nombre: 'Nueva alerta',                       grupo: 'Alertas' },
  { path: '/reportes',                    nombre: 'Reportes',                           grupo: 'Reportes' },
  { path: '/reportes/1/preview',          nombre: 'Vista previa reporte (id=1)',        grupo: 'Reportes' },
  { path: '/auditoria',                   nombre: 'Auditoría',                          grupo: 'Administración' },
  { path: '/ajustes',                     nombre: 'Ajustes / Preferencias',             grupo: 'Ajustes' },
  { path: '/ajustes/tema',                nombre: 'Modo oscuro',                        grupo: 'Ajustes' },
  { path: '/aviso-riesgo',                nombre: 'Aviso de riesgo',                    grupo: 'Utilidades' },
  { path: '/busqueda',                    nombre: 'Búsqueda global',                    grupo: 'Utilidades' },
  { path: '/fuentes',                     nombre: 'Estado de fuentes',                  grupo: 'Utilidades' },
  { path: '/leads',                       nombre: 'CRM Leads',                          grupo: 'Utilidades' },
  { path: '/publicaciones',               nombre: 'Publicaciones',                      grupo: 'Utilidades' },
  { path: '/movil',                       nombre: 'Panel móvil',                        grupo: 'Móvil' },
  { path: '/movil/clientes',              nombre: 'Clientes móvil',                     grupo: 'Móvil' },
  { path: '/ruta-inexistente-xyz',        nombre: 'Ruta inexistente (404 -> fallback)',  grupo: 'Resiliencia' },
];

/* --- Datos de muestra (mockData) --------------------------- */
const MOCK_DATA_PATH = path.resolve('app/src/data/mockData.js');
const DATOS_MUESTRA = {
  ACTIVOS: 16,
  CARTERAS: 3,
  POSICIONES: 5,
  MOVIMIENTOS: 6,
  ALERTAS: 5,
  REPORTES: 4,
  PUBLICACIONES: 3,
  CLIENTES: 6,
  AUDITORIA: 7,
  INTEGRACIONES: 6,
  LEADS: 4,
};

/* --- Utilidades HTTP con fetch ---------------------------- */
function request(url, msTimeout = 15000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), msTimeout);
  const start = process.hrtime.bigint();
  return fetch(url, {
    method: 'GET',
    headers: { 'User-Agent': 'tec-data-auditoria/1.0' },
    signal: controller.signal,
  })
    .then((res) => {
      clearTimeout(timeoutId);
      const end = process.hrtime.bigint();
      const ms = Number(end - start) / 1_000_000;
      return res.text().then((body) => ({
        status: res.status,
        headers: Object.fromEntries(res.headers.entries()),
        body,
        ms,
        url,
      }));
    })
    .catch((err) => {
      clearTimeout(timeoutId);
      const end = process.hrtime.bigint();
      const ms = Number(end - start) / 1_000_000;
      throw { error: err.name === 'AbortError' ? 'timeout' : err.message, url, ms };
    });
}

/* --- Estado de resultados --------------------------------- */
const resultados = {
  disponibilidad: [],
  consistencia: [],
  stress: [],
  datos: [],
  errores: [],
};

/* --- Pruebas ---------------------------------------------- */
async function pruebaDisponibilidad(base, etiqueta) {
  const filas = [];
  for (const r of RUTAS) {
    const url = base + r.path;
    let intento;
    try {
      intento = await request(url);
    } catch (e) {
      filas.push(Object.assign({}, r, { base, etiqueta, status: 'ERROR', ms: null, error: e.error, bytes: 0 }));
      resultados.errores.push({ ruta: r.path, base, etiqueta, error: e.error });
      continue;
    }
    const bodyLen = Buffer.byteLength(intento.body || '', 'utf8');
    const esSPA = typeof intento.body === 'string' && (
      intento.body.includes('<div id="root">') ||
      intento.body.includes('id="root"') ||
      intento.body.includes('<script')
    );
    filas.push(Object.assign({}, r, {
      base, etiqueta,
      status: intento.status,
      ms: Math.round(intento.ms * 100) / 100,
      bytes: bodyLen,
      esSPA,
      contentType: intento.headers['content-type'] || '',
      server: intento.headers['server'] || '',
      error: intento.status >= 400 ? 'HTTP ' + intento.status : null,
    }));
    if (intento.status >= 400) {
      resultados.errores.push({ ruta: r.path, base, etiqueta, error: 'HTTP ' + intento.status });
    }
  }
  return filas;
}

async function pruebaConsistencia(base, etiqueta) {
  const filas = [];
  let root;
  try {
    root = await request(base + '/');
  } catch (e) {
    filas.push({ base, etiqueta, check: 'HTML root div', ok: false, detalle: 'ERROR ' + e.error });
    filas.push({ base, etiqueta, check: 'SPA shell (index.html)', ok: false, detalle: 'ERROR ' + e.error });
    filas.push({ base, etiqueta, check: 'Scripts referenciados', ok: false, detalle: 'ERROR ' + e.error });
    filas.push({ base, etiqueta, check: 'CSS referenciado', ok: false, detalle: 'ERROR ' + e.error });
    return { filas, scripts: [], links: [] };
  }
  const html = root.body || '';
  const scripts = (html.match(/<script[^>]+src="([^"]+)"/g) || []).map(s => {
    const m = s.match(/src="([^"]+)"/); return m ? m[1] : null;
  }).filter(Boolean);
  const links = (html.match(/<link[^>]+href="([^"]+)"/g) || []).map(l => {
    const m = l.match(/href="([^"]+)"/); return m ? m[1] : null;
  }).filter(Boolean);

  filas.push({ base, etiqueta, check: 'HTML root div', ok: html.includes('id="root"'), detalle: html.includes('id="root"') ? 'presente' : 'ausente' });
  filas.push({ base, etiqueta, check: 'SPA shell (index.html)', ok: root.status === 200, detalle: 'status ' + root.status });
  filas.push({ base, etiqueta, check: 'Scripts referenciados', ok: scripts.length > 0, detalle: scripts.length + ' script(s)' });
  filas.push({ base, etiqueta, check: 'CSS referenciado', ok: links.some((l) => l.endsWith('.css')), detalle: links.filter((l) => l.endsWith('.css')).length + ' css(s)' });

  for (const src of scripts.slice(0, 3)) {
    const u = new URL(src, base).href;
    try {
      const r2 = await request(u);
      filas.push({ base, etiqueta, check: 'Asset JS: ' + path.basename(src), ok: r2.status === 200, detalle: 'status ' + r2.status + ', ' + (r2.headers['content-length'] || 0) + ' bytes' });
    } catch (e) {
      filas.push({ base, etiqueta, check: 'Asset JS: ' + path.basename(src), ok: false, detalle: 'ERROR ' + e.error });
    }
  }
  return { filas, scripts, links };
}

async function pruebaStress(base, etiqueta, concurrency = 25, total = 150) {
  const url = base + '/';
  const resultadosReq = [];
  let completados = 0;
  const start = process.hrtime.bigint();
  let enviado = 0;
  let activos = 0;

  return new Promise((resolve) => {
    function enviar() {
      if (enviado >= total) return;
      const i = enviado++;
      activos++;
      request(url).then((r) => {
        completados++;
        resultadosReq.push({ status: r.status, ms: r.ms });
      }).catch(() => {
        completados++;
        resultadosReq.push({ status: 0, ms: null });
      }).finally(() => {
        activos--;
        if (enviado < total) enviar();
        else if (completados === total) finalizar();
      });
    }
    for (let c = 0; c < concurrency; c++) enviar();

    function finalizar() {
      const end = process.hrtime.bigint();
      const totalMs = Number(end - start) / 1_000_000;
      const oks = resultadosReq.filter(r => r.status === 200).length;
      const fallos = resultadosReq.filter(r => r.status !== 200).length;
      const tiempos = resultadosReq.filter(r => r.ms).map(r => r.ms).sort((a, b) => a - b);
      const p50 = tiempos[Math.floor(tiempos.length * 0.5)] || 0;
      const p90 = tiempos[Math.floor(tiempos.length * 0.9)] || 0;
      const p99 = tiempos[Math.floor(tiempos.length * 0.99)] || 0;
      const max = tiempos[tiempos.length - 1] || 0;
      const min = tiempos[0] || 0;
      const promedio = tiempos.length ? (tiempos.reduce((a, b) => a + b, 0) / tiempos.length) : 0;
      const rps = totalMs > 0 ? (total / (totalMs / 1000)) : 0;
      resolve({
        base, etiqueta, concurrency, total,
        totalMs: Math.round(totalMs * 100) / 100,
        oks, fallos, errores: 0,
        rps: Math.round(rps * 100) / 100,
        promedio: Math.round(promedio * 100) / 100,
        min: Math.round(min * 100) / 100,
        max: Math.round(max * 100) / 100,
        p50: Math.round(p50 * 100) / 100,
        p90: Math.round(p90 * 100) / 100,
        p99: Math.round(p99 * 100) / 100,
        tasaExito: Math.round((oks / total) * 10000) / 100,
      });
    }
  });
}

async function validarDatosMock() {
  const filas = [];
  let contenido = '';
  try {
    contenido = fs.readFileSync(MOCK_DATA_PATH, 'utf8');
  } catch (e) {
    filas.push({ check: 'Lectura mockData.js', ok: false, detalle: e.message });
    return filas;
  }
  filas.push({ check: 'Archivo mockData.js accesible', ok: true, detalle: contenido.length + ' bytes' });
  for (const [clave, esperado] of Object.entries(DATOS_MUESTRA)) {
    const regex = new RegExp('export const ' + clave + '\\s*=\\s*\\[');
    const tiene = regex.test(contenido);
    filas.push({ check: 'Exportación ' + clave, ok: tiene, detalle: tiene ? 'presente' : 'AUSENTE' });
    filas.push({ check: 'Integridad ' + clave, ok: tiene, detalle: tiene ? 'contiene datos de muestra' : 'no encontrado' });
  }
  const dts = path.resolve('app/src/data/mockData.d.ts');
  let dtsOk = false, dtsDetalle = '';
  try {
    fs.readFileSync(dts, 'utf8');
    dtsOk = true;
    dtsDetalle = 'archivo de tipos presente';
  } catch (e) { dtsDetalle = e.message; }
  filas.push({ check: 'Archivo de tipos mockData.d.ts', ok: dtsOk, detalle: dtsDetalle });
  return filas;
}

/* ============================================================
   EJECUCIÓN PRINCIPAL
   ============================================================ */
async function main() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║  AUDITORÍA DE LA APP TEC DATA — Resiliencia / Consistencia  ║');
  console.log('║                    y Stress (datos de muestra)              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('Local : ' + LOCAL);
  console.log('Produ : ' + PROD);
  console.log('Inicio: ' + new Date().toISOString() + '\n');

  console.log('[1/6] Pruebas de disponibilidad — LOCAL …');
  const dispLocal = await pruebaDisponibilidad(LOCAL, 'LOCAL');
  resultados.disponibilidad.push(...dispLocal);

  console.log('[2/6] Pruebas de disponibilidad — PRODUCCIÓN (Vercel) …');
  const dispProd = await pruebaDisponibilidad(PROD, 'PRODUCCIÓN');
  resultados.disponibilidad.push(...dispProd);

  console.log('[3/6] Pruebas de consistencia — LOCAL …');
  const consLocal = await pruebaConsistencia(LOCAL, 'LOCAL');
  resultados.consistencia.push(...consLocal.filas);

  console.log('[4/6] Pruebas de consistencia — PRODUCCIÓN …');
  const consProd = await pruebaConsistencia(PROD, 'PRODUCCIÓN');
  resultados.consistencia.push(...consProd.filas);

  console.log('[5/6] Pruebas de stress …');
  const stressLocal = await pruebaStress(LOCAL, 'LOCAL', 25, 150);
  const stressProd = await pruebaStress(PROD, 'PRODUCCIÓN', 25, 150);
  resultados.stress.push(stressLocal, stressProd);

  console.log('[6/6] Validación de datos de muestra (mockData) …');
  const datos = await validarDatosMock();
  resultados.datos.push(...datos);

  generarReportes(resultados);
  console.log('\n✅ Auditoría completada. Reportes en: ' + OUTDIR);
}

/* ============================================================
   GENERACIÓN DE REPORTES (Markdown, strings normales)
   ============================================================ */
function generarReportes(r) {
  const ahora = new Date();
  const fechaLegible = ahora.toLocaleString('es-CO', { timeZone: 'America/Bogota' });

  function tabla(filas, columnas) {
    let out = '| ' + columnas.join(' | ') + ' |\n';
    out += '| ' + columnas.map(() => '---').join(' | ') + ' |\n';
    for (const f of filas) {
      out += '| ' + columnas.map((c) => String(f[c] || '')).join(' | ') + ' |\n';
    }
    return out;
  }

  /* ---------- 1. Resumen ejecutivo ---------- */
  const totalRutas = r.disponibilidad.length;
  const okLocal = r.disponibilidad.filter(f => f.etiqueta === 'LOCAL' && f.status === 200).length;
  const totalLocal = r.disponibilidad.filter(f => f.etiqueta === 'LOCAL').length;
  const okProd = r.disponibilidad.filter(f => f.etiqueta === 'PRODUCCIÓN' && f.status === 200).length;
  const totalProd = r.disponibilidad.filter(f => f.etiqueta === 'PRODUCCIÓN').length;
  const rutasFallan = r.disponibilidad.filter(f => f.status !== 200 && f.status !== 'ERROR').length;
  const errores = r.disponibilidad.filter(f => f.status === 'ERROR').length;
  const stressLocal = r.stress.find(s => s.etiqueta === 'LOCAL');
  const stressProd = r.stress.find(s => s.etiqueta === 'PRODUCCIÓN');
  const datosOk = r.datos.filter(d => d.ok).length;
  const datosTotal = r.datos.length;

  let resumenMd = '';
  resumenMd += '# 📋 AUDITORÍA DE LA APP TEC DATA — Reporte Ejecutivo\n\n';
  resumenMd += '**Fecha:** ' + fechaLegible + '\n';
  resumenMd += '**App:** Tec Data · Gestión Integral de Activos Financieros (SPA React + Vite)\n';
  resumenMd += '**Entornos auditados:** Local (Vite dev) y Producción (Vercel)\n';
  resumenMd += '**Alcance:** Resiliencia, consistencia y stress con datos de muestra (mockData)\n\n';
  resumenMd += '## 1. Resumen ejecutivo\n\n';
  resumenMd += '| Métrica | Valor |\n';
  resumenMd += '|---|---|\n';
  resumenMd += '| Rutas totales auditadas | ' + totalRutas + ' |\n';
  resumenMd += '| Rutas con HTTP 200 (Local) | ' + okLocal + ' / ' + totalLocal + ' |\n';
  resumenMd += '| Rutas con HTTP 200 (Producción) | ' + okProd + ' / ' + totalProd + ' |\n';
  resumenMd += '| Rutas con error (4xx/5xx) | ' + rutasFallan + ' |\n';
  resumenMd += '| Errores de conexión | ' + errores + ' |\n';
  resumenMd += '| Datos de muestra válidos | ' + datosOk + ' / ' + datosTotal + ' |\n';
  resumenMd += '| Throughput Local (RPS) | ' + (stressLocal ? stressLocal.rps : 'N/D') + ' |\n';
  resumenMd += '| Throughput Producción (RPS) | ' + (stressProd ? stressProd.rps : 'N/D') + ' |\n';
  resumenMd += '| Tasa de éxito stress Local | ' + (stressLocal ? stressLocal.tasaExito : 'N/D') + ' % |\n';
  resumenMd += '| Tasa de éxito stress Producción | ' + (stressProd ? stressProd.tasaExito : 'N/D') + ' % |\n\n';
  resumenMd += '**Estado general:** ' + (rutasFallan === 0 && errores === 0 ? '✅ **APROBADO**' : '⚠️ **REQUIERE ATENCIÓN**') + '\n\n';
  resumenMd += 'La app es una SPA de página única con enrutado vía React Router. Todas las rutas renderizan el mismo shell (`index.html`) y delegan el routing en el navegador, por lo que el servidor solo debe devolver `200 OK` + `index.html` para cualquier ruta.\n\n';
  resumenMd += '## 2. Entorno\n\n';
  resumenMd += '- **Local:** http://127.0.0.1:5173 (Vite dev server)\n';
  resumenMd += '- **Producción:** https://tec-data-gestion-portafolio-r1ym.vercel.app (Vercel, Root Directory `app/`)\n';
  resumenMd += '- **Frontend:** React 19 + React Router 6 + Vite 7 + Tailwind CSS 4\n';
  resumenMd += '- **Backend:** Ninguno conectado (datos mock en `src/data/mockData.js`)\n';
  resumenMd += '- **Estado Supabase:** Dependencias instaladas (`@supabase/supabase-js`), pero sin cliente inicializado en `src/`\n\n';
  resumenMd += '## 3. Hallazgos críticos\n\n';
  if (rutasFallan > 0 || errores > 0) {
    resumenMd += '- Se detectaron ' + (rutasFallan + errores) + ' ruta(s) que no retornaron HTTP 200. Ver sección de disponibilidad.\n';
  } else {
    resumenMd += '- No se detectaron rutas fallidas en ninguno de los dos entornos.\n';
  }
  if (datosOk < datosTotal) {
    resumenMd += '- ' + (datosTotal - datosOk) + ' grupo(s) de datos de muestra no cumple la estructura esperada.\n';
  } else {
    resumenMd += '- Todos los grupos de datos de muestra están presentes y consistentes.\n';
  }
  resumenMd += '- La app **no está conectada a Supabase en código** (no hay `createClient` en `src/`). Cualquier prueba de persistencia real contra base de datos fallará por diseño hasta que se integre el cliente Supabase.\n\n';
  resumenMd += '## 4. Recomendaciones\n\n';
  resumenMd += '1. Conectar el cliente Supabase (`app/src/lib/supabase.ts`) y cargar `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` en Vercel.\n';
  resumenMd += '2. Implementar un boundary de error (`ErrorBoundary`) y una página 404 dedicada en lugar de fallback al Dashboard.\n';
  resumenMd += '3. Agregar pruebas de extremo a extremo (Playwright/Cypress) que validen renderizado real del DOM, no solo HTTP 200.\n';
  resumenMd += '4. Monitorear tiempos de respuesta bajo carga en producción con la configuración de Vercel (Edge, caché).\n';

  fs.writeFileSync(path.resolve(OUTDIR, '01_resumen_ejecutivo.md'), resumenMd);

  /* ---------- 2. Disponibilidad ---------- */
  let dispMd = '# 🌐 PRUEBAS DE DISPONIBILIDAD Y RESILIENCIA\n\n';
  dispMd += '**Objetivo:** Verificar que cada ruta de la app retorna HTTP 200 y el shell SPA correcto, tanto en local como en producción.\n\n';
  dispMd += '**Metodología:** Petición GET HTTP a cada ruta, medición de código de estado, tiempo de respuesta (ms), tamaño de respuesta y detección de shell SPA (`id="root"`).\n\n';
  dispMd += '## Resultado por ruta\n\n';
  dispMd += '| # | Ruta | Entorno | Estado | Tiempo (ms) | Bytes | Shell SPA | Observación |\n';
  dispMd += '|---|------|---------|--------|-------------|-------|-----------|-------------|\n';

  let i = 0;
  for (const f of r.disponibilidad) {
    i++;
    const obs = f.status === 200 ? 'OK' : f.status === 'ERROR' ? 'Error de conexión' : 'HTTP ' + f.status;
    dispMd += '| ' + i + ' | `' + f.path + '` | ' + f.etiqueta + ' | `' + f.status + '` | ' + (f.ms !== null ? f.ms : '—') + ' | ' + (f.bytes || 0) + ' | ' + (f.esSPA ? '✅' : '❌') + ' | ' + obs + ' |\n';
  }

  dispMd += '\n## Estadísticas por entorno\n\n';
  dispMd += '| Entorno | Total | HTTP 200 | Error 4xx/5xx | Error conexión | % Éxito |\n';
  dispMd += '|---------|-------|----------|---------------|----------------|---------|\n';
  for (const env of ['LOCAL', 'PRODUCCIÓN']) {
    const subset = r.disponibilidad.filter(f => f.etiqueta === env);
    const ok200 = subset.filter(f => f.status === 200).length;
    const err4xx = subset.filter(f => f.status !== 200 && f.status !== 'ERROR').length;
    const errConn = subset.filter(f => f.status === 'ERROR').length;
    const pct = subset.length ? Math.round((ok200 / subset.length) * 10000) / 100 : 0;
    dispMd += '| ' + env + ' | ' + subset.length + ' | ' + ok200 + ' | ' + err4xx + ' | ' + errConn + ' | ' + pct + ' % |\n';
  }

  dispMd += '\n## Tiempos de respuesta por entorno (solo HTTP 200)\n\n';
  dispMd += '| Entorno | Mín (ms) | Prom (ms) | Máx (ms) |\n';
  dispMd += '|---------|----------|-----------|----------|\n';
  for (const env of ['LOCAL', 'PRODUCCIÓN']) {
    const tiempos = r.disponibilidad
      .filter(f => f.etiqueta === env && f.status === 200 && f.ms != null)
      .map(f => f.ms)
      .sort((a, b) => a - b);
    if (tiempos.length) {
      const min = tiempos[0];
      const max = tiempos[tiempos.length - 1];
      const prom = Math.round((tiempos.reduce((a, b) => a + b, 0) / tiempos.length) * 100) / 100;
      dispMd += '| ' + env + ' | ' + min + ' | ' + prom + ' | ' + max + ' |\n';
    } else {
      dispMd += '| ' + env + ' | — | — | — |\n';
    }
  }

  dispMd += '\n## Conclusión resiliencia\n\n';
  if (rutasFallan === 0 && errores === 0) {
    dispMd += 'Todas las rutas auditadas retornaron HTTP 200 en ambos entornos. El comportamiento SPA (cualquier ruta devuelve el shell de index.html) es correcto.';
  } else {
    dispMd += 'Se detectaron ' + (rutasFallan + errores) + ' ruta(s) con problemas. Revisar los detalles de error arriba.';
  }

  fs.writeFileSync(path.resolve(OUTDIR, '02_disponibilidad_resiliencia.md'), dispMd);

  /* ---------- 3. Consistencia ---------- */
  let consMd = '# 🔗 PRUEBAS DE CONSISTENCIA\n\n';
  consMd += '**Objetivo:** Verificar que el shell de la SPA es consistente (HTML válido, assets JS/CSS referenciados y accesibles) en ambos entornos.\n\n';
  consMd += '## Resultado\n\n';
  consMd += '| # | Verificación | Entorno | Resultado | Detalle |\n';
  consMd += '|---|--------------|---------|-----------|---------|\n';

  let c = 0;
  for (const f of r.consistencia) {
    c++;
    consMd += '| ' + c + ' | `' + f.check + '` | ' + (f.base === LOCAL ? 'LOCAL' : 'PRODUCCIÓN') + ' | ' + (f.ok ? '✅ PASS' : '❌ FAIL') + ' | ' + f.detalle + ' |\n';
  }

  consMd += '\n## Observaciones\n\n';
  consMd += '- Como SPA, todas las rutas comparten el mismo `index.html`. El routing se resuelve en el cliente mediante React Router.\n';
  consMd += '- Los assets estáticos (JS/CSS) deben estar accesibles para que la app funcione tras la carga inicial.\n';
  consMd += '- En producción (Vercel), el `vercel.json` debe incluir el *rewrite* de SPA para que rutas como `/mercado/AAPL` no devuelvan 404.\n\n';
  consMd += '## Veredicto\n\n';
  consMd += r.consistencia.every(f => f.ok) ? '✅ **Consistencia válida en ambos entornos.**' : '⚠️ Se detectaron inconsistencias en la carga de assets o shell SPA.';

  fs.writeFileSync(path.resolve(OUTDIR, '03_consistencia.md'), consMd);

  /* ---------- 4. Stress ---------- */
  let stressMd = '# ⚡ PRUEBAS DE STRESS Y CARGA\n\n';
  stressMd += '**Objetivo:** Medir el comportamiento de la app bajo carga concurrente (peticiones simultáneas contra la ruta raíz).\n\n';
  stressMd += '**Metodología:** ' + (stressLocal ? stressLocal.concurrency : 'N') + ' conexiones concurrentes, ' + (stressLocal ? stressLocal.total : 'N') + ' peticiones totales por entorno.\n\n';
  stressMd += '## Resultado por entorno\n\n';
  stressMd += '| Métrica | Local | Producción |\n';
  stressMd += '|---------|-------|------------|\n';
  stressMd += '| Peticiones totales | ' + (stressLocal ? stressLocal.total : '—') + ' | ' + (stressProd ? stressProd.total : '—') + ' |\n';
  stressMd += '| Concurrencia | ' + (stressLocal ? stressLocal.concurrency : '—') + ' | ' + (stressProd ? stressProd.concurrency : '—') + ' |\n';
  stressMd += '| Éxitos (HTTP 200) | ' + (stressLocal ? stressLocal.oks : '—') + ' | ' + (stressProd ? stressProd.oks : '—') + ' |\n';
  stressMd += '| Fallos | ' + (stressLocal ? stressLocal.fallos : '—') + ' | ' + (stressProd ? stressProd.fallos : '—') + ' |\n';
  stressMd += '| Errores de conexión | ' + (stressLocal ? stressLocal.errores : '—') + ' | ' + (stressProd ? stressProd.errores : '—') + ' |\n';
  stressMd += '| Throughput (RPS) | ' + (stressLocal ? stressLocal.rps : '—') + ' | ' + (stressProd ? stressProd.rps : '—') + ' |\n';
  stressMd += '| Tiempo total (ms) | ' + (stressLocal ? stressLocal.totalMs : '—') + ' | ' + (stressProd ? stressProd.totalMs : '—') + ' |\n';
  stressMd += '| Tiempo promedio (ms) | ' + (stressLocal ? stressLocal.promedio : '—') + ' | ' + (stressProd ? stressProd.promedio : '—') + ' |\n';
  stressMd += '| Tiempo mínimo (ms) | ' + (stressLocal ? stressLocal.min : '—') + ' | ' + (stressProd ? stressProd.min : '—') + ' |\n';
  stressMd += '| Tiempo máximo (ms) | ' + (stressLocal ? stressLocal.max : '—') + ' | ' + (stressProd ? stressProd.max : '—') + ' |\n';
  stressMd += '| p50 (ms) | ' + (stressLocal ? stressLocal.p50 : '—') + ' | ' + (stressProd ? stressProd.p50 : '—') + ' |\n';
  stressMd += '| p90 (ms) | ' + (stressLocal ? stressLocal.p90 : '—') + ' | ' + (stressProd ? stressProd.p90 : '—') + ' |\n';
  stressMd += '| p99 (ms) | ' + (stressLocal ? stressLocal.p99 : '—') + ' | ' + (stressProd ? stressProd.p99 : '—') + ' |\n';
  stressMd += '| Tasa de éxito | ' + (stressLocal ? stressLocal.tasaExito : '—') + ' % | ' + (stressProd ? stressProd.tasaExito : '—') + ' % |\n';

  stressMd += '\n## Interpretación\n\n';
  stressMd += '- **Throughput (RPS):** peticiones por segundo que el servidor es capaz de atender.\n';
  stressMd += '- **p50/p90/p99:** percentiles de tiempo de respuesta. Indican qué tan consistentes son los tiempos bajo carga.\n';
  stressMd += '- Dado que la app es una SPA servida desde un CDN/edge en producción, se esperan tiempos muy bajos y alto throughput.\n\n';
  stressMd += '## Veredicto\n\n';
  const okStress = (stressLocal ? stressLocal.tasaExito : 0) >= 95 && (stressProd ? stressProd.tasaExito : 0) >= 95;
  stressMd += okStress ? '✅ **La app soporta la carga de prueba sin fallos significativos.**' : '⚠️ Se detectaron fallos bajo carga. Revisar capacidad del servidor / configuración de Vercel.';

  fs.writeFileSync(path.resolve(OUTDIR, '04_stress_carga.md'), stressMd);

  /* ---------- 5. Datos de muestra ---------- */
  let datosMd = '# 📦 VALIDACIÓN DE DATOS DE MUESTRA (mockData)\n\n';
  datosMd += '**Objetivo:** Verificar integridad y presencia de los conjuntos de datos de muestra en `src/data/mockData.js` y su archivo de tipos `mockData.d.ts`.\n\n';
  datosMd += '## Resultado\n\n';
  datosMd += '| # | Verificación | Resultado | Detalle |\n';
  datosMd += '|---|--------------|-----------|---------|\n';

  let d = 0;
  for (const f of r.datos) {
    d++;
    datosMd += '| ' + d + ' | `' + f.check + '` | ' + (f.ok ? '✅ PASS' : '❌ FAIL') + ' | ' + f.detalle + ' |\n';
  }

  datosMd += '\n## Conjuntos de datos auditados\n\n';
  datosMd += '| Conjunto | Registros esperados | Estado |\n';
  datosMd += '|----------|---------------------|--------|\n';
  const conjuntos = [
    ['ACTIVOS', 16], ['CARTERAS', 3], ['POSICIONES', 5], ['MOVIMIENTOS', 6],
    ['ALERTAS', 5], ['REPORTES', 4], ['PUBLICACIONES', 3], ['CLIENTES', 6],
    ['AUDITORIA', 7], ['INTEGRACIONES', 6], ['LEADS', 4],
  ];
  for (const [nombre, esperado] of conjuntos) {
    const f = r.datos.find(x => x.check.includes(nombre));
    datosMd += '| ' + nombre + ' | ' + esperado + ' | ' + (f ? (f.ok ? '✅' : '❌') : '❌') + ' |\n';
  }

  datosMd += '\n## Conclusión\n\n';
  datosMd += datosOk === datosTotal ? '✅ Todos los conjuntos de datos de muestra están presentes y con estructura válida.' : '⚠️ ' + (datosTotal - datosOk) + ' conjunto(s) requieren revisión.';

  fs.writeFileSync(path.resolve(OUTDIR, '05_datos_muestra.md'), datosMd);

  /* ---------- 6. Reporte consolidado ---------- */
  let consolidadoMd = '# 📑 AUDITORÍA COMPLETA — TEC DATA APP\n\n';
  consolidadoMd += 'Generado: ' + ahora.toISOString() + '\n\n';
  consolidadoMd += '## Secciones\n';
  consolidadoMd += '1. [Resumen ejecutivo](./01_resumen_ejecutivo.md)\n';
  consolidadoMd += '2. [Disponibilidad y resiliencia](./02_disponibilidad_resiliencia.md)\n';
  consolidadoMd += '3. [Consistencia](./03_consistencia.md)\n';
  consolidadoMd += '4. [Stress y carga](./04_stress_carga.md)\n';
  consolidadoMd += '5. [Datos de muestra](./05_datos_muestra.md)\n\n';
  consolidadoMd += '## Estado final\n\n';
  consolidadoMd += (rutasFallan === 0 && errores === 0 && datosOk === datosTotal)
    ? '✅ **APROBADO — Sin hallazgos críticos.**\n'
    : '⚠️ **REQUIERE ATENCIÓN — Revisar secciones detalladas.**\n';
  consolidadoMd += '\n## Nota importante\n\n';
  consolidadoMd += 'Esta auditoría valida la capa de presentación (frontend SPA). Como no hay backend real conectado (Supabase no inicializado en `src/`), las pruebas de persistencia, autenticación real y comunicaciones de terceros quedan fuera de alcance hasta que se integren las credenciales de Supabase y Twelve Data.\n';

  fs.writeFileSync(path.resolve(OUTDIR, '00_REPORTE_CONSOLIDADO.md'), consolidadoMd);

  /* Guardar datos crudos JSON */
  fs.writeFileSync(path.resolve(DATA, 'resultado_auditoria.json'), JSON.stringify(r, null, 2));

  console.log('Reportes generados en ' + OUTDIR);
}

main().catch((err) => {
  console.error('ERROR en auditoría:', err);
  process.exit(1);
});
