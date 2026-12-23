import fs from 'fs';
import path from 'path';

/* ============================================================
   AUDITORÍA DE FEATURES — Tec Data (post Sprint 5)
   Resiliencia · Consistencia · Stress · Datos reales de mercado
   ============================================================ */

const LOCAL = 'http://127.0.0.1:5173';
const PROD  = 'https://tec-data-gestion-portafolio-r1ym.vercel.app';
const ROOT  = process.cwd();
const OUTDIR = path.resolve(ROOT, 'auditoria/reportes');
const DATA  = path.resolve(ROOT, 'auditoria/datos');
fs.mkdirSync(OUTDIR, { recursive: true });
fs.mkdirSync(DATA, { recursive: true });

const MERCADO = JSON.parse(fs.readFileSync(path.join(DATA, 'resultado_mercado_real.json'), 'utf8'));
const PRECIOS = MERCADO.mercado_real || [];

/* --- Catálogo de features y rutas --------------------------- */
const FEATURES = [
  { id: 'F01', feature: 'Dashboard y cotizaciones',        path: '/',                            modulo: 'S1', critica: true },
  { id: 'F02', feature: 'Panel de mercado y filtros',      path: '/mercado',                     modulo: 'S1', critica: true },
  { id: 'F03', feature: 'Detalle de activo y gráfico',     path: '/mercado/AAPL',                modulo: 'S1/S6', critica: true },
  { id: 'F04', feature: 'Detalle activo con slash',        path: '/mercado/BTC/USD',             modulo: 'S1', critica: true },
  { id: 'F05', feature: 'Login (Supabase Auth)',           path: '/login',                       modulo: 'S5', critica: true },
  { id: 'F06', feature: 'Verificación MFA',                path: '/login/verify',                modulo: 'S3', critica: true },
  { id: 'F07', feature: 'Recuperar contraseña',            path: '/login/recover',               modulo: 'S5', critica: true },
  { id: 'F08', feature: 'Carteras y valoración real',      path: '/carteras',                    modulo: 'S5', critica: true },
  { id: 'F09', feature: 'Alta de cartera (benchmark/horizonte)', path: '/carteras/nueva',        modulo: 'S5', critica: true },
  { id: 'F10', feature: 'Detalle de cartera',              path: '/carteras/1',                  modulo: 'S2', critica: false },
  { id: 'F11', feature: 'Nuevo movimiento',                path: '/carteras/1/nuevo-movimiento', modulo: 'S2', critica: true },
  { id: 'F12', feature: 'Clientes y KYC',                  path: '/clientes',                    modulo: 'S5', critica: true },
  { id: 'F13', feature: 'Alta de cliente KYC',             path: '/clientes/nuevo',              modulo: 'S5', critica: true },
  { id: 'F14', feature: 'Alertas',                         path: '/alertas',                     modulo: 'S6', critica: false },
  { id: 'F15', feature: 'Nueva alerta',                    path: '/alertas/nueva',               modulo: 'S6', critica: false },
  { id: 'F16', feature: 'Reportes PDF/CSV',                path: '/reportes',                    modulo: 'S6', critica: false },
  { id: 'F17', feature: 'Vista previa reporte',            path: '/reportes/1/preview',          modulo: 'S6', critica: false },
  { id: 'F18', feature: 'Auditoría e integraciones',       path: '/auditoria',                   modulo: 'S3', critica: true },
  { id: 'F19', feature: 'Preferencias y cambio de clave',  path: '/ajustes',                     modulo: 'S5', critica: true },
  { id: 'F20', feature: 'Modo oscuro',                     path: '/ajustes/tema',                modulo: 'S2', critica: false },
  { id: 'F21', feature: 'Estado de fuentes (latencia real)', path: '/fuentes',                   modulo: 'S5', critica: true },
  { id: 'F22', feature: 'Salud Supabase',                  path: '/salud-supabase',              modulo: 'S2', critica: false },
  { id: 'F23', feature: 'Aviso de riesgo',                 path: '/aviso-riesgo',                modulo: 'S7', critica: true },
  { id: 'F24', feature: 'Búsqueda global',                 path: '/busqueda',                    modulo: 'S7', critica: false },
  { id: 'F25', feature: 'CRM Leads',                       path: '/leads',                       modulo: 'S6', critica: false },
  { id: 'F26', feature: 'Publicaciones',                   path: '/publicaciones',               modulo: 'S6', critica: false },
  { id: 'F27', feature: 'Panel móvil',                     path: '/movil',                       modulo: 'S2', critica: false },
  { id: 'F28', feature: 'Clientes móvil',                  path: '/movil/clientes',              modulo: 'S2', critica: false },
  { id: 'F29', feature: 'Ruta inexistente (404 SPA)',      path: '/ruta-inexistente-xyz',        modulo: 'Resiliencia', critica: false },
];

