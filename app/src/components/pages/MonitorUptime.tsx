import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../../lib/supabase.js';
import { Shield, Clock, Activity, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

const CHECK_INTERVAL_MS = 5 * 60 * 1000; // 5 minutos entre health checks
const DISPONIBILIDAD_META = 99.5; // 99.5% mensual (RNF-01)

interface RegistroUptime {
  timestamp: string;
  servicio: string;
  estado: 'ok' | 'fallo';
  latenciaMs: number;
  error?: string;
}

interface EstadoServicio {
  nombre: string;
  estado: 'operativo' | 'degradado' | 'caido';
  latenciaMs: number | null;
  ultimoChequeo: string | null;
  disponibilidadMes: number;
  totalChequeos: number;
  chequeosExitosos: number;
}

const SERVICIOS_CRITICOS = [
  { nombre: 'Supabase', endpoint: 'supabase' },
  { nombre: 'Gold API', endpoint: 'gold-api' },
  { nombre: 'Binance', endpoint: 'binance' },
  { nombre: 'Twelve Data', endpoint: 'twelve-data' },
];

export default function MonitorUptime() {
  const [servicios, setServicios] = useState<EstadoServicio[]>(
    SERVICIOS_CRITICOS.map((s) => ({
      nombre: s.nombre,
      estado: 'degradado',
      latenciaMs: null,
      ultimoChequeo: null,
      disponibilidadMes: 100,
      totalChequeos: 0,
      chequeosExitosos: 0,
    }))
  );
  const [registros, setRegistros] = useState<RegistroUptime[]>([]);
  const [cargando, setCargando] = useState(true);
  const [ultimaActualizacion, setUltimaActualizacion] = useState<string>('—');
  const enCursoRef = useRef(false);
  const montadoRef = useRef(true);

  // Calcular disponibilidad general del mes
  const disponibilidadGeneral = servicios.reduce(
    (acc, s) => acc + s.disponibilidadMes,
    0
  ) / servicios.length;

  const disponibilidadCumpleMeta = disponibilidadGeneral >= DISPONIBILIDAD_META;

  const verificarServicio = useCallback(
    async (nombre: string, endpoint: string): Promise<RegistroUptime> => {
      const inicio = Date.now();
      let estado: 'ok' | 'fallo' = 'fallo';
      let error: string | undefined;

      try {
        if (endpoint === 'supabase') {
          const { error: err } = await supabase.from('profiles').select('id').limit(1);
          if (err) throw err;
          estado = 'ok';
        } else {
          // Health check a APIs de mercado públicas
          const url =
            endpoint === 'gold-api'
              ? 'https://api.gold-api.com/price/XAU'
              : endpoint === 'binance'
                ? 'https://api.binance.com/api/v3/ping'
                : endpoint === 'twelve-data'
                  ? `https://api.twelvedata.com/time_series?symbol=AAPL&interval=1day&outputsize=1&apikey=${import.meta.env.VITE_TWELVE_DATA_API_KEY || ''}`
                  : '';
          const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          estado = 'ok';
        }
      } catch (e: any) {
        error = e?.message || 'Error desconocido';
        estado = 'fallo';
      }

      const latenciaMs = Date.now() - inicio;

      return {
        timestamp: new Date().toISOString(),
        servicio: nombre,
        estado,
        latenciaMs,
        error,
      };
    },
    []
  );

  const ejecutarChequeos = useCallback(async () => {
    if (enCursoRef.current) return;
    enCursoRef.current = true;
    setCargando(true);
    try {
      const ahora = new Date().toISOString();
      const resultados = await Promise.all(
        SERVICIOS_CRITICOS.map((s) => verificarServicio(s.nombre, s.endpoint))
      );
      if (!montadoRef.current) return;

      setServicios((prev) =>
        prev.map((s) => {
          const resultado = resultados.find((r) => r.servicio === s.nombre);
          if (!resultado) return s;

          const totalChequeos = s.totalChequeos + 1;
          const chequeosExitosos = s.chequeosExitosos + (resultado.estado === 'ok' ? 1 : 0);
          const disponibilidadMes = (chequeosExitosos / totalChequeos) * 100;
          const estado: EstadoServicio['estado'] = resultado.estado === 'ok' ? 'operativo' : 'caido';

          return {
            ...s,
            estado,
            latenciaMs: resultado.latenciaMs,
            ultimoChequeo: ahora,
            disponibilidadMes,
            totalChequeos,
            chequeosExitosos,
          };
        })
      );
      setRegistros((prev) => [...resultados, ...prev].slice(0, 100)); // Mantener últimos 100
      setUltimaActualizacion(ahora);
    } finally {
      enCursoRef.current = false;
      if (montadoRef.current) setCargando(false);
    }
  }, [verificarServicio]);

  // Ejecutar chequeo inicial al montar y programar intervalo periódico estable (cada 5 min)
  useEffect(() => {
    montadoRef.current = true;
    ejecutarChequeos();

    const intervalo = setInterval(ejecutarChequeos, CHECK_INTERVAL_MS);
    return () => {
      montadoRef.current = false;
      clearInterval(intervalo);
    };
  }, [ejecutarChequeos]);

  const estadoColor = (estado: string) => {
    switch (estado) {
      case 'operativo':
        return 'bg-tec-success-l text-tec-success';
      case 'caido':
        return 'bg-tec-danger-l text-tec-danger';
      default:
        return 'bg-slate-200 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text flex items-center gap-2">
            <Shield className="text-tec-primary" size={26} /> Monitor de Uptime
          </h1>
          <p className="text-tec-muted text-sm">
            Disponibilidad de servicios críticos · Meta mensual: {DISPONIBILIDAD_META}% (RNF-01)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={ejecutarChequeos}
            disabled={cargando}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm flex items-center gap-2 disabled:opacity-50"
            aria-label="Actualizar estado de servicios"
          >
            <Activity size={16} className={cargando ? 'animate-spin' : ''} /> Actualizar
          </button>
        </div>
      </div>

      {/* Tarjeta de disponibilidad general */}
      <div className="card p-6 bg-gradient-to-br from-tec-900 to-tec-800 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-semibold text-tec-200 uppercase tracking-wider mb-2">
              Disponibilidad mensual
            </h3>
            <p className="text-4xl font-extrabold font-mono">
              {disponibilidadGeneral.toFixed(2)}%
            </p>
            <p className="text-xs text-tec-300 mt-1">
              {disponibilidadCumpleMeta
                ? `Cumple meta mensual (≥ ${DISPONIBILIDAD_META}%)`
                : `Por debajo de meta mensual (≥ ${DISPONIBILIDAD_META}%)`}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-tec-200 uppercase tracking-wider mb-1">
              Última actualización
            </div>
            <div className="text-sm font-mono">{ultimaActualizacion === '—' ? '—' : new Date(ultimaActualizacion).toLocaleTimeString('es-ES')}</div>
            <div className="mt-2 flex gap-2">
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${estadoColor(disponibilidadCumpleMeta ? 'operativo' : 'caido')}`}>
                {disponibilidadCumpleMeta ? 'CUMPLE META' : 'POR DEBAJO'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de servicios */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <div>
            <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">
              Servicios críticos
            </h3>
            <p className="text-xs text-tec-muted">
              Health check cada {CHECK_INTERVAL_MS / 60000} minutos · Registro de últimos 100 chequeos
            </p>
          </div>
          <div className="flex gap-2">
            {servicios.some((s) => s.estado === 'caido') && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-tec-danger/5 border border-tec-danger/20 text-tec-danger text-xs">
                <XCircle size={14} /> Servicios caídos detectados
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Servicio</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Estado</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Latencia</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Disponibilidad mes</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Chequeos</th>
                <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Último chequeo</th>
              </tr>
            </thead>
            <tbody>
              {servicios.map((s) => (
                <tr key={s.nombre} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 text-sm font-medium text-tec-text">{s.nombre}</td>
                  <td className="py-3 text-sm text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${estadoColor(s.estado)}`}>
                      {s.estado.charAt(0).toUpperCase() + s.estado.slice(1)}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted font-mono">
                    {s.latenciaMs !== null ? `${s.latenciaMs} ms` : '—'}
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted font-mono">
                    {s.disponibilidadMes.toFixed(1)}%
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted font-mono">
                    {s.chequeosExitosos}/{s.totalChequeos}
                  </td>
                  <td className="py-3 text-sm text-right text-tec-muted font-mono">
                    {s.ultimoChequeo ? new Date(s.ultimoChequeo).toLocaleTimeString('es-ES') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registros recientes */}
      <div className="card p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">
            Registro de chequeos recientes
          </h3>
          <span className="text-xs text-tec-muted">
            {registros.length} registros · Últimos 100
          </span>
        </div>
        {registros.length === 0 ? (
          <div className="py-8 text-center text-tec-muted text-sm">
            <Activity size={24} className="mx-auto mb-2 opacity-50" />
            <p>Sin registros de chequeos aún. Ejecute una verificación para iniciar el monitoreo.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Hora (UTC)</th>
                  <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider">Servicio</th>
                  <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Estado</th>
                  <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Latencia</th>
                  <th scope="col" className="pb-3 text-xs font-semibold text-tec-muted uppercase tracking-wider text-right">Error</th>
                </tr>
              </thead>
              <tbody>
                {registros.slice(0, 20).map((r) => (
                  <tr key={`${r.servicio}-${r.timestamp}`} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="py-2.5 text-xs text-tec-muted font-mono">
                      {new Date(r.timestamp).toLocaleTimeString('es-ES', { hour12: false })}
                    </td>
                    <td className="py-2.5 text-xs text-tec-text font-mono">{r.servicio}</td>
                    <td className="py-2.5 text-sm text-right">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${r.estado === 'ok' ? 'bg-tec-success-l text-tec-success' : 'bg-tec-danger-l text-tec-danger'}`}>
                        {r.estado === 'ok' ? 'Operativo' : 'Caído'}
                      </span>
                    </td>
                    <td className="py-2.5 text-xs text-right text-tec-muted font-mono">
                      {r.latenciaMs} ms
                    </td>
                    <td className="py-2.5 text-xs text-right text-tec-muted font-mono">
                      {r.error || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Alerta si disponibilidad baja */}
      {!disponibilidadCumpleMeta && servicios.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-rose-600 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-rose-800">Disponibilidad por debajo de la meta</h4>
              <p className="text-xs text-rose-700 mt-1">
                La disponibilidad actual ({disponibilidadGeneral.toFixed(2)}%) está por debajo del umbral mensual de {DISPONIBILIDAD_META}% (RNF-01).
                Revise los servicios caídos y las credenciales de API.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
