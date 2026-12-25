/**
 * PRUEBA DE CARGA — 500 USUARIOS CONCURRENTES (T7.11, RNF-13)
 * Tec Data · Gestión Integral de Activos Financieros
 *
 * Objetivo: Verificar que la aplicación soporta 500 usuarios concurrentes
 * sin fallos significativos (requisito de escalabilidad RNF-13).
 *
 * Formato: Ejecutable con Node.js (ES modules, sin dependencias externas)
 *          También compatible con la estructura de k6 para futura migración.
 *
 * Ejecutar: node app/auditoria/load-test-500.js
 * Requisito: Servidor en http://localhost:5173 (o definir BASE_URL)
 */

import http from 'http';
import https from 'https';
import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIGURACIÓN — 500 usuarios concurrentes (RNF-13)
// ═══════════════════════════════════════════════════════════════════════════════

const VUS = 500;                    // 500 usuarios virtuales concurrentes
const DURACION_SEGUNDOS = 60;       // Duración de la prueba: 60 segundos
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const RUTAS_VALIDAS = ['/', '/mercado', '/clientes', '/carteras', '/alertas', '/reportes', '/auditoria', '/login'];

let totalPeticiones = 0;
let totalExitos = 0;
let totalFallos = 0;
const tiempos = [];
const estados = {};

// ═══════════════════════════════════════════════════════════════════════════════
// FUNCIÓN PRINCIPAL — Hacer una petición HTTP y medir tiempo
// ═══════════════════════════════════════════════════════════════════════════════

