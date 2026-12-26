import { useState, useId, useEffect } from 'react';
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
  const [activosMap, setActivosMap] = useState<Record<string, string>>({});

  const revisadoId = useId();

  // Resolver UUIDs reales de cartera y activos desde Supabase
  useEffect(() => {
    let activo = true;
    async function cargarCatalogos() {
      const [resPortfolios, resAssets] = await Promise.all([
        supabase.from('portfolios').select('id').limit(1),
        supabase.from('assets').select('id, simbolo'),
      ]);
      if (!activo) return;
      if (!resPortfolios.error && resPortfolios.data && resPortfolios.data.length > 0) {
        setPortfolioId(resPortfolios.data[0].id);
      }
      if (!resAssets.error && resAssets.data) {
        const mapa: Record<string, string> = {};
        for (const a of resAssets.data) mapa[a.simbolo] = a.id;
        setActivosMap(mapa);
      }
    }
    cargarCatalogos();
    return () => { activo = false; };
  }, []);

  // Calcular importe estimado
  const cantNum = parseFloat(cantidad) || 0;
  const precNum = parseFloat(precio.replace(',', '.')) || 0;
  const comNum = parseFloat(comision.replace(',', '.')) || 0;
  const importeTotal = (cantNum * precNum) + (tipo === 'Comisión' ? comNum : (tipo === 'Compra' ? comNum : -comNum));

  const handleActivoChange = (sym: string) => {
    setSimbolo(sym);
    const encontrado = ACTIVOS.find(a => a.simbolo === sym);
    if (encontrado) {
      setPrecio(encontrado.precio.replace('.', '').replace(',', '.'));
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

    setLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.from('transactions').insert([
        {
          portfolio_id: portfolioId,
          asset_id: activoId,
          tipo: tipo.toLowerCase(),
          cantidad: cantNum,
          precio: Math.round(precNum * 100),
          valor: Math.round(importeTotal * 100),
          estado: 'completado',
          fecha: new Date().toISOString(),
        }
      ]);

      if (error) {
        setErrorMsg(`No se pudo registrar el movimiento en Supabase: ${error.message}`);
        return;
      }

      // El precio medio (promedio ponderado) y la posición en holdings los
      // recalcula atómicamente el trigger trg_holdings_precio_medio en la BD
      // (migración 008). La app no debe tocar holdings aquí para no duplicar.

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
          <p className="text-tec-muted text-sm">Cartera #{id || '1'} · Transacciones y sincronización Supabase (T2.3)</p>
        </div>
      </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Tipo de Movimiento</label>
                <select
                  aria-label="Tipo de Movimiento"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as any)}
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
                  {ACTIVOS.map((a) => (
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
