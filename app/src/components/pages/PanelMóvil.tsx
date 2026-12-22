export default function PanelMóvil() {
  return (
    <div className="bg-slate-50 min-h-screen w-full max-w-md mx-auto">
      <header className="bg-white border-b border-slate-200 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-tec-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">TD</span>
          </div>
          <span className="font-bold text-lg tracking-tight">TEC DATA</span>
        </div>
        <button className="text-tec-primary text-sm font-medium" aria-label="Nuevo movimiento">Nuevo</button>
      </header>
      <div className="p-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Cartera Principal</p>
              <p className="text-xl font-bold text-tec-text">USD 84.250,00</p>
            </div>
            <div className="text-xs text-tec-success">+6,2% YTD · 14 activos</div>
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-tec-text uppercase tracking-wider mt-2">Cotizaciones</h3>
          <div className="space-y-3">
            {[['XAU/USD', '3.657,75', '+0,27%', 'text-tec-success'], ['BTC/USD', '97.432,10', '-1,15%', 'text-tec-danger'], ['SPX', '5.842,10', '+0,42%', 'text-tec-success'], ['AAPL', '218,50', '+1,20%', 'text-tec-success']].map(([s, p, c]) => (
              <div key={s} className="flex justify-between items-center p-3 bg-white border border-slate-200 rounded-xl">
                <div>
                  <span className="text-sm font-bold text-tec-text">{s}</span>
                  <p className="text-xs text-tec-muted">{c}</p>
                </div>
                <span className="text-sm font-bold text-tec-text">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-4">
        <div className="flex justify-around items-center">
          <div className="text-center flex flex-col items-center gap-1">
            <svg aria-hidden="true" className="w-5 h-5 text-tec-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3" /></svg>
            <span className="text-[10px] font-bold text-tec-primary">Panel</span>
          </div>
          <div className="text-center flex flex-col items-center gap-1">
            <svg aria-hidden="true" className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v1m-3 6h3.677c1.219 0 2.124-.871 2.045-2.072-.074-.816-.394-1.584-.96-2.167-.567-.57-1.43-.84-2.31-.84zm2.914-.1c.463-.464.73-1.123.73-1.9 0-.78-.27-1.439-.73-1.9a2 2 0 00-2-2v2.828zM12 12l-2.036 2.036c-.305.305-.71.472-1.074.472-.363 0-.768-.167-1.074-.472L12 12z" /></svg>
            <span className="text-[10px] font-bold text-slate-400">Mercado</span>
          </div>
          <div className="text-center flex flex-col items-center gap-1">
            <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l-4 4m4-8h3l-4 4m-4 4h6m0-4v4m0 0a2 2 0 100 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="text-[10px] font-bold text-slate-400">Clientes</span>
          </div>
        </div>
      </nav>
    </div>
  );
}