async function hacerPeticion(ruta) {
  const inicio = Date.now();
  return new Promise((resolve) => {
    const url = new URL(`${BASE_URL}${ruta}`);
    const modulo = url.protocol === 'https:' ? https : http;
    const req = modulo.request(url, {
      method: 'GET',
      timeout: 10000,
    }, (res) => {
      let datos = '';
      res.on('data', (c) => (datos += c));
      res.on('end', () => {
        const duracion = Date.now() - inicio;
        const status = res.statusCode;
        tiempos.push(duracion);
        estados[status] = (estados[status] || 0) + 1;
        totalPeticiones++;
        if (status === 200) totalExitos++;
        else totalFallos++;
        resolve({ status, duracion });
      });
    });
    req.on('error', (e) => {
      const duracion = Date.now() - inicio;
      tiempos.push(duracion);
      estados[0] = (estados[0] || 0) + 1;
      totalPeticiones++;
      totalFallos++;
      resolve({ status: 0, duracion, error: e.message });
    });
    req.setTimeout(10000, () => req.destroy(new Error('Timeout')));
    req.end();
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// EJECUCIÓN PRINCIPAL — Simular 500 usuarios concurrentes durante 60 segundos
// ═══════════════════════════════════════════════════════════════════════════════

async function ejecutarCarga() {
  console.log('═══════════════════════════════════════════════════════════════════════════════');
  console.log('PRUEBA DE CARGA k6 — 500 USUARIOS CONCURRENTES (T7.11, RNF-13)');
  console.log('═══════════════════════════════════════════════════════════════════════════════');
  console.log(`Usuarios concurrentes (VUs): ${VUS}`);
  console.log(`Duración: ${DURACION_SEGUNDOS}s`);
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Rutas: ${RUTAS_VALIDAS.join(', ')}`);
  console.log('═══════════════════════════════════════════════════════════════════════════════\n');

  const inicioGlobal = Date.now();
  const finGlobal = inicioGlobal + DURACION_SEGUNDOS * 1000;

  let rondas = 0;

  while (Date.now() < finGlobal) {
    rondas++;
    const lotes = [];
    for (let i = 0; i < VUS; i++) {
      const ruta = RUTAS_VALIDAS[Math.floor(Math.random() * RUTAS_VALIDAS.length)];
      lotes.push(hacerPeticion(ruta));
    }
    await Promise.all(lotes);

    // Pausa de 1 segundo entre rondas (simula sleep(1) de k6)
    if (Date.now() < finGlobal) {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  const duracionTotal = (Date.now() - inicioGlobal) / 1000;
  const tiemposValidos = tiempos.filter((t) => t > 0);
  const sorted = [...tiemposValidos].sort((a, b) => a - b);
  const min = sorted.length > 0 ? sorted[0] : 0;
  const max = sorted.length > 0 ? sorted[sorted.length - 1] : 0;
  const prom = sorted.length > 0 ? (sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(2) : 0;
  const p95 = sorted.length > 0 ? sorted[Math.ceil(0.95 * sorted.length) - 1] : 0;
  const throughput = (totalPeticiones / duracionTotal).toFixed(2);
  const tasaExito = ((totalExitos / totalPeticiones) * 100).toFixed(1);

  console.log('\n═══════════════════════════════════════════════════════════════════════════════');
  console.log('RESULTADOS DE LA PRUEBA DE CARGA — 500 USUARIOS CONCURRENTES');
  console.log('═══════════════════════════════════════════════════════════════════════════════');
  console.log(`Usuarios concurrentes:      ${VUS}`);
  console.log(`Duración total:             ${duracionTotal.toFixed(2)}s`);
  console.log(`Rondas ejecutadas:          ${rondas}`);
  console.log(`Total peticiones:           ${totalPeticiones}`);
  console.log(`Exitosos (HTTP 200):        ${totalExitos}`);
  console.log(`Fallos/errores:             ${totalFallos}`);
  console.log(`Tasa de éxito:              ${tasaExito}%`);
  console.log(`Throughput:                 ${throughput} req/s`);
  console.log(`Tiempo respuesta min:       ${min}ms`);
  console.log(`Tiempo respuesta max:       ${max}ms`);
  console.log(`Tiempo respuesta promedio:  ${prom}ms`);
  console.log(`Tiempo respuesta p95:       ${p95}ms`);
  console.log(`Distribución status:        ${JSON.stringify(estados)}`);

  const cumpleRNF13 = tasaExito >= 95 && p95 <= 2000;
  console.log(`\nRNF-13 (500 usuarios concurrentes): ${cumpleRNF13 ? '✅ CUMPLE' : '❌ NO CUMPLE'}`);
  console.log(`  - Tasa de éxito >= 95%: ${tasaExito >= 95 ? '✅' : '❌'} (${tasaExito}%)`);
  console.log(`  - p95 <= 2000ms:        ${p95 <= 2000 ? '✅' : '❌'} (${p95}ms)`);

  // Guardar reporte
  const reporte = {
    modulo: 'Load Test k6',
    fecha: new Date().toISOString(),
    requisito: 'RNF-13',
    sprint: 'S7',
    tarea: 'T7.11',
    baseURL: BASE_URL,
    vus: VUS,
    duracionSegundos: DURACION_SEGUNDOS,
    rondasEjecutadas: rondas,
    totalPeticiones,
    totalExitos,
    totalFallos,
    tasaExito: parseFloat(tasaExito),
    throughput: parseFloat(throughput),
    tiempoMin: min,
    tiempoMax: max,
    tiempoPromedio: parseFloat(prom),
    tiempoP95: p95,
    estados,
    cumpleRNF13,
  };

  const reportePath = new URL('./reportes/load-test-500.json', import.meta.url).pathname;
  fs.writeFileSync(reportePath, JSON.stringify(reporte, null, 2));
  console.log(`\nReporte guardado en: app/auditoria/reportes/load-test-500.json`);
  console.log(`Estado final: ${cumpleRNF13 ? '✅ APROBADO' : '❌ CON FALLOS'}`);
  process.exit(cumpleRNF13 ? 0 : 1);
}

ejecutarCarga().catch((e) => {
  console.error('Error ejecutando prueba de carga:', e);
  process.exit(1);
});
