const reglas = [
  { simbolo: 'BTC/USD', condicion: 'Precio >', umbral: '100.000', estado: 'Activa', notificacion: 'Correo', disparo: '—', color: 'text-tec-success' },
  { simbolo: 'XAU/USD', condicion: 'Variación 24h >', umbral: '+1%', estado: 'Disparada', notificacion: 'Correo', disparo: '10:14 h', color: 'text-tec-danger' },
  { simbolo: 'AAPL', condicion: 'Volatilidad >', umbral: '2,5%', estado: 'Activa', notificacion: 'In-app', disparo: '—', color: 'text-tec-success' },
  { simbolo: 'NVDA', condicion: 'Precio <', umbral: '120,00', estado: 'Disparada', notificacion: 'Correo + in-app', disparo: '09:32 h', color: 'text-tec-danger' },
  { simbolo: 'TSLA', condicion: 'Variación 24h >', umbral: '+3%', estado: 'Activa', notificacion: 'In-app', disparo: '—', color: 'text-tec-success' },
];

export default function Alertas() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Alertas y notificaciones</h1>
          <p className="text-tec-muted text-sm">Reglas de alerta por precio, variación o volatilidad</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Nueva alerta">
            Nueva alerta
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Reglas de alerta</h3>
          <span className="text-xs text-tec-muted">5 reglas configuradas · 2 disparadas hoy</span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-slate-200">
            <tr>
              <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted">Activo</th>
              <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted">Condición</th>
              <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Umbral</th>
              <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
              <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Notificación</th>
              <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Último disparo</th>
            </tr>
          </thead>
          <tbody>
            {reglas.map((r, i) => (
              <tr key={r.simbolo} className={`border-b border-slate-50 ${i % 2 === 0 ? 'bg-slate-50' : ''}`}>
                <td className="py-3 text-sm font-medium text-tec-text">{r.simbolo}</td>
                <td className="py-3 text-sm text-right text-tec-muted">{r.condicion}</td>
                <td className="py-3 text-sm text-right text-tec-text">{r.umbral}</td>
                <td className="py-3 text-sm text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${r.color === 'text-tec-success' ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'}`}>
                    {r.estado}
                  </span>
                </td>
                <td className="py-3 text-sm text-right text-tec-muted">{r.notificacion}</td>
                <td className="py-3 text-sm text-right text-tec-muted">{r.disparo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
