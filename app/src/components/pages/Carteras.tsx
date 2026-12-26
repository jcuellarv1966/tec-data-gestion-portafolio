import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CARTERAS as MOCK_CARTERAS, POSICIONES as MOCK_POSICIONES } from '../../data/mockData.js';
import { supabase } from '../../lib/supabase.js';
import { Briefcase, TrendingUp, TrendingDown, Plus, Download, Shield, User, Building2, Search, ChevronDown } from 'lucide-react';

interface PortfolioRow {
  id: string;
  account_id: string;
  nombre: string;
  valor_actual: number;
  rentabilidad: number;
  objetivo: number | null;
  objetivo_pct: number | null;
  benchmark?: string | null;
  horizonte?: string | null;
}

interface AccountRow {
  id: string;
  client_id: string;
  nombre: string;
}

interface ClientRow {
  id: string;
  nombre: string;
}

interface HoldingRow {
  id: string;
  portfolio_id: string;
  asset_id: string;
  cantidad: number;
  precio_medio: number;
  precio_ultimo: number | null;
  valor: number;
  pnl: number;
  up: boolean;
}

interface QuoteRow {
  asset_id: string;
  precio: number;
}

interface MovementRow {
  portfolio_id: string;
  asset_id?: string;
  tipo: string;
  cantidad: number;
  precio: number;
  valor: number;
  estado?: string;
  fecha?: string;
}

interface RealizedPnlRow {
  id: string;
  portfolio_id: string;
  asset_id: string;
  cantidad: number;
  precio_compra_promedio: number;
  precio_venta: number;
  ganancia_realizada: number;
  rentabilidad_pct: number;
  fecha: string;
}

