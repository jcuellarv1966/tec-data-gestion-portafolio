export default function DetalleActivo() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">XAU/USD · Oro</h1>
          <p className="text-tec-muted text-sm">Cotización en vivo · Gráfico de velas, líneas y puntos</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Comprar
          </button>
          <button className="bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
            Vender
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="card">
            <div className="p-4 border-b border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Precio actual</h3>
                <span className="text-xs font-bold text-tec-success">Live</span>
              </div>
              <p className="text-3xl font-bold text-tec-text">USD 3.657,75</p>
              <p className="text-sm text-tec-muted mt-1">
                Variación 24h: <span className="text-tec-success">+0,27%</span> &nbsp;|&nbsp; Máx: 3.662,10 &nbsp;|&nbsp; Mín: 3.644,30
              </p>
              <div className="mt-4 h-64 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-center">
                <span className="text-tec-muted">[Gráfico de velas - implementar con ApexCharts]</span>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">OHLC</h3>
              <table className="w-full text-right text-sm mt-2">
                <tr><td className="text-tec-muted">Apertura</td><td className="text-tec-text">3.647,78</td></tr>
                <tr><td className="text-tec-muted">Máximo</td><td className="text-tec-text">3.662,10</td></tr>
                <tr><td className="text-tec-muted">Mínimo</td><td className="text-tec-text">3.644,30</td></tr>
                <tr><td className="text-tec-muted">Cierre</td><td className="text-tec-text">3.657,75</td></tr>
              </table>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Volumen</h3>
              <p className="text-lg font-bold text-tec-text">0</p>
              <p className="text-xs text-tec-muted mt-1">Unidades</p>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Fuente</h3>
              <p className="text-sm font-bold text-tec-primary">Gold API</p>
              <p className="text-xs text-tec-muted mt-1">Estado: live</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-text">Alertas relacionadas</h3>
          <button className="bg-tec-primary text-white font-bold px-3 py-1.5 rounded-md text-sm hover:bg-blue-700 transition-colors">
            Nueva alerta
          </button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-slate-200">
            <tr>
              <th className="pb-3 text-xs font-semibold text-tec-muted">Condición</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Umbral</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Notificación</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-50">
              <td className="py-3 text-sm text-tec-text">{'Precio > 100.000'}</td>
              <td className="py-3 text-sm text-right text-tec-text">100.000</td>
              <td className="py-3 text-sm text-right text-tec-muted">Correo</td>
              <td className="py-3 text-sm text-right text-tec-success">Activa</td>
            </tr>
            <tr className="border-b border-slate-50">
              <td className="py-3 text-sm text-tec-text">{'Variación 24h > +1%'}</td>
              <td className="py-3 text-sm text-right text-tec-text">+1%</td>
              <td className="py-3 text-sm text-right text-tec-muted">Correo + in-app</td>
              <td className="py-3 text-sm text-right text-tec-success">Activa</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
