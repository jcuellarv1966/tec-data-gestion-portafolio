export default function NuevoMovimiento() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">Nuevo movimiento</h2>
          <p className="text-sm text-tec-muted mt-2">Registrar compra, venta, dividendo o comisión</p>
        </div>

        <form className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Tipo</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
                <option>Compra</option>
                <option>Venta</option>
                <option>Dividendo</option>
                <option>Comisión</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
                <option>AAPL</option>
                <option>MSFT</option>
                <option>NVDA</option>
                <option>BTC/USD</option>
                <option>XAU/USD</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Cantidad</label>
              <input type="number" placeholder="0" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="0" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Precio</label>
              <input type="number" placeholder="0,00" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="0,00" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Comisión</label>
            <input type="number" placeholder="0,00" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="0,00" />
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Importe estimado</p>
            <p className="text-2xl font-bold text-tec-text mt-1">USD 0,00</p>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <input type="checkbox" id="revisado" className="w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary" />
            <label htmlFor="revisado" className="text-xs text-tec-muted">He revisado los datos del movimiento</label>
          </div>

          <div className="flex gap-2 mt-6">
            <button type="button" className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="button" className="w-1/2 bg-tec-teal text-white font-bold px-4 py-3 rounded-xl hover:bg-teal-600 transition-colors">
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
