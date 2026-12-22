export default function ModoOscuro() {
  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Modo oscuro</h1>
            <p className="text-sm text-slate-400">Vista de la interfaz en tema oscuro con variantes dark de las clases Tailwind</p>
          </div>
          <div className="flex gap-2">
            <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Aplicar tema oscuro">
              Aplicar tema
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
            <h3 className="text-sm font-semibold text-white">Clases Tailwind aplicadas</h3>
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2 text-sm">
                <span className="text-slate-500">bg-slate-50</span>
                <span className="text-white font-mono text-xs">bg-slate-900</span>
              </div>
              <div className="flex items-center justify-between mb-2 text-sm">
                <span className="text-slate-500">text-slate-900</span>
                <span className="text-white font-mono text-xs">text-slate-100</span>
              </div>
              <div className="flex items-center justify-between mb-2 text-sm">
                <span className="text-slate-500">border-slate-200</span>
                <span className="text-white font-mono text-xs">border-slate-700</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">text-blue-600</span>
                <span className="text-white font-mono text-xs">text-blue-400</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Vista previa: tarjeta de activo en modo oscuro</h3>
            <div className="bg-slate-950 rounded-xl border border-slate-700 p-6">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-white">XAU/USD</h4>
                <span className="text-sm font-bold text-tec-success">▲ +0,27%</span>
              </div>
              <p className="text-2xl font-bold text-tec-primary mt-2">3.657,75</p>
              <div className="mt-4 h-4 bg-slate-800 rounded-full w-1/3 overflow-hidden relative">
                <div className="h-full bg-tec-success w-1/2 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
