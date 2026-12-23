export default function NuevoCliente() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-lg">TEC</span>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">Nuevo cliente</h2>
          <p className="text-sm text-tec-muted mt-2">Registro con KYC y consentimiento</p>
        </div>

        <form className="space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Pasos KYC</h3>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4].map((step, i) => (
                <div key={step} className="flex flex-col items-center gap-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-tec-primary text-white' : 'bg-slate-200 text-tec-muted'}`}>
                    {step}
                  </div>
                  <span className={i < 2 ? 'text-xs font-medium text-tec-primary' : 'text-xs text-tec-muted'}>Paso {step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombres y apellidos</label>
              <input type="text" placeholder="María Gabriela Rojas" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="María Gabriela Rojas" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Correo electrónico</label>
              <input type="email" placeholder="m.rojas@tecdata.com" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="m.rojas@tecdata.com" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Documento de identidad</label>
              <input type="text" placeholder="12.345.678-A" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="12.345.678-A" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Perfil de riesgo</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Perfil de riesgo">
                <option>Conservador</option>
                <option>Moderado</option>
                <option>Agresivo</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Teléfono</label>
              <input type="tel" placeholder="+506 0000 0000" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="+506 0000 0000" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">País de residencia</label>
              <select className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="País de residencia">
                <option>Costa Rica</option>
                <option>México</option>
                <option>Colombia</option>
                <option>Perú</option>
                <option>Chile</option>
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-6">
            <h3 className="text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4">Documentos KYC</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors">
                <div className="w-10 h-10 text-tec-muted" aria-hidden="true">📄</div>
                <p className="text-xs text-tec-muted">Identificación oficial</p>
              </div>
              <div className="aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors">
                <div className="w-10 h-10 text-tec-muted" aria-hidden="true">📄</div>
                <p className="text-xs text-tec-muted">Comprobante de domicilio</p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 mb-6">
            <input type="checkbox" id="consentimiento" className="w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1" />
            <label htmlFor="consentimiento" className="text-sm text-tec-muted leading-relaxed">
              Autorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.
            </label>
          </div>

          <div className="flex gap-2">
            <button type="button" className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="button" className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors">
              Guardar y continuar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
