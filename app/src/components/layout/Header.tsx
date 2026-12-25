import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Bell, User } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { useUsuarioActual } from '../../hooks/useUsuarioActual';

// Menú tipo landing page (anclas a la página pública /inicio).
// La navegación de la aplicación vive en el Sidebar.
const topMenuItems = [
  { name: 'Inicio', path: '/inicio#inicio' },
  { name: 'Servicios', path: '/inicio#servicios' },
  { name: 'Nosotros', path: '/inicio#nosotros' },
  { name: 'Contacto', path: '/inicio#contacto' },
];

export default function Header({ className }: { className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { nombre: nombreUsuario, detalle: detalleUsuario } = useUsuarioActual();
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [searchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  useEffect(() => {
    setTextoBusqueda(qParam);
  }, [qParam]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className={`h-18 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 z-50 sticky top-0 shadow-sm ${className || ''}`}>
      {/* Logo */}
      <Link to="/inicio" className="flex items-center gap-3" aria-label="Tec Data — Inicio">
        <div className="w-9 h-9 bg-tec-primary rounded-lg flex items-center justify-center" aria-hidden="true">
          <span className="text-white font-bold text-xs tracking-wider">TD</span>
        </div>
        <span className="font-bold text-xl tracking-tight text-tec-text">TEC DATA</span>
      </Link>

      {/* Menú de navegación */}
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
        <button className="text-slate-600 hover:text-tec-600 transition-colors relative" aria-label="Notificaciones" title="Notificaciones">
          <Bell className="w-6 h-6" aria-hidden="true" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-tec-danger rounded-full" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="hidden md:block">
            <p className="text-sm font-medium text-tec-text">{nombreUsuario}</p>
            <p className="text-xs text-tec-muted">{detalleUsuario}</p>
          </div>
          <button
            className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-full transition-colors"
            onClick={handleLogout}
            aria-label="Cerrar sesión"
          >
            <User className="w-5 h-5 text-tec-muted" aria-hidden="true" />
            <span className="text-xs font-medium text-tec-text">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
