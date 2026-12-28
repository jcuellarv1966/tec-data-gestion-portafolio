import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLiveMarketData } from '../../hooks/useLiveMarketData';
import {
  Search,
  Shield,
  RefreshCw,
  Activity,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import {
  generarSerieHistorica,
  obtenerPuntosSparkline,
  obtenerExtremos,
  fetchSerieReal,
  reescalarSerie,
  type SerieHistorica,
} from '../../hooks/useHistoricalData';

const categorias = ['Todos', 'Materias primas', 'Cripto', 'Índices', 'Acciones'];

const RANGOS: { valor: '1D' | '1S' | '1M' | '1A' | '5A'; etiqueta: string }[] = [
  { valor: '1D', etiqueta: '1 Día' },
  { valor: '1S', etiqueta: '1 Semana' },
  { valor: '1M', etiqueta: '1 Mes' },
  { valor: '1A', etiqueta: '1 Año' },
  { valor: '5A', etiqueta: '5 Años' },
];

function Sparkline({
  serie,
  color = '#3b82f6',
}: {
  serie: SerieHistorica;
  color?: string;
}) {
  const puntos = obtenerPuntosSparkline(serie, 40);
  const { min, max } = obtenerExtremos(serie);
  const rango = max - min || 1;
  const alto = 40;
  const ancho = 120;

  if (puntos.length < 2) return null;

  const path = puntos
    .map((p, i) => {
      const x = (ancho / (puntos.length - 1)) * i;
      const y = alto - ((p.precio - min) / rango) * (alto - 6) - 3;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const precioInicial = puntos[0].precio;
  const precioFinal = puntos[puntos.length - 1].precio;
  const tendencia = precioFinal >= precioInicial ? 'text-tec-success' : 'text-tec-danger';

  return (
    <div className="flex flex-col items-end gap-1">
      <svg
        className="w-32 h-10"
        viewBox={`0 0 ${ancho} ${alto}`}
        preserveAspectRatio="none"
        aria-label={`Historial ${serie.rango} de ${serie.simbolo}`}
      >
        <defs>
          <linearGradient id={`grad-${serie.simbolo}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.5" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={path}
          fill={`url(#grad-${serie.simbolo})`}
        />
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {puntos.length > 0 && (
          <circle
            cx={(ancho / (puntos.length - 1)) * (puntos.length - 1)}
            cy={alto - ((precioFinal - min) / rango) * (alto - 6) - 3}
            r="2.5"
            fill={color}
          />
        )}
      </svg>
      <span className={`text-[10px] font-semibold ${tendencia}`}>
        {serie.cambioPorcentual >= 0 ? '+' : ''}{serie.cambioPorcentual.toFixed(2)}%
      </span>
    </div>
  );
}

export default function Mercado() {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [rangoSeleccionado, setRangoSeleccionado] = useState<'1D' | '1S' | '1M' | '1A' | '5A'>('1M');
  const { activos, loading, refresh, limpiarCache, ultimaSincronizacion } = useLiveMarketData();
  const navigate = useNavigate();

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
        // Cualquier ticker sin '/' que no sea índice (incluye activos dados de
        // alta en Supabase como ANT o SHOP), en lugar de una lista fija.
        return matchBusqueda && !a.simbolo.includes('/') && !['SPX', 'IXIC'].includes(a.simbolo);
      }
      return matchBusqueda;
    });
  }, [categoriaSeleccionada, busqueda, activos]);

  // Series históricas reales por símbolo+rango (Binance/Yahoo vía proxy);
  // respaldo determinista mientras cargan o si la fuente no responde.
  // Todas se anclan para que el último punto coincida con el precio vigente.
  const [seriesReales, setSeriesReales] = useState<Record<string, SerieHistorica>>({});
  const simbolosVisiblesKey = activosFiltrados.map((a) => a.simbolo).join(',');

  useEffect(() => {
    let cancelado = false;
    const simbolos = simbolosVisiblesKey ? simbolosVisiblesKey.split(',') : [];
    // Carga por lotes concurrentes (4 en paralelo): Binance y Nasdaq no tienen
    // límite estricto de créditos/min y la caché de 5 min absorbe re-montajes.
    (async () => {
      const BATCH_SIZE = 4;
      for (let i = 0; i < simbolos.length; i += BATCH_SIZE) {
        if (cancelado) return;
        const lote = simbolos.slice(i, i + BATCH_SIZE);
        const resultados = await Promise.all(
          lote.map(async (simbolo) => ({
            simbolo,
            serie: await fetchSerieReal(simbolo, rangoSeleccionado),
          })),
        );
        if (cancelado) return;
        const nuevas: Record<string, SerieHistorica> = {};
        for (const { simbolo, serie } of resultados) {
          if (serie) nuevas[`${simbolo}|${rangoSeleccionado}`] = serie;
        }
        if (Object.keys(nuevas).length > 0) {
          setSeriesReales((prev) => ({ ...prev, ...nuevas }));
        }
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [simbolosVisiblesKey, rangoSeleccionado]);

  const seriesHistoricas = useMemo(() => {
    return activosFiltrados.map((a) => {
      try {
        const base =
          seriesReales[`${a.simbolo}|${rangoSeleccionado}`] ??
          generarSerieHistorica(a.simbolo, rangoSeleccionado);
        const precioVigente = parseFloat(a.precio.replace(/\./g, '').replace(',', '.'));
        return reescalarSerie(base, precioVigente);
      } catch {
        return null;
      }
    });
  }, [activosFiltrados, rangoSeleccionado, seriesReales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Mercado (Datos en Vivo)</h1>
          <p className="text-tec-muted text-sm">
            Cotizaciones bursátiles, commodities y criptomonedas en tiempo real vía API (RF-03)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSeriesReales({});
              limpiarCache();
            }}
            disabled={loading}
            className="bg-white border border-slate-200 text-slate-700 font-semibold px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm text-sm flex items-center gap-1.5 disabled:opacity-50"
            title="Limpia la caché local de cotizaciones e históricos y vuelve a consultar las APIs"
          >
            <Trash2 size={15} /> Limpiar caché
          </button>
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

      {/* Selector de rango temporal para series históricas (RF-02) */}
      <div className="flex gap-2 items-center mb-4">
        <span className="text-xs font-semibold text-tec-muted uppercase tracking-wider">
          Rango de serie histórica
        </span>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          {RANGOS.map((r) => (
            <button
              key={r.valor}
              onClick={() => setRangoSeleccionado(r.valor)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                rangoSeleccionado === r.valor
                  ? 'bg-white text-tec-primary shadow-sm'
                  : 'text-slate-600 hover:text-tec-text'
              }`}
              aria-label={`Rango: ${r.etiqueta}`}
              aria-pressed={rangoSeleccionado === r.valor}
            >
              {r.etiqueta}
            </button>
          ))}
        </div>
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

        {/* Aviso explícito cuando hay precios de referencia sin confirmar en vivo */}
        {activosFiltrados.some((a) => a.estado === 'stale') && (
          <div
            role="status"
            className="mb-4 flex items-center gap-2 rounded-xl bg-tec-warning-l px-4 py-2.5 text-xs font-medium text-tec-warning"
          >
            <AlertTriangle size={15} />
            <span>
              Precios marcados como <strong>stale</strong>: son valores de referencia porque el proveedor
              no respondió o está limitado. No los use como cotizaciones en vivo.
            </span>
          </div>
        )}

        {/* Tarjetas de cotización con sparkline (RF-01) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {activosFiltrados.length === 0 ? (
            <div className="col-span-full py-8 text-center text-tec-muted text-sm">
              No se encontraron activos que coincidan con la búsqueda o categoría seleccionada.
            </div>
          ) : (
            activosFiltrados.map((a) => {
              const serie = seriesHistoricas.find((s) => s?.simbolo === a.simbolo);
              return (
                <div
                  key={a.simbolo}
                  className="card p-5 hover:shadow-md transition-shadow group cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/mercado/${encodeURIComponent(a.simbolo)}`);
                    }
                  }}
                  onClick={() => navigate(`/mercado/${encodeURIComponent(a.simbolo)}`)}
                  aria-label={`Cotización de ${a.simbolo} · ${a.nombre} · ${a.precio}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <Link
                      to={`/mercado/${encodeURIComponent(a.simbolo)}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-tec-muted hover:text-tec-primary transition-colors"
                      aria-label={`Ver detalle de ${a.simbolo}`}
                    >
                      <Activity size={16} className="text-tec-primary" />
                    </Link>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        a.estado === 'stale'
                          ? 'bg-tec-warning-l text-tec-warning'
                          : a.estado === 'manual'
                            ? 'bg-slate-100 text-slate-600'
                            : a.up
                              ? 'bg-tec-success-l text-tec-success'
                              : 'bg-tec-danger-l text-tec-danger'
                      }`}
                    >
                      {a.estado === 'stale' ? 'stale · referencia' : a.estado}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-2xl font-extrabold text-tec-text font-mono">
                      {a.precio}
                    </span>
                    <span className={`text-sm font-bold ${a.up ? 'text-tec-success' : 'text-tec-danger'}`}>
                      {a.cambio}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-tec-muted mb-1">
                      <span>{a.nombre}</span>
                      <span>{a.proveedor}</span>
                    </div>
                    {serie ? (
                      <Sparkline serie={serie} />
                    ) : (
                      <div className="flex items-end gap-1 h-10 w-32">
                        <span className="text-[10px] text-tec-muted">Sin datos</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs text-tec-muted">
                    <Shield size={12} />
                    <span>Últ. sync: {ultimaSincronizacion}</span>
                  </div>
                </div>
              );
            })
          )}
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
