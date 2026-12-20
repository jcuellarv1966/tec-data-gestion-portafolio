export default function DetalleCartera() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Cartera Principal</h1>
          <p className="text-tec-muted text-sm">Supervisar posiciones, evolución y distribución</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Nuevo movimiento
          </button>
          <button className="bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
            Descargar reporte
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-4">Evolución del valor (30 días)</h3>
              <div className="h-80 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center">
                <span className="text-tec-muted">[Gráfico de evolución - implementar con ApexCharts]</span>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Valor de cartera</h3>
              <p className="text-2xl font-bold text-tec-text mt-1">USD 84.250,00</p>
              <p className="text-xs text-tec-success mt-1">+6,2% YTD</p>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">P&L no realizado</h3>
              <p className="text-2xl font-bold text-tec-success mt-1">USD 1.984,00</p>
              <p className="text-xs text-tec-success mt-1">+4,10%</p>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Efectivo disponible</h3>
              <p className="text-2xl font-bold text-tec-text mt-1">USD 12.500,00</p>
              <p className="text-xs text-tec-muted mt-1">Disponible para nuevas posiciones</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-text">Posiciones</h3>
          <span className="text-xs text-tec-muted">5 posiciones activas</span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-slate-200">
            <tr>
              <th className="pb-3 text-xs font-semibold text-tec-muted">Activo</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Cantidad</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Precio medio</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Último precio</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Valor</th>
              <th className="pb-3 text-xs font-semibold text-tec-muted text-right">P&L</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="py-3 text-sm font-medium text-tec-text">AAPL</td>
              <td className="py-3 text-sm text-right text-tec-muted">120</td>
              <td className="py-3 text-sm text-right text-tec-muted">210,50</td>
              <td className="py-3 text-sm text-right text-tec-text">218,50</td>
              <td className="py-3 text-sm text-right text-tec-text">26.220,00</td>
              <td className="py-3 text-sm text-right font-bold text-tec-success">+960,00</td>
            </tr>
            <tr className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="py-3 text-sm font-medium text-tec-text">MSFT</td>
              <td className="py-3 text-sm text-right text-tec-muted">60</td>
              <td className="py-3 text-sm text-right text-tec-muted">375,00</td>
              <td className="py-3 text-sm text-right text-tec-text">382,10</td>
              <td className="py-3 text-sm text-right text-tec-text">22.926,00</td>
              <td className="py-3 text-sm text-right font-bold text-tec-success">+426,00</td>
            </tr>
            <tr className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="py-3 text-sm font-medium text-tec-text">NVDA</td>
              <td className="py-3 text-sm text-right text-tec-muted">200</td>
              <td className="py-3 text-sm text-right text-tec-muted">128,00</td>
              <td className="py-3 text-sm text-right text-tec-text">134,20</td>
              <td className="py-3 text-sm text-right text-tec-text">26.840,00</td>
              <td className="py-3 text-sm text-right font-bold text-tec-success">+1.240,00</td>
            </tr>
            <tr className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="py-3 text-sm font-medium text-tec-text">BTC/USD</td>
              <td className="py-3 text-sm text-right text-tec-muted">0,25</td>
              <td className="py-3 text-sm text-right text-tec-muted">98.000,00</td>
              <td className="py-3 text-sm text-right text-tec-text">97.432,10</td>
              <td className="py-3 text-sm text-right text-tec-text">24.358,03</td>
              <td className="py-3 text-sm text-right font-bold text-tec-danger">-142,00</td>
            </tr>
            <tr className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="py-3 text-sm font-medium text-tec-text">XAU/USD</td>
              <td className="py-3 text-sm text-right text-tec-muted">10,0</td>
              <td className="py-3 text-sm text-right text-tec-muted">3.620,00</td>
              <td className="py-3 text-sm text-right text-tec-text">3.657,75</td>
              <td className="py-3 text-sm text-right text-tec-text">36.577,50</td>
              <td className="py-3 text-sm text-right font-bold text-tec-success">+377,50</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
