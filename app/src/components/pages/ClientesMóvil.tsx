const clientes = [
  { nombre: 'María Gabriela Rojas', estado: 'Activo', color: 'text-tec-success', badge: 'Verificado' },
  { nombre: 'Carlos Mendoza', estado: 'Activo', color: 'text-tec-success', badge: 'Pendiente KYC' },
  { nombre: 'Lucía Fernández', estado: 'Activo', color: 'text-tec-success', badge: 'Verificado' },
  { nombre: 'Andrés Solís', estado: 'Bloqueado', color: 'text-tec-danger', badge: 'Rechazado', perfil: '—' },
];

export default function ClientesMóvil() {
  return (
    <div className="bg-slate-50 min-h-screen w-full max-w-md mx-auto">
      <header className="bg-white border-b border-slate-200 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-tec-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">TEC</span>
          </div>
          <span className="font-bold text-lg tracking-tight">TEC DATA</span>
        </div>
      </header>
      <div className="p-4 space-y-4">
        <div className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-3">
            <svg aria-hidden="true" className="w-5 h-5 text-tec-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 017 7z" /></svg>
            <input type="text" placeholder="Buscar clientes…" className="flex-1 bg-transparent border-none text-sm outline-none text-tec-text"  aria-label="Buscar clientes" />
          </div>
        </div>
        <h2 className="text-xs font-bold text-tec-muted uppercase tracking-wider ml-2 mb-3">Listado</h2>
        <div className="space-y-2">
          {clientes.map((c) => (
            <div key={c.nombre} className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-tec-text">{c.nombre}</p>
                <p className="text-xs text-tec-muted">{c.perfil || 'Perfil medio'}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-xs font-bold ${c.color}`}>{c.estado}</span>
                <span className="text-xs text-tec-muted">{c.badge}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-4">
        <div className="flex justify-around items-center">
          <div className="text-center flex flex-col items-center gap-1">
            <svg aria-hidden="true" className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3" /></svg>
            <span className="text-[10px] font-bold text-slate-400">Panel</span>
          </div>
          <div className="text-center flex flex-col items-center gap-1">
            <svg aria-hidden="true" className="w-5 h-5 text-tec-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3" /></svg>
            <span className="text-[10px] font-bold text-tec-primary">Clientes</span>
          </div>
          <div className="text-center flex flex-col items-center gap-1">
            <svg aria-hidden="true" className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0-9V3m0 0h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="text-[10px] font-bold text-slate-400">Alertas</span>
          </div>
          <div className="text-center flex flex-col items-center gap-1">
            <svg aria-hidden="true" className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="text-[10px] font-bold text-slate-400">Ajustes</span>
          </div>
        </div>
      </nav>
    </div>
  );
}
