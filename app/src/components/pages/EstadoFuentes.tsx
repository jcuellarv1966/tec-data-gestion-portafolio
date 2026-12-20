const proveedores = [
  { nombre: 'Supabase', tipo: 'Backend y autenticación', estado: 'Operativa', latencia: '12 ms', color: 'text-tec-success' },
  { nombre: 'Gold API', tipo: 'Metales y materias primas', estado: 'Operativa', latencia: '828 ms', color: 'text-tec-success' },
  { nombre: 'Binance WS', tipo: 'Criptomonedas (tiempo real)', estado: 'Operativa', latencia: '708 ms', color: 'text-tec-success' },
  { nombre: 'Twelve Data', tipo: 'Acciones y divisas', estado: 'Sin credenciales', latencia: '—', color: 'text-tec-muted' },
  { nombre: 'Alpha Vantage', tipo: 'Datos fundamentales', estado: 'Sin credenciales', latencia: '—', color: 'text-tec-muted' },
  { nombre: 'Meta Graph API', tipo: 'Redes sociales', estado: 'Configurada', latencia: '1,2 s', color: 'text-tec-primary' },
];

export default function EstadoFuentes() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Estado de fuentes de mercado</h1>
          <p className="text-tec-muted text-sm">Conectividad y latencia de proveedores de datos</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Actualizar estado
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Estado general</h3>
            <p className="text-sm font-medium text-tec-text">5 de 6 fuentes operativas</p>
          </div>
          <span className="text-xs text-tec-muted">Última sincronización: hace 2 min</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Proveedor</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Tipo</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Latencia</th>
              </tr>
            </thead>
            <tbody>
              {proveedores.map((p) => (
                <tr key={p.nombre} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 text-sm font-medium text-tec-text">{p.nombre}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{p.tipo}</td>
                  <td className="py-3 text-sm text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${p.estado === 'Operativa' ? 'bg-tec-success-l text-tec-success' : p.estado === 'Configurada' ? 'bg-tec-primary-l text-tec-primary' : 'bg-tec-muted-l text-tec-muted'}`}>
                      {p.estado}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted">{p.latencia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
