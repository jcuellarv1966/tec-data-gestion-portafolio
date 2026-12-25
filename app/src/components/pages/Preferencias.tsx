import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase.js';

type PreferenciasUsuario = {
  idioma: string;
  moneda: string;
  tema: string;
  umbralPrecio: string;
  umbralVolatilidad: string;
  umbralCaida: string;
};

const PREFERENCIAS_KEY = 'tec_data_preferencias';

const PREFERENCIAS_DEFAULT: PreferenciasUsuario = {
  idioma: 'Español (es-ES)',
  moneda: 'USD',
  tema: 'Claro',
  umbralPrecio: '+/- 2 %',
  umbralVolatilidad: '> 2,5 %',
  umbralCaida: '-5 %',
};

export default function Preferencias() {
  const [preferencias, setPreferencias] = useState<PreferenciasUsuario>(PREFERENCIAS_DEFAULT);
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [cambiando, setCambiando] = useState(false);
  const [msgPassword, setMsgPassword] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [preferenciasGuardadas, setPreferenciasGuardadas] = useState(false);
  const [cargandoSupabase, setCargandoSupabase] = useState(false);

  // Obtener el profile_id del usuario autenticado
  const obtenerProfileId = useCallback(async (): Promise<string | null> => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return null;
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();
      if (profileError || !profile) return null;
      return profile.id;
    } catch {
      return null;
    }
  }, [supabase]);

  // Cargar preferencias desde Supabase al montar
  useEffect(() => {
    let montado = true;
    (async () => {
      const profileId = await obtenerProfileId();
      if (!montado || !profileId) {
        // Fallback a localStorage si no hay usuario autenticado
        try {
          const guardadas = localStorage.getItem(PREFERENCIAS_KEY);
          if (guardadas) {
            const parseadas = JSON.parse(guardadas) as PreferenciasUsuario;
            setPreferencias({ ...PREFERENCIAS_DEFAULT, ...parseadas });
          }
        } catch {
          // Ignorar errores de parseo
        }
        return;
      }

      setCargandoSupabase(true);
      try {
        const { data, error } = await supabase
          .from('preferencias_usuarios')
          .select('idioma, moneda, tema, umbral_precio, umbral_volatilidad, umbral_caida')
          .eq('profile_id', profileId)
          .single();

        if (error || !data) {
          // Si no hay preferencias en Supabase, usar localStorage o defaults
          try {
            const guardadas = localStorage.getItem(PREFERENCIAS_KEY);
            if (guardadas) {
              const parseadas = JSON.parse(guardadas) as PreferenciasUsuario;
              setPreferencias({ ...PREFERENCIAS_DEFAULT, ...parseadas });
            }
          } catch {
            // Ignorar
          }
        } else {
          setPreferencias({
            idioma: data.idioma,
            moneda: data.moneda,
            tema: data.tema,
            umbralPrecio: data.umbral_precio,
            umbralVolatilidad: data.umbral_volatilidad,
            umbralCaida: data.umbral_caida,
          });
        }
      } catch {
        // Ignorar errores, usar defaults
      } finally {
        if (montado) setCargandoSupabase(false);
      }
    })();
    return () => { montado = false; };
  }, [obtenerProfileId]);

  // Persistir preferencias en Supabase y localStorage cuando cambien
  useEffect(() => {
    let montado = true;
    (async () => {
      const profileId = await obtenerProfileId();

      // Siempre guardar en localStorage como fallback
      try {
        localStorage.setItem(PREFERENCIAS_KEY, JSON.stringify(preferencias));
      } catch {
        // Ignorar errores de almacenamiento local
      }

      // Si hay usuario autenticado, guardar en Supabase
      if (montado && profileId) {
        setCargandoSupabase(true);
        try {
          const { error } = await supabase
            .from('preferencias_usuarios')
            .upsert({
              profile_id: profileId,
              idioma: preferencias.idioma,
              moneda: preferencias.moneda,
              tema: preferencias.tema,
              umbral_precio: preferencias.umbralPrecio,
              umbral_volatilidad: preferencias.umbralVolatilidad,
              umbral_caida: preferencias.umbralCaida,
              actualizado_en: new Date().toISOString(),
            });
          if (error) throw error;
        } catch {
          // Ignorar errores de Supabase, localStorage ya se guardó
        } finally {
          if (montado) setCargandoSupabase(false);
        }
      }
      if (montado) {
        setPreferenciasGuardadas(true);
        setTimeout(() => setPreferenciasGuardadas(false), 2000);
      }
    })();
    return () => { montado = false; };
  }, [preferencias, obtenerProfileId]);

  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgPassword(null);

    if (nuevaPassword.length < 6) {
      setMsgPassword({ tipo: 'error', texto: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }
    if (nuevaPassword !== confirmarPassword) {
      setMsgPassword({ tipo: 'error', texto: 'Las contraseñas no coinciden.' });
      return;
    }

    setCambiando(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: nuevaPassword });
      if (error) {
        setMsgPassword({ tipo: 'error', texto: error.message || 'No se pudo actualizar la contraseña.' });
        return;
      }
      setMsgPassword({ tipo: 'ok', texto: 'Contraseña actualizada correctamente.' });
      setNuevaPassword('');
      setConfirmarPassword('');
    } catch (err: any) {
      setMsgPassword({ tipo: 'error', texto: err.message || 'Error al actualizar la contraseña.' });
    } finally {
      setCambiando(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Preferencias</h1>
          <p className="text-tec-muted text-sm">Configurar perfil, seguridad, umbrales y apariencia</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Guardar cambios">
            Guardar cambios
          </button>
          {preferenciasGuardadas && (
            <span className="text-xs text-tec-success font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tec-success" /> Guardado
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Perfil de usuario</h3>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center" aria-label="Avatar de usuario">
                    <span className="text-sm font-medium text-tec-muted">U</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-tec-text">María Gabriela Rojas</p>
                    <p className="text-xs text-tec-muted">m.rojas@tecdata.com</p>
                  </div>
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Idioma</label>
                  <select
                    className="mt-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Idioma"
                    value={preferencias.idioma}
                    onChange={(e) => setPreferencias({ ...preferencias, idioma: e.target.value })}
                  >
                    <option>Español (es-ES)</option>
                    <option>Inglés</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Moneda de presentación</label>
                  <select
                    className="mt-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Moneda de presentación"
                    value={preferencias.moneda}
                    onChange={(e) => setPreferencias({ ...preferencias, moneda: e.target.value })}
                  >
                    <option>USD</option>
                    <option>EUR</option>
                    <option>CRC</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Tema de interfaz</label>
                  <select
                    className="mt-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Tema de interfaz"
                    value={preferencias.tema}
                    onChange={(e) => setPreferencias({ ...preferencias, tema: e.target.value })}
                  >
                    <option>Claro</option>
                    <option>Oscuro</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Umbrales de alerta predeterminados</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-tec-text">Variación de precio</label>
                  <input
                    type="text"
                    value={preferencias.umbralPrecio}
                    onChange={(e) => setPreferencias({ ...preferencias, umbralPrecio: e.target.value })}
                    className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                    aria-label="Variación de precio"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-tec-text">Volatilidad diaria</label>
                  <input
                    type="text"
                    value={preferencias.umbralVolatilidad}
                    onChange={(e) => setPreferencias({ ...preferencias, umbralVolatilidad: e.target.value })}
                    className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                    aria-label="Volatilidad diaria"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-tec-text">Caída acumulada (5 días)</label>
                  <input
                    type="text"
                    value={preferencias.umbralCaida}
                    onChange={(e) => setPreferencias({ ...preferencias, umbralCaida: e.target.value })}
                    className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                    aria-label="Caída acumulada (5 días)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Seguridad</h3>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 mb-4">
                <div>
                  <p className="text-sm font-medium text-tec-text">Autenticación en dos pasos (MFA)</p>
                  <p className="text-xs text-tec-muted">TOTP activado</p>
                </div>
                <span className="bg-tec-success-l text-tec-success font-bold px-2 py-0.5 rounded-full text-xs">
                  Activado
                </span>
              </div>

              <form onSubmit={handleCambiarPassword} className="space-y-3">
                <p className="text-xs font-semibold text-tec-text">Cambiar contraseña</p>
                <div>
                  <label htmlFor="nueva-password" className="text-xs text-tec-muted">Nueva contraseña</label>
                  <input
                    id="nueva-password"
                    type="password"
                    autoComplete="new-password"
                    value={nuevaPassword}
                    onChange={(e) => setNuevaPassword(e.target.value)}
                    className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="confirmar-password" className="text-xs text-tec-muted">Confirmar contraseña</label>
                  <input
                    id="confirmar-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  />
                </div>
                {msgPassword && (
                  <div role={msgPassword.tipo === 'error' ? 'alert' : 'status'} className={`text-xs px-3 py-2 rounded-lg ${msgPassword.tipo === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    {msgPassword.texto}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={cambiando}
                  className="w-full bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors text-xs disabled:opacity-50"
                >
                  {cambiando ? 'Actualizando…' : 'Actualizar contraseña'}
                </button>
              </form>
            </div>
          </div>

          <div className="card">
            <div className="p-6 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold" aria-hidden="true">⚠</span>
                  <span className="sr-only">Advertencia</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-amber-800">Aviso de riesgo</h3>
                  <p className="text-xs text-amber-800 mt-1">
                    Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero.
                  </p>
                  <p className="text-xs text-amber-600 mt-1">Licencia comercial de datos: vigente (acta pendiente de archivo)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
