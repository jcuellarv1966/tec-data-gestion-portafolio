/**
 * AUDITORÍA DE CONSISTENCIA DE DATOS — TEC DATA
 * Valida los datos de muestra (mockData) contra sus esquemas TypeScript,
 * verifica integridad referencial, duplicados, rangos y tipos.
 *
 * Ejecutar:  node app/auditoria/consistencia-datos.js
 */

import { z } from 'zod';
import {
  ACTIVOS,
  CARTERAS,
  POSICIONES,
  MOVIMIENTOS,
  ALERTAS,
  REPORTES,
  CLIENTES,
  AUDITORIA,
  INTEGRACIONES,
  LEADS,
} from '../src/data/mockData.js';

// ============================================================================
// Esquemas Zod (coherentes con mockData.d.ts)
// ============================================================================
const ActivoSchema = z.object({
  simbolo: z.string().min(1),
  nombre: z.string().min(1),
  precio: z.string().min(1),
  cambio: z.string().min(1),
  up: z.boolean(),
  proveedor: z.string().optional(),
  estado: z.string().optional(),
  rangoDia: z.object({ min: z.string(), max: z.string() }).optional(),
});

const CarteraSchema = z.object({
  id: z.number().optional(),
  nombre: z.string().min(1),
  valor: z.string().min(1),
  rentabilidad: z.string().min(1),
  objetivo: z.string().optional(),
  objetivoPct: z.number().optional(),
  objetivoTexto: z.string().optional(),
});

const PosicionSchema = z.object({
  activo: z.string().min(1),
  cantidad: z.string().min(1),
  precioMedio: z.string().min(1),
  precioUltimo: z.string().min(1),
  valor: z.string().min(1),
  pnl: z.string().min(1),
  up: z.boolean(),
});

const MovimientoSchema = z.object({
  fecha: z.string().min(1),
  activo: z.string().min(1),
  tipo: z.enum(['Compra', 'Venta']),
  cantidad: z.string().min(1),
  precio: z.string().min(1),
  valor: z.string().min(1),
  estado: z.string().min(1),
  color: z.string().min(1),
});

const AlertaSchema = z.object({
  simbolo: z.string().min(1),
  condicion: z.string().min(1),
  umbral: z.string().min(1),
  estado: z.string().min(1),
  notificacion: z.string().min(1),
  disparo: z.string().min(1),
  color: z.string().min(1),
});

const ClienteSchema = z.object({
  nombre: z.string().min(1),
  correo: z.string().email().optional(),
  documento: z.string().optional(),
  perfil: z.string().optional(),
  kyc: z.string().optional(),
  estado: z.string().min(1),
  contacto: z.string().optional(),
});

const IntegracionSchema = z.object({
  nombre: z.string().min(1),
  tipo: z.string().min(1),
  estado: z.string().min(1),
  última: z.string().optional(),
  color: z.string().min(1),
});

const LeadSchema = z.object({
  nombre: z.string().min(1),
  empresa: z.string().min(1),
  estado: z.string().min(1),
  valor: z.string().min(1),
  fecha: z.string().min(1),
  gestor: z.string().min(1),
});

// ============================================================================
// Utilidades de reporte
// ============================================================================
const hallazgos = [];
let totalChecks = 0;
let checksPasados = 0;
let checksFallidos = 0;

function check(nombre, condicion, detalle = '') {
  totalChecks++;
  if (condicion) {
    checksPasados++;
    hallazgos.push({ estado: 'PASS', nombre, detalle });
  } else {
    checksFallidos++;
    hallazgos.push({ estado: 'FAIL', nombre, detalle });
  }
}

function validarEsquema(nombreColeccion, datos, schema) {
  const errores = [];
  datos.forEach((item, i) => {
    const resultado = schema.safeParse(item);
    if (!resultado.success) {
      errores.push({
        indice: i,
        item,
        errores: resultado.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
      });
    }
  });
  return errores;
}

