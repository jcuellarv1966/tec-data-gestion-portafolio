import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';

const CLIENTES_MOCK = [
  { nombre: 'María Gabriela Rojas', documento: '12.345.678-A', perfil: 'Moderado', kyc: 'Verificado', estado: 'Activo', contacto: '18/12/2026' },
  { nombre: 'Carlos Mendoza', documento: '98.765.432-B', perfil: 'Conservador', kyc: 'Pendiente', estado: 'Activo', contacto: '17/12/2026' },
  { nombre: 'Lucía Fernández', documento: '45.123.789-C', perfil: 'Agresivo', kyc: 'Verificado', estado: 'Activo', contacto: '15/12/2026' },
  { nombre: 'Andrés Solís', documento: '23.456.789-D', perfil: 'Moderado', kyc: 'Rechazado', estado: 'Bloqueado', contacto: '14/12/2026' },
  { nombre: 'Elena Vargas', documento: '67.890.123-E', perfil: 'Conservador', kyc: 'Verificado', estado: 'Activo', contacto: '13/12/2026' },
];

interface ClienteRow {
  id: string;
  nombre: string;
  documento: string;
  perfil_riesgo: string;
  estado_kyc: string;
  estado_cuenta: string;
  fecha_contacto: string | null;
}

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Clientes() {
  const [clientesReales, setClientesReales] = useState<ClienteRow[]>([]);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    let activo = true;
    async function cargar() {
      const { data, error } = await supabase.from('clients').select('*');
      if (!error && data && activo) setClientesReales(data as ClienteRow[]);
    }
    cargar();
    return () => { activo = false; };
  }, []);

  const filas = useMemo(() => {
    const origen = clientesReales.length > 0
      ? clientesReales.map((c) => ({
          key: c.id,
          nombre: c.nombre,
          documento: c.documento,
          perfil: capitalizar(c.perfil_riesgo || ''),
          kyc: capitalizar(c.estado_kyc || ''),
          estado: capitalizar(c.estado_cuenta || ''),
          contacto: c.fecha_contacto ? new Date(c.fecha_contacto).toLocaleDateString('es-ES') : '—',
        }))
      : CLIENTES_MOCK.map((c, i) => ({ key: String(i), ...c }));

    const q = busqueda.toLowerCase().trim();
    return q ? origen.filter((c) => c.nombre.toLowerCase().includes(q) || c.documento.toLowerCase().includes(q)) : origen;
  }, [clientesReales, busqueda]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Clientes</h1>
          <p className="text-tec-muted text-sm">
            Localizar fichas, revisar KYC y perfil de riesgo {clientesReales.length > 0 ? '· Datos de Supabase' : '· Datos de referencia'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/clientes/nuevo" className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Nuevo cliente">
            Nuevo cliente
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="relative">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar clientes por nombre o documento…"
              className="w-full pl-10 bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              aria-label="Buscar clientes por nombre o documento"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-tec-muted text-xs" aria-hidden="true">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 017 7z" /></svg>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-slate-200">
              <tr>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted">Cliente</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Documento</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Perfil</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">KYC</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Último contacto</th>
              </tr>
            </thead>
            <tbody>
              {filas.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-tec-muted text-sm">No se encontraron clientes.</td></tr>
              ) : filas.map((c) => (
                <tr key={c.key} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 text-sm font-medium text-tec-text">{c.nombre}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{c.documento}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{c.perfil}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{c.kyc}</td>
                  <td className="py-3 text-sm text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${c.estado === 'Activo' ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'}`}>
                      {c.estado}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted">{c.contacto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
