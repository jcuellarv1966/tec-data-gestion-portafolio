const leads = [
  { nombre: 'Carlos Ruiz', empresa: 'Inversiones Ruiz', estado: 'Contactado', valor: 'USD 50.000', fecha: '18/12/2026', gestor: 'M. García' },
  { nombre: 'Ana López', empresa: 'López Capital', estado: 'En negociación', valor: 'USD 120.000', fecha: '17/12/2026', gestor: 'M. García' },
  { nombre: 'Pedro Sánchez', empresa: 'Sánchez Asesores', estado: 'Nuevo', valor: 'USD 30.000', fecha: '16/12/2026', gestor: 'A. López' },
  { nombre: 'Elena Vargas', empresa: 'Vargas & Asociados', estado: 'Pendiente', valor: 'USD 45.000', fecha: '14/12/2026', gestor: 'M. García' },
];

export default function CRMLeads() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">CRM de leads</h1>
          <p className="text-tec-muted text-sm">Captación y seguimiento de clientes potenciales</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Nuevo lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Leads totales</p>
              <p className="text-2xl font-bold text-tec-text">42</p>
            </div>
            <span className="text-sm font-bold text-tec-success">+5 este mes</span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Contactados</p>
              <p className="text-2xl font-bold text-tec-text">28</p>
            </div>
            <span className="text-sm font-bold text-tec-success">67% respuesta</span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">En negociación</p>
              <p className="text-2xl font-bold text-tec-text">9</p>
            </div>
            <span className="text-sm font-bold text-tec-warning">activos</span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Convertidos</p>
              <p className="text-2xl font-bold text-tec-text">5</p>
            </div>
            <span className="text-sm font-bold text-tec-primary">clientes nuevos</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-tec-text">Leads en pipeline</h3>
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl text-sm hover:bg-blue-700 transition-colors">
            Nuevo lead
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Lead</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Empresa</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Valor estimado</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Último contacto</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Gestor</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.nombre} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 text-sm font-medium text-tec-text">{l.nombre}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{l.empresa}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{l.estado}</td>
                  <td className="py-3 text-sm text-right text-tec-text">{l.valor}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{l.fecha}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{l.gestor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