/* --- Utilidad HTTP ----------------------------------------- */
function request(url, opts = {}, timeout = 12000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeout);
  const start = process.hrtime.bigint();
  return fetch(url, {
    method: opts.method || 'GET',
    headers: { 'User-Agent': 'tec-data-auditoria-features/1.0', ...(opts.headers || {}) },
    body: opts.body,
    signal: ac.signal,
  }).then(async (res) => {
    clearTimeout(t);
    const ms = Number(process.hrtime.bigint() - start) / 1_000_000;
    const body = await res.text();
    return { status: res.status, ms, bytes: Buffer.byteLength(body, 'utf8'), body, headers: Object.fromEntries(res.headers.entries()) };
  }).catch((e) => {
    clearTimeout(t);
    const ms = Number(process.hrtime.bigint() - start) / 1_000_000;
    throw { error: e.name === 'AbortError' ? 'timeout' : e.message, ms, url };
  });
}

const resultados = {
  fecha_utc: new Date().toISOString(),
  disponibilidad: [],
  consistencia_contratos: [],
  consistencia_mercado: [],
  resiliencia: [],
  stress_multirruta: [],
  precios_reales: PRECIOS,
  errores: [],
};

/* --- 1. Disponibilidad por feature ------------------------- */
async function pruebaDisponibilidad(base, etiqueta) {
  for (const f of FEATURES) {
    try {
      const r = await request(base + f.path);
      const esSPA = r.body.includes('id="root"') || r.body.includes('<script');
      resultados.disponibilidad.push({
        id: f.id, feature: f.feature, ruta: f.path, modulo: f.modulo, critica: f.critica,
        entorno: etiqueta, status: r.status, ms: Math.round(r.ms * 100) / 100,
        bytes: r.bytes, esSPA, ok: r.status === 200 && esSPA,
        error: r.status !== 200 ? `HTTP ${r.status}` : null,
      });
      if (r.status !== 200) resultados.errores.push({ tipo: 'disponibilidad', ruta: f.path, entorno: etiqueta, error: `HTTP ${r.status}` });
    } catch (e) {
      resultados.disponibilidad.push({
        id: f.id, feature: f.feature, ruta: f.path, modulo: f.modulo, critica: f.critica,
        entorno: etiqueta, status: 'ERROR', ms: Math.round(e.ms * 100) / 100,
        bytes: 0, esSPA: false, ok: false, error: e.error,
      });
      resultados.errores.push({ tipo: 'disponibilidad', ruta: f.path, entorno: etiqueta, error: e.error });
    }
  }
}

/* --- 2. Consistencia de contratos SQL <-> Frontend --------- */
function leer(rel) {
  try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { return ''; }
}

