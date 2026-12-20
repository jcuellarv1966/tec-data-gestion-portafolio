import { CARTERAS, POSICIONES } from '../../data/mockData.js';

export default function Carteras() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Carteras</h1>
          <p className="text-tec-muted text-sm">Carteras, posiciones y movimientos</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Nueva cartera
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CARTERAS.map((c) => (
          <div key={c.nombre} className="card">
            <div className="flex justify-between mb-2">
              <h3 className="text-lg font-bold text-tec-text">{c.nombre}</h3>
              <span className="text-xs font-bold text-tec-success">{c.rentabilidad}</span>
            </div>
            <p className="text-2xl font-bold text-tec-text">{c.valor}</p>
            <p className="text-xs text-tec-muted">{c.objetivoPct}% del objetivo · {c.objetivoTexto}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-text">Posiciones actuales</h3>
          <div className="flex gap-2">
            <button className="bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
              Exportar CSV
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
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
              {POSICIONES.map((p) => (
                <tr key={p.activo} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 text-sm font-medium text-tec-text">{p.activo}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{p.cantidad}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{p.precioMedio}</td>
                  <td className="py-3 text-sm text-right text-tec-text">{p.precioUltimo}</td>
                  <td className="py-3 text-sm text-right text-tec-text">{p.valor}</td>
                  <td className={`py-3 text-sm text-right font-bold ${p.up ? 'text-tec-success' : 'text-tec-danger'}`}>
                    {p.up ? '▲' : '▼'} {p.pnl}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
