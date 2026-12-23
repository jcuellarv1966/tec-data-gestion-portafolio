import { Bell } from 'lucide-react';

export default function Navbar({ className }: { className?: string }) {
  return (
    <header className={`h-18 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 ${className || ''}`}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-tec-primary rounded-lg flex items-center justify-center" aria-label="Logo Tec Data">
            <span className="text-white font-bold text-xs">TEC</span>
          </div>
          <span className="font-bold text-xl tracking-tight">TEC DATA</span>
        </div>
        <div className="relative w-80">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-tec-muted text-xs" aria-hidden="true">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 017 7z" /></svg>
          </div>
          <input type="text" placeholder="Buscar clientes, activos y movimientos…" aria-label="Buscar clientes, activos y movimientos" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-10 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
        </div>
        <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Crear nuevo elemento">
          Nuevo
        </button>
      </div>
      <div className="flex items-center gap-4">
        <button className="text-slate-600 hover:text-tec-600 transition-colors" aria-label="Notificaciones" title="Notificaciones">
          <Bell className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center" aria-label="Avatar de usuario">
          <span className="text-xs font-bold text-tec-900">M.G</span>
        </div>
      </div>
    </header>
  );
}
