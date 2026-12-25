import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../../lib/supabase.js';
import { Bell } from 'lucide-react';

interface Fuente {
  nombre: string;
  tipo: string;
  estado: 'Operativa' | 'Sin credenciales' | 'No disponible';
  latencia: string | null;
  ms: number | null;
}

const FUENTES_BASE: Omit<Fuente, 'estado' | 'latencia' | 'ms'>[] = [
  { nombre: 'Supabase', tipo: 'Backend y autenticación' },
  { nombre: 'Gold API', tipo: 'Metales y materias primas' },
  { nombre: 'Binance', tipo: 'Criptomonedas (tiempo real)' },
  { nombre: 'Twelve Data', tipo: 'Acciones y divisas' },
  { nombre: 'Alpha Vantage', tipo: 'Datos fundamentales' },
  { nombre: 'Finnhub', tipo: 'Acciones e índices' },
];

async function medir(url: string, options?: RequestInit): Promise<{ ok: boolean; ms: number }> {
  const inicio = performance.now();
  try {
    const res = await fetch(url, { ...options, signal: AbortSignal.timeout(8000) });
    return { ok: res.ok, ms: Math.round(performance.now() - inicio) };
  } catch {
    return { ok: false, ms: Math.round(performance.now() - inicio) };
  }
}

export default function EstadoFuentes() {
  const [fuentes, setFuentes] = useState<Fuente[]>([]);
  const [loading, setLoading] = useState(false);
  const [ultimaSync, setUltimaSync] = useState<string>('—');
  const [alertasCaida, setAlertasCaida] = useState<{ nombre: string; hora: string }[]>([]);
  const fuentesPreviasRef = useRef<Fuente[]>([]);
  const enCursoRef = useRef(false);
  const montadoRef = useRef(true);

  const verificar = useCallback(async () => {
    if (enCursoRef.current) return;
    enCursoRef.current = true;
    setLoading(true);
    try {
      const doceKey = import.meta.env.VITE_TWELVE_DATA_API_KEY;
      const alphaKey = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY;
      const finnhubKey = import.meta.env.VITE_FINNHUB_API_KEY;

      const checks: Record<string, Promise<{ ok: boolean; ms: number } | null>> = {
        Supabase: (async () => {
          const inicio = performance.now();
          try {
            const { error } = await supabase.from('profiles').select('id').limit(1);
            return { ok: !error, ms: Math.round(performance.now() - inicio) };
          } catch {
            return { ok: false, ms: Math.round(performance.now() - inicio) };
          }
        })(),
        'Gold API': medir('https://api.gold-api.com/price/XAU'),
        Binance: medir('https://api.binance.com/api/v3/ping'),
        'Twelve Data': doceKey ? medir(`https://api.twelvedata.com/price?symbol=AAPL&apikey=${doceKey}`) : Promise.resolve(null),
        'Alpha Vantage': alphaKey ? medir(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=${alphaKey}`) : Promise.resolve(null),
        Finnhub: finnhubKey ? medir(`https://finnhub.io/api/v1/quote?symbol=AAPL&token=${finnhubKey}`) : Promise.resolve(null),
      };

      const resultados = await Promise.all(Object.values(checks));
      if (!montadoRef.current) return;

      const nuevasFuentes: Fuente[] = FUENTES_BASE.map((f, i) => {
        const r = resultados[i];
        if (!r) return { ...f, estado: 'Sin credenciales', latencia: '—', ms: null };
        return {
          ...f,
          estado: r.ok ? 'Operativa' : 'No disponible',
          latencia: `${r.ms} ms`,
          ms: r.ms,
        };
      });

      // Detectar caídas: proveedor que estaba Operativa y ahora es No disponible
      const previas = fuentesPreviasRef.current;
      const nuevasAlertas: { nombre: string; hora: string }[] = [];
      const ahora = new Date().toLocaleTimeString('es-ES');

      if (previas.length > 0) {
        nuevasFuentes.forEach((nueva) => {
          const previa = previas.find((f) => f.nombre === nueva.nombre);
          if (
            previa &&
            previa.estado === 'Operativa' &&
            nueva.estado === 'No disponible'
          ) {
            nuevasAlertas.push({ nombre: nueva.nombre, hora: ahora });
          }
        });
      }

      if (nuevasAlertas.length > 0) {
        setAlertasCaida((prev) => [...nuevasAlertas, ...prev].slice(0, 10));
      }

      fuentesPreviasRef.current = nuevasFuentes;
      setFuentes(nuevasFuentes);
      setUltimaSync(new Date().toLocaleTimeString('es-ES'));
    } finally {
      enCursoRef.current = false;
      if (montadoRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    montadoRef.current = true;
    verificar();
    return () => {
      montadoRef.current = false;
    };
  }, [verificar]);

  const operativas = fuentes.filter((f) => f.estado === 'Operativa').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Estado de fuentes de mercado</h1>
          <p className="text-tec-muted text-sm">Conectividad y latencia reales de proveedores de datos (RF-11)</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={verificar}
            disabled={loading}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Verificando…' : 'Actualizar estado'}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Estado general</h3>
            <p className="text-sm font-medium text-tec-text">{operativas} de {fuentes.length} fuentes operativas</p>
          </div>
          <span className="text-xs text-tec-muted">Última sincronización: {ultimaSync}</span>
        </div>
        {/* Alertas de caída de proveedores (T6.8) */}
        {alertasCaida.length > 0 && (
          <div className="card p-4 border border-tec-danger/20 bg-tec-danger/5">
            <div className="flex items-start gap-3 mb-3">
              <Bell size={18} className="text-tec-danger mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-tec-danger">Alerta: proveedor caído</h4>
                <p className="text-xs text-tec-muted">
                  Un proveedor de mercado ha dejado de estar operativo. Revise la conexión y las credenciales de API.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="border-b border-tec-danger/30">
                  <tr>
                    <th className="pb-2 text-xs font-bold text-tec-muted uppercase">Proveedor</th>
                    <th className="pb-2 text-xs font-bold text-tec-muted uppercase text-right">Hora de detección</th>
                  </tr>
                </thead>
                <tbody>
                  {alertasCaida.map((a) => (
                    <tr key={a.nombre + a.hora} className="border-b border-tec-danger/10">
                      <td className="py-2 text-tec-text font-medium">{a.nombre}</td>
                      <td className="py-2 text-right text-tec-muted font-mono">{a.hora}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted">Proveedor</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted">Tipo</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted text-right">Latencia</th>
              </tr>
            </thead>
            <tbody>
              {fuentes.map((p) => (
                <tr key={p.nombre} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 text-sm font-medium text-tec-text">{p.nombre}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">{p.tipo}</td>
                  <td className="py-3 text-sm text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      p.estado === 'Operativa' ? 'bg-tec-success-l text-tec-success'
                        : p.estado === 'No disponible' ? 'bg-tec-danger-l text-tec-danger'
                        : 'bg-tec-muted-l text-tec-muted'
                    }`}>
                      {p.estado}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted font-mono">{p.latencia || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
