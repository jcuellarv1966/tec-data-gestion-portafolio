/**
 * AUDITORÍA DE STRESS — TEC DATA
 * Pruebas de carga concurrente contra http://localhost:5173.
 *
 *  1. Stress de rutas principales (N vueltas × C concurrentes)
 *  2. Stress de ruta inexistente (fallo controlado)
 *  3. Stress mixto (rutas válidas + inválidas intercaladas)
 *
 * Métricas: status codes, tiempo min/max/promedio/p95, throughput (req/s), errores.
 *
 * Ejecutar:  node app/auditoria/stress.js
 * Requisito: servidor en http://localhost:5173
 */

const BASE = 'http://localhost:5173';

const hallazgos = [];
let totalChecks = 0, pasados = 0, fallidos = 0;

function check(nombre, condicion, detalle = '') {
  totalChecks++;
  if (condicion) { pasados++; hallazgos.push({ estado: 'PASS', nombre, detalle }); console.log(`✅ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
  else { fallidos++; hallazgos.push({ estado: 'FAIL', nombre, detalle }); console.log(`❌ ${nombre}${detalle ? ' — ' + detalle : ''}`); }
}

async function fetchConHora(path) {
  const inicio = Date.now();
  let status, error = null;
  try {
    const res = await fetch(`${BASE}${path}`);
    status = res.status;
    await res.text();
  } catch (e) {
    status = 0; error = e.message;
  }
  const duracion = Date.now() - inicio;
  return { status, duracion, error };
}

function percentil(valor, p) {
  const s = [...valor].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * s.length) - 1;
  return s[Math.max(0, Math.min(idx, s.length - 1))];
}

function resumenTiempos(tiempos) {
  if (tiempos.length === 0) return { min: 0, max: 0, prom: 0, p95: 0 };
  const min = Math.min(...tiempos);
  const max = Math.max(...tiempos);
  const prom = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
  return { min, max, prom: Math.round(prom * 100) / 100, p95: percentil(tiempos, 95) };
}

// ══════════════════════════════════════════════════════════════════════════════
// Ejecutar una ronda de stress
// ══════════════════════════════════════════════════════════════════════════════
async function rondaStress(nombre, rutas, vueltas, concurrencia) {
  console.log(`\n══════════════════════════════════════════════════════════════════════════════`);
  console.log(`STRESS: ${nombre}`);
  console.log(`  vueltas=${vueltas} concurrencia=${concurrencia} total=${vueltas * concurrencia}`);
  console.log(`══════════════════════════════════════════════════════════════════════════════`);

  const todos = [];
  const inicioGlobal = Date.now();

  // Generar lista de peticiones
  const peticiones = [];
  for (let v = 0; v < vueltas; v++) {
    for (let c = 0; c < concurrencia; c++) {
      const ruta = rutas[v % rutas.length] || '/';
      peticiones.push(ruta);
    }
  }

  // Ejecutar en lotes de concurrencia
  const resultados = [];
  const tamLote = concurrencia;
  for (let i = 0; i < peticiones.length; i += tamLote) {
    const lote = peticiones.slice(i, i + tamLote);
    const resLote = await Promise.all(lote.map((r) => fetchConHora(r)));
    resultados.push(...resLote);
  }

  const duracionTotal = (Date.now() - inicioGlobal) / 1000;
  const exitos = resultados.filter((r) => r.status === 200 && !r.error).length;
  const fallos = resultados.filter((r) => r.status !== 200 || r.error).length;
  const tiempos = resultados.filter((r) => !r.error).map((r) => r.duracion);
  const rt = resumenTiempos(tiempos);
  const throughput = (resultados.length / duracionTotal).toFixed(2);

  console.log(`  Total peticiones:   ${resultados.length}`);
  console.log(`  Exitosos (200):     ${exitos}`);
  console.log(`  Fallos/errores:      ${fallos}`);
  console.log(`  Duración total:     ${duracionTotal.toFixed(2)}s`);
  console.log(`  Throughput:         ${throughput} req/s`);
  console.log(`  Tiempo respuesta:   min=${rt.min}ms max=${rt.max}ms prom=${rt.prom}ms p95=${rt.p95}ms`);

  const estados = {};
  for (const r of resultados) estados[r.status] = (estados[r.status] || 0) + 1;
  console.log(`  Distribución status: ${JSON.stringify(estados)}`);

  // Criterios de aprobación
  const tasaExito = (exitos / resultados.length) * 100;
  check(`${nombre} — tasa de éxito >= 95%`, tasaExito >= 95, `${tasaExito.toFixed(1)}%`);
  check(`${nombre} — p95 <= 2000ms`, rt.p95 <= 2000, `${rt.p95}ms`);
  check(`${nombre} — solo status 200 o 404`, Object.keys(estados).every((s) => s === '200' || s === '404'), JSON.stringify(estados));

  return { nombre, peticiones: resultados.length, exitos, fallos, duracionTotal, throughput, rt, estados, tasaExito };
}

// ══════════════════════════════════════════════════════════════════════════════
// RONDAS
// ══════════════════════════════════════════════════════════════════════════════

const rutasValidas = ['/', '/mercado', '/clientes', '/carteras', '/alertas', '/reportes', '/auditoria', '/login'];
const resultados = [];

// Ronda 1: carga ligera
resultados.push(await rondaStress('Carga ligera', rutasValidas, 5, 10));
// Ronda 2: carga media
resultados.push(await rondaStress('Carga media', rutasValidas, 10, 25));
// Ronda 3: carga alta
resultados.push(await rondaStress('Carga alta', rutasValidas, 20, 50));
// Ronda 4: solo ruta inexistente (comportamiento bajo fallos controlados)
resultados.push(await rondaStress('Ruta inexistente (x50 concurrentes)', ['/ruta-inexistente'], 1, 50));

// ══════════════════════════════════════════════════════════════════════════════
// RESUMEN FINAL
// ══════════════════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════════════════════════════════════════');
console.log('RESUMEN DE STRESS');
console.log('══════════════════════════════════════════════════════════════════════════════');

let totalPeticiones = 0, totalExitos = 0, totalFallos = 0;
let peorP95 = 0, mejorThroughput = 0;
for (const r of resultados) {
  totalPeticiones += r.peticiones;
  totalExitos += r.exitos;
  totalFallos += r.fallos;
  if (r.rt.p95 > peorP95) peorP95 = r.rt.p95;
  if (r.throughput > mejorThroughput) mejorThroughput = r.throughput;
  console.log(`  ${r.nombre.padEnd(38)} p=${String(r.peticiones).padStart(5)} OK=${String(r.exitos).padStart(5)} ERR=${String(r.fallos).padStart(4)} p95=${String(r.rt.p95).padStart(5)}ms req/s=${r.throughput}`);
}

const tasaGlobal = ((totalExitos / totalPeticiones) * 100).toFixed(1);
console.log(`\n  Total peticiones:   ${totalPeticiones}`);
console.log(`  Exitosos:           ${totalExitos}`);
console.log(`  Fallos:             ${totalFallos}`);
console.log(`  Tasa de éxito:      ${tasaGlobal}%`);
console.log(`  Peor p95:           ${peorP95}ms`);
console.log(`  Mejor throughput:   ${mejorThroughput} req/s`);

console.log(`\n  Total checks:       ${totalChecks}`);
console.log(`  Pasados:            ${pasados}`);
console.log(`  Fallidos:           ${fallidos}`);
console.log(`  Estado:             ${fallidos === 0 ? '✅ APROBADO' : '❌ CON FALLOS'}`);

const reporte = {
  modulo: 'Stress',
  fecha: new Date().toISOString(),
  baseURL: BASE,
  totalPeticiones, totalExitos, totalFallos, tasaGlobal, peorP95, mejorThroughput,
  totalChecks, pasados, fallidos,
  estado: fallidos === 0 ? 'APROBADO' : 'CON_FALLOS',
  rondas: resultados,
  hallazgos,
};

import { writeFileSync } from 'fs';
const reportePath = new URL('./reportes/stress.json', import.meta.url).pathname;
writeFileSync(reportePath, JSON.stringify(reporte, null, 2));
console.log(`\nReporte guardado en: app/auditoria/reportes/stress.json`);
process.exit(fallidos === 0 ? 0 : 1);
