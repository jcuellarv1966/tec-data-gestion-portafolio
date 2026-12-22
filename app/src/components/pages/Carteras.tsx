import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CARTERAS, POSICIONES } from '../../data/mockData.js';
import { Briefcase, TrendingUp, TrendingDown, Plus, Download, Shield, PieChart } from 'lucide-react';

export default function Carteras() {
  const [filtroCartera, setFiltroCartera] = useState<string>('Todas');

  // Calcular valor total consolidado
  const valorTotal = CARTERAS.reduce((acc, c) => {
    const num = parseFloat(c.valor.replace('USD ', '').replace(/\./g, '').replace(',', '.'));
    return acc + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Cabecera y acciones */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-tec-text flex items-center gap-2">
            <Briefcase className="text-tec-primary" size={26} /> Carteras de Inversión (Sprint 2)
          </h1>
          <p className="text-tec-muted text-sm">Gestión de portafolios, posiciones consolidadas y rentabilidad en tiempo real (T2.1)</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/carteras/1/nuevo-movimiento"
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm flex items-center gap-2"
          >
            <Plus size={16} /> Nuevo movimiento
          </Link>
        </div>
      </div>

      {/* Tarjetas resumen de carteras */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CARTERAS.map((c) => {
          const isSelected = filtroCartera === c.nombre;
          return (
            <div
              key={c.nombre}
              onClick={() => setFiltroCartera(isSelected ? 'Todas' : c.nombre)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFiltroCartera(isSelected ? 'Todas' : c.nombre);
                }
              }}
              role="button"
              tabIndex={0}
              className={`card p-6 cursor-pointer transition-all border-2 ${
                isSelected ? 'border-tec-primary bg-blue-50/20 shadow-md' : 'border-slate-200 hover:border-slate-300'
              }`}
              aria-label={`Cartera ${c.nombre}, rentabilidad ${c.rentabilidad}, valor ${c.valor}`}
              aria-pressed={isSelected}
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-base font-bold text-tec-text">{c.nombre}</h3>
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${
                  c.rentabilidad.startsWith('+') ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'
                }`} aria-label={c.rentabilidad.startsWith('+') ? 'Rentabilidad al alza' : 'Rentabilidad a la baja'}>
                  {c.rentabilidad.startsWith('+') ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {c.rentabilidad}
                </span>
              </div>
              <p className="text-3xl font-extrabold text-tec-text mb-2 font-mono">{c.valor}</p>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-tec-muted font-medium">
                  <span>Progreso del objetivo</span>
                  <span>{c.objetivoPct}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-tec-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(c.objetivoPct || 0, 100)}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-tec-muted text-right">Meta: {c.objetivoTexto || c.objetivo}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumen Global */}
      <div className="card p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-lg">
        <div className="space-y-1">
          <span className="text-xs uppercase tracking-wider text-blue-300 font-semibold flex items-center gap-1.5">
            <PieChart size={16} /> Valor Total Consolidado
          </span>
          <p className="text-3xl font-extrabold font-mono">
            USD {valorTotal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-slate-300">
            Portafolios activos bajo gestión y auditoría RLS en Supabase.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-right">
            <span className="text-[10px] uppercase text-slate-400 block">Rentabilidad Global</span>
            <span className="text-sm font-bold text-tec-success">+4,65%</span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-right">
            <span className="text-[10px] uppercase text-slate-400 block">Activos en Cartera</span>
            <span className="text-sm font-bold text-white">{POSICIONES.length} posiciones</span>
          </div>
        </div>
      </div>

      {/* Posiciones actuales */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3">
          <div>
            <h3 className="text-base font-bold text-tec-text">Posiciones en Cartera</h3>
            <p className="text-xs text-tec-muted">Desglose de activos y valoración en tiempo real</p>
          </div>
          <div className="flex gap-2 items-center">
            {filtroCartera !== 'Todas' && (
              <span className="text-xs bg-blue-100 text-blue-800 font-semibold px-2.5 py-1 rounded-lg">
                Cartera: {filtroCartera}
                <button onClick={() => setFiltroCartera('Todas')} className="ml-2 font-bold hover:text-red-600" aria-label="Quitar filtro de cartera">×</button>
              </span>
            )}
            <button className="bg-white text-tec-text border border-slate-200 font-bold px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors text-xs flex items-center gap-1.5 shadow-sm">
              <Download size={14} /> Exportar CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Cantidad</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Medio (USD)</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Último</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Valor Total</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">P&L</th>
              </tr>
            </thead>
            <tbody>
              {POSICIONES.map((p) => (
                <tr key={p.activo} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 text-sm font-bold text-tec-text">
                    <Link to={`/mercado/${encodeURIComponent(p.activo)}`} className="hover:text-tec-primary transition-colors">
                      {p.activo}
                    </Link>
                  </td>
                  <td className="py-3.5 text-sm text-right text-tec-muted font-mono">{p.cantidad}</td>
                  <td className="py-3.5 text-sm text-right text-tec-muted font-mono">{p.precioMedio}</td>
                  <td className="py-3.5 text-sm text-right text-tec-text font-mono font-medium">{p.precioUltimo}</td>
                  <td className="py-3.5 text-sm text-right text-tec-text font-mono font-bold">{p.valor}</td>
                  <td className="py-3.5 text-sm text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      p.up ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'
                    }`} aria-label={p.up ? 'Ganancia' : 'Pérdida'}>
                      {p.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {p.pnl}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-100">
          <span className="text-xs text-tec-muted flex items-center gap-1">
            <Shield size={14} className="text-tec-primary" /> Datos protegidos por políticas RLS en Supabase (Sprint 2).
          </span>
          <span className="text-xs text-tec-muted font-mono">Actualizado hace un momento</span>
        </div>
      </div>
    </div>
  );
}
