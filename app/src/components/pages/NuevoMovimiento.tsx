import { useState, useId, useEffect, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ACTIVOS } from '../../data/mockData.js';
import { ArrowLeft, CheckCircle2, Shield, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';

export default function NuevoMovimiento() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [tipo, setTipo] = useState<'Compra' | 'Venta' | 'Dividendo' | 'Comisión'>('Compra');
  const [simbolo, setSimbolo] = useState(ACTIVOS[0].simbolo);
  const [cantidad, setCantidad] = useState('');
  const [precio, setPrecio] = useState(ACTIVOS[0].precio.replace('.', '').replace(',', '.'));
  const [comision, setComision] = useState('0');
  const [revisado, setRevisado] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [portfolioId, setPortfolioId] = useState<string>('');
  const [carteraNombre, setCarteraNombre] = useState('');
  const [efectivoDisponible, setEfectivoDisponible] = useState<number>(0);
  const [movimientosExistentes, setMovimientosExistentes] = useState<Array<any>>([]);
  const [activosMap, setActivosMap] = useState<Record<string, string>>({});
  const [activosDB, setActivosDB] = useState<Array<{ id: string; simbolo: string; nombre?: string; precio_actual?: number | null }>>([]);
  const [holdingsActuales, setHoldingsActuales] = useState<Array<{ asset_id: string; cantidad: number }>>([]);
  const [activoIdToSimbolo, setActivoIdToSimbolo] = useState<Record<string, string>>({});

  const revisadoId = useId();

  // Resolver desde Supabase: cartera indicada en la URL (UUID, nombre o índice
  // legacy) y catálogo de activos (símbolo, nombre y precio actual en centavos).
  //
  // IMPORTANTE: Nunca enviar un string no-UUID a la columna `id` de Supabase
  // (columna tipo UUID) porque provoca error 400 Bad Request. Siempre se obtienen
  // todas las carteras y se filtra en memoria por UUID, índice numérico o nombre.
  useEffect(() => {
    let activo = true;
    async function cargarCatalogos() {
      const [resPortfolios, resAssets] = await Promise.all([
        supabase.from('portfolios').select('id, nombre, efectivo_disponible'),
        supabase.from('assets').select('id, simbolo, nombre, precio_actual'),
      ]);
      if (!activo) return;

      if (!resPortfolios.error && resPortfolios.data && resPortfolios.data.length > 0) {
        const lista = resPortfolios.data as Array<{ id: string; nombre?: string; efectivo_disponible?: number }>;

        // 1. UUID válido → buscar por id exacto
        const esUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id || '');
        const porId = esUuid && id ? lista.find(p => p.id === id) : undefined;

        // 2. Número entero → índice legacy (1-based)
        const indiceNum = id ? parseInt(id, 10) : NaN;
        const porIndice = !porId && !isNaN(indiceNum) && indiceNum >= 1 ? lista[indiceNum - 1] : undefined;

        // 3. Cualquier otro string → buscar por nombre
        const porNombre = !porId && !porIndice && id ? lista.find(p => p.nombre === id) : undefined;

        const elegida = porId || porIndice || porNombre;
        if (elegida) {
          setPortfolioId(elegida.id);
          setCarteraNombre(elegida.nombre || '');
          setEfectivoDisponible(Number(elegida.efectivo_disponible) || 0);
          // Cargar movimientos existentes y holdings de esta cartera
          const [{ data: movs, error: errMovs }, { data: holds, error: errHolds }] = await Promise.all([
            supabase
              .from('transactions')
              .select('id, asset_id, tipo, cantidad, precio, valor, estado, fecha')
              .eq('portfolio_id', elegida.id)
              .order('fecha', { ascending: false }),
            supabase
              .from('holdings')
              .select('asset_id, cantidad')
              .eq('portfolio_id', elegida.id)
          ]);
          if (!errMovs && movs) {
            setMovimientosExistentes(movs as Array<any>);
          }
          if (!errHolds && holds) {
            setHoldingsActuales(holds as Array<{ asset_id: string; cantidad: number }>);
          }
        } else {
          setErrorMsg(`No se encontró ninguna cartera con el identificador "${id || 'desconocido'}".`);
        }
      } else {
        setErrorMsg('No se pudieron cargar las carteras desde Supabase.');
      }

      if (!resAssets.error && resAssets.data) {
        const mapa: Record<string, string> = {};
        for (const a of resAssets.data) mapa[a.simbolo] = a.id;
        setActivosMap(mapa);

        // Ordenar según el orden curado del mock; los demás al final, alfabéticos
        const ordenMock = (a: { simbolo: string }, b: { simbolo: string }) => {
          const ia = ACTIVOS.findIndex(m => m.simbolo === a.simbolo);
          const ib = ACTIVOS.findIndex(m => m.simbolo === b.simbolo);
          return ((ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib)) || a.simbolo.localeCompare(b.simbolo);
        };
        const ordenados = [...(resAssets.data as typeof activosDB)].sort(ordenMock);
        setActivosDB(ordenados);

        const mapaIdSimbolo: Record<string, string> = {};
        for (const a of ordenados) {
          mapaIdSimbolo[a.id] = a.simbolo;
        }
        setActivoIdToSimbolo(mapaIdSimbolo);

        // Activo inicial: el de la BBDD si existe; si no, el primero del catálogo
        const inicial = ordenados.find(a => a.simbolo === ACTIVOS[0].simbolo) || ordenados[0];
        if (inicial) {
          if (inicial.simbolo !== ACTIVOS[0].simbolo) setSimbolo(inicial.simbolo);
          if (inicial.precio_actual != null) setPrecio(String(inicial.precio_actual));
        }
      }
    }
    cargarCatalogos();
    return () => { activo = false; };
  }, [id]);

  // Calcular importe estimado
  const cantNum = parseFloat(cantidad) || 0;
  const precNum = parseFloat(precio.replace(',', '.')) || 0;
  const comNum = parseFloat(comision.replace(',', '.')) || 0;
  const importeTotal = (cantNum * precNum) + (tipo === 'Comisión' ? comNum : (tipo === 'Compra' ? comNum : -comNum));

  const handleActivoChange = (sym: string) => {
    setSimbolo(sym);
    // Precio inicial desde la BBDD (precio_actual en dólares); fallback al mock
    const enDB = activosDB.find(a => a.simbolo === sym);
    if (enDB?.precio_actual != null) {
      setPrecio(String(enDB.precio_actual));
      return;
    }
    const encontrado = ACTIVOS.find(a => a.simbolo === sym);
    if (encontrado) {
      setPrecio(encontrado.precio.replace(',', '.'));
    }
  };

  // Opciones del desplegable: catálogo real de la BBDD; filtrado si es Venta
  const assetIdsEnCartera = new Set(
    holdingsActuales
      .filter(h => Number(h.cantidad) > 0)
      .map(h => h.asset_id)
  );

  const opcionesActivos = useMemo(() => {
    const baseActivos = activosDB.length > 0
      ? activosDB.map(a => ({ id: a.id, simbolo: a.simbolo, nombre: a.nombre || a.simbolo }))
      : ACTIVOS.map(a => ({ id: activosMap[a.simbolo] || a.simbolo, simbolo: a.simbolo, nombre: a.nombre }));

    if (tipo === 'Venta') {
      return baseActivos.filter(a => assetIdsEnCartera.has(a.id));
    }
    return baseActivos;
  }, [tipo, activosDB, holdingsActuales, assetIdsEnCartera, activosMap]);

  const handleTipoChange = (nuevoTipo: 'Compra' | 'Venta' | 'Dividendo' | 'Comisión') => {
    setTipo(nuevoTipo);
    if (nuevoTipo === 'Venta') {
      const activoActualId = activosMap[simbolo];
      if (!assetIdsEnCartera.has(activoActualId)) {
        const primerHolding = holdingsActuales.find(h => Number(h.cantidad) > 0);
        if (primerHolding) {
          const encontrado = activosDB.find(a => a.id === primerHolding.asset_id);
          if (encontrado) {
            handleActivoChange(encontrado.simbolo);
          }
        } else {
          setSimbolo('');
        }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisado) {
      setErrorMsg('Debes confirmar que has revisado los datos.');
      return;
    }
    if (cantNum <= 0 && tipo !== 'Comisión') {
      setErrorMsg('La cantidad debe ser mayor a 0.');
      return;
    }

    if (!portfolioId) {
      setErrorMsg('No se encontró una cartera válida en Supabase para registrar el movimiento.');
      return;
    }
    const activoId = activosMap[simbolo];
    if (!activoId) {
      setErrorMsg(`El activo ${simbolo} no existe en el catálogo de Supabase.`);
      return;
    }

    // Validación de fondos y unidades antes de enviar (el trigger vuelve a validar atómicamente)
    if ((tipo === 'Compra' || tipo === 'Comisión') && importeTotal > efectivoDisponible) {
      setErrorMsg(
        `Efectivo insuficiente: se requieren USD ${importeTotal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}, ` +
        `disponible USD ${efectivoDisponible.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      // Montos en DÓLARES (el trigger procesar_movimiento_cartera actualiza efectivo y holdings)
      const { error } = await supabase.from('transactions').insert([
        {
          portfolio_id: portfolioId,
          asset_id: activoId,
          tipo: tipo.toLowerCase(),
          cantidad: cantNum,
          precio: precNum,
          valor: importeTotal,
          estado: 'completado',
          fecha: new Date().toISOString(),
        }
      ]);

      if (error) {
        setErrorMsg(`No se pudo registrar el movimiento en Supabase: ${error.message}`);
        return;
      }

      // Efectivo, holdings, valor_actual, rentabilidad y objetivo_pct los
      // recalcula atómicamente el trigger trg_procesar_movimiento_cartera en la BD.

      setMensajeExito(true);
      setTimeout(() => {
        navigate(`/carteras/${id || '1'}`);
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al registrar el movimiento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link to={`/carteras/${id || '1'}`} className="text-tec-muted hover:text-tec-primary transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Registrar Nuevo Movimiento</h1>
          <p className="text-tec-muted text-sm">{carteraNombre || `Cartera #${id || '1'}`} · Transacciones y sincronización Supabase (T2.3)</p>
        </div>
      </div>

      {movimientosExistentes.length > 0 && (
        <div className="card p-6 border border-slate-200 rounded-xl">
          <h3 className="text-base font-bold text-tec-text mb-4">Movimientos registrados en esta cartera</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Fecha</th>
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Symbol</th>
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Tipo</th>
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Cantidad</th>
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Precio</th>
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Valor</th>
                  <th className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Estado</th>
                </tr>
              </thead>
              <tbody>
                {movimientosExistentes.map((m) => (
                  <tr key={m.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 text-sm text-tec-muted font-mono">{new Date(m.fecha).toLocaleDateString('es-ES')}</td>
                    <td className="py-3 text-sm font-mono text-tec-text">{activoIdToSimbolo[m.asset_id] || m.asset_id}</td>
                    <td className="py-3 text-sm font-medium text-tec-text capitalize">{m.tipo}</td>
                    <td className="py-3 text-sm text-right text-tec-muted font-mono">{m.cantidad}</td>
                    <td className="py-3 text-sm text-right text-tec-muted font-mono">USD {(Number(m.precio)).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-3 text-sm text-right text-tec-muted font-mono font-bold">USD {(Number(m.valor)).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-3 text-sm text-right">
                      <span className="inline-block bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full font-medium">
                        {m.estado || 'completado'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card p-8">
        {mensajeExito ? (
          <div className="py-12 text-center space-y-4">
            <CheckCircle2 size={48} className="text-tec-success mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-tec-text">¡Movimiento registrado con éxito!</h3>
            <p className="text-sm text-tec-muted">Actualizando posiciones y redirigiendo a la cartera...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={18} aria-hidden="true" /> {errorMsg}
              </div>
            )}

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Efectivo disponible en la cartera</p>
                <p className="text-xs text-emerald-700 mt-0.5">Se actualiza automáticamente con cada compra, venta o dividendo.</p>
              </div>
              <p className="text-lg font-extrabold text-emerald-900 font-mono whitespace-nowrap">
                USD {efectivoDisponible.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Tipo de Movimiento</label>
                <select
                  aria-label="Tipo de Movimiento"
                  value={tipo}
                  onChange={(e) => handleTipoChange(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"
                >
                  <option value="Compra">Compra</option>
                  <option value="Venta">Venta</option>
                  <option value="Dividendo">Dividendo</option>
                  <option value="Comisión">Comisión</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Activo Financiero</label>
                <select
                  aria-label="Activo Financiero"
                  value={simbolo}
                  onChange={(e) => handleActivoChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none font-medium"
                >
                  {opcionesActivos.map((a) => (
                    <option key={a.simbolo} value={a.simbolo}>
                      {a.simbolo} - {a.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Cantidad / Unidades</label>
                <input
                  type="number"
                  step="any"
                  aria-label="Cantidad / Unidades"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Precio Unitario (USD)</label>
                <input
                  type="text"
                  aria-label="Precio Unitario (USD)"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Comisión / Gastos (USD)</label>
              <input
                type="text"
                aria-label="Comisión / Gastos (USD)"
                value={comision}
                onChange={(e) => setComision(e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              />
            </div>

            <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-tec-primary uppercase tracking-wider">Importe Total Estimado</p>
                <p className="text-xs text-tec-muted mt-0.5">Calculado con base en cantidad y precio unitario</p>
              </div>
              <p className="text-2xl font-extrabold text-tec-text font-mono">
                USD {importeTotal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id={revisadoId}
                checked={revisado}
                onChange={(e) => setRevisado(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-tec-primary focus:ring-tec-primary"
              />
              <label htmlFor={revisadoId} className="text-xs font-medium text-tec-text">
                He verificado los datos de la transacción y ratifico su exactitud bajo las normas de cumplimiento del sistema.
              </label>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <Link
                to={`/carteras/${id || '1'}`}
                className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-center text-sm"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm disabled:opacity-50"
              >
                {loading ? 'Registrando...' : 'Confirmar Movimiento'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-tec-muted px-2">
        <span className="flex items-center gap-1">
          <Shield size={14} className="text-tec-primary" /> Transacciones auditadas con RLS y validación estricta de esquemas.
        </span>
        <span className="font-mono">Sprint 2 · H2</span>
      </div>
    </div>
  );
}
