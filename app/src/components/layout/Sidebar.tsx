import { Link, useLocation } from 'react-router-dom';
import { Gauge, LayoutGrid, Users, ShoppingCart, TrendingUp, FileText, Shield, Settings } from 'lucide-react';
import { useUsuarioActual } from '../../hooks/useUsuarioActual';
import { useAuth, type RolUsuario } from '../../hooks/useAuth';

/**
 * Ítems del menú lateral izquierdo (Sprint 9 · Tarea T9.5).
 *
 * - guest: NO ve el menú lateral (se oculta completamente)
 * - client: ve Dashboard, Mercado, Carteras, Alertas, Reportes
 * - admin: ve todos los ítems incluyendo Auditoría y Preferencias
 */
const menuItems: Array<{
  name: string;
  icon: React.ElementType;
  path: string;
  rolMinimo: RolUsuario; // 'client' o 'admin'
}> = [
  { name: 'Dashboard', icon: Gauge, path: '/', rolMinimo: 'client' },
  { name: 'Mercado', icon: LayoutGrid, path: '/mercado', rolMinimo: 'client' },
  { name: 'Clientes', icon: Users, path: '/clientes', rolMinimo: 'admin' },
  { name: 'Carteras', icon: ShoppingCart, path: '/carteras', rolMinimo: 'client' },
  { name: 'Alertas', icon: TrendingUp, path: '/alertas', rolMinimo: 'client' },
  { name: 'Reportes', icon: FileText, path: '/reportes', rolMinimo: 'client' },
  { name: 'Auditoría', icon: Shield, path: '/auditoria', rolMinimo: 'admin' },
  { name: 'Preferencias', icon: Settings, path: '/ajustes', rolMinimo: 'client' },
];

/**
 * Determina si un ítem es visible para el rol dado.
 * - admin: ve todo
 * - client: ve ítems con rolMinimo 'client'
 * - guest: no ve ningún ítem (menú oculto)
 */
function esVisiblePara(rolMinimo: RolUsuario, rolActual: RolUsuario): boolean {
  if (rolActual === 'admin') return true;
  if (rolActual === 'guest') return false;
  return rolActual === 'client' && rolMinimo === 'client';
}

export default function Sidebar({ className }: { className?: string }) {
  const location = useLocation();
  const { rol, puedeVerMenuLateral, loading: authLoading } = useAuth();
  const { nombre } = useUsuarioActual();
  const iniciales =
    nombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'U';

  // Mientras se carga la autenticación, mostrar esqueleto de carga
  // para evitar parpadeo y asegurar que el rol se resuelva antes de ocultar
  if (authLoading) {
    return (
      <aside className={`w-64 bg-white border-r border-slate-200 hidden md:block flex flex-col ${className || ''}`}>
        <div className="flex-1 p-4 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-100 animate-pulse">
              <div className="w-5 h-5 bg-slate-300 rounded-full" />
              <div className="flex-1">
                <div className="h-3 bg-slate-300 rounded w-3/4" />
                <div className="h-3 bg-slate-300 rounded w-1/2 mt-1" />
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-slate-300 animate-pulse" />
            <div className="flex-1">
              <div className="h-4 bg-slate-300 rounded animate-pulse" />
              <div className="h-3 bg-slate-300 rounded w-2/3 mt-1" />
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // guest: ocultar menú lateral completamente (después de confirmar carga)
  if (!puedeVerMenuLateral()) {
    return null;
  }

  const itemsFiltrados = menuItems.filter((item) =>
    esVisiblePara(item.rolMinimo, rol),
  );

  return (
    <aside className={`w-64 bg-white border-r border-slate-200 hidden md:block flex flex-col ${className || ''}`}>
      <nav className="flex-1 p-4 space-y-1" aria-label="Menú lateral">
        {itemsFiltrados.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.path}
              aria-current={location.pathname === item.path ? 'page' : undefined}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-tec-primary transition-colors ${location.pathname === item.path ? 'bg-tec-primary text-white shadow-blue-500/20' : 'text-slate-600'}`}
            >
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
            <p className="text-xs text-tec-muted">{rol.charAt(0).toUpperCase() + rol.slice(1)}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
