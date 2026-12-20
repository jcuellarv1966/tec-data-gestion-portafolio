export default function VistaPreviaReporte() {
  return (
    <div className="flex h-screen flex-col bg-slate-50">
      <div className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-tec-text">Vista previa de reporte</h1>
            <p className="text-tec-muted text-sm">Estado de cartera Q4 · PDF</p>
          </div>
          <div className="flex gap-2">
            <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
              Descargar PDF
            </button>
            <button className="bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
              Enviar por correo
            </button>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-8 bg-tec-success rounded-full" />
              <span className="text-sm font-bold text-tec-success">Listo</span>
            </div>
            <span className="text-sm text-tec-muted">Reporte generado el 19/12/2026 · 245 KB</span>
          </div>

          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-tec-text">TEC DATA</h3>
              <p className="text-xs text-tec-muted">Estado de Cartera — Q4 2026</p>
            </div>
            <div className="mt-4 flex justify-between items-end">
              <div className="text-sm font-bold text-tec-text">Valoración de cartera</div>
            </div>
            <table className="w-full text-left border-collapse mt-4">
              <thead className="border-b border-slate-200">
                <tr>
                  <th className="py-2 text-xs font-semibold text-tec-muted">Activo</th>
                  <th className="py-2 text-xs font-semibold text-tec-muted text-right">Cantidad</th>
                  <th className="py-2 text-xs font-semibold text-tec-muted text-right">Valor de mercado</th>
                  <th className="py-2 text-xs font-semibold text-tec-muted text-right">P&L</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-50">
                  <td className="py-2 text-sm font-medium text-tec-text">AAPL</td>
                  <td className="py-2 text-sm text-right text-tec-muted">120</td>
                  <td className="py-2 text-sm text-right text-tec-text">26.220,00</td>
                  <td className="py-2 text-sm text-right text-tec-success">+960,00</td>
                </tr>
                <tr className="border-b border-slate-50">
                  <td className="py-2 text-sm font-medium text-tec-text">MSFT</td>
                  <td className="py-2 text-sm text-right text-tec-muted">60</td>
                  <td className="py-2 text-sm text-right text-tec-text">22.926,00</td>
                  <td className="py-2 text-sm text-right text-tec-success">+426,00</td>
                </tr>
                <tr className="border-b border-slate-50">
                  <td className="py-2 text-sm font-medium text-tec-text">NVDA</td>
                  <td className="py-2 text-sm text-right text-tec-muted">200</td>
                  <td className="py-2 text-sm text-right text-tec-text">26.840,00</td>
                  <td className="py-2 text-sm text-right text-tec-success">+1.240,00</td>
                </tr>
                <tr className="border-b border-slate-50">
                  <td className="py-2 text-sm font-medium text-tec-text">BTC/USD</td>
                  <td className="py-2 text-sm text-right text-tec-muted">0,25</td>
                  <td className="py-2 text-sm text-right text-tec-text">24.358,03</td>
                  <td className="py-2 text-sm text-right text-tec-danger">-142,00</td>
                </tr>
                <tr className="border-b border-slate-50">
                  <td className="py-2 text-sm font-medium text-tec-text">XAU/USD</td>
                  <td className="py-2 text-sm text-right text-tec-muted">10,0</td>
                  <td className="py-2 text-sm text-right text-tec-text">36.577,50</td>
                  <td className="py-2 text-sm text-right text-tec-success">+377,50</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-4 flex justify-between items-end">
              <div className="text-right">
                <p className="text-sm font-bold text-tec-text">Valor total de cartera</p>
                <p className="text-xs text-tec-muted">USD 84.250,00</p>
              </div>
              <div className="text-sm font-bold text-tec-success text-right">+6,2% YTD</div>
              <p className="text-xs text-tec-muted text-right">Efectivo: USD 12.500,00</p>
            </div>
          </div>
          <div className="bg-slate-100 p-4 border border-slate-200 rounded-lg mt-4">
            <p className="text-xs text-tec-muted">Tec Data · Datos de referencia, no asesoramiento financiero.</p>
            <p className="text-xs text-tec-muted mt-1">Generado el 19/12/2026 · Fuente: Supabase + Gold API · UTC</p>
          </div>
        </div>
      </div>
    </div>
  );
}
