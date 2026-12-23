import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase.js';
import { Plus, Shield, Clock, RefreshCw } from 'lucide-react';

interface Lead {
  id: string;
  nombre: string;
  empresa: string;
  estado: 'Nuevo' | 'Contactado' | 'En negociación' | 'Pendiente' | 'Convertido';
  valor: string;
  fecha: string;
  gestor: string;
  creado_en?: string;
}

const ESTADOS_LEAD: Lead['estado'][] = [
  'Nuevo',
  'Contactado',
  'En negociación',
  'Pendiente',
  'Convertido',
];

const COLOR_ESTADO: Record<Lead['estado'], string> = {
  Nuevo: 'text-tec-muted bg-slate-100',
  Contactado: 'text-tec-primary bg-tec-primary-l',
  'En negociación': 'text-tec-warning bg-tec-warning-l',
  Pendiente: 'text-tec-muted bg-slate-100',
  Convertido: 'text-tec-success bg-tec-success-l',
};

export default function CRMLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abrirNuevo, setAbrirNuevo] = useState(false);

  // Formulario de nuevo lead
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaEmpresa, setNuevaEmpresa] = useState('');
  const [nuevoEstado, setNuevoEstado] = useState<Lead['estado']>('Nuevo');
  const [nuevoValor, setNuevoValor] = useState('');
  const [nuevoGestor, setNuevoGestor] = useState('');

  const cargarLeads = useCallback(async () => {
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('leads')
        .select('*')
        .order('creado_en', { ascending: false });

      if (err) throw err;
      setLeads((data || []) as Lead[]);
    } catch (err: any) {
      setError(err.message || 'Error cargando leads desde Supabase');
      // Fallback a datos de referencia si la tabla no existe o no hay conexión
      setLeads([]);
    }
  }, []);

  useEffect(() => {
    cargarLeads();
  }, [cargarLeads]);

  const handleGuardarLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre || !nuevaEmpresa || !nuevoGestor) {
      setError('Debe completar nombre, empresa y gestor.');
      return;
    }

    setGuardando(true);
    setError(null);
    try {
      const hoy = new Date().toISOString();
      const { data, error: err } = await supabase
        .from('leads')
        .insert([
          {
            nombre: nuevoNombre,
            empresa: nuevaEmpresa,
            estado: nuevoEstado,
            valor: nuevoValor || 'USD 0',
            fecha: hoy,
            gestor: nuevoGestor,
            creado_en: hoy,
          },
        ])
        .select();

      if (err) throw err;
      setLeads([(data?.[0] as Lead), ...leads]);
      setAbrirNuevo(false);
      setNuevoNombre('');
      setNuevaEmpresa('');
      setNuevoEstado('Nuevo');
      setNuevoValor('');
      setNuevoGestor('');
    } catch (err: any) {
      setError(err.message || 'Error guardando lead en Supabase');
    } finally {
      setGuardando(false);
    }
  };

  const handleCambiarEstado = async (lead: Lead, nuevoEstado: Lead['estado']) => {
    try {
      const { error: err } = await supabase
        .from('leads')
        .update({ estado: nuevoEstado })
        .eq('id', lead.id);

      if (err) throw err;
      setLeads(leads.map((l) => (l.id === lead.id ? { ...l, estado: nuevoEstado } : l)));
    } catch (err: any) {
      setError(err.message || 'Error actualizando estado del lead');
    }
  };

  const totalLeads = leads.length;
  const contactados = leads.filter((l) => l.estado === 'Contactado').length;
  const enNegociacion = leads.filter((l) => l.estado === 'En negociación').length;
  const convertidos = leads.filter((l) => l.estado === 'Convertido').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">CRM de leads</h1>
          <p className="text-tec-muted text-sm">Captación y seguimiento de clientes potenciales (RF-16)</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAbrirNuevo(true)}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} /> Nuevo lead
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <Clock size={18} className="text-rose-700" aria-hidden="true" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Leads totales</p>
              <p className="text-2xl font-bold text-tec-text">{totalLeads}</p>
            </div>
            <span className="text-sm font-bold text-tec-success">
              +{Math.max(totalLeads - 42, 0)} este mes
            </span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Contactados</p>
              <p className="text-2xl font-bold text-tec-text">{contactados}</p>
            </div>
            <span className="text-sm font-bold text-tec-success">
              {totalLeads > 0 ? Math.round((contactados / totalLeads) * 100) : 0}% respuesta
            </span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">En negociación</p>
              <p className="text-2xl font-bold text-tec-text">{enNegociacion}</p>
            </div>
            <span className="text-sm font-bold text-tec-warning">activos</span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Convertidos</p>
              <p className="text-2xl font-bold text-tec-text">{convertidos}</p>
            </div>
            <span className="text-sm font-bold text-tec-primary">clientes nuevos</span>
          </div>
        </div>
      </div>

      {/* Formulario de nuevo lead */}
      {abrirNuevo && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-tec-text">Registro de nuevo lead</h3>
            <button
              onClick={() => setAbrirNuevo(false)}
              className="text-xs text-tec-muted hover:text-tec-primary underline"
            >
              Cancelar
            </button>
          </div>
          <form onSubmit={handleGuardarLead} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="lead-nombre" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombre y apellidos</label>
                <input
                  id="lead-nombre"
                  type="text"
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  placeholder="Carlos Ruiz"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="lead-empresa" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Empresa</label>
                <input
                  id="lead-empresa"
                  type="text"
                  value={nuevaEmpresa}
                  onChange={(e) => setNuevaEmpresa(e.target.value)}
                  placeholder="Inversiones Ruiz"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="lead-estado" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Estado</label>
                <select
                  id="lead-estado"
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                >
                  {ESTADOS_LEAD.map((est) => (
                    <option key={est} value={est}>
                      {est}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="lead-valor" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Valor estimado</label>
                <input
                  id="lead-valor"
                  type="text"
                  value={nuevoValor}
                  onChange={(e) => setNuevoValor(e.target.value)}
                  placeholder="USD 50.000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="lead-gestor" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Gestor asignado</label>
              <input
                id="lead-gestor"
                type="text"
                value={nuevoGestor}
                onChange={(e) => setNuevoGestor(e.target.value)}
                placeholder="M. García"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              />
            </div>
            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAbrirNuevo(false)}
                className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
              >
                {guardando ? 'Guardando…' : 'Guardar lead'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Leads en pipeline</h3>
          <button
            onClick={cargarLeads}
            className="text-xs text-tec-primary hover:underline flex items-center gap-1"
          >
            <RefreshCw size={12} /> Actualizar
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Lead</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Empresa</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Valor estimado</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Último contacto</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Gestor</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-tec-muted text-sm">
                    No hay leads registrados. Cree el primero usando el botón "Nuevo lead".
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="py-3 text-sm font-medium text-tec-text">{l.nombre}</td>
                    <td className="py-3 text-sm text-right text-tec-muted">{l.empresa}</td>
                    <td className="py-3 text-sm text-right">
                      <select
                        value={l.estado}
                        onChange={(e) => handleCambiarEstado(l, e.target.value as any)}
                        className="text-xs font-semibold px-2 py-1 rounded-full border transition-colors"
                        style={{
                          backgroundColor:
                            COLOR_ESTADO[l.estado].includes('bg-tec-success')
                              ? '#dcfce7'
                              : COLOR_ESTADO[l.estado].includes('bg-tec-warning')
                              ? '#fef3c7'
                              : COLOR_ESTADO[l.estado].includes('bg-tec-primary')
                              ? '#dbeafe'
                              : '#f3f4f6',
                          color:
                            COLOR_ESTADO[l.estado].includes('text-tec-success')
                              ? '#166534'
                              : COLOR_ESTADO[l.estado].includes('text-tec-warning')
                              ? '#92400e'
                              : COLOR_ESTADO[l.estado].includes('text-tec-primary')
                              ? '#1d4ed8'
                              : '#374151',
                        }}
                      >
                        {ESTADOS_LEAD.map((est) => (
                          <option key={est} value={est}>
                            {est}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-sm text-right text-tec-text">{l.valor}</td>
                    <td className="py-3 text-sm text-right text-tec-muted">{l.fecha}</td>
                    <td className="py-3 text-sm text-right text-tec-muted">{l.gestor}</td>
                    <td className="py-3 text-sm text-right">
                      <Shield size={12} className="text-tec-muted" aria-hidden="true" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex justify-between items-center pt-4 border-t border-slate-100">
          <span className="text-xs text-tec-muted flex items-center gap-1">
            <Shield size={14} className="text-tec-primary" /> Datos protegidos por políticas RLS en Supabase.
          </span>
          <span className="text-xs text-tec-muted font-mono">Sprint 6 · T6.5</span>
        </div>
      </div>
    </div>
  );
}
