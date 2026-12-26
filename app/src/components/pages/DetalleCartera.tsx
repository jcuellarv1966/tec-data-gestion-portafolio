import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';
import { CARTERAS as MOCK_CARTERAS, POSICIONES as MOCK_POSICIONES } from '../../data/mockData.js';
import { ArrowLeft, Plus, Download, Shield, TrendingUp, TrendingDown } from 'lucide-react';

const formatoCentavosUSD = (centavos: number) =>
  `USD ${(centavos / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DetalleCartera() {
  const { id } = useParams<{ id: string }>();

  const [cartera, setCartera] = useState<{ id: string; nombre: string; valor: string; rentabilidad: string } | null>(null);
  const [holdings, setHoldings] = useState<Array<any>>([]);
  const [realizedPnL, setRealizedPnL] = useState<Array<any>>([]);
  const [assetsMap, setAssetsMap] = useState<Record<string, string>>({});
  const [saldoCuentaCentavos, setSaldoCuentaCentavos] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [esReal, setEsReal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    async function cargarDatos() {
      try {
        // Resolver en memoria: nunca enviar un string no-UUID a la columna
        // `id` (UUID) porque Supabase devuelve 400. Esto ocurría cuando
        // :id capturaba "nuevo-movimiento" en /carteras/nuevo-movimiento.
        const { data: lista, error: errLista } = await supabase
          .from('portfolios')
          .select('*');

        if (!activo) return;

        const esUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id || '');
        const rows = (lista || []) as Array<any>;
        const indiceNum = id ? parseInt(id, 10) : NaN;
        const p =
          (esUuid && id ? rows.find((r) => r.id === id) : undefined) ||
          (!isNaN(indiceNum) && indiceNum >= 1 ? rows[indiceNum - 1] : undefined) ||
          (id ? rows.find((r) => r.nombre === id) : undefined);

        if (errLista || !p) {
          setErrorMsg(`No se encontró la cartera con identificador "${id}".`);
          setLoading(false);
          return;
        }
        setCartera({
          id: p.id,
          nombre: p.nombre,
          valor: formatoCentavosUSD(Number(p.valor_actual) || 0),
          rentabilidad: `${Number(p.rentabilidad) >= 0 ? '+' : ''}${Number(p.rentabilidad).toFixed(2).replace('.', ',')}%`,
        });

        // Traer holdings, realized_pnl, catálogo de assets y el saldo de la cuenta asociada
        const [resHoldings, resRealized, resAssets, resCuenta] = await Promise.all([
          supabase.from('holdings').select('*').eq('portfolio_id', p.id),
          supabase.from('realized_pnl').select('*').eq('portfolio_id', p.id).order('fecha', { ascending: false }),
          supabase.from('assets').select('id, simbolo'),
          supabase.from('accounts').select('saldo_actual').eq('id', p.account_id).maybeSingle(),
        ]);

        if (!activo) return;

        const map = Object.fromEntries((resAssets.data || []).map((a: any) => [a.id, a.simbolo]));
        setAssetsMap(map);
        setHoldings(resHoldings.error ? [] : (resHoldings.data || []));
        setRealizedPnL(resRealized.error ? [] : (resRealized.data || []));
        console.log("DEBUG REALIZED PNL:", { portfolioId: p.id, error: resRealized.error, data: resRealized.data });
        if (!resCuenta.error && resCuenta.data) {
          setSaldoCuentaCentavos(Number(resCuenta.data.saldo_actual) || 0);
        }
        setEsReal(true);
      } catch {
        setErrorMsg('Error cargando los datos de la cartera.');
      } finally {
        if (activo) setLoading(false);
      }
    }
    cargarDatos();
    return () => { activo = false; };
  }, [id]);

  // Parsear montos mock ("26.220,00" / "+960,00") a centavos para totalizarlos
  const aCentavos = (txt: string) =>
    Math.round((parseFloat(txt.replace('USD', '').trim().replace(/\./g, '').replace(',', '.')) || 0) * 100);

  // Resumen calculado desde holdings (mismo criterio que Carteras.tsx).
  // Sin posiciones valuables se conserva el valor/rentabilidad almacenados (o mock).
  const resumen = useMemo(() => {
    if (esReal && holdings.length > 0) {
      const valorCentavos = holdings.reduce((acc, h) => {
        const precio = Number(h.precio_ultimo) || Number(h.valor) / (Number(h.cantidad) || 1);
        return acc + Number(h.cantidad) * precio;
      }, 0);
      const costoCentavos = holdings.reduce((acc, h) => acc + Number(h.cantidad) * Number(h.precio_medio), 0);
      const pnlCentavos = holdings.reduce((acc, h) => acc + (Number(h.pnl) || 0), 0);
      return {
        valorCentavos,
        pnlCentavos,
        rentabilidadPct: costoCentavos > 0 ? ((valorCentavos - costoCentavos) / costoCentavos) * 100 : null,
      };
    }
    if (!esReal) {
      return {
        valorCentavos: null,
        pnlCentavos: MOCK_POSICIONES.reduce((acc, p) => acc + aCentavos(p.pnl), 0),
        rentabilidadPct: null,
      };
    }
    return { valorCentavos: null, pnlCentavos: 0, rentabilidadPct: null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esReal, holdings]);

  const valorMostrado = resumen.valorCentavos != null ? formatoCentavosUSD(resumen.valorCentavos) : (cartera?.valor || '—');
  const rentabilidadMostrada = resumen.rentabilidadPct != null
    ? `${resumen.rentabilidadPct >= 0 ? '+' : ''}${resumen.rentabilidadPct.toFixed(2).replace('.', ',')}%`
    : (cartera?.rentabilidad || '—');
  const rentabilidadPositiva = !rentabilidadMostrada.startsWith('-');
  const pnlPositivo = resumen.pnlCentavos >= 0;
  const pnlMostrado = `${pnlPositivo ? '+' : '-'}${formatoCentavosUSD(Math.abs(resumen.pnlCentavos))}`;

  // Sumatorio de ganancias realizadas
  const totalRealizedCentavos = useMemo(() => {
    return realizedPnL.reduce((acc, r) => acc + Number(r.ganancia_realizada || 0), 0);
  }, [realizedPnL]);
  const realizedPositivo = totalRealizedCentavos >= 0;
  const realizedMostrado = `${realizedPositivo ? '+' : '-'}${formatoCentavosUSD(Math.abs(totalRealizedCentavos))}`;

  // Filtrar holdings por cartera y mapear a formato de tabla
  const posicionesTabla = esReal
    ? holdings.map((h) => ({
        activo: assetsMap[h.asset_id] || h.asset_id,
        cantidad: String(h.cantidad),
        precioMedio: formatoCentavosUSD(Number(h.precio_medio)),
        precioUltimo: h.precio_ultimo ? formatoCentavosUSD(Number(h.precio_ultimo)) : '—',
        valor: formatoCentavosUSD(Number(h.valor)),
        pnl: `${Number(h.pnl) >= 0 ? '+' : '-'}${formatoCentavosUSD(Math.abs(Number(h.pnl)))}`,
        up: h.up,
      }))
    : MOCK_POSICIONES;

  if (errorMsg) {
    return (
      <div className="card p-6 flex flex-col items-center justify-center h-64">
        <p className="text-rose-600 text-sm font-medium">{errorMsg}</p>
      </div>
    );
  }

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
          <p className="text-tec-muted text-sm">Supervisar posiciones, valoración calculada desde holdings y saldo de la cuenta (T2.2)</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/carteras/${cartera?.id || id || '1'}/nuevo-movimiento`}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm flex items-center gap-1.5"
          >
            <Plus size={16} /> Nuevo movimiento
          </Link>
          <button className="bg-white text-tec-text border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm text-sm flex items-center gap-1.5">
            <Download size={16} /> Reporte PDF
          </button>
        </div>
      </div>

      {/* Métricas calculadas desde holdings (sin gráfico de ejemplo) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Valor total</h3>
          <p className="text-2xl font-bold text-tec-text mt-1 font-mono">{valorMostrado}</p>
          <p className={`text-xs mt-1 font-bold flex items-center gap-1 ${rentabilidadPositiva ? 'text-tec-success' : 'text-tec-danger'}`}>
            {rentabilidadPositiva ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {rentabilidadMostrada}
            <span className="font-normal text-tec-muted">sobre el costo base</span>
          </p>
        </div>
        <div className="card p-4">
          <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">P&L no realizado (Abierto)</h3>
          <p className={`text-2xl font-bold mt-1 font-mono ${pnlPositivo ? 'text-tec-success' : 'text-tec-danger'}`}>{pnlMostrado}</p>
          <p className="text-xs text-tec-muted mt-1">
            {esReal ? 'Suma del P&L de posiciones activas' : 'Suma de referencia'}
          </p>
        </div>
        <div className="card p-4">
          <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">P&L realizado (Cerrado)</h3>
          <p className={`text-2xl font-bold mt-1 font-mono ${realizedPositivo ? 'text-tec-success' : 'text-tec-danger'}`}>{realizedMostrado}</p>
          <p className="text-xs text-tec-muted mt-1">
            Ganancias netas por ventas ejecutadas
          </p>
        </div>
        <div className="card p-4">
          <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Saldo de la cuenta</h3>
          <p className="text-2xl font-bold text-tec-text mt-1 font-mono">
            {saldoCuentaCentavos != null ? formatoCentavosUSD(saldoCuentaCentavos) : '—'}
          </p>
          <p className="text-xs text-tec-muted mt-1">Saldo registrado en la cuenta</p>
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
                  <td colSpan={6} className="py-6 text-center text-tec-muted text-sm">
                    No hay posiciones registradas para esta cartera.
                  </td>
                </tr>
              )}
            </tbody>
            {posicionesTabla.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50/70">
                  <td colSpan={4} className="pt-4 pb-4 text-right text-sm font-bold uppercase tracking-wide text-tec-text">
                    Total · {posicionesTabla.length} activo{posicionesTabla.length !== 1 ? 's' : ''}
                  </td>
                  <td className="pt-4 pb-4 text-right text-sm font-extrabold text-tec-text font-mono">
                    {formatoCentavosUSD(resumen.valorCentavos || 0)}
                  </td>
                  <td className="pt-4 pb-4 text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      pnlPositivo ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'
                    }`}>
                      {pnlPositivo ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {pnlMostrado}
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
            {esReal ? 'Datos sincronizados con la tabla `holdings` de Supabase.' : 'Datos de referencia (mock)'}
          </span>
          <span className="text-xs text-tec-muted font-mono">S2 · H2 · Gestión de Portafolios</span>
        </div>
      </div>

      {/* Historial de P&L Realizado (Ventas cerradas) */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-tec-text">Historial de Ganancias Realizadas ({realizedPnL.length})</h3>
            <p className="text-xs text-tec-muted">Operaciones de venta cerradas y su beneficio/pérdida consolidado</p>
          </div>
          <span className="text-xs bg-tec-success-l text-tec-success font-bold px-3 py-1 rounded-full">
            {esReal ? 'Supabase realized_pnl' : 'Modo referencia'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Fecha</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Cantidad</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Compra Prom.</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio Venta</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Ganancia Realizada</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Retorno</th>
              </tr>
            </thead>
            <tbody>
              {realizedPnL.map((r) => {
                const gananciaCentavos = Number(r.ganancia_realizada || 0);
                const gananciaPositiva = gananciaCentavos >= 0;
                const retornoPct = Number(r.rentabilidad_pct || 0);
                return (
                  <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 text-sm text-tec-muted font-mono">
                      {new Date(r.fecha).toLocaleDateString('es-ES')}
                    </td>
                    <td className="py-3.5 text-sm font-bold text-tec-text">
                      {assetsMap[r.asset_id] || r.asset_id}
                    </td>
                    <td className="py-3.5 text-sm text-right text-tec-muted font-mono">{r.cantidad}</td>
                    <td className="py-3.5 text-sm text-right text-tec-muted font-mono">{formatoCentavosUSD(Number(r.precio_compra_promedio))}</td>
                    <td className="py-3.5 text-sm text-right text-tec-text font-mono font-medium">{formatoCentavosUSD(Number(r.precio_venta))}</td>
                    <td className="py-3.5 text-sm text-right">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        gananciaPositiva ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'
                      }`}>
                        {gananciaPositiva ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {`${gananciaPositiva ? '+' : '-'}${formatoCentavosUSD(Math.abs(gananciaCentavos))}`}
                      </span>
                    </td>
                    <td className="py-3.5 text-sm text-right font-mono font-bold text-tec-text">
                      {retornoPct >= 0 ? '+' : ''}{retornoPct.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
              {realizedPnL.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-tec-muted text-sm">
                    No hay operaciones de venta cerradas registradas para esta cartera ({cartera?.id || 'desconocida'}).
                  </td>
                </tr>
              )}
            </tbody>
            {realizedPnL.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50/70">
                  <td colSpan={5} className="pt-4 pb-4 text-right text-sm font-bold uppercase tracking-wide text-tec-text">
                    Total · Ganancia Realizada Acumulada
                  </td>
                  <td className="pt-4 pb-4 text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      realizedPositivo ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'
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
      </div>
    </div>
  );
}
