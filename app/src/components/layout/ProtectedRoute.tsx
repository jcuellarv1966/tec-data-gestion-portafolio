import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';

type EstadoSesion = 'cargando' | 'autenticado' | 'sin-sesion';

/**
 * Ruta protegida: exige sesión activa de Supabase Auth.
 * - Mientras se verifica la sesión muestra un spinner.
 * - Sin sesión redirige a /login conservando la ruta intentada
 *   (state.from) para volver a ella tras autenticar/MFA.
 * - Con sesión renderiza la ruta hija (Outlet).
 */
export default function ProtectedRoute() {
  const location = useLocation();
  const [estado, setEstado] = useState<EstadoSesion>('cargando');

  useEffect(() => {
    let activo = true;
    supabase.auth.getSession().then(({ data }) => {
      if (activo) setEstado(data.session ? 'autenticado' : 'sin-sesion');
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      if (activo) setEstado(sesion ? 'autenticado' : 'sin-sesion');
    });
    return () => {
      activo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (estado === 'cargando') {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-tec-primary mb-2"></div>
        <span className="text-tec-muted text-sm">Verificando sesión…</span>
      </div>
    );
  }

  if (estado === 'sin-sesion') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
