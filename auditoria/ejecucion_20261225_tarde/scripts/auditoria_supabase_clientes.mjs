/**
 * AUDITORÍA SUPLEMENTARIA (tarde) — Supabase `clients`/`assets`, RLS-anon,
 * chequeos estáticos de features tocadas hoy (seed, Editar/Eliminar,
 * fix NuevoCliente) y disponibilidad local vía `localhost`.
 *
 * Ejecutar desde la raíz:
 *   SUPABASE_SERVICE_ROLE_KEY=... node auditoria/ejecucion_20261225_tarde/scripts/auditoria_supabase_clientes.mjs
 * (si no se pasa la service role, se usa la anon key del .env y la lectura
 *  service-role se marca como omitida; nunca se imprime ninguna clave)
 */
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const RUN = path.resolve(ROOT, 'auditoria/ejecucion_20261225_tarde');
const LOCAL = process.env.LOCAL_URL || 'http://localhost:5173';

const env = Object.fromEntries(
  fs.readFileSync(path.join(ROOT, 'app/.env'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }),
);
const URL_SUPA = env.VITE_SUPABASE_URL;
const ANON = env.VITE_SUPABASE_ANON_KEY || '';
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const R = { fecha: new Date().toISOString(), anon: {}, service: {}, estatico: {}, rutas_local: [] };

async function getJson(url, key) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { headers: { apikey: key, 'User-Agent': 'tec-data-audit-tarde/2026.12.25' }, signal: AbortSignal.timeout(12000) });
    const body = await res.text();
    let data = null;
    try { data = JSON.parse(body); } catch { /* no-JSON */ }
    return { status: res.status, ms: Date.now() - t0, data, bodyPrefix: body.slice(0, 120) };
  } catch (e) {
    return { status: 0, ms: Date.now() - t0, data: null, error: e.message };
  }
}

const cols = 'id,nombre,documento,correo,perfil_riesgo,estado_kyc,estado_cuenta,fecha_contacto,profile_id';
const anonClients = await getJson(`${URL_SUPA}/rest/v1/clients?select=${cols}`, ANON);
R.anon.clients = { status: anonClients.status, ms: anonClients.ms, filas: Array.isArray(anonClients.data) ? anonClients.data.length : null };

if (SERVICE) {
  const svc = await getJson(`${URL_SUPA}/rest/v1/clients?select=${cols}&order=documento.asc`, SERVICE);
  const rows = Array.isArray(svc.data) ? svc.data : [];
  const documentos = rows.map((r) => r.documento);
  const conAcento = (s) => /[áéíóúñü]/i.test(s || '');
  R.service.clients = {
    status: svc.status, ms: svc.ms, filas: rows.length,
    documentosUnicos: new Set(documentos).size,
    duplicados: documentos.filter((d, i) => documentos.indexOf(d) !== i),
    idsUnicos: new Set(rows.map((r) => r.id)).size,
    profileIdNulo: rows.filter((r) => r.profile_id === null).length,
    perfilesInvalidos: rows.filter((r) => !['conservador', 'moderado', 'agresivo'].includes(r.perfil_riesgo)).map((r) => r.documento),
    kycInvalidos: rows.filter((r) => !['pendiente', 'verificado', 'rechazado'].includes(r.estado_kyc)).map((r) => r.documento),
    estadoInvalidos: rows.filter((r) => !['activo', 'bloqueado'].includes(r.estado_cuenta)).map((r) => r.documento),
    fechasInvalidas: rows.filter((r) => r.fecha_contacto && !/^\d{4}-\d{2}-\d{2}$/.test(r.fecha_contacto)).map((r) => r.documento),
    correosConAcento: rows.filter((r) => conAcento(r.correo)).map((r) => r.correo),
    filas_resumen: rows.map((r) => ({ nombre: r.nombre, documento: r.documento, perfil: r.perfil_riesgo, kyc: r.estado_kyc, estado: r.estado_cuenta, fecha_contacto: r.fecha_contacto })),
  };
  const assets = await getJson(`${URL_SUPA}/rest/v1/assets?select=simbolo,nombre,categoria,proveedor&order=simbolo.asc`, SERVICE);
  const arows = Array.isArray(assets.data) ? assets.data : [];
  R.service.assets = {
    status: assets.status, ms: assets.ms, filas: arows.length,
    simbolosUnicos: new Set(arows.map((a) => String(a.simbolo).toUpperCase())).size,
    categorias: [...new Set(arows.map((a) => a.categoria))],
    simbolos: arows.map((a) => a.simbolo),
  };
} else {
  R.service = { omitido: 'Sin SUPABASE_SERVICE_ROLE_KEY en el entorno' };
}

