const reportes = [
  { nombre: 'Estado de cartera Q4', formato: 'PDF', fecha: '19/12/2026', tamaño: '245 KB', estado: 'Listo' },
  { nombre: 'Movimientos noviembre', formato: 'CSV', fecha: '18/12/2026', tamaño: '112 KB', estado: 'Listo' },
  { nombre: 'Auditoría de accesos', formato: 'PDF', fecha: '17/12/2026', tamaño: '410 KB', estado: 'Listo' },
  { nombre: 'Valoración mensual', formato: 'PDF', fecha: '15/12/2026', tamaño: '312 KB', estado: 'Listo' },
];

export default function Reportes() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Reportes</h1>
          <p className="text-tec-muted text-sm">Generación de reportes PDF y CSV</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Generar reporte">
            Generar reporte
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Tipo de reporte</h3>
              <div className="flex gap-3 mt-4">
                <button className="px-4 py-2 text-sm font-medium text-tec-primary border border-tec-primary rounded-xl bg-tec-primary-l" aria-label="Estado de cartera · PDF" aria-pressed="true">
                  Estado de cartera · PDF
                </button>
                <button className="px-4 py-2 text-sm font-medium text-tec-text border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors" aria-label="Movimientos · CSV" aria-pressed="false">
                  Movimientos · CSV
                </button>
                <button className="px-4 py-2 text-sm font-medium text-tec-text border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors" aria-label="Auditoría · PDF" aria-pressed="false">
                  Auditoría · PDF
                </button>
              </div>
              <div className="mt-6">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Filtros</label>
                <div className="flex gap-4 mt-2">
                  <input type="date" className="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Fecha desde" />
                  <input type="date" className="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Fecha hasta" />
                </div>
              </div>
              <button className="mt-4 w-full bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Generar reporte">
                Generar reporte
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Reportes generados recientemente</h3>
              <div className="mt-4 space-y-3">
                {reportes.map((r) => (
                  <div key={r.nombre} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-tec-text">{r.nombre}</p>
                      <p className="text-xs text-tec-muted">{r.fecha} · {r.tamaño}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${r.estado === 'Listo' ? 'text-tec-success' : 'text-tec-danger'}`}>{r.estado}</span>
                      <button className="text-tec-primary text-sm font-medium underline underline-offset-4 hover:text-tec-primary" aria-label="Descargar {r.nombre}">
                        Descargar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
