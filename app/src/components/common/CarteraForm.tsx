import React from 'react';

interface CarteraFormProps {
  nombreCuenta: string;
  setNombreCuenta: (v: string) => void;
  saldoInicial: string;
  setSaldoInicial: (v: string) => void;
  moneda: string;
  setMoneda: (v: string) => void;
  nombreCartera: string;
  setNombreCartera: (v: string) => void;
  objetivoCartera: string;
  setObjetivoCartera: (v: string) => void;
  benchmark: string;
  setBenchmark: (v: string) => void;
  horizonte: string;
  setHorizonte: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onVolver?: () => void;
  loading: boolean;
  textoBoton?: string;
  mostrarVolver?: boolean;
}

export default function CarteraForm({
  nombreCuenta,
  setNombreCuenta,
  saldoInicial,
  setSaldoInicial,
  moneda,
  setMoneda,
  nombreCartera,
  setNombreCartera,
  objetivoCartera,
  setObjetivoCartera,
  benchmark,
  setBenchmark,
  horizonte,
  setHorizonte,
  onSubmit,
  onVolver,
  loading,
  textoBoton = 'Finalizar y Guardar',
  mostrarVolver = true,
}: CarteraFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="nombre-cuenta" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombre de cuenta</label>
          <input
            id="nombre-cuenta"
            type="text"
            value={nombreCuenta}
            onChange={(e) => setNombreCuenta(e.target.value)}
            required
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="saldo-inicial" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Saldo inicial ($)</label>
          <input
            id="saldo-inicial"
            type="number"
            step="0.01"
            value={saldoInicial}
            onChange={(e) => setSaldoInicial(e.target.value)}
            required
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="moneda" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Moneda</label>
          <select
            id="moneda"
            value={moneda}
            onChange={(e) => setMoneda(e.target.value)}
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            aria-label="Moneda"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="CRC">CRC (₡)</option>
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="nombre-cartera" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombre de cartera</label>
          <input
            id="nombre-cartera"
            type="text"
            value={nombreCartera}
            onChange={(e) => setNombreCartera(e.target.value)}
            required
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="benchmark" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Benchmark</label>
          <select
            id="benchmark"
            value={benchmark}
            onChange={(e) => setBenchmark(e.target.value)}
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            aria-label="Benchmark"
          >
            <option value="S&P 500">S&P 500</option>
            <option value="NASDAQ 100">NASDAQ 100</option>
            <option value="MSCI World">MSCI World</option>
            <option value="Euro Stoxx 50">Euro Stoxx 50</option>
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="horizonte" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Horizonte de inversión</label>
          <select
            id="horizonte"
            value={horizonte}
            onChange={(e) => setHorizonte(e.target.value)}
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            aria-label="Horizonte de inversión"
          >
            <option value="1-3 años">1-3 años (Corto)</option>
            <option value="3-5 años">3-5 años (Mediano)</option>
            <option value="5+ años">5+ años (Largo)</option>
            <option value="Largo plazo">Largo plazo</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 mt-4">
        <label htmlFor="objetivo" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Objetivo de inversión (monto meta USD)</label>
        <input
          id="objetivo"
          type="number"
          step="any"
          value={objetivoCartera}
          onChange={(e) => setObjetivoCartera(e.target.value)}
          placeholder="0"
          className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
        />
      </div>

      <div className="flex gap-2 pt-4">
        {mostrarVolver && onVolver && (
          <button
            type="button"
            onClick={onVolver}
            className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors"
          >
            ← Volver al Paso 1
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className={`${mostrarVolver && onVolver ? 'w-1/2' : 'w-full'} bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50`}
        >
          {loading ? 'Guardando cartera…' : textoBoton}
        </button>
      </div>
    </form>
  );
}
