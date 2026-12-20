import { Link } from 'react-router-dom';
import { LayoutDashboard, LayoutGrid, Users, ShoppingCart, TrendingUp, FileText, Shield, Settings } from 'lucide-react';

const menuItems = [
  { name: 'Panel principal', icon: LayoutDashboard, path: '/' },
  { name: 'Mercado', icon: LayoutGrid, path: '/mercado' },
  { name: 'Clientes', icon: Users, path: '/clientes' },
  { name: 'Carteras', icon: ShoppingCart, path: '/carteras' },
  { name: 'Alertas', icon: TrendingUp, path: '/alertas' },
  { name: 'Reportes', icon: FileText, path: '/reportes' },
  { name: 'Auditoría', icon: Shield, path: '/auditoria' },
  { name: 'Preferencias', icon: Settings, path: '/ajustes' },
];

export default function Sidebar({ className }: { className?: string }) {
  return (
    <aside className={`w-64 bg-white border-r border-slate-200 hidden md:block flex flex-col ${className || ''}`}>
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.name} to={item.path} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-tec-primary transition-colors">
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
            <span className="text-xs font-bold text-tec-900">M.G</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-tec-text">María Gabriela Rojas</p>
            <p className="text-xs text-tec-muted">Gestor</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
