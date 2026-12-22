import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface SaludSupabaseProps {
  /** Nombre de la tabla a consultar (por defecto: 'profiles') */
  tabla?: string;
}

export default function SaludSupabase({ tabla = 'profiles' }: SaludSupabaseProps) {
  const [datos, setDatos] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [estado, setEstado] = useState<'inicial' | 'ok' | 'fallo'>('inicial');

  useEffect(() => {
    let cancelado = false;

    async function probarConexion() {
      try {
        setCargando(true);
        setError(null);
        setEstado('inicial');

        const { data, error: err } = await supabase.from(tabla).select('*').limit(5);

        if (err) throw err;

        if (!cancelado) {
          setDatos(data ?? []);
          setEstado('ok');
        }
      } catch (e: any) {
        if (!cancelado) {
          setError(e?.message || 'Error desconocido al consultar Supabase');
          setEstado('fallo');
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    probarConexion();
    return () => { cancelado = true; };
  }, [tabla]);

  return (
    <div className="p-6 rounded-lg border bg-slate-50 text-slate-900">
      <h2 className="text-lg font-semibold mb-4">Prueba de salud — Supabase</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Tabla:</label>
        <input
          type="text"
          value={tabla}
          className="w-full border rounded px-2 py-1 text-sm"
          readOnly
        />
        <p className="text-xs text-tec-muted mt-1">
          URL: {import.meta.env.VITE_SUPABASE_URL || 'no configurada'}
        </p>
      </div>

      {cargando && (
        <div className="flex items-center gap-2 text-tec-muted">
          <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-tec-primary"></span>
          Consultando {tabla}…
        </div>
      )}

      {estado === 'ok' && (
        <div className="flex items-center gap-2 p-3 rounded bg-tec-success/10 border border-tec-success/20 text-tec-success">
          <span className="text-tec-success font-bold">✅ Conexión exitosa</span>
          <span className="text-sm">Registros obtenidos: {datos?.length ?? 0}</span>
        </div>
      )}

      {estado === 'fallo' && (
        <div className="flex items-center gap-2 p-3 rounded bg-tec-danger/10 border border-tec-danger/20 text-tec-danger">
          <span className="text-tec-danger font-bold">❌ Error de conexión</span>
          <span className="text-sm">{error}</span>
        </div>
      )}

      {datos && datos.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b text-tec-muted">
                {Object.keys(datos[0]).map((k) => (
                  <th key={k} scope="col" className="pb-2 px-2 font-medium">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {datos.slice(0, 5).map((fila, i) => (
                <tr key={i} className="border-b last:border-0">
                  {Object.values(fila).map((v, j) => (
                    <td key={j} className="p-2 truncate max-w-[200px]">
                      {String(v ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
