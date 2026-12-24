import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, LayoutGrid, Users, ShoppingCart, TrendingUp, FileText, Shield, Settings } from 'lucide-react';
import { useUsuarioActual } from '../../hooks/useUsuarioActual';

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Mercado', icon: LayoutGrid, path: '/mercado' },
  { name: 'Clientes', icon: Users, path: '/clientes' },
  { name: 'Carteras', icon: ShoppingCart, path: '/carteras' },
  { name: 'Alertas', icon: TrendingUp, path: '/alertas' },
  { name: 'Reportes', icon: FileText, path: '/reportes' },
  { name: 'Auditoría', icon: Shield, path: '/auditoria' },
  { name: 'Preferencias', icon: Settings, path: '/ajustes' },
];

export default function Sidebar({ className }: { className?: string }) {
  const location = useLocation();
  const { nombre, detalle } = useUsuarioActual();
  const iniciales =
    nombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'U';

  return (
    <aside className={`w-64 bg-white border-r border-slate-200 hidden md:block flex flex-col ${className || ''}`}>
      <nav className="flex-1 p-4 space-y-1" aria-label="Menú lateral">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.name} to={item.path} aria-current={location.pathname === item.path ? 'page' : undefined} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-tec-primary transition-colors ${location.pathname === item.path ? 'bg-tec-primary text-white shadow-blue-500/20' : 'text-slate-600'}`}>
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center" aria-label="Avatar de usuario">
            <span className="text-xs font-bold text-tec-900">{iniciales}</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-tec-text">{nombre}</p>
            <p className="text-xs text-tec-muted">{detalle}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
