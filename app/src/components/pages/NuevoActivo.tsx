import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { guardarCustomAsset } from '../../hooks/useLiveMarketData';

const CLASES = ['Acciones', 'Índices', 'Materias primas', 'Cripto'] as const;
// Valores exactos del CHECK de la columna assets.categoria en Supabase
// (001_schema_nucleo_corregido.sql): materia_prima | cripto | indice | accion
const CATEGORIA_DB: Record<string, string> = {
  Acciones: 'accion',
  'Índices': 'indice',
  'Materias primas': 'materia_prima',
  Cripto: 'cripto',
};
const PROVEEDORES = [
  'Finnhub',
  'Twelve Data',
  'Gold API',
  'Binance',
  'TradingView',
  'Yahoo Finance',
  'Manual',
] as const;

const inputClases =
  'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none';
const labelClases =
  'text-xs font-semibold text-tec-muted uppercase tracking-wider';

/**
 * Alta de activo en el catálogo (ruta protegida /mercado/nuevo).
 * Guarda en Supabase (tabla assets) de forma best-effort y siempre en el
 * catálogo local, para que el activo aparezca de inmediato en Mercado y
 * Dashboard aunque la sincronización con Supabase falle (RLS/red).
 */
export default function NuevoActivo() {
  const navigate = useNavigate();
  const [simbolo, setSimbolo] = useState('');
  const [nombre, setNombre] = useState('');
  const [clase, setClase] = useState<(typeof CLASES)[number]>('Acciones');
  const [proveedor, setProveedor] = useState<(typeof PROVEEDORES)[number]>('Finnhub');
  const [guardando, setGuardando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnMsg, setWarnMsg] = useState<string | null>(null);
  const [guardadoLocal, setGuardadoLocal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const simboloLimpio = simbolo.trim().toUpperCase();
    if (!/^[A-Z0-9.^=-]{1,15}$/.test(simboloLimpio)) {
      setErrorMsg('Ingrese un símbolo válido (letras, números, ., ^, =, -; máx. 15 caracteres).');
      return;
    }
    if (nombre.trim().length < 2) {
      setErrorMsg('Ingrese el nombre del activo.');
      return;
    }
    setGuardando(true);
    setErrorMsg(null);
    setWarnMsg(null);

    let errorSync: string | null = null;
    try {
      const { error } = await supabase.from('assets').insert([
        {
          simbolo: simboloLimpio,
          nombre: nombre.trim(),
          categoria: CATEGORIA_DB[clase],
          proveedor,
        },
      ]);
      if (error) errorSync = error.message;
    } catch (err: any) {
      errorSync = err?.message || 'Error de red al sincronizar con Supabase.';
    }

    guardarCustomAsset({
      simbolo: simboloLimpio,
      nombre: nombre.trim(),
      assetClass: clase,
      proveedor,
    });

    if (errorSync) {
      setWarnMsg(`Activo guardado localmente. No se sincronizó con Supabase: ${errorSync}`);
      setGuardadoLocal(true);
      setGuardando(false);
      return;
    }
    navigate('/mercado');
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/mercado" className="text-tec-muted hover:text-tec-primary transition-colors" aria-label="Volver a Mercado">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Nuevo activo</h1>
          <p className="text-tec-muted text-sm">
            Alta en el catálogo de activos · el precio se actualiza vía API si hay fuente disponible
          </p>
        </div>
      </div>

      <div className="card p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <AlertCircle size={18} className="text-rose-700 shrink-0" aria-hidden="true" /> {errorMsg}
            </div>
          )}
          {warnMsg && (
            <div role="status" className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <CheckCircle2 size={18} className="text-amber-600 shrink-0" aria-hidden="true" /> {warnMsg}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="na-simbolo" className={labelClases}>
              Símbolo (ticker)
            </label>
            <input
              id="na-simbolo"
              type="text"
              value={simbolo}
              onChange={(e) => setSimbolo(e.target.value)}
              placeholder="Ej. SHOP, ^GSPC, XAU/USD"
              className={inputClases}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="na-nombre" className={labelClases}>
              Nombre
            </label>
            <input
              id="na-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Shopify Inc."
              className={inputClases}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="na-clase" className={labelClases}>
                Clase de activo
              </label>
              <select
                id="na-clase"
                value={clase}
                onChange={(e) => setClase(e.target.value as (typeof CLASES)[number])}
                className={inputClases}
              >
                {CLASES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="na-proveedor" className={labelClases}>
                Proveedor
              </label>
              <select
                id="na-proveedor"
                value={proveedor}
                onChange={(e) => setProveedor(e.target.value as (typeof PROVEEDORES)[number])}
                className={inputClases}
              >
                {PROVEEDORES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <Link
              to="/mercado"
              className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-center text-sm"
            >
              Cancelar
            </Link>
            {guardadoLocal ? (
              <Link
                to="/mercado"
                className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors text-center text-sm"
              >
                Ver en Mercado
              </Link>
            ) : (
              <button
                type="submit"
                disabled={guardando}
                className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm disabled:opacity-50"
              >
                {guardando ? 'Guardando…' : 'Guardar activo'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
