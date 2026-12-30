import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { useAuth } from '../../hooks/useAuth';

/**
 * Página de login (Sprint 9 · Tarea T9.2).
 *
 * Flujo:
 *  1. Si ya existe una sesión activa, NO se auto-redirige: se muestra el
 *     formulario junto con un aviso para permitir cambiar de cuenta.
 *  2. Al enviar el formulario con sesión previa, se cierra primero esa sesión
 *     y se inicia la nueva con las credenciales ingresadas.
 *  3. `useAuth.login` resuelve el rol ('client' / 'admin'; 'client' por defecto
 *     si no hay asignación en user_roles) y devuelve el rol activo.
 *  4. Redirección tras login exitoso:
 *     - admin  → /auditoria
 *     - client → destino solicitado o / (Dashboard)
 */
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const { login, logout, user, session, rol, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleCerrarSesion = async () => {
    await logout();
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Ingrese su correo electrónico y contraseña.');
      return;
    }

    setLoading(true);
    try {
      // Si el usuario ya tenía sesión, se cierra para permitir el cambio de cuenta.
      if (session) {
        await logout();
      }
      const rolActivo = await login(email, password);
      // Ocultar formulario inmediatamente mientras navegamos al dashboard
      setRedirecting(true);
      // Forzar redirección al Dashboard para todos los usuarios tras login
      navigate('/', { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Credenciales inválidas. Verifique su correo y contraseña.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/login/verify` },
      });
      if (error) {
        const noHabilitado = /not enabled|Unsupported provider/i.test(error.message || '');
        setErrorMsg(
          noHabilitado
            ? 'El acceso con Google no está habilitado en este proyecto. Ingresa con tu correo y contraseña.'
            : error.message || 'No fue posible iniciar sesión con Google Workspace.',
        );
      }
    } catch (err: any) {
      const noHabilitado = /not enabled|Unsupported provider/i.test(err.message || '');
      setErrorMsg(
        noHabilitado
          ? 'El acceso con Google no está habilitado en este proyecto. Ingresa con tu correo y contraseña.'
          : err.message || 'Error al conectar con Google Workspace.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4" aria-label="Logo Tec Data">
            <span className="text-white font-bold text-lg">TD</span>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">TEC DATA</h2>
          <p className="text-sm text-tec-muted mt-2">Gestión Integral de Activos Financieros</p>
        </div>

        {!redirecting && !authLoading && session && (
          <div role="status" className="mb-4 bg-sky-50 border border-sky-200 text-sky-900 px-4 py-3 rounded-xl text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Ya hay una sesión activa</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Iniciaste sesión como <strong>{user?.email || 'usuario'}</strong> ({rol}).
                  Al pulsar «Entrar» se cerrará esta sesión y se iniciará con las nuevas credenciales.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCerrarSesion}
                className="shrink-0 flex items-center gap-1 text-xs font-semibold text-sky-800 hover:text-sky-950 hover:underline"
                aria-label="Cerrar sesión actual"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Salir
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div role="status" className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
            {successMsg}
          </div>
        )}

        {!redirecting && (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@tecdata.com"
              required
              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="············"
              required
              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="recordar"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary"
              />
              <label htmlFor="recordar" className="text-xs text-tec-muted">Recordar sesión</label>
            </div>
            <Link to="/login/recover" className="text-xs font-medium text-tec-primary hover:underline">¿Olvidaste tu contraseña?</Link>
          </div>

          <button
            type="submit"
            disabled={loading || authLoading}
            className="w-full bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors mt-4 disabled:opacity-50"
          >
            {loading || authLoading ? 'Iniciando sesión…' : 'Entrar'}
          </button>

          <div className="mt-4 text-center">
            <p className="text-xs text-tec-muted">
              ¿No tienes cuenta?{' '}
              <Link to="/register" className="font-bold text-tec-primary hover:underline">
                Regístrate aquí
              </Link>
            </p>
          </div>

          <div className="relative mt-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase text-tec-muted">
              <span className="bg-white px-2">o continuar con</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading || authLoading}
            className="w-full bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors mt-2 disabled:opacity-50"
            aria-label="Iniciar sesión con Google Workspace"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M22.56 12.25c0-.78-.07-1.53-.19-2.25H12v4.26h5.19c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.76 3.28-7.94zm-8.43-2.25c-.28-.12-.56-.18-.85-.18-1.13 0-2.05.68-2.36 1.64-1.14-1.25-2.84-2-4.8-2-2.95 0-4.97 2.04-4.97 4.54 0 .57.12 1.06.31 1.48-1.54-.11-2.73-1.14-2.73-2.47 0-1.69.94-3.14 2.38-3.96 1.58-.87 3.52-.97 5.69-.97 4.73 0 5.82 3.86 5.82 7.09 0 .43-.02.85-.05 1.26h-2.02c-.18-1.29-.84-2.25-2.08-2.79v-.01zm-11.26 2.25c-.28-.12-.56-.18-.85-.18-1.13 0-2.05.68-2.36 1.64-1.14-1.25-2.84-2-4.8-2-2.95 0-4.97 2.04-4.97 4.54 0 .57.12 1.06.31 1.48-1.54-.11-2.73-1.14-2.73-2.47 0-1.69.94-3.14 2.38-3.96 1.58-.87 3.52-.97 5.69-.97 4.73 0 5.82 3.86 5.82 7.09 0 .43-.02.85-.05 1.26h-2.02c-.18-1.29-.84-2.25-2.08-2.79v-.01z"/></svg>
            Google Workspace
          </button>

          <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200">
            <div className="flex items-start gap-2">
              <span className="text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true">⚠</span>
              <span className="sr-only">Advertencia</span>
              <div className="text-xs text-amber-800 leading-relaxed">
                <strong className="font-bold">Sin licencia comercial vigente</strong><br />
                Los datos de mercado se mostrarán en modo simulación.
              </div>
            </div>
          </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
