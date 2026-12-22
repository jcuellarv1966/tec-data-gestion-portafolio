export default function AvisoRiesgo() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Aviso de riesgo y licencia</h1>
          <p className="text-tec-muted text-sm">Información legal y de cumplimiento de datos de mercado</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Archivar acta de riesgo">
            Archivar acta
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-1">
          <div className="card">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center">
                  <svg aria-hidden="true" className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.33-2.694-1.33-3.464 0L3.34 16c-.77 1.33-.123 3 .526 4z" /></svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-amber-800">Aviso de riesgo</h3>
                  <p className="text-xs text-amber-800 mt-1">
                    Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero. Tec Data no se hace responsable por decisiones de inversión basadas en esta información.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 bg-white border border-slate-200 rounded-xl p-4">
              <h3 className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Licencia comercial de datos</h3>
              <div className="mt-2">
                <p className="text-xs text-tec-muted">Proveedor</p>
                <p className="text-xs font-medium text-tec-text">Gold API · Twelve Data · Binance · Alpha Vantage · Meta Graph API</p>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <p className="text-xs text-tec-muted">Estado</p>
                  <p className="text-xs font-medium text-tec-success">Vigente</p>
                </div>
                <div>
                  <p className="text-xs text-tec-muted">Acta</p>
                  <p className="text-xs font-medium text-tec-warning">Pendiente de archivo</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Modos de datos</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-tec-success-l rounded-lg flex items-center justify-center">
                    <span className="text-tec-success font-bold text-sm">live</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-tec-text">En vivo</p>
                    <p className="text-xs text-tec-muted">Datos de proveedores comerciales</p>
                  </div>
                  <span className="text-xs text-tec-muted text-right">Licencia vigente</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-tec-warning-l rounded-lg flex items-center justify-center">
                    <span className="text-tec-warning font-bold text-sm">cached</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-tec-text">Caché</p>
                    <p className="text-xs text-tec-muted">Datos almacenados localmente</p>
                  </div>
                  <span className="text-xs text-tec-muted text-right">Hasta 15 min de antelación</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-tec-muted-l rounded-lg flex items-center justify-center">
                    <span className="text-tec-muted font-bold text-sm">fallback</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-tec-text">Fallback</p>
                    <p className="text-xs text-tec-muted">Serie determinista simulada</p>
                  </div>
                  <span className="text-xs text-tec-muted text-right">Sin licencia comercial</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-tec-danger-l rounded-lg flex items-center justify-center">
                    <span className="text-tec-danger font-bold text-sm">error</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-tec-text">Error</p>
                    <p className="text-xs text-tec-muted">Proveedor no disponible</p>
                  </div>
                  <span className="text-xs text-tec-muted text-right">Sin datos</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