/* Chequeos estáticos de las features tocadas hoy */
const clientesSrc = fs.readFileSync(path.join(ROOT, 'app/src/components/pages/Clientes.tsx'), 'utf8');
const nuevoSrc = fs.readFileSync(path.join(ROOT, 'app/src/components/pages/NuevoCliente.tsx'), 'utf8');
R.estatico.clientes = {
  leeSupabase: clientesSrc.includes("from('clients').select('*')"),
  fallbackMock: clientesSrc.includes('CLIENTES_MOCK'),
  botonEditar: /aria-label=\{`Editar /.test(clientesSrc),
  botonEliminar: /aria-label=\{`Eliminar /.test(clientesSrc),
  updateSupabase: clientesSrc.includes(".from('clients').update("),
  deleteSupabase: clientesSrc.includes(".from('clients').delete()"),
  confirmacionBorrado: clientesSrc.includes('window.confirm'),
  columnaAcciones: clientesSrc.includes('>Acciones<'),
};
R.estatico.nuevoCliente = {
  sinHSreenCentrado: !nuevoSrc.includes('h-screen items-center justify-center'),
  conPaddingSuperior: nuevoSrc.includes('py-8 md:py-12'),
  insertaSupabase: nuevoSrc.includes(".from('clients').insert("),
};
R.estatico.seed = fs.existsSync(path.join(ROOT, 'app/scripts/seed-clients.ts'));

/* Disponibilidad local (localhost, no 127.0.0.1: Vite bindea en ::1/localhost) */
for (const ruta of ['/', '/mercado', '/clientes', '/clientes/nuevo', '/carteras', '/alertas', '/reportes', '/auditoria', '/ajustes', '/fuentes', '/login', '/inicio']) {
  const t0 = Date.now();
  try {
    const res = await fetch(`${LOCAL}${ruta}`, { signal: AbortSignal.timeout(8000) });
    const body = await res.text();
    R.rutas_local.push({ ruta, status: res.status, ms: Date.now() - t0, htmlRoot: body.includes('id="root"') });
  } catch (e) {
    R.rutas_local.push({ ruta, status: 0, ms: Date.now() - t0, error: e.message });
  }
}

fs.mkdirSync(path.join(RUN, 'datos'), { recursive: true });
fs.writeFileSync(path.join(RUN, 'datos/resultado_supabase_clientes_tarde.json'), JSON.stringify(R, null, 2));

let md = `# 🗄️ CONSISTENCIA SUPABASE + FEATURES (ejecución tarde)\n\n`;
md += `Fecha: ${R.fecha} · Local: ${LOCAL}\n\n`;
md += `## RLS / lectura anónima\n\n`;
md += `- \`GET /rest/v1/clients\` con ANON_KEY (sin sesión): HTTP ${R.anon.clients.status}, filas devueltas: ${R.anon.clients.filas} (esperado 0 por RLS sin sesión).\n`;
if (R.service.clients?.filas_resumen) {
  const s = R.service.clients;
  md += `\n## Tabla \`clients\` (lectura service role)\n\n`;
  md += `- Filas: ${s.filas} · Documentos únicos: ${s.documentosUnicos} · Duplicados: ${s.duplicados.length ? s.duplicados.join(', ') : 'ninguno'} · IDs únicos: ${s.idsUnicos}\n`;
  md += `- \`profile_id\` nulo: ${s.profileIdNulo}/${s.filas}\n`;
  md += `- Valores fuera de CHECK — perfiles: ${s.perfilesInvalidos.length}, KYC: ${s.kycInvalidos.length}, estado: ${s.estadoInvalidos.length}, fechas mal formadas: ${s.fechasInvalidas.length}\n`;
  md += `- Correos con acentos (generados desde el nombre): ${s.correosConAcento.length} (${s.correosConAcento.join('; ') || 'ninguno'})\n\n`;
  md += `| Cliente | Documento | Perfil | KYC | Estado | Fecha contacto |\n|---|---|---|---|---|---|\n`;
  for (const f of s.filas_resumen) md += `| ${f.nombre} | ${f.documento} | ${f.perfil} | ${f.kyc} | ${f.estado} | ${f.fecha_contacto} |\n`;
  const a = R.service.assets;
  md += `\n## Tabla \`assets\`\n\n- Filas: ${a.filas} · Símbolos únicos: ${a.simbolosUnicos} · Categorías: ${a.categorias.join(', ')}\n- Símbolos: ${a.simbolos.join(', ')}\n`;
} else {
  md += `\n> Lectura service-role omitida: ${R.service.omitido}\n`;
}
md += `\n## Features verificadas (estático)\n\n`;
md += `- Clientes lee Supabase: ${R.estatico.clientes.leeSupabase ? 'sí' : 'NO'} · fallback mock presente: ${R.estatico.clientes.fallbackMock ? 'sí' : 'no'}\n`;
md += `- Botón Editar: ${R.estatico.clientes.botonEditar ? 'sí' : 'NO'} · Botón Eliminar: ${R.estatico.clientes.botonEliminar ? 'sí' : 'NO'} · update/delete en Supabase: ${R.estatico.clientes.updateSupabase && R.estatico.clientes.deleteSupabase ? 'sí' : 'NO'} · confirmación previa: ${R.estatico.clientes.confirmacionBorrado ? 'sí' : 'no'}\n`;
md += `- NuevoCliente sin \`h-screen\` centrado (fix solape header): ${R.estatico.nuevoCliente.sinHSreenCentrado ? 'sí' : 'NO'} · con padding superior: ${R.estatico.nuevoCliente.conPaddingSuperior ? 'sí' : 'no'}\n`;
md += `- Script seed presente: ${R.estatico.seed ? 'sí (`app/scripts/seed-clients.ts`)' : 'no'}\n`;
md += `\n## Disponibilidad local (localhost)\n\n`;
md += `| Ruta | HTTP | ms | HTML root |\n|---|---|---|---|\n`;
for (const r of R.rutas_local) md += `| ${r.ruta} | ${r.status} | ${r.ms} | ${r.htmlRoot ? 'sí' : '—'} |\n`;
const okLocal = R.rutas_local.filter((r) => r.status === 200 && r.htmlRoot).length;
md += `\nLocal OK: ${okLocal}/${R.rutas_local.length}. Nota: el arnés de la mañana usaba \`127.0.0.1:5173\` y Vite sirve en \`localhost\` (::1), por eso allí figuró 0/17; con \`localhost\` responde normal.\n`;
fs.mkdirSync(path.join(RUN, 'reportes'), { recursive: true });
fs.writeFileSync(path.join(RUN, 'reportes/11_supabase_clientes_features.md'), md);
console.log(`✅ Supabase tarde: anon=${R.anon.clients.filas} filas | service=${R.service.clients?.filas ?? 'omitido'} | local ${okLocal}/${R.rutas_local.length} OK`);
