import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, RolUsuario } from '../../hooks/useAuth';

/**
 * Ruta protegida (Sprint 9 · Tarea T9.2).
 *
 * - Exige sesión activa de Supabase Auth (vía useAuth).
 * - Mientras se verifica, muestra un spinner.
 * - Sin sesión (guest): redirige a /login conservando la ruta intentada (state.from).
 * - Con sesión: renderiza la ruta hija (Outlet).
 *
 * Opcionalmente puede exigir un rol mínimo mediante la prop `rolRequerido`.
 * Si el usuario autenticado no cumple el rol, se le redirige:
 *   - client → / (Dashboard)
 *   - guest   → /login
 *
 * Nota: este componente NO hace su propia consulta de sesión ni escucha
 * onAuthStateChange. Depende exclusivamente de useAuth para evitar bucles
 * de re-render entre ambos.
 */
type Props = {
  rolRequerido?: RolUsuario;
};

export default function ProtectedRoute({ rolRequerido }: Props = {}) {
  const location = useLocation();
  const { user, rol, loading: authLoading } = useAuth();

  // Si aún se está cargando el estado de auth, mostrar spinner
  if (authLoading || user === undefined) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-tec-primary mb-2"></div>
        <span className="text-tec-muted text-sm">Verificando sesión…</span>
      </div>
    );
  }

  // Sin sesión: redirigir a login
  if (!user || rol === 'guest') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Si se exige un rol específico y el usuario no lo tiene
  if (rolRequerido === 'admin' && rol !== 'admin') {
    // client intentando acceder a ruta de admin: redirigir a Dashboard
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