// ============================================================================
// 1. VALIDACIÓN DE ESQUEMAS (tipos y obligatoriedad)
// ============================================================================
console.log('═══════════════════════════════════════════════════════════════════════════════');
console.log('1. VALIDACIÓN DE ESQUEMAS (tipos y campos obligatorios)');
console.log('═══════════════════════════════════════════════════════════════════════════════');

const esquemas = [
  ['ACTIVOS', ACTIVOS, ActivoSchema],
  ['CARTERAS', CARTERAS, CarteraSchema],
  ['POSICIONES', POSICIONES, PosicionSchema],
  ['MOVIMIENTOS', MOVIMIENTOS, MovimientoSchema],
  ['ALERTAS', ALERTAS, AlertaSchema],
  ['CLIENTES', CLIENTES, ClienteSchema],
  ['INTEGRACIONES', INTEGRACIONES, IntegracionSchema],
  ['LEADS', LEADS, LeadSchema],
];

for (const [nombre, datos, schema] of esquemas) {
  const errores = validarEsquema(nombre, datos, schema);
  check(`Esquema ${nombre} (${datos.length} registros)`, errores.length === 0, JSON.stringify(errores, null, 2));
}

// ============================================================================
// 2. INTEGRIDAD REFERENCIAL
// ============================================================================
console.log('\n═══════════════════════════════════════════════════════════════════════════════');
console.log('2. INTEGRIDAD REFERENCIAL');
console.log('═══════════════════════════════════════════════════════════════════════════════');

const simbolosActivos = new Set(ACTIVOS.map((a) => a.simbolo));

// POSICIONES.activo debe existir en ACTIVOS
const posSinActivo = POSICIONES.filter((p) => !simbolosActivos.has(p.activo));
check(
  'Todas las POSICIONes reference un ACTIVO existente',
  posSinActivo.length === 0,
  posSinActivo.length > 0 ? JSON.stringify(posSinActivo) : 'OK'
);

// MOVIMIENTOS.activo debe existir en ACTIVOS
const movSinActivo = MOVIMIENTOS.filter((m) => !simbolosActivos.has(m.activo));
check(
  'Todos los MOVIMIENTOS reference un ACTIVO existente',
  movSinActivo.length === 0,
  movSinActivo.length > 0 ? JSON.stringify(movSinActivo) : 'OK'
);

// ALERTAS.simbolo debe existir en ACTIVOS
const alertSinActivo = ALERTAS.filter((a) => !simbolosActivos.has(a.simbolo));
check(
  'Todas las ALERTAS reference un ACTIVO existente',
  alertSinActivo.length === 0,
  alertSinActivo.length > 0 ? JSON.stringify(alertSinActivo) : 'OK'
);

// CARTERAS: nombres únicos
const nombresCarteras = CARTERAS.map((c) => c.nombre);
const carterasDuplicadas = nombresCarteras.filter((n, i) => nombresCarteras.indexOf(n) !== i);
check(
  'Nombres de CARTERAS son únicos',
  carterasDuplicadas.length === 0,
  carterasDuplicadas.length > 0 ? JSON.stringify(carterasDuplicadas) : 'OK'
);

// ============================================================================
// 3. RANGOS Y VALORES
// ============================================================================
console.log('\n═══════════════════════════════════════════════════════════════════════════════');
console.log('3. RANGOS Y VALORES (precios positivos, cambios válidos)');
console.log('═══════════════════════════════════════════════════════════════════════════════');

function precioANumero(p) {
  return parseFloat(String(p).replace(/[^0-9.,-]/g, '').replace('.', '').replace(',', '.'));
}

const activosPrecioInvalido = ACTIVOS.filter((a) => isNaN(precioANumero(a.precio)) || precioANumero(a.precio) <= 0);
check(
  'Todos los ACTIVOS tienen precio numérico > 0',
  activosPrecioInvalido.length === 0,
  activosPrecioInvalido.length > 0 ? JSON.stringify(activosPrecioInvalido) : 'OK'
);

