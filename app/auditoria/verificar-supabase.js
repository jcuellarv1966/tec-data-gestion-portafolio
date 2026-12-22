/**
 * VERIFICACIÓN DE CONEXIÓN A SUPABASE REAL — TEC DATA
 *
 * Lee las credenciales de app/.env, crea el cliente de Supabase y ejecuta
 * una consulta ligera para confirmar que la conexión al backend funciona.
 *
 * Ejecutar:  node app/auditoria/verificar-supabase.js
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

// ── Leer variables de app/.env ──────────────────────────────────────────────
const envPath = new URL('../.env', import.meta.url).pathname;
let supabaseUrl = '';
let supabaseAnonKey = '';

try {
  const envText = readFileSync(envPath, 'utf-8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const [key, ...valParts] = trimmed.split('=');
    const value = valParts.join('=').trim();
    if (key === 'VITE_SUPABASE_URL') supabaseUrl = value;
    if (key === 'VITE_SUPABASE_ANON_KEY') supabaseAnonKey = value;
  }
} catch (e) {
  console.error(`❌ No se pudo leer ${envPath}: ${e.message}`);
  process.exit(1);
}

const hallazgos = [];
let total = 0, pasados = 0, fallidos = 0;

function check(nombre, condicion, detalle = '') {
  total++;
  if (condicion) { pasados++; hallazgos.push({ estado: 'PASS', nombre, detalle }); console.log(`✅ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
  else { fallidos++; hallazgos.push({ estado: 'FAIL', nombre, detalle }); console.log(`❌ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
}

// ── 1. Credenciales presentes ───────────────────────────────────────────────
check('VITE_SUPABASE_URL está definida', !!supabaseUrl, supabaseUrl ? '(oculta por seguridad)' : 'FALTA');
check('VITE_SUPABASE_ANON_KEY está definida', !!supabaseAnonKey, supabaseAnonKey ? '(oculta por seguridad)' : 'FALTA');

if (!supabaseUrl || !supabaseAnonKey) {
  console.log('\n❌ No se pueden continuar las pruebas sin credenciales de Supabase.');
  process.exit(1);
}

// ── 2. Crear cliente de Supabase ────────────────────────────────────────────
let supabase;
try {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  check('Cliente de Supabase se inicializa', true, 'creado sin errores');
} catch (e) {
  check('Cliente de Supabase se inicializa', false, e.message);
  process.exit(1);
}

// ── 3. Prueba de conectividad real (consulta ligera) ────────────────────────
// Probamos con una tabla común. Si no existe, el error de Supabase confirma
// que llegó al servidor (conectividad OK). Si hay error de red, no llegó.
try {
  const { data, error } = await supabase.from('portfolios').select('*').limit(1);
  if (error) {
    // Si el error es de Supabase (p. ej. tabla no existe, 404/405), la conexión
    // llegó al servidor. Verificamos que sea un error de Supabase y no de red.
    const mensaje = error.message || String(error);
    const llegoASupabase = mensaje.includes('relation') || mensaje.includes('schema') || mensaje.includes('permission') || mensaje.includes('row-level') || mensaje.includes('JWT') || mensaje.includes('api') || mensaje.includes('404') || mensaje.includes('405');
    check('Conectividad con Supabase (llegó al servidor)', llegoASupabase,
      llegoASupabase ? `respuesta de Supabase: ${mensaje.slice(0, 120)}` : `error inesperado: ${mensaje.slice(0, 120)}`);
    if (!llegoASupabase) {
      check('No hay error de red Supabase', false, mensaje.slice(0, 200));
    }
  } else {
    check('Consulta a Supabase portfolios → OK', true, `datos recibidos: ${data ? data.length : 0} filas`);
  }
} catch (e) {
  check('Conectividad con Supabase', false, `excepción: ${e.message}`);
}

// ── 4. Prueba de tabla alternativa (profiles) ───────────────────────────────
try {
  const { error } = await supabase.from('profiles').select('*').limit(1);
  if (error) {
    const mensaje = error.message || String(error);
    const llegoASupabase = mensaje.includes('relation') || mensaje.includes('schema') || mensaje.includes('permission') || mensaje.includes('row-level') || mensaje.includes('JWT') || mensaje.includes('api') || mensaje.includes('404') || mensaje.includes('405');
    check('Conectividad con Supabase (tabla profiles)', llegoASupabase,
      llegoASupabase ? `respuesta de Supabase: ${mensaje.slice(0, 120)}` : `error: ${mensaje.slice(0, 120)}`);
  } else {
    check('Consulta a Supabase profiles → OK', true);
  }
} catch (e) {
  check('Conectividad con Supabase (profiles)', false, `excepción: ${e.message}`);
}

// ── RESUMEN ─────────────────────────────────────────────────────────────────
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('RESUMEN — CONEXIÓN A SUPABASE REAL');
console.log('══════════════════════════════════════════════════════════════════════════════');
console.log(`Total de checks:   ${total}`);
console.log(`Pasados:           ${pasados}`);
console.log(`Fallidos:          ${fallidos}`);
console.log(`Estado:            ${fallidos === 0 ? '✅ APROBADO' : '❌ CON FALLOS'}`);

const reporte = {
  modulo: 'Conexión Supabase Real',
  fecha: new Date().toISOString(),
  urlConfigurada: supabaseUrl ? supabaseUrl.replace(/https:\/\/([^.]+)\./, 'https://***REDACTED.***') : 'NO_CONFIGURADA',
  anonKeyConfigurada: !!supabaseAnonKey,
  total, pasados, fallidos,
  estado: fallidos === 0 ? 'APROBADO' : 'CON_FALLOS',
  hallazgos,
};

import { writeFileSync } from 'fs';
const reportePath = new URL('./reportes/supabase-conexion.json', import.meta.url).pathname;
writeFileSync(reportePath, JSON.stringify(reporte, null, 2));
console.log(`\nReporte guardado en: app/auditoria/reportes/supabase-conexion.json`);
process.exit(fallidos === 0 ? 0 : 1);
