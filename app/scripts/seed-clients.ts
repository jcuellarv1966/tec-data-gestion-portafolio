import { createClient } from '@supabase/supabase-js';

/**
 * Script para cargar los clientes hardcodeados (mock) de Clientes.tsx
 * a la tabla `clients` de Supabase.
 *
 * Requisitos:
 *  - Variables de entorno: VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
 *    (o SUPABASE_SERVICE_ROLE_KEY si se quiere omitir RLS).
 *
 * Ejecución (desde la carpeta app/):
 *   npx tsx scripts/seed-clients.ts
 *
 * Si no tienes tsx instalado:
 *   npm install -D tsx   (dentro de app/)
 */

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Faltan variables de entorno: define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (o SUPABASE_SERVICE_ROLE_KEY).'
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

type MockCliente = {
  nombre: string;
  documento: string;
  perfil: string;
  kyc: string;
  estado: string;
  contacto: string; // DD/MM/YYYY
};

const CLIENTES_MOCK: MockCliente[] = [
  {
    nombre: 'María Gabriela Rojas',
    documento: '12.345.678-A',
    perfil: 'Moderado',
    kyc: 'Verificado',
    estado: 'Activo',
    contacto: '18/12/2026',
  },
  {
    nombre: 'Carlos Mendoza',
    documento: '98.765.432-B',
    perfil: 'Conservador',
    kyc: 'Pendiente',
    estado: 'Activo',
    contacto: '17/12/2026',
  },
  {
    nombre: 'Lucía Fernández',
    documento: '45.123.789-C',
    perfil: 'Agresivo',
    kyc: 'Verificado',
    estado: 'Activo',
    contacto: '15/12/2026',
  },
  {
    nombre: 'Andrés Solís',
    documento: '23.456.789-D',
    perfil: 'Moderado',
    kyc: 'Rechazado',
    estado: 'Bloqueado',
    contacto: '14/12/2026',
  },
  {
    nombre: 'Elena Vargas',
    documento: '67.890.123-E',
    perfil: 'Conservador',
    kyc: 'Verificado',
    estado: 'Activo',
    contacto: '13/12/2026',
  },
];

const normalizarPerfil = (p: string) => p.toLowerCase().trim();

const normalizarKyc = (k: string) => {
  const mapa: Record<string, string> = {
    verificado: 'verificado',
    pendiente: 'pendiente',
    rechazado: 'rechazado',
  };
  return mapa[k.toLowerCase().trim()] ?? 'pendiente';
};

const normalizarEstado = (e: string) => {
  const mapa: Record<string, string> = {
    activo: 'activo',
    bloqueado: 'bloqueado',
  };
  return mapa[e.toLowerCase().trim()] ?? 'activo';
};

const formatearFecha = (ddmmyyyy: string) => {
  const [d, m, a] = ddmmyyyy.split('/');
  return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
};

const generarCorreo = (nombre: string) =>
  `${nombre.toLowerCase().replace(/\s+/g, '.')}@tecdata.com`;

async function main() {
  const registros = CLIENTES_MOCK.map((c) => ({
    nombre: c.nombre,
    documento: c.documento,
    correo: generarCorreo(c.nombre),
    telefono: null,
    perfil_riesgo: normalizarPerfil(c.perfil),
    estado_kyc: normalizarKyc(c.kyc),
    estado_cuenta: normalizarEstado(c.estado),
    fecha_contacto: formatearFecha(c.contacto),
  }));

  // Upsert por documento (UNIQUE): idempotente, vuelve a ejecutar sin duplicar.
  const { data, error } = await supabase
    .from('clients')
    .upsert(registros, { onConflict: 'documento' });

  if (error) {
    console.error('❌ Error al insertar clientes:', error.message);
    process.exit(1);
  }

  console.log(`✅ Se procesaron ${registros.length} clientes en Supabase.\n`);
  for (const r of registros) {
    console.log(
      ` - ${r.nombre} (${r.documento}) → ${r.perfil_riesgo} / ${r.estado_kyc} / ${r.estado_cuenta}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
