import { useEffect, useRef } from 'react';
import { CARTERAS } from '../../data/mockData.js';
import { useNavigate } from 'react-router-dom';
import { useLiveMarketData } from '../../hooks/useLiveMarketData';

export default function Dashboard() {
  const { activos, loading, ultimaSincronizacion } = useLiveMarketData();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const hoy = new Date().toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    if (titleRef.current) titleRef.current.focus();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 ref={titleRef} tabIndex={-1} className="text-2xl font-bold text-tec-text outline-none">Panel de mercado</h1>
          <p className="text-tec-muted text-sm">{activos.length} activos en tiempo real · {hoy}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/mercado/nuevo')} className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors" aria-label="Nuevo activo">
            Nuevo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CARTERAS.map((c) => (
          <div key={c.nombre} className="card">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">{c.nombre}</h3>
              <span className="text-xs font-bold text-tec-success">{c.rentabilidad}</span>
            </div>
            <p className="text-lg font-bold text-tec-text whitespace-nowrap">{c.valor}</p>
            <p className="text-xs text-tec-muted">{c.objetivoPct}% del objetivo · {c.objetivoTexto}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-tec-text">Cotizaciones</h2>
            <p className="text-tec-muted text-sm">Precio, variación 24h y tendencia intradía</p>
          </div>
          <div className="text-xs text-tec-muted">
            {loading ? 'Actualizando cotizaciones…' : `Sincronizado: ${ultimaSincronizacion}`}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
              <caption className="sr-only">Tabla de cotizaciones de activos</caption>
            <thead className="border-b border-slate-200">
              <tr>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted">Símbolo</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Precio</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Variación 24h</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
              </tr>
            </thead>
            <tbody>
              {activos.map((a) => (
                <tr
                  key={a.simbolo}
                  className="border-b border-slate-50 hover:bg-slate-50/50 cursor-pointer focus:outline-none focus:bg-slate-100"
                  tabIndex={0}
                  aria-label={`Ver detalle de ${a.simbolo}`}
                  onClick={() => navigate(`/mercado/${encodeURIComponent(a.simbolo)}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/mercado/${encodeURIComponent(a.simbolo)}`);
                    }
                  }}
                >
                  <td className="py-3 text-sm font-medium text-tec-text">{a.simbolo}</td>
                  <td className="py-3 text-sm text-right text-tec-text">{a.precio}</td>
                  <td className={`py-3 text-sm text-right font-bold ${a.up ? 'text-tec-success' : 'text-tec-danger'}`}>
                    {a.up ? <span aria-label="Subida">▲</span> : <span aria-label="Bajada">▼</span>} {a.cambio}
                  </td>
                  <td className={`py-3 text-sm text-right ${a.estado === 'stale' ? 'font-bold text-tec-warning' : 'text-tec-muted'}`}>
                    {a.estado === 'stale' ? 'stale · referencia' : a.estado}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <span className="text-xs text-tec-muted">Cotizaciones en vivo vía API (Gold API · Binance · Finnhub · TradingView).</span>
          <span className="text-xs text-tec-muted">Últ. sync: {ultimaSincronizacion}</span>
        </div>
      </div>
    </div>
  );
}
