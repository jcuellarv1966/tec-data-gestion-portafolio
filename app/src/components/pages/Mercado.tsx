import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLiveMarketData } from '../../hooks/useLiveMarketData';
import { Search, TrendingUp, TrendingDown, Shield, RefreshCw } from 'lucide-react';

const categorias = ['Todos', 'Materias primas', 'Cripto', 'Índices', 'Acciones'];

export default function Mercado() {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const { activos, loading, refresh, ultimaSincronizacion } = useLiveMarketData();

  // Filtrado de activos por categoría y término de búsqueda (RF-03)
  const activosFiltrados = useMemo(() => {
    return activos.filter((a) => {
      const matchBusqueda =
        a.simbolo.toLowerCase().includes(busqueda.toLowerCase()) ||
        a.nombre.toLowerCase().includes(busqueda.toLowerCase());

      if (categoriaSeleccionada === 'Todos') return matchBusqueda;
      if (categoriaSeleccionada === 'Materias primas') {
        return matchBusqueda && ['XAU/USD', 'WTI/USD', 'HG/USD', 'XAG/USD'].includes(a.simbolo);
      }
      if (categoriaSeleccionada === 'Cripto') {
        return matchBusqueda && ['BTC/USD'].includes(a.simbolo);
      }
      if (categoriaSeleccionada === 'Índices') {
        return matchBusqueda && ['SPX', 'IXIC'].includes(a.simbolo);
      }
      if (categoriaSeleccionada === 'Acciones') {
        return matchBusqueda && ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA'].includes(a.simbolo);
      }
      return matchBusqueda;
    });
  }, [categoriaSeleccionada, busqueda, activos]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Mercado (Datos en Vivo)</h1>
          <p className="text-tec-muted text-sm">Cotizaciones bursátiles, commodities y criptomonedas en tiempo real vía API (RF-03)</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={refresh}
            disabled={loading}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refrescar APIs
          </button>
        </div>
      </div>

      {/* Filtros por categoría (Escritorio y móvil - RF-03) */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-2 scrollbar-none">
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaSeleccionada(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shadow-sm ${
              categoriaSeleccionada === cat
                ? 'bg-tec-primary text-white shadow-blue-500/20'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-tec-primary'
            }`}
            aria-label={`Categoría: ${cat}`}
            aria-pressed={categoriaSeleccionada === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mb-6">
          <div className="relative w-full sm:w-80">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar activos por símbolo o nombre"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 pl-10 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none transition-all"
              placeholder="Buscar por símbolo o nombre (ej. AAPL, Oro)..."
            />
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-xs text-tec-muted whitespace-hidden sm:whitespace-nowrap">
              Mostrando {activosFiltrados.length} de {activos.length} activos
            </span>
            <select
              value={categoriaSeleccionada}
              onChange={(e) => setCategoriaSeleccionada(e.target.value)}
              aria-label="Filtrar por categoría"
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none"
            >
              {categorias.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Símbolo</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombre</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio (USD)</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Variación 24h</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Fuente API</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Estado</th>
              </tr>
            </thead>
            <tbody>
              {activosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-tec-muted text-sm">
                    No se encontraron activos que coincidan con la búsqueda o categoría seleccionada.
                  </td>
                </tr>
              ) : (
                activosFiltrados.map((a) => (
                  <tr key={a.simbolo} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                    <td className="py-3.5 text-sm font-bold text-tec-text">
                      <Link to={`/mercado/${encodeURIComponent(a.simbolo)}`} className="hover:text-tec-primary transition-colors">
                        {a.simbolo}
                      </Link>
                    </td>
                    <td className="py-3.5 text-sm text-tec-muted font-medium">{a.nombre}</td>
                    <td className="py-3.5 text-sm text-right text-tec-text font-mono font-bold">{a.precio}</td>
                    <td className="py-3.5 text-sm text-right font-bold">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs ${a.up ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'}`} aria-label={a.up ? 'Precio al alza' : 'Precio a la baja'}>
                        {a.up ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {a.cambio}
                      </span>
                    </td>
                    <td className="py-3.5 text-sm text-right text-tec-primary font-medium">{a.proveedor}</td>
                    <td className="py-3.5 text-sm text-right">
                      <span className="bg-tec-success-l text-tec-success font-bold px-2.5 py-1 rounded-full text-xs inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-tec-success animate-pulse"></span>
                        {a.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-2 pt-4 border-t border-slate-100">
          <span className="text-xs text-tec-muted flex items-center gap-1">
            <Shield size={14} className="text-tec-primary" /> Datos en directo obtenidos mediante pasarela API de mercado (Gold API / Binance WS / Twelve Data).
          </span>
          <span className="text-xs text-tec-muted font-mono">Última sincronización: {ultimaSincronizacion}</span>
        </div>
      </div>
    </div>
  );
}
