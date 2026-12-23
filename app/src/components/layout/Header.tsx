import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Bell, User } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';

const topMenuItems = [
  { name: 'Dashboard', path: '/' },
  { name: 'Mercado', path: '/mercado' },
  { name: 'Clientes', path: '/clientes' },
  { name: 'Carteras', path: '/carteras' },
  { name: 'Alertas', path: '/alertas' },
  { name: 'Reportes', path: '/reportes' },
  { name: 'Auditoría', path: '/auditoria' },
];

export default function Header({ className }: { className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className={`h-18 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 z-50 ${className || ''}`}>
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-tec-primary rounded-lg flex items-center justify-center" aria-label="Logo Tec Data">
          <span className="text-white font-bold text-xs tracking-wider">TD</span>
        </div>
        <span className="font-bold text-xl tracking-tight text-tec-text">TEC DATA</span>
      </div>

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
          <input type="text" placeholder="Buscar clientes, activos y movimientos…" aria-label="Buscar clientes, activos y movimientos" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-10 py-2.5 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
        </div>
        <button className="text-slate-600 hover:text-tec-600 transition-colors relative" aria-label="Notificaciones" title="Notificaciones">
          <Bell className="w-6 h-6" aria-hidden="true" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-tec-danger rounded-full" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="hidden md:block">
            <p className="text-sm font-medium text-tec-text">María Gabriela Rojas</p>
            <p className="text-xs text-tec-muted">Gestor · Activo</p>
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
