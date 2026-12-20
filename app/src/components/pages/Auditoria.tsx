const logs = [
  { hora: '10:14 h', actor: 'm.garcia', accion: 'Consulta cartera', tabla: 'portafolios' },
  { hora: '09:32 h', actor: 'a.lopez', accion: 'Alerta disparada', tabla: 'alerts' },
  { hora: '08:45 h', actor: 'admin', accion: 'Rotó secreto', tabla: 'integrations' },
  { hora: '08:12 h', actor: 'm.garcia', accion: 'Creó cliente', tabla: 'clients' },
  { hora: '07:30 h', actor: 'admin', accion: 'Actualizó política RLS', tabla: 'quotes' },
];

export default function Auditoria() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Administración y auditoría</h1>
          <p className="text-tec-muted text-sm">Integraciones, secretos y bitácora de auditoría</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Rotar secretos
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Integraciones y secretos</h3>
              <div className="space-y-3">
                {[
                  { nombre: 'Supabase', estado: 'Conectada', color: 'text-tec-success' },
                  { nombre: 'Gold API', estado: 'Conectada', color: 'text-tec-success' },
                  { nombre: 'Binance WS', estado: 'Conectada', color: 'text-tec-success' },
                  { nombre: 'Twelve Data', estado: 'Sin credenciales', color: 'text-tec-muted' },
                  { nombre: 'Alpha Vantage', estado: 'Sin credenciales', color: 'text-tec-muted' },
                  { nombre: 'Meta Graph API', estado: 'Configurada', color: 'text-tec-primary' },
                ].map((p) => (
                  <div key={p.nombre} className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-8 bg-tec-primary rounded-full" />
                      <span className="text-sm text-tec-text">{p.nombre}</span>
                    </div>
                    <span className={`text-xs font-bold ${p.estado === 'Conectada' ? 'text-tec-success bg-tec-success-l' : p.estado === 'Sin credenciales' ? 'text-tec-muted bg-slate-200 text-slate-600' : 'text-tec-primary bg-tec-primary-l'}`}>
                      {p.estado}
                    </span>
                  </div>
                ))}
              </div>
              <button className="w-full bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors mt-4">
                Rotar secretos de proveedores
              </button>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-4">Bitácora de auditoría</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="border-b border-slate-200">
                    <tr>
                      <th className="pb-3 text-xs font-semibold text-tec-muted">Hora</th>
                      <th className="pb-3 text-xs font-semibold text-tec-muted text-left">Actor</th>
                      <th className="pb-3 text-xs font-semibold text-tec-muted text-left">Acción</th>
                      <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Tabla</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((l) => (
                      <tr key={l.hora} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="py-3 text-sm text-tec-muted">{l.hora}</td>
                        <td className="py-3 text-sm text-right text-tec-text">{l.actor}</td>
                        <td className="py-3 text-sm text-right text-tec-muted">{l.accion}</td>
                        <td className="py-3 text-sm text-right text-tec-muted">{l.tabla}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
