import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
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
  correo: string;
  telefono: string | null;
  perfil_riesgo: string;
  estado_kyc: string;
  estado_cuenta: string;
  fecha_contacto: string | null;
}

const inputClases =
  'w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none';
const labelClases = 'text-xs font-semibold text-tec-muted uppercase tracking-wider';

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Clientes() {
  const location = useLocation();
  const [clientesReales, setClientesReales] = useState<ClienteRow[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [clienteEditando, setClienteEditando] = useState<ClienteRow | null>(null);
  const [formulario, setFormulario] = useState({
    nombre: '', documento: '', correo: '', telefono: '',
    perfil_riesgo: 'moderado', estado_kyc: 'pendiente', estado_cuenta: 'activo',
  });
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const cargarClientes = useCallback(async (sigue?: () => boolean) => {
    const { data, error } = await supabase.from('clients').select('*');
    if (!error && data && (!sigue || sigue())) setClientesReales(data as ClienteRow[]);
  }, []);

  useEffect(() => {
    let activo = true;
    cargarClientes(() => activo);
    return () => { activo = false; };
  }, [cargarClientes, location.pathname]);

  const abrirEdicion = (id: string | null) => {
    const real = clientesReales.find((c) => c.id === id);
    if (!real) return;
    setErrorAccion(null);
    setClienteEditando(real);
    setFormulario({
      nombre: real.nombre, documento: real.documento, correo: real.correo || '',
      telefono: real.telefono || '', perfil_riesgo: real.perfil_riesgo,
      estado_kyc: real.estado_kyc, estado_cuenta: real.estado_cuenta,
    });
  };

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteEditando) return;
    if (!formulario.nombre.trim() || !formulario.documento.trim() || !formulario.correo.trim()) {
      setErrorAccion('Complete los campos obligatorios: nombre, documento y correo.');
      return;
    }
    setGuardando(true);
    setErrorAccion(null);
    const { error } = await supabase.from('clients').update({
      nombre: formulario.nombre.trim(), documento: formulario.documento.trim(),
      correo: formulario.correo.trim(), telefono: formulario.telefono.trim() || null,
      perfil_riesgo: formulario.perfil_riesgo, estado_kyc: formulario.estado_kyc,
      estado_cuenta: formulario.estado_cuenta,
    }).eq('id', clienteEditando.id);
    setGuardando(false);
    if (error) {
      setErrorAccion(error.message || 'No se pudo guardar el cliente.');
      return;
    }
    setClienteEditando(null);
    await cargarClientes();
  };

  const eliminarCliente = async (id: string | null, nombre: string, documento: string) => {
    if (!id) return;
    if (!window.confirm(`¿Eliminar a ${nombre} (${documento})? Esta acción borrará su perfil, rol, cuenta de acceso y datos de cliente. Esta acción no se puede deshacer.`)) return;
    setEliminandoId(id);
    setErrorAccion(null);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(`${supabaseUrl}/functions/v1/eliminar-cliente-completo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ client_id: id }),
      });

      const resultado = await response.json();
      if (!resultado.success) {
        setErrorAccion(resultado.error || resultado.errores?.join(', ') || 'No se pudo eliminar el cliente.');
        setEliminandoId(null);
        return;
      }

      setEliminandoId(null);
      // Forzar recarga de la lista inmediatamente
      await cargarClientes();
      console.log('[Clientes] Cliente eliminado completamente y lista recargada:', id);
    } catch (err: any) {
      setErrorAccion(err.message || 'Error al eliminar el cliente.');
      setEliminandoId(null);
    }
  };

  const filas = useMemo(() => {
    const origen = clientesReales.length > 0
      ? clientesReales.map((c) => ({
          key: c.id,
          id: c.id as string | null,
          nombre: c.nombre,
          documento: c.documento,
          perfil: capitalizar(c.perfil_riesgo || ''),
          kyc: capitalizar(c.estado_kyc || ''),
          estado: capitalizar(c.estado_cuenta || ''),
          contacto: c.fecha_contacto ? new Date(c.fecha_contacto).toLocaleDateString('es-ES') : '—',
        }))
      : [];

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

        {errorAccion && (
          <div role="alert" className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
            {errorAccion}
          </div>
        )}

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
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filas.length === 0 ? (
                <tr><td colSpan={7} className="py-8 text-center text-tec-muted text-sm">No se encontraron clientes.</td></tr>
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
                  <td className="py-3 text-sm text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={!c.id}
                        onClick={() => abrirEdicion(c.id)}
                        aria-label={`Editar ${c.nombre}`}
                        title={c.id ? 'Editar cliente' : 'Inicia sesión para editar'}
                        className="p-2 rounded-lg text-tec-muted hover:text-tec-primary hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={!c.id || eliminandoId === c.id}
                        onClick={() => eliminarCliente(c.id, c.nombre, c.documento)}
                        aria-label={`Eliminar ${c.nombre}`}
                        title={c.id ? 'Eliminar cliente' : 'Inicia sesión para eliminar'}
                        className="p-2 rounded-lg text-tec-muted hover:text-tec-danger hover:bg-rose-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {clienteEditando && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Editar ${clienteEditando.nombre}`}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <h2 className="text-xl font-bold text-tec-text mb-6">Editar cliente</h2>
            {errorAccion && (
              <div role="alert" className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
                {errorAccion}
              </div>
            )}
            <form onSubmit={guardarEdicion} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="edit-nombre" className={labelClases}>Nombres y apellidos</label>
                  <input id="edit-nombre" type="text" required value={formulario.nombre} onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })} className={inputClases} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit-documento" className={labelClases}>Documento de identidad</label>
                  <input id="edit-documento" type="text" required value={formulario.documento} onChange={(e) => setFormulario({ ...formulario, documento: e.target.value })} className={inputClases} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit-correo" className={labelClases}>Correo electrónico</label>
                  <input id="edit-correo" type="email" required value={formulario.correo} onChange={(e) => setFormulario({ ...formulario, correo: e.target.value })} className={inputClases} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit-telefono" className={labelClases}>Teléfono</label>
                  <input id="edit-telefono" type="tel" value={formulario.telefono} onChange={(e) => setFormulario({ ...formulario, telefono: e.target.value })} className={inputClases} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit-perfil" className={labelClases}>Perfil de riesgo</label>
                  <select id="edit-perfil" value={formulario.perfil_riesgo} onChange={(e) => setFormulario({ ...formulario, perfil_riesgo: e.target.value })} className={inputClases}>
                    <option value="conservador">Conservador</option>
                    <option value="moderado">Moderado</option>
                    <option value="agresivo">Agresivo</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit-kyc" className={labelClases}>Estado KYC</label>
                  <select id="edit-kyc" value={formulario.estado_kyc} onChange={(e) => setFormulario({ ...formulario, estado_kyc: e.target.value })} className={inputClases}>
                    <option value="pendiente">Pendiente</option>
                    <option value="verificado">Verificado</option>
                    <option value="rechazado">Rechazado</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="edit-estado" className={labelClases}>Estado de cuenta</label>
                  <select id="edit-estado" value={formulario.estado_cuenta} onChange={(e) => setFormulario({ ...formulario, estado_cuenta: e.target.value })} className={inputClases}>
                    <option value="activo">Activo</option>
                    <option value="bloqueado">Bloqueado</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => { setClienteEditando(null); setErrorAccion(null); }} className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {guardando ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
