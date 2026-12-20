export default function Publicaciones() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Publicaciones y contenidos</h1>
          <p className="text-tec-muted text-sm">Programación de publicaciones vía Meta Graph API</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-teal text-white font-bold px-4 py-2 rounded-xl hover:bg-teal-600 transition-colors">
            Nueva publicación
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-tec-primary-l rounded-lg flex items-center justify-center">
              <span className="text-tec-primary font-bold text-sm">M</span>
            </div>
            <div>
              <p className="text-sm font-medium text-tec-text">Meta Graph API</p>
              <p className="text-xs text-tec-muted">Conectada · Página: Cetpro TEC DATA</p>
            </div>
          </div>
          <div className="flex justify-between items-center mt-4">
            <span className="text-xs text-tec-muted">Próxima publicación</span>
            <span className="text-xs font-medium text-tec-text">20/12/2026 10:00</span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold text-tec-warning">2 pendientes</span>
          </div>
          <div className="space-y-2">
            <div className="text-xs text-tec-muted">Oportunidades de inversión Q4 2026</div>
            <p className="text-xs text-tec-muted text-right">20/12/2026 10:00</p>
          </div>
          <div className="text-xs text-tec-muted">Análisis del precio del oro</div>
          <p className="text-xs text-tec-muted text-right">22/12/2026 09:00</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold text-tec-primary">Publicada</span>
          </div>
          <div className="space-y-2">
            <div className="text-xs text-tec-muted">Cartera modelo: rentabilidad noviembre</div>
            <p className="text-xs text-tec-muted text-right">18/12/2026 14:00</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Programar nueva publicación</h3>
        </div>
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Texto de la publicación</label>
            <textarea
              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              rows={4}
              placeholder="Descubre las oportunidades del oro y Bitcoin esta semana…"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Fecha y hora</label>
              <input type="datetime-local" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Fecha y hora" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Canal</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none">
                <option>Facebook · Página Cetpro TEC DATA</option>
                <option>Instagram</option>
                <option>LinkedIn</option>
              </select>
            </div>
          </div>
          <div className="border border-slate-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-tec-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-tec-text">Agregar video o imagen</p>
                <p className="text-xs text-tec-muted">MP4 · JPG · PNG · Máx. 100 MB</p>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
              Programar publicación
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