const posicionesValorInvalido = POSICIONES.filter((p) => isNaN(precioANumero(p.valor)) || precioANumero(p.valor) < 0);
check(
  'Todas las POSICIONes tienen valor numérico >= 0',
  posicionesValorInvalido.length === 0,
  posicionesValorInvalido.length > 0 ? JSON.stringify(posicionesValorInvalido) : 'OK'
);

// PnL debe ser coherente: (precioUltimo - precioMedio) * cantidad tiene signo acorde con up
const posicionesPnlIncoherente = POSICIONES.filter((p) => {
  const cant = precioANumero(p.cantidad);
  const medio = precioANumero(p.precioMedio);
  const ultimo = precioANumero(p.precioUltimo);
  const pnlNum = precioANumero(p.pnl);
  const esperado = (ultimo - medio) * cant;
  return Math.abs(pnlNum - esperado) > 1 && Math.sign(pnlNum) !== Math.sign(esperado);
});
check(
  'PnL de POSICIONes es coherente con (último - medio) * cantidad',
  posicionesPnlIncoherente.length === 0,
  posicionesPnlIncoherente.length > 0 ? JSON.stringify(posicionesPnlIncoherente) : 'OK'
);

// Movimiento tipo debe ser Compra o Venta (ya validado por Zod, pero reafirmamos)
const movTipoInvalido = MOVIMIENTOS.filter((m) => m.tipo !== 'Compra' && m.tipo !== 'Venta');
check(
  'Tipo de MOVIMIENTO es Compra o Venta',
  movTipoInvalido.length === 0,
  movTipoInvalido.length > 0 ? JSON.stringify(movTipoInvalido) : 'OK'
);

// ============================================================================
// 4. DUPLICADOS
// ============================================================================
console.log('\n═══════════════════════════════════════════════════════════════════════════════');
console.log('4. DUPLICADOS');
console.log('═══════════════════════════════════════════════════════════════════════════════');

const simbolosDuplicados = ACTIVOS.map((a) => a.simbolo).filter((s, i, arr) => arr.indexOf(s) !== i);
check(
  'Símbolos de ACTIVOS no duplicados',
  simbolosDuplicados.length === 0,
  simbolosDuplicados.length > 0 ? JSON.stringify(simbolosDuplicados) : 'OK'
);

const correosClientes = CLIENTES.map((c) => c.correo).filter(Boolean);
const correosDuplicados = correosClientes.filter((c, i, arr) => arr.indexOf(c) !== i);
check(
  'Correos de CLIENTES no duplicados',
  correosDuplicados.length === 0,
  correosDuplicados.length > 0 ? JSON.stringify(correosDuplicados) : 'OK'
);

// ============================================================================
// RESUMEN
// ============================================================================
console.log('\n═══════════════════════════════════════════════════════════════════════════════');
console.log('RESUMEN DE CONSISTENCIA DE DATOS');
console.log('═══════════════════════════════════════════════════════════════════════════════');
console.log(`Total de checks:   ${totalChecks}`);
console.log(`Pasados:           ${checksPasados}`);
console.log(`Fallidos:          ${checksFallidos}`);
console.log(`Estado:            ${checksFallidos === 0 ? '✅ APROBADO' : '❌ CON FALLOS'}`);

// Guardar reporte JSON
const reporte = {
  modulo: 'Consistencia de Datos',
  fecha: new Date().toISOString(),
  totalChecks,
  checksPasados,
  checksFallidos,
  estado: checksFallidos === 0 ? 'APROBADO' : 'CON_FALLOS',
  hallazgos,
};

import { writeFileSync } from 'fs';
const reportePath = new URL('./reportes/consistencia-datos.json', import.meta.url).pathname;
writeFileSync(reportePath, JSON.stringify(reporte, null, 2));

console.log('\nReporte guardado en: app/auditoria/reportes/consistencia-datos.json');
process.exit(checksFallidos === 0 ? 0 : 1);
