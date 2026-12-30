import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Bell, User, LogOut, Shield, LayoutGrid, RefreshCw, LogIn } from 'lucide-react';
import { useAuth, type RolUsuario } from '../../hooks/useAuth';

// Menú tipo landing page (anclas a la página pública /inicio).
// Siempre visible para todos los roles (guest, client, admin).
const topMenuItems = [
  { name: 'Inicio', path: '/inicio#inicio' },
  { name: 'Servicios', path: '/inicio#servicios' },
  { name: 'Nosotros', path: '/inicio#nosotros' },
  { name: 'Contacto', path: '/inicio#contacto' },
];

// Opciones de Header solo para usuarios autenticados (client / admin)
const menuItemsUsuario: Array<{ name: string; path: string; rolMinimo: RolUsuario }> = [
  { name: 'Perfil', path: '/ajustes', rolMinimo: 'client' },
  { name: 'Gestión Roles', path: '/clientes', rolMinimo: 'admin' },
  { name: 'Panel Admin', path: '/auditoria', rolMinimo: 'admin' },
  { name: 'Cerrar sesión', path: '/logout', rolMinimo: 'client' },
];

export default function Header({ className }: { className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { rol, esAdmin, logout, loading: authLoading, user, refreshRol } = useAuth();
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [menuAbierto, setMenuAbierto] = useState(false); // Estado para el menú desplegable
  const [searchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const nombreUsuario = user?.email?.split('@')[0] || 'Usuario';
  const detalleUsuario = rol === 'guest' ? 'Sin sesión' : `${rol.charAt(0).toUpperCase() + rol.slice(1)} · Activo`;

  useEffect(() => {
    setTextoBusqueda(qParam);
  }, [qParam]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleRefreshRol = async () => {
    await refreshRol();
  };

  const isActive = (path: string) => location.pathname === path;

  // Filtrar opciones de usuario según rol mínimo
  const opcionesUsuario = menuItemsUsuario.filter((item) => {
    if (item.rolMinimo === 'admin') return esAdmin;
    if (item.rolMinimo === 'client') return rol === 'client' || rol === 'admin';
    return rol === 'guest';
  });

  return (
    <header className={`h-18 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 z-50 sticky top-0 shadow-sm ${className || ''}`}>
      {/* Logo */}
      <Link to="/inicio" className="flex items-center gap-3" aria-label="Tec Data — Inicio">
        <div className="w-9 h-9 bg-tec-primary rounded-lg flex items-center justify-center" aria-hidden="true">
          <span className="text-white font-bold text-xs tracking-wider">TD</span>
        </div>
        <span className="font-bold text-xl tracking-tight text-tec-text">TEC DATA</span>
      </Link>

      {/* Menú de navegación público (visible para guest, client y admin) */}
      <nav className="flex items-center gap-8 hidden md:flex" aria-label="Navegación principal">
        {topMenuItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            aria-current={isActive(item.path) ? 'page' : undefined}
            className={`text-sm font-medium transition-colors ${isActive(item.path) ? 'text-tec-primary' : 'text-slate-600 hover:text-tec-primary'}`}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      {/* Acciones a la derecha */}
      <div className="flex items-center gap-4">
        <div className="relative w-64 md:w-80 hidden md:block">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-tec-muted text-xs" aria-hidden="true">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 017 7z" /></svg>
          </div>
          <input
            type="text"
            value={textoBusqueda}
            onChange={(e) => setTextoBusqueda(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const q = textoBusqueda.trim();
                navigate(q ? `/busqueda?q=${encodeURIComponent(q)}` : '/busqueda');
              } else if (e.key === 'Escape') {
                setTextoBusqueda('');
                if (location.pathname === '/busqueda') navigate('/busqueda');
              }
            }}
            placeholder="Buscar clientes, activos y movimientos…"
            aria-label="Buscar clientes, activos y movimientos"
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-10 py-2.5 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
          />
        </div>

        {!authLoading && (
          <>
            <button
              className="text-slate-600 hover:text-tec-600 transition-colors relative"
              aria-label="Notificaciones"
              title="Notificaciones"
              disabled={rol === 'guest'}
            >
              <Bell className="w-6 h-6" aria-hidden="true" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-tec-danger rounded-full" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              {/* === ROL GUEST: mostrar "Iniciar sesión" === */}
              {rol === 'guest' && (
                <>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-tec-text">Invitado</p>
                    <p className="text-xs text-tec-muted">Sin sesión</p>
                  </div>
                  <Link
                    to="/login"
                    className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-full transition-colors text-sm font-medium text-tec-primary"
                    aria-label="Iniciar sesión"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    Iniciar sesión
                  </Link>
                  <button
                    onClick={handleRefreshRol}
                    className="flex items-center gap-1 p-2 hover:bg-slate-50 rounded-full transition-colors text-xs text-tec-muted"
                    title="Refrescar rol desde la base de datos"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  </button>
                </>
              )}

              {/* === ROL CLIENT / ADMIN: mostrar opciones autenticadas === */}
              {rol !== 'guest' && (
                <div className="relative">
                  <button
                    onClick={() => setMenuAbierto(!menuAbierto)}
                    className="flex items-center gap-3 hover:bg-slate-50 p-1 rounded-lg transition-colors"
                  >
                    <div className="hidden md:block text-right">
                      <p className="text-sm font-medium text-tec-text">{nombreUsuario}</p>
                      <p className="text-xs text-tec-muted">{detalleUsuario}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-tec-text">
                      {nombreUsuario.charAt(0).toUpperCase()}
                    </div>
                  </button>

                  {/* Menú Desplegable */}
                  {menuAbierto && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                      {opcionesUsuario.map((item) => (
                        item.path === '/logout' ? (
                          <button
                            key={item.name}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 transition-colors w-full text-sm text-tec-text"
                            onClick={() => { setMenuAbierto(false); handleLogout(); }}
                          >
                            <LogOut className="w-4 h-4" /> Salir
                          </button>
                        ) : (
                          <Link
                            key={item.name}
                            to={item.path}
                            className={`flex items-center gap-2 px-4 py-2 hover:bg-slate-50 transition-colors text-sm ${item.name.includes('Admin') || item.name.includes('Roles') ? 'text-tec-primary font-medium' : 'text-tec-text'}`}
                            onClick={() => setMenuAbierto(false)}
                          >
                            {item.name === 'Panel Admin' ? <Shield className="w-4 h-4" /> : 
                             item.name === 'Gestión Roles' ? <LayoutGrid className="w-4 h-4" /> : 
                             <User className="w-4 h-4" />}
                            {item.name}
                          </Link>
                        )
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleRefreshRol}
                className="p-2 hover:bg-slate-50 rounded-full transition-colors text-xs text-tec-muted"
                title="Refrescar rol"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
