export default function NuevaAlerta() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.33-2.694-1.33-3.464 0L3.34 16c-.77 1.33-.123 3 .526 4z" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">Nueva regla de alerta</h2>
          <p className="text-sm text-tec-muted mt-2">Define condición, umbral y canal de notificación</p>
        </div>

        <form className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
                <option>BTC/USD</option>
                <option>XAU/USD</option>
                <option>AAPL</option>
                <option>MSFT</option>
                <option>NVDA</option>
                <option>SPX</option>
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Condición</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
                <option>Precio mayor a</option>
                <option>Precio menor a</option>
                <option>{'Variación 24h > +%'}</option>
                <option>{'Variación 24h > -%'}</option>
                <option>{'Volatilidad > %'}</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Umbral</label>
              <input type="text" placeholder="100.000 USD" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="100.000 USD" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Canal</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
                <option>Correo + in-app</option>
                <option>Correo</option>
                <option>In-app</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Frecuencia de notificación</label>
            <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
              <option>Cada 15 min</option>
              <option>Cada 30 min</option>
              <option>Cada hora</option>
              <option>Una vez</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Vigente desde</label>
            <input type="date" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Vigente desde" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Vigente hasta</label>
            <input type="date" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Vigente hasta" />
          </div>

          <div className="mt-4 p-3 bg-tec-success-l border border-tec-success-200 rounded-xl">
            <div className="flex items-start gap-2">
              <span className="text-tec-success flex-shrink-0 mt-0.5">✓</span>
              <div className="text-xs text-tec-success font-bold">
                Regla activada: se notificará cuando BTC/USD supere 100.000 USD
              </div>
              <div className="text-xs text-tec-success mt-1">
                Canal: Correo + in-app · Vigencia: 19/12/2026 → 19/03/2027
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-8">
            <button type="button" className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="button" className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors">
              Crear regla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
