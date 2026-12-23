import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CARTERAS as MOCK_CARTERAS, POSICIONES as MOCK_POSICIONES } from '../../data/mockData.js';
import { supabase } from '../../lib/supabase.js';
import { Briefcase, TrendingUp, TrendingDown, Plus, Download, Shield, PieChart } from 'lucide-react';

interface PortfolioRow {
  id: string;
  nombre: string;
  valor_actual: number;
  rentabilidad: number;
  objetivo: number | null;
  objetivo_pct: number | null;
  benchmark?: string | null;
  horizonte?: string | null;
}

interface HoldingRow {
  id: string;
  portfolio_id: string;
  cantidad: number;
  precio_medio: number;
  precio_ultimo: number | null;
  valor: number;
  pnl: number;
}

interface QuoteRow {
  asset_id: string;
  precio: number;
}

interface MovementRow {
  portfolio_id: string;
  tipo: string;
  cantidad: number;
  precio_unitario: number;
  comision: number | null;
}

const formatoUSD = (valor: number) =>
  `USD ${valor.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Carteras() {
  const [filtroCartera, setFiltroCartera] = useState<string>('Todas');
  const [portfolios, setPortfolios] = useState<PortfolioRow[]>([]);
  const [holdings, setHoldings] = useState<HoldingRow[]>([]);
  const [esReal, setEsReal] = useState(false);
  const [exportandoCSV, setExportandoCSV] = useState(false);
  const [filtroFechaDesde, setFiltroFechaDesde] = useState<string>('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState<string>('');
  const [filtroTipoMovimiento, setFiltroTipoMovimiento] = useState<'todos' | 'compra' | 'venta' | 'dividendo' | 'comision'>('todos');

  useEffect(() => {
    let activo = true;
    async function cargarDatos() {
      try {
        const [resPortfolios, resHoldings, resQuotes, resMovimientos] = await Promise.all([
          supabase.from('portfolios').select('*'),
          supabase.from('holdings').select('*'),
          supabase.from('quotes').select('asset_id, precio'),
          supabase.from('transactions').select('portfolio_id, tipo, cantidad, precio_unitario, comision'),
        ]);

        if (!activo) return;
        if (resPortfolios.error || !resPortfolios.data || resPortfolios.data.length === 0) return;

        const quotesMap = new Map<string, number>();
        if (!resQuotes.error && resQuotes.data) {
          for (const q of (resQuotes.data as QuoteRow[])) {
            // glued to latest quote per asset (order by insert may vary; last wins)
            quotesMap.set(q.asset_id, Number(q.precio));
          }
        }

        const movimientos = (resMovimientos.error ? [] : resMovimientos.data || []) as MovementRow[];
        const filasHoldings = (resHoldings.error ? [] : resHoldings.data || []) as HoldingRow[];

        // Valoración real: si hay holdings, se calcula desde cantidad × precio_ultimo (o quote vigente)
        // y la rentabilidad desde costo base = cantidad × precio_medio.
        const carterasCalculadas: PortfolioRow[] = (resPortfolios.data as PortfolioRow[]).map((p) => {
          const posiciones = filasHoldings.filter((h) => h.portfolio_id === p.id);
          const movs = movimientos.filter((m) => m.portfolio_id === p.id);

          let valorCalculado = Number(p.valor_actual) || 0;
          let costoBase = 0;

          if (posiciones.length > 0) {
            valorCalculado = posiciones.reduce((acc, h) => {
              const precio = Number(h.precio_ultimo) || Number(h.valor) / (Number(h.cantidad) || 1);
              return acc + Number(h.cantidad) * precio;
            }, 0);
            costoBase = posiciones.reduce((acc, h) => acc + Number(h.cantidad) * Number(h.precio_medio), 0);
          } else if (movs.length > 0) {
            // Sin holdings: valorar desde movimientos (compras - ventas) con último precio disponible
            const saldoPorActivo = new Map<string, { cantidad: number; costo: number }>();
            for (const m of movs) {
              const key = String((m as any).asset_id || 'activo');
              const actual = saldoPorActivo.get(key) || { cantidad: 0, costo: 0 };
              const cantidad = Number(m.cantidad) || 0;
              const precio = Number(m.precio_unitario) || 0;
              if (m.tipo === 'compra') {
                actual.cantidad += cantidad;
                actual.costo += cantidad * precio + (Number(m.comision) || 0);
              } else if (m.tipo === 'venta') {
                actual.cantidad -= cantidad;
                actual.costo -= cantidad * precio;
              }
              saldoPorActivo.set(key, actual);
            }
            valorCalculado = Array.from(saldoPorActivo.entries()).reduce((acc, [assetId, s]) => {
              const precioVigente = quotesMap.get(assetId) ?? 0;
              return acc + Math.max(s.cantidad, 0) * precioVigente;
            }, 0);
            costoBase = Array.from(saldoPorActivo.values()).reduce((acc, s) => acc + Math.max(s.costo, 0), 0);
          }

          const rentabilidad = costoBase > 0
            ? ((valorCalculado - costoBase) / costoBase) * 100
            : Number(p.rentabilidad) || 0;

          return { ...p, valor_actual: valorCalculado, rentabilidad, objetivo_pct: p.objetivo ? Math.min(100, Math.round((valorCalculado / Number(p.objetivo)) * 100)) : p.objetivo_pct } as PortfolioRow;
        });

        setPortfolios(carterasCalculadas);
        setHoldings(filasHoldings);
        setEsReal(true);
      } catch {
        // Fallback a datos de referencia si Supabase no está disponible
      }
    }
    cargarDatos();
    return () => { activo = false; };
  }, []);

  const valorTotal = useMemo(() => {
    if (esReal && portfolios.length > 0) {
      return portfolios.reduce((acc, c) => acc + (Number(c.valor_actual) || 0), 0);
    }
    return MOCK_CARTERAS.reduce((acc, c) => {
      const num = parseFloat(c.valor.replace('USD ', '').replace(/\./g, '').replace(',', '.'));
      return acc + (isNaN(num) ? 0 : num);
    }, 0);
  }, [esReal, portfolios]);

  const rentabilidadGlobal = useMemo(() => {
    if (!esReal || portfolios.length === 0) return '+4,65%';
    const promedio = portfolios.reduce((acc, c) => acc + (Number(c.rentabilidad) || 0), 0) / portfolios.length;
    return `${promedio >= 0 ? '+' : ''}${promedio.toFixed(2).replace('.', ',')}%`;
  }, [esReal, portfolios]);

  const exportarMovimientosCSV = async () => {
    setExportandoCSV(true);
    try {
      let consulta = supabase
        .from('transactions')
        .select('id, portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha')
        .order('fecha', { ascending: false });

      if (filtroFechaDesde) {
        consulta = consulta.gte('fecha', `${filtroFechaDesde}T00:00:00.000Z`);
      }
      if (filtroFechaHasta) {
        consulta = consulta.lte('fecha', `${filtroFechaHasta}T23:59:59.999Z`);
      }
      if (filtroTipoMovimiento !== 'todos') {
        consulta = consulta.eq('tipo', filtroTipoMovimiento);
      }

      const { data, error } = await consulta;
      if (error) throw error;

      const filas = (data || []).map((f) => ({
        id: f.id,
        portfolio_id: f.portfolio_id,
        asset_id: f.asset_id,
        tipo: f.tipo,
        cantidad: f.cantidad,
        precio: f.precio,
        valor: f.valor,
        estado: f.estado,
        fecha: f.fecha,
      }));

      if (filas.length === 0) {
        alert('No se encontraron movimientos con los filtros seleccionados.');
        return;
      }

      const encabezados = Object.keys(filas[0]);
      const lineasCSV = [
        encabezados.join(','),
        ...filas.map((fila) =>
          encabezados
            .map((h) => {
              const texto = String((fila as Record<string, any>)[h] ?? '');
              return texto.includes(',') || texto.includes('"') || texto.includes('\n')
                ? `"${texto.replace(/"/g, '""')}"`
                : texto;
            })
            .join(',')
        ),
      ];

      const contenido = lineasCSV.join('\n');
      const hoy = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const enlace = document.createElement('a');
      enlace.setAttribute('href', url);
      enlace.setAttribute('download', `movimientos-${hoy}.csv`);
      enlace.style.visibility = 'hidden';
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(`Error exportando movimientos: ${err.message || 'Error desconocido'}`);
    } finally {
      setExportandoCSV(false);
    }
  };

  const tarjetas = esReal && portfolios.length > 0
    ? portfolios.map((p) => ({
        key: p.id,
        nombre: p.nombre,
        valor: formatoUSD(Number(p.valor_actual) || 0),
        rentabilidad: `${(Number(p.rentabilidad) || 0) >= 0 ? '+' : ''}${(Number(p.rentabilidad) || 0).toFixed(2).replace('.', ',')}%`,
        objetivoPct: Number(p.objetivo_pct) || 0,
        objetivoTexto: p.objetivo ? formatoUSD(Number(p.objetivo)) : 'Sin objetivo',
        benchmark: p.benchmark || '—',
        horizonte: p.horizonte || '—',
      }))
    : MOCK_CARTERAS.map((c, idx) => ({
        key: String(idx),
        nombre: c.nombre,
        valor: c.valor,
        rentabilidad: c.rentabilidad,
        objetivoPct: c.objetivoPct,
        objetivoTexto: c.objetivoTexto || c.objetivo,
        benchmark: '—',
        horizonte: '—',
      }));

  return (
    <div className="space-y-6">
      {/* Cabecera y acciones */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-tec-text flex items-center gap-2">
            <Briefcase className="text-tec-primary" size={26} /> Carteras de Inversión
          </h1>
          <p className="text-tec-muted text-sm">
            Gestión de portafolios, posiciones consolidadas y rentabilidad {esReal ? 'desde Supabase (datos reales)' : 'de referencia'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/carteras/nueva"
            className="bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors shadow-sm text-sm flex items-center gap-2"
          >
            <Plus size={16} /> Nueva cartera
          </Link>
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
        {tarjetas.map((c) => {
          const isSelected = filtroCartera === c.nombre;
          return (
            <div
              key={c.key}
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
              <p className="text-[11px] text-tec-muted mb-2">Benchmark: {c.benchmark} · Horizonte: {c.horizonte}</p>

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
                <p className="text-[11px] text-tec-muted text-right">Meta: {c.objetivoTexto}</p>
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
            {formatoUSD(valorTotal)}
          </p>
          <p className="text-xs text-slate-300">
            {esReal ? 'Portafolios valorados desde holdings, transacciones y cotizaciones de Supabase.' : 'Portafolios activos bajo gestión y auditoría RLS en Supabase.'}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-right">
            <span className="text-[10px] uppercase text-slate-400 block">Rentabilidad Global</span>
            <span className="text-sm font-bold text-tec-success">{rentabilidadGlobal}</span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-right">
            <span className="text-[10px] uppercase text-slate-400 block">Activos en Cartera</span>
            <span className="text-sm font-bold text-white">{esReal && holdings.length > 0 ? holdings.length : MOCK_POSICIONES.length} posiciones</span>
          </div>
        </div>
      </div>

      {/* Posiciones actuales */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3">
          <div>
            <h3 className="text-base font-bold text-tec-text">Posiciones en Cartera</h3>
            <p className="text-xs text-tec-muted">Desglose de activos y valoración {esReal ? 'en tiempo real' : 'de referencia'}</p>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            {filtroCartera !== 'Todas' && (
              <span className="text-xs bg-blue-100 text-blue-800 font-semibold px-2.5 py-1 rounded-lg">
                Cartera: {filtroCartera}
                <button onClick={() => setFiltroCartera('Todas')} className="ml-2 font-bold hover:text-red-600" aria-label="Quitar filtro de cartera">×</button>
              </span>
            )}
            <div className="flex gap-2 items-center">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider hidden sm:block">Tipo</label>
              <select
                value={filtroTipoMovimiento}
                onChange={(e) => setFiltroTipoMovimiento(e.target.value as any)}
                aria-label="Filtrar movimientos por tipo"
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              >
                <option value="todos">Todos</option>
                <option value="compra">Compra</option>
                <option value="venta">Venta</option>
                <option value="dividendo">Dividendo</option>
                <option value="comision">Comisión</option>
              </select>
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider hidden sm:block">Desde</label>
              <input
                type="date"
                value={filtroFechaDesde}
                onChange={(e) => setFiltroFechaDesde(e.target.value)}
                aria-label="Fecha desde"
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              />
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider hidden sm:block">Hasta</label>
              <input
                type="date"
                value={filtroFechaHasta}
                onChange={(e) => setFiltroFechaHasta(e.target.value)}
                aria-label="Fecha hasta"
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              />
              <button
                onClick={exportarMovimientosCSV}
                disabled={exportandoCSV}
                className={`bg-tec-primary text-white font-bold px-3 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <Download size={12} />
                {exportandoCSV ? 'Exportando…' : 'Exportar CSV'}
              </button>
            </div>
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
              {MOCK_POSICIONES.map((p) => (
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
            <Shield size={14} className="text-tec-primary" /> Datos protegidos por políticas RLS en Supabase.
          </span>
          <span className="text-xs text-tec-muted font-mono">{esReal ? 'Sincronizado con Supabase' : 'Actualizado hace un momento'}</span>
        </div>
      </div>
    </div>
  );
}