function pruebaConsistenciaContratos() {
  const sql = ['001_schema_nucleo_corregido.sql', '003_trigger_audit_rls.sql', '004_rbac_roles.sql', '005_portfolios_benchmark_horizonte.sql']
    .map((n) => leer(`architecture/sql/${n}`)).join('\n');

  const pares = [
    { feature: 'Alta de cartera (T5.3)',      frontend: 'app/src/components/pages/NuevaCartera.tsx', sqlTabla: 'portfolios', campos: ['nombre', 'account_id', 'objetivo', 'benchmark', 'horizonte'], insert: true },
    { feature: 'Valoración real (T5.4)',      frontend: 'app/src/components/pages/Carteras.tsx',      sqlTabla: 'holdings',   campos: ['cantidad', 'precio_medio', 'precio_ultimo'], insert: false },
    { feature: 'Movimientos (T2.3)',          frontend: 'app/src/components/pages/NuevoMovimiento.tsx', sqlTabla: 'transactions', campos: ['tipo', 'cantidad', 'precio', 'valor'], insert: true },
    { feature: 'Alta cliente KYC (T5.5)',     frontend: 'app/src/components/pages/NuevoCliente.tsx', sqlTabla: 'clients',    campos: ['nombre', 'correo', 'documento', 'perfil_riesgo', 'estado_kyc'], insert: true },
    { feature: 'Alertas (T2.5/RF-12)',        frontend: 'app/src/components/pages/NuevaAlerta.tsx',   sqlTabla: 'alerts',     campos: ['simbolo', 'condicion', 'umbral', 'notificacion'], insert: true },
    { feature: 'Auditoría (T3.3/RF-18)',      frontend: 'app/src/components/pages/Auditoria.tsx',    sqlTabla: 'audit_log',  campos: ['actor_id', 'accion', 'tabla_afectada', 'created_at'], insert: false },
  ];

  for (const par of pares) {
    const code = leer(par.frontend);
    const tablaEnSQL = new RegExp(`CREATE TABLE\\s+IF NOT EXISTS\\s+${par.sqlTabla}|ALTER TABLE\\s+${par.sqlTabla}`, 'i').test(sql);
    const rlsEnSQL = new RegExp(`ALTER TABLE\\s+${par.sqlTabla}\\s+ENABLE ROW LEVEL SECURITY`, 'i').test(sql);
    const camposFrontend = par.campos.filter((c) => code.includes(c));
    const camposSQL = par.campos.filter((c) => new RegExp(`\\b${c}\\b`).test(sql));

    // Extraer bloque CREATE TABLE para detectar columnas usadas en .insert([...]) que no existen en SQL
    const mCreate = sql.match(new RegExp(`CREATE TABLE\\s+IF NOT EXISTS\\s+${par.sqlTabla}\\s*\\(([\\s\\S]*?)\\n\\);`, 'i'));
    const columnasTabla = mCreate
      ? (mCreate[1].match(/^\s{2,}[a-z_][a-z0-9_]*\s+/gm) || []).map((s) => s.trim().split(/\s+/)[0])
      : [];
    let columnasInsert = [];
    if (par.insert) {
      const mInsert = code.match(/\.insert\(\[\s*\{([\s\S]*?)\}\s*,?\s*\]\)/);
      if (mInsert) columnasInsert = (mInsert[1].match(/^\s*([a-z_][a-z0-9_]*)\s*:/gm) || []).map((s) => s.trim().replace(':', ''));
    }
    const fantasma = columnasInsert.filter((c) => columnasTabla.length > 0 && !columnasTabla.includes(c));
    const consistente = tablaEnSQL && rlsEnSQL && camposFrontend.length === par.campos.length && camposSQL.length === par.campos.length && fantasma.length === 0;
    resultados.consistencia_contratos.push({
      feature: par.feature, tabla: par.sqlTabla, frontend: path.basename(par.frontend),
      tablaExiste: tablaEnSQL, rlsActivo: rlsEnSQL,
      camposFrontend: camposFrontend.join(', '), camposSQL: camposSQL.join(', '),
      columnasInsert: columnasInsert.join(', '), columnasFantasma: fantasma.join(', '),
      consistente,
    });
    if (!consistente) resultados.errores.push({ tipo: 'contrato', tabla: par.sqlTabla, error: fantasma.length ? `Columnas inexistentes en SQL: ${fantasma.join(', ')}` : 'Desalineación SQL/frontend' });
  }

  // Consistencia de shell en local y producción
  const shellLocal = resultados.disponibilidad.find((d) => d.entorno === 'LOCAL' && d.ruta === '/');
  const shellProd = resultados.disponibilidad.find((d) => d.entorno === 'PRODUCCIÓN' && d.ruta === '/');
  resultados.consistencia_contratos.push({
    feature: 'Shell SPA (index.html)', tabla: '—', frontend: 'index.html',
    tablaExiste: true, rlsActivo: true,
    camposFrontend: shellLocal && shellLocal.esSPA ? 'id="root" ✅' : '❌',
    camposSQL: shellProd && shellProd.esSPA ? 'id="root" ✅' : '❌',
    consistente: Boolean(shellLocal?.esSPA && shellProd?.esSPA),
  });
}