const formatoUSD = (valor: number) =>
  `USD ${valor.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatoCentavosUSD = (centavos: number) =>
  `USD ${(centavos / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Carteras() {
  // --- Estados de selección ---
  const [clienteSeleccionado, setClienteSeleccionado] = useState<string>('');
  const [carteraSeleccionada, setCarteraSeleccionada] = useState<string>('');

  // --- Estados de búsqueda en desplegables ---
  const [clienteBusqueda, setClienteBusqueda] = useState('');
  const [carteraBusqueda, setCarteraBusqueda] = useState('');

  // --- Datos desde Supabase ---
  const [portfolios, setPortfolios] = useState<PortfolioRow[]>([]);
  const [holdings, setHoldings] = useState<HoldingRow[]>([]);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [esReal, setEsReal] = useState(false);
  const [exportandoCSV, setExportandoCSV] = useState(false);
  const [filtroFechaDesde, setFiltroFechaDesde] = useState<string>('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState<string>('');
  const [filtroTipoMovimiento, setFiltroTipoMovimiento] = useState<'todos' | 'compra' | 'venta' | 'dividendo' | 'comision'>('todos');
  const [assetsMap, setAssetsMap] = useState<Record<string, string>>({});
  const [realizedPnL, setRealizedPnL] = useState<RealizedPnlRow[]>([]);

  // --- Carga inicial ---
  useEffect(() => {
    let activo = true;
    async function cargarDatos() {
      try {
        const [resPortfolios, resHoldings, resAccounts, resClients, resQuotes, resMovimientos, resAssets, resRealized] =
          await Promise.all([
            supabase.from('portfolios').select('*'),
            supabase.from('holdings').select('*'),
            supabase.from('accounts').select('*'),
            supabase.from('clients').select('*'),
            supabase.from('quotes').select('asset_id, precio'),
            supabase.from('transactions').select('id, portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha'),
            supabase.from('assets').select('id, simbolo'),
            supabase.from('realized_pnl').select('*').order('fecha', { ascending: false }),
          ]);

        if (!activo) return;
        if (resPortfolios.error || !resPortfolios.data || resPortfolios.data.length === 0) return;

        const quotesMap = new Map<string, number>();
        if (!resQuotes.error && resQuotes.data) {
          for (const q of (resQuotes.data as QuoteRow[])) {
            quotesMap.set(q.asset_id, Number(q.precio));
          }
        }

        const movimientos = (resMovimientos.error ? [] : resMovimientos.data || []) as MovementRow[];
        const filasHoldings = (resHoldings.error ? [] : resHoldings.data || []) as HoldingRow[];
        const filasAccounts = (resAccounts.error ? [] : resAccounts.data || []) as AccountRow[];
        const filasClients = (resClients.error ? [] : resClients.data || []) as ClientRow[];

        // Valoración real desde holdings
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
            const saldoPorActivo = new Map<string, { cantidad: number; costo: number }>();
            for (const m of movs) {
              const key = String((m as any).asset_id || 'activo');
              const actual = saldoPorActivo.get(key) || { cantidad: 0, costo: 0 };
              const cantidad = Number(m.cantidad) || 0;
              const precio = Number(m.precio) || 0;
              if (m.tipo === 'compra') {
                actual.cantidad += cantidad;
                actual.costo += cantidad * precio;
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
        setAccounts(filasAccounts);
        setClients(filasClients);
        setAssetsMap(Object.fromEntries((resAssets.data || []).map((a: any) => [a.id, a.simbolo])));
        setRealizedPnL(resRealized.error ? [] : (resRealized.data || []) as RealizedPnlRow[]);
        setEsReal(true);
      } catch {
        // Fallback a datos de referencia si Supabase no está disponible
      }
    }
    cargarDatos();
    return () => { activo = false; };
  }, []);

  // --- Clientes disponibles (filtrados por búsqueda) ---
  const clientesBase = useMemo(() => {
    if (esReal && portfolios.length > 0 && accounts.length > 0 && clients.length > 0) {
      const cuentaPorId = new Map(accounts.map(a => [a.id, a.client_id]));
      const nombrePorId = new Map(clients.map(c => [c.id, c.nombre]));
      const clientesMap = new Map<string, string>();

      for (const p of portfolios) {
        const clientId = cuentaPorId.get(p.account_id);
        if (clientId) {
          const nombre = nombrePorId.get(clientId) || `Cliente ${clientId.slice(0, 8)}`;
          clientesMap.set(clientId, nombre);
        }
      }
      return Array.from(clientesMap.entries()).map(([id, nombre]) => ({ id, nombre }));
    }
    return MOCK_CARTERAS.map((c, idx) => ({ id: String(idx), nombre: c.nombre }));
  }, [esReal, portfolios, accounts, clients]);

  const clientesDisponibles = useMemo(() => {
    const term = clienteBusqueda.toLowerCase().trim();
    if (!term) return clientesBase;
    return clientesBase.filter(c => c.nombre.toLowerCase().includes(term));
  }, [clientesBase, clienteBusqueda]);

  // --- Carteras del cliente seleccionado (filtradas por búsqueda) ---
  const carterasBase = useMemo(() => {
    if (!clienteSeleccionado) return [];

    if (esReal && portfolios.length > 0 && accounts.length > 0) {
      const cuentaPorId = new Map(accounts.map(a => [a.id, a.client_id]));
      return portfolios
        .filter(p => cuentaPorId.get(p.account_id) === clienteSeleccionado)
        .map(p => ({
          id: p.id,
          nombre: p.nombre,
          valor: formatoCentavosUSD(Number(p.valor_actual) || 0),
          rentabilidad: `${(Number(p.rentabilidad) || 0) >= 0 ? '+' : ''}${(Number(p.rentabilidad) || 0).toFixed(2).replace('.', ',')}%`,
          objetivoPct: Number(p.objetivo_pct) || 0,
          objetivoTexto: p.objetivo ? formatoCentavosUSD(Number(p.objetivo)) : 'Sin objetivo',
          benchmark: p.benchmark || '—',
          horizonte: p.horizonte || '—',
        }));
    }
    return MOCK_CARTERAS.map((c, idx) => ({
      id: String(idx),
      nombre: c.nombre,
      valor: c.valor,
      rentabilidad: c.rentabilidad,
      objetivoPct: c.objetivoPct,
      objetivoTexto: c.objetivoTexto || c.objetivo,
      benchmark: '—',
      horizonte: '—',
    }));
  }, [clienteSeleccionado, esReal, portfolios, accounts]);

  const carterasDisponibles = useMemo(() => {
    const term = carteraBusqueda.toLowerCase().trim();
    if (!term) return carterasBase;
    return carterasBase.filter(c => c.nombre.toLowerCase().includes(term));
  }, [carterasBase, carteraBusqueda]);

  // --- Cartera activa ---
  const carteraActiva = carterasDisponibles.find(c => c.id === carteraSeleccionada) || carterasDisponibles[0] || null;

  // --- Holdings de la cartera activa ---
  const portfolioIdSeleccionado = carteraActiva?.id || null;

  const posicionesTabla = useMemo(() => {
    // Parsear montos mock ("26.220,00" / "+960,00") a centavos para poder totalizarlos
    const aCentavos = (txt: string) =>
      Math.round((parseFloat(txt.replace('USD', '').trim().replace(/\./g, '').replace(',', '.')) || 0) * 100);

    if (esReal && portfolios.length > 0 && portfolioIdSeleccionado) {
      return holdings
        .filter(h => h.portfolio_id === portfolioIdSeleccionado)
        .map((h) => ({
          portfolioId: h.portfolio_id,
          activo: assetsMap[h.asset_id] || h.asset_id,
          cantidad: String(h.cantidad),
          precioMedio: formatoCentavosUSD(Number(h.precio_medio)),
          precioUltimo: h.precio_ultimo ? formatoCentavosUSD(Number(h.precio_ultimo)) : '—',
          valor: formatoCentavosUSD(Number(h.valor)),
          valorCentavos: Number(h.valor) || 0,
          pnl: `${Number(h.pnl) >= 0 ? '+' : '-'}${formatoCentavosUSD(Math.abs(Number(h.pnl)))}`,
          pnlCentavos: Number(h.pnl) || 0,
          up: h.up,
        }));
    }
    if (!esReal && carteraSeleccionada) {
      return MOCK_POSICIONES.map((p) => ({
        portfolioId: 'mock',
        activo: p.activo,
        cantidad: p.cantidad,
        precioMedio: p.precioMedio,
        precioUltimo: p.precioUltimo,
        valor: p.valor,
        valorCentavos: aCentavos(p.valor),
        pnl: p.pnl,
        pnlCentavos: aCentavos(p.pnl),
        up: p.up,
      }));
    }
    return [];
  }, [esReal, portfolios, holdings, portfolioIdSeleccionado, carteraSeleccionada, assetsMap]);

  // Sumatorias de la tabla de posiciones (misma cartera filtrada)
  const totalValorCentavos = posicionesTabla.reduce((acc, p) => acc + (p.valorCentavos || 0), 0);
  const totalPnlCentavos = posicionesTabla.reduce((acc, p) => acc + (p.pnlCentavos || 0), 0);

  // Historial de P&L realizado (ventas cerradas) de la cartera seleccionada
  const realizedTabla = useMemo(() => {
    if (!esReal || !portfolioIdSeleccionado) return [];
    return realizedPnL
      .filter((r) => r.portfolio_id === portfolioIdSeleccionado)
      .map((r) => ({
        id: r.id,
        fecha: r.fecha ? new Date(r.fecha).toLocaleDateString('es-ES') : '—',
        activo: assetsMap[r.asset_id] || r.asset_id,
        cantidad: String(r.cantidad),
        precioCompraPromedio: formatoCentavosUSD(Number(r.precio_compra_promedio) || 0),
        precioVenta: formatoCentavosUSD(Number(r.precio_venta) || 0),
        gananciaCentavos: Number(r.ganancia_realizada) || 0,
        retornoPct: Number(r.rentabilidad_pct) || 0,
      }));
  }, [esReal, portfolioIdSeleccionado, realizedPnL, assetsMap]);

  const totalRealizedCentavos = realizedTabla.reduce((acc, r) => acc + r.gananciaCentavos, 0);
  const realizedPositivo = totalRealizedCentavos >= 0;
  const realizedMostrado = `${realizedPositivo ? '+' : '-'}${formatoCentavosUSD(Math.abs(totalRealizedCentavos))}`;

  const valorTotalSeleccionado = carteraActiva ? Number(carteraActiva.valor.replace('USD ', '').replace(/\./g, '').replace(',', '.')) || 0 : 0;

  const valorTotalTodosClientes = useMemo(() => {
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

  // --- Exportar CSV ---
  const exportarMovimientosCSV = async () => {
    if (!portfolioIdSeleccionado) {
      alert('Seleccione una cartera antes de exportar.');
      return;
    }
    setExportandoCSV(true);
    try {
      let consulta = supabase
        .from('transactions')
        .select('id, portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha')
        .eq('portfolio_id', portfolioIdSeleccionado)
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
      URL.revokeObjectUrl(url);
    } catch (err: any) {
      alert(`Error exportando movimientos: ${err.message || 'Error desconocido'}`);
    } finally {
      setExportandoCSV(false);
    }
  };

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
            className="bg-white text-tec-primary border border-tec-primary font-bold px-4 py-2 rounded-xl hover:bg-tec-50 transition-colors shadow-sm text-sm flex items-center gap-2"
          >
            <Plus size={16} /> Nueva cartera
          </Link>
          {carteraActiva?.id ? (
            <Link
              to={`/carteras/${carteraActiva.id}/nuevo-movimiento`}
              className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-tec-700 transition-colors shadow-sm text-sm flex items-center gap-2"
            >
              <Plus size={16} /> Nuevo movimiento
            </Link>
          ) : (
            <button
              className="bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed"
              disabled
            >
              <Plus size={16} /> Nuevo movimiento
            </button>
          )}
        </div>
      </div>

      {/* Valor consolidado global */}
      <div className="card p-6 bg-gradient-to-r from-tec-900 to-tec-800 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-wider text-tec-200 font-semibold flex items-center gap-1.5">
              <PieChartIcon /> Valor Total Consolidado
            </span>
            <p className="text-3xl font-extrabold font-mono">{esReal ? formatoCentavosUSD(valorTotalTodosClientes) : formatoUSD(valorTotalTodosClientes)}</p>
            <p className="text-xs text-tec-200">
              {esReal ? 'Portafolios valorados desde holdings, transacciones y cotizaciones de Supabase.' : 'Portafolios activos bajo gestión y auditoría RLS en Supabase.'}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-tec-700/50 border border-tec-600 rounded-xl p-3 text-right">
              <span className="text-[10px] uppercase text-tec-200 block">Rentabilidad Global</span>
              <span className="text-sm font-bold text-tec-300">{rentabilidadGlobal}</span>
            </div>
            <div className="bg-tec-700/50 border border-tec-600 rounded-xl p-3 text-right">
              <span className="text-[10px] uppercase text-tec-200 block">Activos en Cartera</span>
              <span className="text-sm font-bold text-white">{esReal && holdings.length > 0 ? holdings.length : MOCK_POSICIONES.length} posiciones</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selectores jerárquicos con búsqueda */}
      <div className="card px-5 py-4 border-slate-200 rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">

          {/* Selector Cliente: etiqueta, buscador y desplegable en una sola fila */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto lg:flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <User className="text-tec-muted" size={18} />
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Cliente</label>
            </div>
            <div className="relative flex-1 min-w-[150px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tec-muted size={4}" />
              <input
                type="text"
                value={clienteBusqueda}
                onChange={(e) => setClienteBusqueda(e.target.value)}
                placeholder="Buscar cliente…"
                className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-tec-primary focus:border-tec-primary outline-none transition-all"
              />
              {clienteBusqueda && (
                <button
                  onClick={() => setClienteBusqueda('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tec-muted hover:text-tec-text"
                >
                  ✕
                </button>
              )}
            </div>
            <select
              value={clienteSeleccionado}
              onChange={(e) => {
                setClienteSeleccionado(e.target.value);
                setCarteraSeleccionada('');
                setCarteraBusqueda('');
              }}
              className="flex-1 min-w-[170px] bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-tec-primary focus:border-tec-primary outline-none transition-all"
            >
              <option value="">Seleccionar cliente…</option>
              {clientesDisponibles.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
            {clientesDisponibles.length === 0 && clienteBusqueda && (
              <p className="basis-full text-xs text-tec-muted">No se encontraron clientes</p>
            )}
          </div>

          {/* Selector Cartera: etiqueta, buscador y desplegable en una sola fila */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto lg:flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <Building2 className="text-tec-muted" size={18} />
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Cartera</label>
            </div>
            <div className="relative flex-1 min-w-[150px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tec-muted size={4}" />
              <input
                type="text"
                value={carteraBusqueda}
                onChange={(e) => setCarteraBusqueda(e.target.value)}
                placeholder="Buscar cartera…"
                disabled={!clienteSeleccionado}
                className={`w-full bg-white border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-tec-primary focus:border-tec-primary outline-none transition-all ${
                  !clienteSeleccionado ? 'border-slate-200 bg-slate-50 text-slate-400' : 'border-slate-300'
                }`}
              />
            </div>
            <select
              value={carteraSeleccionada}
              onChange={(e) => setCarteraSeleccionada(e.target.value)}
              disabled={!clienteSeleccionado}
              className={`flex-1 min-w-[170px] bg-white rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-tec-primary focus:border-tec-primary outline-none transition-all ${
                !clienteSeleccionado
                  ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                  : 'border-slate-300'
              }`}
            >
              <option value="">Seleccionar cartera…</option>
              {carterasDisponibles.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
            {!clienteSeleccionado && (
              <p className="basis-full text-xs text-tec-muted">Primero seleccione un cliente</p>
            )}
            {clienteSeleccionado && carterasDisponibles.length === 0 && carteraBusqueda && (
              <p className="basis-full text-xs text-tec-muted">No se encontraron carteras</p>
            )}
          </div>

        </div>
      </div>

      {/* Vista compacta: tarjetas de carteras del cliente */}
      {clienteSeleccionado && carterasBase.length > 0 && (
        <div className="card p-0 border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-tec-text uppercase tracking-wider flex items-center gap-2">
              <Building2 size={14} /> Carteras de {clientesDisponibles.find(c => c.id === clienteSeleccionado)?.nombre || ''}
            </h3>
            <span className="text-xs text-tec-muted">{carterasBase.length} cartera{carterasBase.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 p-3">
            {carterasDisponibles.map((c) => {
              const isSelected = c.id === carteraSeleccionada;
              // Nombre corto para la mini-tarjeta (sin el sufijo del cliente,
              // que ya está en el encabezado de la sección); completo en title.
              const nombreCorto = c.nombre.replace(/\s+-\s+.*$/, '');
              return (
                <button
                  key={c.id}
                  onClick={() => setCarteraSeleccionada(c.id)}
                  title={c.nombre}
                  className={`px-3 py-2.5 rounded-lg border transition-all duration-200 flex flex-col gap-1 text-left ${
                    isSelected
                      ? 'border-tec-primary bg-tec-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-[13px] leading-tight font-bold text-tec-text">{nombreCorto}</h4>
                    <span className={`shrink-0 text-[11px] font-bold px-1.5 py-0.5 rounded ${
                      c.rentabilidad.startsWith('+') ? 'bg-tec-100 text-tec-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {c.rentabilidad}
                    </span>
                  </div>
                  <p className="text-lg font-extrabold tracking-tight text-tec-text">{c.valor}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-tec-muted">Meta: {c.objetivoPct}%</span>
                    <div className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-tec-primary h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(c.objetivoPct || 0, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Panel de detalle de la cartera seleccionada */}
      {clienteSeleccionado && carteraActiva && (
        <>
          {/* Resumen de la cartera: tarjeta clara, alto contraste sobre fondo blanco */}
          <div className="card p-5 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-start gap-4">
              {/* Identificación y valor actual */}
              <div className="min-w-0 lg:max-w-sm">
                <span className="text-[10px] uppercase tracking-wider text-tec-muted font-semibold">
                  Cartera seleccionada
                </span>
                <h2 className="mt-0.5 text-lg leading-snug font-bold text-tec-text break-words flex items-start gap-2">
                  <Building2 size={18} className="mt-0.5 shrink-0 text-tec-primary" aria-hidden="true" />
                  <span>{carteraActiva.nombre}</span>
                </h2>
                <p className="mt-0.5 text-sm text-tec-muted">
                  Cliente:{' '}
                  <span className="font-medium text-tec-text">
                    {clientesDisponibles.find(c => c.id === clienteSeleccionado)?.nombre || '—'}
                  </span>
                </p>
                <p className="mt-3 text-[10px] uppercase tracking-wider text-tec-muted font-semibold">
                  Valor actual
                </p>
                <p className="text-2xl font-extrabold tracking-tight text-tec-primary">{carteraActiva.valor}</p>
              </div>

              {/* Indicadores clave */}
              <div className="grid flex-1 grid-cols-2 xl:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-tec-muted">
                    Rentabilidad
                  </span>
                  <span
                    className={`mt-0.5 flex items-center gap-1.5 text-base font-bold ${
                      carteraActiva.rentabilidad.startsWith('+') ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {carteraActiva.rentabilidad.startsWith('+') ? <TrendingUp size={16} aria-hidden="true" /> : <TrendingDown size={16} aria-hidden="true" />}
                    {carteraActiva.rentabilidad}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-tec-muted" title="Progreso hacia el objetivo">
                    Progreso al objetivo
                  </span>
                  <span className="mt-0.5 block text-base font-bold text-tec-text">{carteraActiva.objetivoPct}%</span>
                  <span className="text-[11px] text-tec-muted">de la meta</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-tec-muted" title="Índice de referencia">
                    Benchmark
                  </span>
                  <span className="mt-0.5 block text-base font-bold text-tec-text">{carteraActiva.benchmark}</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-tec-muted" title="Horizonte de inversión">
                    Horizonte
                  </span>
                  <span className="mt-0.5 block text-base font-bold text-tec-text">{carteraActiva.horizonte}</span>
                </div>
              </div>
            </div>

            {/* Progreso hacia la meta */}
            <div className="mt-4 border-t border-slate-200 pt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                <p className="text-tec-text">
                  <span className="font-semibold">Progreso hacia la meta</span>
                  <span className="text-tec-muted"> · Meta: {carteraActiva.objetivoTexto}</span>
                </p>
                <p className="font-bold text-tec-primary">
                  {carteraActiva.objetivoPct}% completado
                  <span className="font-normal text-tec-muted"> · falta {Math.max(100 - (carteraActiva.objetivoPct || 0), 0)}%</span>
                </p>
              </div>
              <div
                className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(carteraActiva.objetivoPct || 0, 100)}
                aria-label={`Progreso hacia la meta: ${carteraActiva.objetivoPct}%`}
              >
                <div
                  className="h-full rounded-full bg-tec-primary transition-all duration-500"
                  style={{ width: `${Math.min(carteraActiva.objetivoPct || 0, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Posiciones de la cartera */}
          <div className="card p-6 border-slate-200 rounded-xl shadow-sm">
            <div className="mb-4">
              <div>
                <h3 className="text-base font-bold text-tec-text">Posiciones en Cartera</h3>
                <p className="text-xs text-tec-muted">
                  {posicionesTabla.length} activo{posicionesTabla.length !== 1 ? 's' : ''} ·
                  {esReal ? 'Valoración en tiempo real desde Supabase' : 'Datos de referencia'}
                </p>
              </div>

              {/* Filtros exclusivos de la exportación CSV (no filtran la tabla) */}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-tec-text">
                    Exportar movimientos (CSV)
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-tec-muted">
                    El tipo y las fechas se aplican solo al archivo CSV de esta cartera; no modifican la tabla de posiciones.
                  </p>
                </div>
                <div className="flex gap-2 items-center flex-wrap">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider hidden sm:block">Tipo</label>
                  <select
                    value={filtroTipoMovimiento}
                    onChange={(e) => setFiltroTipoMovimiento(e.target.value as any)}
                    aria-label="Filtrar movimientos por tipo (solo para exportar CSV)"
                    className="bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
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
                    aria-label="Fecha desde (solo para exportar CSV)"
                    className="bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  />
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider hidden sm:block">Hasta</label>
                  <input
                    type="date"
                    value={filtroFechaHasta}
                    onChange={(e) => setFiltroFechaHasta(e.target.value)}
                    aria-label="Fecha hasta (solo para exportar CSV)"
                    className="bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  />
                  <button
                    onClick={exportarMovimientosCSV}
                    disabled={exportandoCSV || !portfolioIdSeleccionado}
                    className={`bg-tec-primary text-white font-bold px-3 py-2 rounded-xl hover:bg-tec-700 transition-colors shadow-sm text-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed`}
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
                  {posicionesTabla.length > 0 ? (
                    posicionesTabla.map((p) => (
                      <tr key={`${p.portfolioId}-${p.activo}-${p.valor}`} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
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
                            p.up ? 'bg-tec-100 text-tec-700' : 'bg-rose-100 text-rose-700'
                          }`} aria-label={p.up ? 'Ganancia' : 'Pérdida'}>
                            {p.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {p.pnl}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-tec-muted text-sm">
                        No hay posiciones registradas para esta cartera.
                      </td>
                    </tr>
                  )}
                </tbody>
                {posicionesTabla.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50/70">
                      <td colSpan={4} scope="row" className="pt-4 pb-1 text-right align-bottom text-sm font-bold uppercase tracking-wide text-tec-text">
                        Total · {posicionesTabla.length} activo{posicionesTabla.length !== 1 ? 's' : ''}
                      </td>
                      <td className="pt-4 pb-1 text-right align-bottom text-sm font-extrabold text-tec-primary font-mono whitespace-nowrap">
                        {formatoCentavosUSD(totalValorCentavos)}
                      </td>
                      <td className="pt-4 pb-1 text-right align-bottom whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                            totalPnlCentavos >= 0 ? 'bg-tec-100 text-tec-700' : 'bg-rose-100 text-rose-700'
                          }`}
                          aria-label={totalPnlCentavos >= 0 ? 'P&L total en ganancia' : 'P&L total en pérdida'}
                        >
                          {totalPnlCentavos >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {`${totalPnlCentavos >= 0 ? '+' : '-'}${formatoCentavosUSD(Math.abs(totalPnlCentavos))}`}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-100">
              <span className="text-xs text-tec-muted flex items-center gap-1">
                <Shield size={14} className="text-tec-primary" />
                {esReal ? 'Datos protegidos por políticas RLS en Supabase.' : 'Datos de referencia (mock)'}
              </span>
              <span className="text-xs text-tec-muted font-mono">
                {esReal ? 'Sincronizado con Supabase' : 'Actualizado hace un momento'}
              </span>
            </div>
          </div>

          {/* Historial de Ganancias Realizadas (ventas cerradas) */}
          <div className="card p-6 border-slate-200 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-tec-text">
                  Historial de Ganancias Realizadas ({realizedTabla.length})
                </h3>
                <p className="text-xs text-tec-muted">
                  Operaciones de venta cerradas y su beneficio/pérdida consolidado
                </p>
              </div>
              <span className="text-xs bg-tec-100 text-tec-700 font-bold px-3 py-1 rounded-full">
                {esReal ? 'Supabase realized_pnl' : 'Modo referencia'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Fecha</th>
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo</th>
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Cantidad</th>
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Compra Prom.</th>
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Venta</th>
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Ganancia Realizada</th>
                    <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Retorno</th>
                  </tr>
                </thead>
                <tbody>
                  {realizedTabla.length > 0 ? (
                    realizedTabla.map((r) => {
                      const gananciaPositiva = r.gananciaCentavos >= 0;
                      return (
                        <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="py-3.5 text-sm text-tec-muted font-mono">{r.fecha}</td>
                          <td className="py-3.5 text-sm font-bold text-tec-text">
                            <Link to={`/mercado/${encodeURIComponent(r.activo)}`} className="hover:text-tec-primary transition-colors">
                              {r.activo}
                            </Link>
                          </td>
                          <td className="py-3.5 text-sm text-right text-tec-muted font-mono">{r.cantidad}</td>
                          <td className="py-3.5 text-sm text-right text-tec-muted font-mono">{r.precioCompraPromedio}</td>
                          <td className="py-3.5 text-sm text-right text-tec-text font-mono font-medium">{r.precioVenta}</td>
                          <td className="py-3.5 text-sm text-right">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                              gananciaPositiva ? 'bg-tec-100 text-tec-700' : 'bg-rose-100 text-rose-700'
                            }`}>
                              {gananciaPositiva ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                              {`${gananciaPositiva ? '+' : '-'}${formatoCentavosUSD(Math.abs(r.gananciaCentavos))}`}
                            </span>
                          </td>
                          <td className="py-3.5 text-sm text-right font-mono font-bold text-tec-text">
                            {r.retornoPct >= 0 ? '+' : ''}{r.retornoPct.toFixed(2).replace('.', ',')}%
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-tec-muted text-sm">
                        No hay operaciones de venta cerradas registradas para esta cartera.
                      </td>
                    </tr>
                  )}
                </tbody>
                {realizedTabla.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50/70">
                      <td colSpan={5} className="pt-4 pb-4 text-right text-sm font-bold uppercase tracking-wide text-tec-text">
                        Total · Ganancia Realizada Acumulada
                      </td>
                      <td className="pt-4 pb-4 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                          realizedPositivo ? 'bg-tec-100 text-tec-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {realizedPositivo ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {realizedMostrado}
                        </span>
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-100">
              <span className="text-xs text-tec-muted flex items-center gap-1">
                <Shield size={14} className="text-tec-primary" />
                {esReal ? 'Datos protegidos por políticas RLS en Supabase.' : 'Datos de referencia (mock)'}
              </span>
              <span className="text-xs text-tec-muted font-mono">
                {esReal ? 'Sincronizado con Supabase' : 'Actualizado hace un momento'}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Estado vacío */}
      {!clienteSeleccionado && (
        <div className="card p-12 text-center border-dashed border-slate-300 bg-slate-50/50 rounded-xl">
          <User size={48} className="text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-tec-text">Seleccione un cliente</h3>
          <p className="text-tec-muted text-sm mt-2">
            Use los desplegables de arriba para elegir un cliente y luego su cartera de inversión.
          </p>
        </div>
      )}
    </div>
  );
}

// Icono temporal para PieChart (evitar import extra si no existe)
function PieChartIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
    </svg>
  );
}
