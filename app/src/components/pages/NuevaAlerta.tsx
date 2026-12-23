import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ACTIVOS } from '../../data/mockData.js';
import { ArrowLeft, Bell, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';

export default function NuevaAlerta() {
  const navigate = useNavigate();

  const [simbolo, setSimbolo] = useState(ACTIVOS[0].simbolo);
  const [condicion, setCondicion] = useState('Precio mayor a');
  const [umbral, setUmbral] = useState('');
  const [canal, setCanal] = useState('Correo + in-app');
  const [frecuencia, setFrecuencia] = useState('Cada 15 min');
  const [vigenteDesde, setVigenteDesde] = useState(new Date().toISOString().split('T')[0]);
  const [vigenteHasta, setVigenteHasta] = useState(new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!umbral) {
      setErrorMsg('Debe especificar un valor para el umbral.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const mapaCondiciones: Record<string, string> = {
      'Precio mayor a': 'precio >',
      'Precio menor a': 'precio <',
      'Variación 24h > +%': 'variacion_24h >',
      'Volatilidad > %': 'volatilidad >',
    };
    const mapaCanales: Record<string, string> = {
      'Correo + in-app': 'correo+in-app',
      'Correo': 'correo',
      'In-app': 'in-app',
    };

    try {
      const { data: userData, error: authError } = await supabase.auth.getUser();
      if (authError || !userData.user) {
        setErrorMsg('Debe iniciar sesión para crear una regla de alerta.');
        return;
      }

      const { error } = await supabase.from('alerts').insert([
        {
          profile_id: userData.user.id,
          simbolo,
          condicion: mapaCondiciones[condicion] || 'precio >',
          umbral: parseFloat(umbral.replace(',', '.')) || 0,
          notificacion: mapaCanales[canal] || 'in-app',
          estado: 'activa',
        }
      ]);

      if (error) {
        setErrorMsg(`No se pudo crear la regla en Supabase: ${error.message}`);
        return;
      }

      setMensajeExito(true);
      setTimeout(() => {
        navigate('/alertas');
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al crear la regla de alerta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/alertas" className="text-tec-muted hover:text-tec-primary transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Nueva Regla de Alerta</h1>
          <p className="text-tec-muted text-sm">Monitoreo de precios y condiciones de mercado (T2.5)</p>
        </div>
      </div>

      <div className="card p-8">
        {mensajeExito ? (
          <div className="py-12 text-center space-y-4">
            <CheckCircle2 size={48} className="text-tec-success mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-tec-text">¡Regla de alerta creada con éxito!</h3>
            <p className="text-sm text-tec-muted">Redirigiendo al centro de alertas...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={18} aria-hidden="true" /> {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo Financiero</label>
                <select
                  aria-label="Activo Financiero"
                  value={simbolo}
                  onChange={(e) => setSimbolo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"
                >
                  {ACTIVOS.map((a) => (
                    <option key={a.simbolo} value={a.simbolo}>
                      {a.simbolo} - {a.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Condición de Disparo</label>
                <select
                  aria-label="Condición de Disparo"
                  value={condicion}
                  onChange={(e) => setCondicion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"
                >
                  <option value="Precio mayor a">Precio mayor a</option>
                  <option value="Precio menor a">Precio menor a</option>
                  <option value="Variación 24h > +%">Variación 24h &gt; +%</option>
                  <option value="Volatilidad > %">Volatilidad &gt; %</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Umbral / Valor objetivo</label>
                <input
                  type="text"
                  aria-label="Umbral / Valor objetivo"
                  value={umbral}
                  onChange={(e) => setUmbral(e.target.value)}
                  placeholder="Ej. 100000 o 2.5"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Canal de Notificación</label>
                <select
                  aria-label="Canal de Notificación"
                  value={canal}
                  onChange={(e) => setCanal(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"
                >
                  <option value="Correo + in-app">Correo + In-App</option>
                  <option value="Correo">Correo electrónico</option>
                  <option value="In-app">Notificación In-App</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Frecuencia de Evaluación</label>
              <select
                aria-label="Frecuencia de Evaluación"
                value={frecuencia}
                onChange={(e) => setFrecuencia(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"
              >
                <option value="Cada 15 min">Cada 15 min (Tiempo real)</option>
                <option value="Cada 30 min">Cada 30 min</option>
                <option value="Cada hora">Cada hora</option>
                <option value="Una vez">Una vez (Se desactiva al disparar)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Vigente Desde</label>
                <input
                  type="date"
                  aria-label="Vigente Desde"
                  value={vigenteDesde}
                  onChange={(e) => setVigenteDesde(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Vigente Hasta</label>
                <input
                  type="date"
                  aria-label="Vigente Hasta"
                  value={vigenteHasta}
                  onChange={(e) => setVigenteHasta(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                />
              </div>
            </div>

            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 flex items-start gap-3">
              <Bell size={18} className="text-tec-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-tec-primary uppercase tracking-wider">Resumen de la Regla</p>
                <p className="text-xs text-tec-text font-medium mt-1">
                  Se evaluará <span className="font-bold">{simbolo}</span> con la condición <span className="font-bold">"{condicion} {umbral}"</span> mediante <span className="font-bold">{canal}</span>.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <Link
                to="/alertas"
                className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-center text-sm"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Crear Regla de Alerta'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-tec-muted px-2">
        <span className="flex items-center gap-1">
          <Shield size={14} className="text-tec-primary" /> Alertas sincronizadas con la tabla `alerts` en Supabase.
        </span>
        <span className="font-mono">Sprint 2 · H2</span>
      </div>
    </div>
  );
}