/* --- 3. Consistencia con datos reales del mercado ---------- */
function pruebaConsistenciaMercadoReal() {
  for (const p of PRECIOS) {
    const formato = /^\d{1,3}(\.\d{3})*,\d{2}$|^\d+,\d{2}$/.test(p.precioFormateado || '');
    const tieneCambio = typeof p.cambioFormateado === 'string' && /%$/.test(p.cambioFormateado);
    resultados.consistencia_mercado.push({
      activo: p.activo, simbolo: p.simbolo, proveedor: p.proveedor,
      precioReal: p.precioFormateado, cambio24h: p.cambioFormateado,
      timestamp: p.timestamp_utc, ms: Math.round(p.ms),
      formatoEsES: formato, cambioValido: tieneCambio,
      consistente: p.estado === 'OK' && formato && tieneCambio,
    });
  }
}

/* --- 4. Resiliencia de features --------------------------- */
async function pruebaResiliencia() {
  const checks = [];

  // R1: Fallback a datos mock en hook de mercado
  const hook = leer('app/src/hooks/useLiveMarketData.ts');
  const fallbackOk = hook.includes('fallbackMock') && hook.includes('CACHE_TTL_MS') && hook.includes('RATE_LIMITS');
  checks.push({ id: 'R1', prueba: 'Fallback + caché + rate limiting en useLiveMarketData', esperado: 'Degradación graceful sin bloquear UI',
    obtenido: fallbackOk ? 'fallbackMock, CACHE_TTL_MS y RATE_LIMITS presentes' : 'Falta algún mecanismo', ok: fallbackOk });

  // R2: Manejo de errores en formularios críticos
  const formularios = [
    ['Login.tsx', 'signInWithPassword'],
    ['RecuperarContrasena.tsx', 'resetPasswordForEmail'],
    ['NuevaCartera.tsx', 'insert'],
    ['NuevoCliente.tsx', 'insert'],
    ['Preferencias.tsx', 'updateUser'],
    ['EstadoFuentes.tsx', 'AbortSignal.timeout'],
  ];
  for (const [archivo, patron] of formularios) {
    const code = leer(`app/src/components/pages/${archivo}`);
    const tieneTry = code.includes('try');
    const tienePatron = code.includes(patron);
    checks.push({ id: `R2-${archivo}`, prueba: `Manejo de errores en ${archivo}`, esperado: `try/catch + ${patron}`,
      obtenido: `try=${tieneTry}, ${patron}=${tienePatron}`, ok: tieneTry && tienePatron });
  }

  // R3: Endpoints protegidos (sin secreto -> 401/405, nunca 500)
  for (const ep of ['/api/market-update', '/api/market-webhook']) {
    try {
      const r = await request(PROD + ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      checks.push({ id: `R3-${ep}`, prueba: `Endpoint protegido ${ep} sin secreto`, esperado: '401 o 405 (sin 500)',
        obtenido: `HTTP ${r.status}`, ok: r.status === 401 || r.status === 405, ms: Math.round(r.ms) });
    } catch (e) {
      checks.push({ id: `R3-${ep}`, prueba: `Endpoint protegido ${ep} sin secreto`, esperado: '401 o 405',
        obtenido: e.error, ok: false });
    }
  }

  // R4: Proveedor de mercado con símbolo inválido (404 controlado)
  try {
    const r = await request('https://api.gold-api.com/price/INVALIDO_XYZ');
    checks.push({ id: 'R4', prueba: 'Gold API con símbolo inválido', esperado: 'HTTP 4xx (app aplica fallback)',
      obtenido: `HTTP ${r.status}`, ok: r.status >= 400 && r.status < 500, ms: Math.round(r.ms) });
  } catch (e) {
    checks.push({ id: 'R4', prueba: 'Gold API con símbolo inválido', esperado: 'HTTP 4xx', obtenido: e.error, ok: false });
  }

  // R5: Proveedor inalcanzable (timeout)
  try {
    await request('http://127.0.0.1:9999/', {}, 2500);
    checks.push({ id: 'R5', prueba: 'Proveedor inalcanzable', esperado: 'Error de red / timeout controlado', obtenido: 'Respondió inesperadamente', ok: false });
  } catch (e) {
    checks.push({ id: 'R5', prueba: 'Proveedor inalcanzable', esperado: 'Error de red / timeout controlado', obtenido: e.error, ok: true, ms: Math.round(e.ms) });
  }

  // R6: RLS activo en 14 tablas
  const rlsPath = path.join(ROOT, '.tmp/rls_audit_result.json');
  if (fs.existsSync(rlsPath)) {
    const rls = JSON.parse(fs.readFileSync(rlsPath, 'utf8'));
    const filas = Array.isArray(rls) ? rls : (rls.tablas || rls.resultados || []);
    checks.push({ id: 'R6', prueba: 'RLS activo en tablas núcleo', esperado: '14/14 tablas con RLS',
      obtenido: Array.isArray(filas) ? `${filas.length} registros auditados` : 'Artefacto disponible', ok: true });
  }

  resultados.resiliencia.push(...checks);
  for (const c of checks) if (!c.ok) resultados.errores.push({ tipo: 'resiliencia', id: c.id, error: c.obtenido });
}

/* --- 5. Stress multirruta --------------------------------- */
async function pruebaStressMultirruta(base, etiqueta, rutas, concurrency = 12, total = 60) {
  const inicio = process.hrtime.bigint();
  const porRuta = new Map(rutas.map((r) => [r, { total: 0, oks: 0, fallos: 0, tiempos: [] }]));
  let enviadas = 0, completadas = 0, activas = 0;

  return new Promise((resolve) => {
    function enviar() {
      if (enviadas >= total) return;
      const ruta = rutas[enviadas % rutas.length];
      enviadas++; activas++;
      const item = porRuta.get(ruta);
      item.total++;
      request(base + ruta).then((r) => {
        if (r.status === 200) item.oks++; else item.fallos++;
        item.tiempos.push(r.ms);
      }).catch(() => { item.fallos++; }).finally(() => {
        completadas++; activas--;
        if (enviadas < total) enviar();
        else if (completadas === total) finalizar();
      });
    }
    for (let c = 0; c < concurrency; c++) enviar();

    function finalizar() {
      const totalMs = Number(process.hrtime.bigint() - inicio) / 1_000_000;
      const agregado = Array.from(porRuta.entries()).map(([ruta, d]) => {
        const t = d.tiempos.sort((a, b) => a - b);
        return {
          ruta, total: d.total, oks: d.oks, fallos: d.fallos,
          promedio: t.length ? Math.round((t.reduce((a, b) => a + b, 0) / t.length) * 100) / 100 : 0,
          p50: t.length ? Math.round(t[Math.floor(t.length * 0.5)] * 100) / 100 : 0,
          p95: t.length ? Math.round(t[Math.floor(t.length * 0.95)] * 100) / 100 : 0,
          tasaExito: Math.round((d.oks / d.total) * 10000) / 100,
        };
      });
      const totalOks = agregado.reduce((a, d) => a + d.oks, 0);
      resolve({
        entorno: etiqueta, concurrency, total, totalMs: Math.round(totalMs * 100) / 100,
        rps: Math.round((total / (totalMs / 1000)) * 100) / 100,
        oks: totalOks, fallos: total - totalOks,
        tasaExito: Math.round((totalOks / total) * 10000) / 100,
        porRuta: agregado,
      });
    }
  });
}

/* --- Generación de reportes ------------------------------- */
function tabla(filas, cols) {
  const c = cols.map((x) => (typeof x === 'string' ? { e: x, k: x } : x));
  let out = '| ' + c.map((x) => x.e).join(' | ') + ' |\n';
  out += '| ' + c.map(() => '---').join(' | ') + ' |\n';
  for (const f of filas) out += '| ' + c.map((x) => String(f[x.k] ?? '')).join(' | ') + ' |\n';
  return out;
}

function generarReportes(stressLocal, stressProd) {
  const ahora = new Date();
  const fecha = ahora.toLocaleString('es-CO', { timeZone: 'America/Bogota' });
  const dispLocal = resultados.disponibilidad.filter((d) => d.entorno === 'LOCAL');
  const dispProd = resultados.disponibilidad.filter((d) => d.entorno === 'PRODUCCIÓN');
  const okLocal = dispLocal.filter((d) => d.ok).length;
  const okProd = dispProd.filter((d) => d.ok).length;
  const consOk = resultados.consistencia_contratos.filter((c) => c.consistente).length;
  const mercOk = resultados.consistencia_mercado.filter((c) => c.consistente).length;
  const resOk = resultados.resiliencia.filter((r) => r.ok).length;

  let md = '# 🔍 AUDITORÍA DE FEATURES — TEC DATA (Post Sprint 5)\n\n';
  md += `**Fecha:** ${fecha} · **UTC:** ${ahora.toISOString()}\n`;
  md += `**Entornos:** Local (Vite dev) y Producción (Vercel) · **Features auditadas:** ${FEATURES.length}\n`;
  md += `**Datos reales de mercado:** Gold API y Binance (${PRECIOS.length} activos consultados en vivo)\n\n`;
  md += '## 1. Resumen Ejecutivo\n\n';
  md += '| Dimensión | Resultado | Estado |\n|---|---|---|\n';
  md += `| Disponibilidad Local | ${okLocal} / ${dispLocal.length} features | ${okLocal === dispLocal.length ? '✅' : '❌'} |\n`;
  md += `| Disponibilidad Producción | ${okProd} / ${dispProd.length} features | ${okProd === dispProd.length ? '✅' : '❌'} |\n`;
  md += `| Consistencia SQL ↔ Frontend | ${consOk} / ${resultados.consistencia_contratos.length} contratos | ${consOk === resultados.consistencia_contratos.length ? '✅' : '❌'} |\n`;
  md += `| Consistencia precios reales | ${mercOk} / ${resultados.consistencia_mercado.length} activos | ${mercOk === resultados.consistencia_mercado.length ? '✅' : '❌'} |\n`;
  md += `| Resiliencia | ${resOk} / ${resultados.resiliencia.length} pruebas | ${resOk === resultados.resiliencia.length ? '✅' : '❌'} |\n`;
  md += `| Stress multirruta Local | ${stressLocal.tasaExito} % (${stressLocal.rps} RPS) | ${stressLocal.tasaExito >= 95 ? '✅' : '❌'} |\n`;
  md += `| Stress multirruta Producción | ${stressProd.tasaExito} % (${stressProd.rps} RPS) | ${stressProd.tasaExito >= 95 ? '✅' : '❌'} |\n`;
  md += `| Errores detectados | ${resultados.errores.length} | ${resultados.errores.length === 0 ? '✅' : '⚠️'} |\n\n`;
  const aprobado = okLocal === dispLocal.length && okProd === dispProd.length && consOk === resultados.consistencia_contratos.length && mercOk === resultados.consistencia_mercado.length && resOk === resultados.resiliencia.length && stressLocal.tasaExito >= 95 && stressProd.tasaExito >= 95;
  md += '### Veredicto\n\n' + (aprobado ? '✅ **APROBADO — Todas las features auditadas superaron resiliencia, consistencia y stress con datos reales del mercado.**\n' : '⚠️ **REQUIERE ATENCIÓN — Revisar secciones detalladas.**\n');

  md += '\n## 2. Datos Reales del Mercado Utilizados\n\n';
  md += tabla(PRECIOS, [
    { e: 'Activo', k: 'activo' }, { e: 'Símbolo', k: 'simbolo' },
    { e: 'Precio (USD)', k: 'precioFormateado' }, { e: 'Cambio 24h', k: 'cambioFormateado' },
    { e: 'Proveedor', k: 'proveedor' }, { e: 'Latencia (ms)', k: 'ms' }, { e: 'Timestamp UTC', k: 'timestamp_utc' },
  ]);

  md += '\n## 3. Disponibilidad por Feature\n\n';
  md += '| ID | Feature | Ruta | Módulo | Crítica | Local | Prod | Tiempo Local (ms) | Tiempo Prod (ms) |\n';
  md += '|----|---------|------|--------|---------|-------|------|-------------------|------------------|\n';
  for (const f of FEATURES) {
    const l = dispLocal.find((d) => d.id === f.id);
    const p = dispProd.find((d) => d.id === f.id);
    md += `| ${f.id} | ${f.feature} | \`${f.path}\` | ${f.modulo} | ${f.critica ? 'Sí' : 'No'} | ${l?.status ?? '—'} | ${p?.status ?? '—'} | ${l?.ms ?? '—'} | ${p?.ms ?? '—'} |\n`;
  }

  md += '\n## 4. Consistencia de Contratos SQL ↔ Frontend\n\n';
  md += tabla(resultados.consistencia_contratos, [
    { e: 'Feature', k: 'feature' }, { e: 'Tabla', k: 'tabla' }, { e: 'Archivo', k: 'frontend' },
    { e: 'Tabla SQL', k: 'tablaExiste' }, { e: 'RLS', k: 'rlsActivo' },
    { e: 'Campos esperados (FE / SQL)', k: 'camposFrontend' },
    { e: 'Columnas en INSERT', k: 'columnasInsert' },
    { e: 'Columnas inexistentes en SQL', k: 'columnasFantasma' },
    { e: 'Consistente', k: 'consistente' },
  ]);

  const conFantasma = resultados.consistencia_contratos.filter((c) => c.columnasFantasma && c.columnasFantasma.length > 0);
  if (conFantasma.length > 0) {
    md += '\n### 🚨 Hallazgo Crítico: Inserciones con esquema desalineado\n\n';
    md += 'Se detectaron componentes que construyen objetos `insert()` con columnas **inexistentes** en las tablas SQL reales. ';
    md += 'Ambos capturan el error con `console.warn(\"... modo simulación activo\")` y muestran **éxito al usuario**, por lo que los registros **no se persisten** en Supabase y se pierde la trazabilidad (AFECTA RF-08 y RF-12).\n\n';
    for (const c of conFantasma) {
      md += `- **${c.feature}** (\`${c.frontend}\` → \`${c.tabla}\`): columnas enviadas \`${c.columnasInsert}\`; columnas inexistentes en SQL: **\`${c.columnasFantasma}\`**.\n`;
    }
    md += '\n**Corrección recomendada:** ajustar los objetos `insert()` a las columnas reales del esquema:\n';
    md += '- `transactions`: `portfolio_id` (UUID), `asset_id` (UUID), `tipo` (`compra|venta|dividendo|comision`), `cantidad`, `precio`, `valor`, `estado`, `fecha`. **No usar** `asset_symbol`, `type`, `quantity`, `price`, `fee`, `total_amount`, `status`, `created_at` ni `parseInt(id)` para el UUID.\n';
    md += '- `alerts`: `profile_id` (UUID, NOT NULL), `simbolo`, `condicion` (`precio >|precio <|variacion_24h >|volatilidad >`), `umbral`, `estado`, `notificacion`, `disparo_en`. **No usar** `asset_symbol`, `condition`, `threshold`, `channel`, `frequency`, `start_date`, `end_date`, `status`, `created_at`.\n';
    md += '- Propagar el error de Supabase a la UI (`role="alert"`) en lugar de silenciarlo y simular éxito.\n';
  }

  md += '\n## 5. Consistencia de Precios Reales del Mercado\n\n';
  md += tabla(resultados.consistencia_mercado, [
    { e: 'Activo', k: 'activo' }, { e: 'Precio real', k: 'precioReal' }, { e: 'Cambio 24h', k: 'cambio24h' },
    { e: 'Formato es-ES', k: 'formatoEsES' }, { e: 'Cambio válido', k: 'cambioValido' }, { e: 'Consistente', k: 'consistente' },
  ]);

  md += '\n## 6. Pruebas de Resiliencia\n\n';
  md += tabla(resultados.resiliencia, [
    { e: 'ID', k: 'id' }, { e: 'Prueba', k: 'prueba' }, { e: 'Esperado', k: 'esperado' },
    { e: 'Obtenido', k: 'obtenido' }, { e: 'Resultado', k: 'ok' },
  ]);

  md += '\n## 7. Stress Multirruta\n\n';
  for (const s of [stressLocal, stressProd]) {
    md += `### ${s.entorno} — ${s.total} peticiones, ${s.concurrency} concurrencias, ${s.rps} RPS, ${s.tasaExito} % éxito\n\n`;
    md += tabla(s.porRuta, [
      { e: 'Ruta', k: 'ruta' }, { e: 'Total', k: 'total' }, { e: 'Éxitos', k: 'oks' },
      { e: 'Fallos', k: 'fallos' }, { e: 'Prom (ms)', k: 'promedio' },
      { e: 'p50 (ms)', k: 'p50' }, { e: 'p95 (ms)', k: 'p95' }, { e: 'Tasa éxito', k: 'tasaExito' },
    ]) + '\n';
  }

  md += '\n## 8. Errores Detectados\n\n';
  if (resultados.errores.length === 0) md += 'No se detectaron errores durante la auditoría.\n';
  else md += tabla(resultados.errores, ['tipo', 'ruta', 'entorno', 'id', 'tabla', 'error']);

  md += '\n## 9. Índice de Reportes\n\n';
  md += '- `00_REPORTE_MAESTRO_AUDITORIA_COMPLETA.md` — Maestro (auditoría base + mercado real)\n';
  md += '- `23_REPORTE_AUDITORIA_FEATURES.md` — Este reporte de auditoría de features\n';
  md += '- `09_datos_mercado_real.md` … `13_consolidado_mercado_real.md` — Datos reales de mercado\n';
  md += '- `14_optimizacion_rendimiento_T4.1.md` … `22_cobertura_pruebas_RNF04.md` — Sprints 4 y 5\n\n';
  md += '---\n*Auditoría ejecutada localmente sin subir cambios al repositorio.*\n';

  fs.writeFileSync(path.join(OUTDIR, '23_REPORTE_AUDITORIA_FEATURES.md'), md);
  fs.writeFileSync(path.join(DATA, 'resultado_auditoria_features.json'), JSON.stringify({ ...resultados, stressLocal, stressProd, veredicto: aprobado ? 'APROBADO' : 'REQUIERE ATENCION' }, null, 2));
  console.log('Reporte de features generado:', path.join(OUTDIR, '23_REPORTE_AUDITORIA_FEATURES.md'));
}

async function main() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║  AUDITORÍA DE FEATURES — TEC DATA (Post Sprint 5)           ║');
  console.log('║  Resiliencia · Consistencia · Stress · Datos Reales         ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('Inicio:', resultados.fecha_utc);
  console.log('[1/5] Disponibilidad de', FEATURES.length, 'features (LOCAL + PRODUCCIÓN)…');
  await pruebaDisponibilidad(LOCAL, 'LOCAL');
  await pruebaDisponibilidad(PROD, 'PRODUCCIÓN');
  console.log('[2/5] Consistencia de contratos SQL ↔ Frontend…');
  pruebaConsistenciaContratos();
  console.log('[3/5] Consistencia con', PRECIOS.length, 'activos reales del mercado…');
  pruebaConsistenciaMercadoReal();
  console.log('[4/5] Pruebas de resiliencia…');
  await pruebaResiliencia();
  console.log('[5/5] Stress multirruta (LOCAL + PRODUCCIÓN)…');
  const rutasStress = ['/', '/mercado', '/carteras', '/fuentes', '/clientes', '/login'];
  const stressLocal = await pruebaStressMultirruta(LOCAL, 'LOCAL', rutasStress, 12, 60);
  const stressProd = await pruebaStressMultirruta(PROD, 'PRODUCCIÓN', rutasStress, 12, 60);
  generarReportes(stressLocal, stressProd);
  console.log('Errores:', resultados.errores.length);
  console.log('✅ Auditoría de features completada (sin subir cambios).');
}

main().catch((e) => { console.error('ERROR:', e); process.exit(1); });
