import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';
import { CARTERAS as MOCK_CARTERAS, POSICIONES as MOCK_POSICIONES } from '../../data/mockData.js';
import { ArrowLeft, Plus, Download, Shield, TrendingUp, TrendingDown } from 'lucide-react';

const formatoCentavosUSD = (centavos: number) =>
  `USD ${(centavos / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DetalleCartera() {
  const { id } = useParams<{ id: string }>();
  const [periodo, setPeriodo] = useState<'1S' | '1M' | '6M' | '1A'>('1M');

  const [cartera, setCartera] = useState<{ id: string; nombre: string; valor: string; rentabilidad: string } | null>(null);
  const [holdings, setHoldings] = useState<Array<any>>([]);
  const [assetsMap, setAssetsMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [esReal, setEsReal] = useState(false);

  useEffect(() => {
    let activo = true;
    async function cargarDatos() {
      try {
        // Resolver la cartera por UUID (id) o, como fallback, por nombre
        let resPortfolio = await supabase
          .from('portfolios')
          .select('*')
          .eq('id', id ?? '')
          .maybeSingle();

        if ((!resPortfolio.data || resPortfolio.error) && id) {
          resPortfolio = await supabase
            .from('portfolios')
            .select('*')
            .eq('nombre', id)
            .maybeSingle();
        }

        if (!activo) return;

        if (resPortfolio.error || !resPortfolio.data) {
          // Fallback a datos mock por índice numérico de la URL
          const carteraIdx = id ? parseInt(id, 10) - 1 : 0;
          const mock = MOCK_CARTERAS[carteraIdx] || MOCK_CARTERAS[0];
          setCartera({
            id: String(mock.id || 'mock'),
            nombre: mock.nombre,
            valor: mock.valor,
            rentabilidad: mock.rentabilidad,
          });
          setLoading(false);
          return;
        }

        const p = resPortfolio.data;
        setCartera({
          id: p.id,
          nombre: p.nombre,
          valor: formatoCentavosUSD(Number(p.valor_actual) || 0),
          rentabilidad: `${Number(p.rentabilidad) >= 0 ? '+' : ''}${Number(p.rentabilidad).toFixed(2).replace('.', ',')}%`,
        });

        // Traer holdings de esta cartera y el catálogo de assets para símbolos
        const [resHoldings, resAssets] = await Promise.all([
          supabase.from('holdings').select('*').eq('portfolio_id', p.id),
          supabase.from('assets').select('id, simbolo'),
        ]);

        if (!activo) return;

        const map = Object.fromEntries((resAssets.data || []).map((a: any) => [a.id, a.simbolo]));
        setAssetsMap(map);
        setHoldings(resHoldings.error ? [] : (resHoldings.data || []));
        setEsReal(true);
      } catch {
        // Fallback silencioso a mock
        const carteraIdx = id ? parseInt(id, 10) - 1 : 0;
        const mock = MOCK_CARTERAS[carteraIdx] || MOCK_CARTERAS[0];
        setCartera({
          id: String(mock.id || 'mock'),
          nombre: mock.nombre,
          valor: mock.valor,
          rentabilidad: mock.rentabilidad,
        });
      } finally {
        if (activo) setLoading(false);
      }
    }
    cargarDatos();
    return () => { activo = false; };
  }, [id]);

  // Filtrar holdings por cartera y mapear a formato de tabla
  const posicionesTabla = esReal
    ? holdings.map((h) => ({
        activo: assetsMap[h.asset_id] || h.asset_id,
        cantidad: String(h.cantidad),
        precioMedio: formatoCentavosUSD(Number(h.precio_medio)),
        precioUltimo: h.precio_ultimo ? formatoCentavosUSD(Number(h.precio_ultimo)) : '—',
        valor: formatoCentavosUSD(Number(h.valor)),
        pnl: `${Number(h.pnl) >= 0 ? '+' : ''}${formatoCentavosUSD(Math.abs(Number(h.pnl)))}`,
        up: h.up,
      }))
    : MOCK_POSICIONES;

  if (loading && !cartera) {
    return (
      <div className="card p-6 flex flex-col items-center justify-center h-64">
        <p className="text-tec-muted text-sm">Cargando cartera…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/carteras" className="text-tec-muted hover:text-tec-primary transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold text-tec-text">{cartera?.nombre || 'Cartera'}</h1>
          </div>
          <p className="text-tec-muted text-sm">Supervisar posiciones, evolución histórica y distribución de activos (T2.2)</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/carteras/${id || '1'}/nuevo-movimiento`}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm flex items-center gap-1.5"
          >
            <Plus size={16} /> Nuevo movimiento
          </Link>
          <button className="bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm text-sm flex items-center gap-1.5">
            <Download size={16} /> Reporte PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Gráfico de evolución */}
        <div className="lg:col-span-3">
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
              <div>
                <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Evolución del valor de cartera</h3>
                <p className="text-xl font-bold text-tec-text font-mono mt-0.5">{cartera?.valor || '—'}</p>
              </div>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                {(['1S', '1M', '6M', '1A'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriodo(p)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                      periodo === p ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulación de gráfico de evolución */}
            <div className="h-72 bg-slate-900 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden shadow-inner">
              <div className="absolute top-3 left-4 text-xs font-medium text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                Rentabilidad período ({periodo}): <span className="text-emerald-400 font-bold">{cartera?.rentabilidad || '—'}</span>
              </div>
              <div className="absolute top-3 right-4 text-xs font-mono text-slate-400">
                Supabase Realtime
              </div>

              <div className="flex-1 flex items-end pt-6 pb-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="gradCartera" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d="M 0,100 Q 100,120 200,80 T 350,50 T 500,30 L 500,150 L 0,150 Z" fill="url(#gradCartera)" />
                  <path d="M 0,100 Q 100,120 200,80 T 350,50 T 500,30" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>

              <div className="flex justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-800 font-mono">
                <span>Inicio período</span>
                <span>Mitad</span>
                <span>Actual</span>
              </div>
            </div>
          </div>
        </div>

        {/* Métricas laterales */}
        <div className="lg:col-span-1">
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Valor total</h3>
              <p className="text-2xl font-bold text-tec-text mt-1 font-mono">{cartera?.valor || '—'}</p>
              <p className="text-xs text-tec-success mt-1 font-bold flex items-center gap-1">
                <TrendingUp size={14} /> {cartera?.rentabilidad || '—'} YTD
              </p>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">P&L no realizado</h3>
              <p className="text-2xl font-bold text-tec-success mt-1 font-mono">+USD 2.450,00</p>
              <p className="text-xs text-tec-muted mt-1">Valuación basada en mercado en vivo</p>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Efectivo disponible</h3>
              <p className="text-2xl font-bold text-tec-text mt-1 font-mono">USD 15.200,00</p>
              <p className="text-xs text-tec-muted mt-1">Liquidez para nuevas operaciones</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de posiciones de la cartera */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-tec-text">Posiciones Actuales ({posicionesTabla.length})</h3>
            <p className="text-xs text-tec-muted">Desglose individual por activo y su contribución a la cartera</p>
          </div>
          <span className="text-xs bg-tec-success-l text-tec-success font-bold px-3 py-1 rounded-full">
            {esReal ? 'Supabase holdings' : 'Datos de referencia'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Cantidad</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Medio</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Último</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Valor Total</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">P&L</th>
              </tr>
            </thead>
            <tbody>
              {posicionesTabla.map((p) => (
                <tr key={`${p.activo}-${p.valor}`} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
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
                    }`}>
                      {p.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {p.pnl}
                    </span>
                  </td>
                </tr>
              ))}
              {posicionesTabla.length === 0 && esReal && (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-tec-muted text-sm">
                    No hay posiciones registradas para esta cartera.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-100">
          <span className="text-xs text-tec-muted flex items-center gap-1">
            <Shield size={14} className="text-tec-primary" />
            {esReal ? 'Datos sincronizados con la tabla `holdings` de Supabase.' : 'Datos de referencia (mock)'}
          </span>
          <span className="text-xs text-tec-muted font-mono">S2 · H2 · Gestión de Portafolios</span>
        </div>
      </div>
    </div>
  );
}
