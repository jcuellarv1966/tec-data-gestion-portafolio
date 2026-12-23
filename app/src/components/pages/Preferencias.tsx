export default function Preferencias() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Preferencias</h1>
          <p className="text-tec-muted text-sm">Configurar perfil, seguridad, umbrales y apariencia</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Guardar cambios">
            Guardar cambios
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Perfil de usuario</h3>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-tec-muted">U</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-tec-text">María Gabriela Rojas</p>
                    <p className="text-xs text-tec-muted">m.rojas@tecdata.com</p>
                  </div>
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Idioma</label>
                  <select className="mt-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Idioma">
                    <option>Español (es-ES)</option>
                    <option>Inglés</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Moneda de presentación</label>
                  <select className="mt-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Moneda de presentación">
                    <option>USD</option>
                    <option>EUR</option>
                    <option>CRC</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Tema de interfaz</label>
                  <select className="mt-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Tema de interfaz">
                    <option>Claro</option>
                    <option>Oscuro</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Umbrales de alerta predeterminados</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-tec-text">Variación de precio</label>
                  <input type="text" defaultValue="+/- 2 %" className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Variación de precio" />
                </div>
                <div>
                  <label className="text-xs font-medium text-tec-text">Volatilidad diaria</label>
                  <input type="text" defaultValue="&gt; 2,5 %" className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Volatilidad diaria" />
                </div>
                <div>
                  <label className="text-xs font-medium text-tec-text">Caída acumulada (5 días)</label>
                  <input type="text" defaultValue="-5 %" className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Caída acumulada (5 días)" />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-6">Seguridad</h3>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <p className="text-sm font-medium text-tec-text">Autenticación en dos pasos (MFA)</p>
                  <p className="text-xs text-tec-muted">TOTP activado</p>
                </div>
                <span className="bg-tec-success-l text-tec-success font-bold px-2 py-0.5 rounded-full text-xs">
                  Activado
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold" aria-hidden="true">⚠</span>
                  <span className="sr-only">Advertencia</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-amber-800">Aviso de riesgo</h3>
                  <p className="text-xs text-amber-800 mt-1">
                    Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero.
                  </p>
                  <p className="text-xs text-amber-600 mt-1">Licencia comercial de datos: vigente (acta pendiente de archivo)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
