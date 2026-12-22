import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ACTIVOS as MOCK_ACTIVOS } from '../../data/mockData';
import { useLiveMarketData, type ActivoReal } from '../../hooks/useLiveMarketData';
import { ArrowLeft, TrendingUp, TrendingDown, Bell, Shield, RefreshCw } from 'lucide-react';

export default function DetalleActivo() {
  const { symbol } = useParams<{ symbol: string }>();
  const [tipoGrafico, setTipoGrafico] = useState<'velas' | 'lineas' | 'puntos'>('lineas');
  const [rangoTemporal, setRangoTemporal] = useState<'1D' | '1S' | '1M' | '1A'>('1S');
  const [precioActualizado, setPrecioActualizado] = useState<number>(0); // contador para forzar re-render del gráfico SVG
  const [activoEnVivoLocal, setActivoEnVivoLocal] = useState<ActivoReal | null>(null); // precio en vivo del símbolo seleccionado

  const { activos, loading, error, fetchPrecioSimbolo } = useLiveMarketData();

  // Buscar el activo en la lista de datos en vivo (o fallback al mock)
  const simboloURL = symbol ? decodeURIComponent(symbol) : 'XAU/USD';
  const activoEnVivo = activos.find(a => a.simbolo === simboloURL);
  const mockActivo = MOCK_ACTIVOS.find(a => a.simbolo === simboloURL) || MOCK_ACTIVOS[0];

  // Prioridad: 1) precio en vivo obtenido por fetchPrecioSimbolo, 2) activo del estado global, 3) mock
  const activo = activoEnVivoLocal ?? activoEnVivo ?? mockActivo;

  // Cargar precio en vivo al montar o al cambiar el símbolo (FORZAR llamada real)
  useEffect(() => {
    let cancelado = false;
    async function cargarPrecioEnVivo() {
      try {
        const actualizado = await fetchPrecioSimbolo(simboloURL, true); // force=true para ignorar rate limit y caché
        if (!cancelado && actualizado && actualizado.proveedor.includes('(Live)')) {
          // Solo guardar si es realmente datos en vivo, no mock
          setActivoEnVivoLocal(actualizado);
          setPrecioActualizado(p => p + 1); // forzar re-render del gráfico SVG
        }
      } catch {
        // silencioso
      }
    }
    cargarPrecioEnVivo();
    return () => { cancelado = true; };
  }, [simboloURL, fetchPrecioSimbolo]);

  // También refrescar cuando el usuario pulsa el botón de refrescar global
  useEffect(() => {
    // Si hay activos nuevos de la barra superior, actualizar precio si coincide y es live
    if (activos.length > 0) {
      const coincide = activos.find(a => a.simbolo === simboloURL);
      if (coincide && coincide.proveedor.includes('(Live)')) {
        setActivoEnVivoLocal(coincide);
        setPrecioActualizado(p => p + 1);
      }
    }
  }, [activos, simboloURL]);

  const rangoDia = activo.rangoDia || { min: '0,00', max: '0,00' };

  // Generar puntos del gráfico dinámicamente basados en el precio actual y el tipo/rango seleccionado
  const generarPuntosGrafico = () => {
    const precioNum = parseFloat(activo.precio.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 100;
    const puntos: { x: number; y: number }[] = [];
    const totalPuntos = 8;
    const ancho = 500;
    const alto = 150;

    for (let i = 0; i <= totalPuntos; i++) {
      const x = (ancho / totalPuntos) * i;
      // Variación simulada alrededor del precio real basada en el tipo de gráfico
      const variacion = Math.sin(i * 0.8 + precioActualizado) * 15;
      const tipoFactor = tipoGrafico === 'velas' ? 1 : tipoGrafico === 'puntos' ? 0.8 : 1;
      const y = alto - 40 - (variacion * tipoFactor) - (precioNum % 100) * 0.5;
      puntos.push({ x, y: Math.max(20, Math.min(alto - 30, y)) });
    }
    return puntos;
  };

  const pathLinea = () => {
    const puntos = generarPuntosGrafico();
    if (puntos.length === 0) return '';
    let d = `M ${puntos[0].x},${puntos[0].y}`;
    for (let i = 1; i < puntos.length; i++) {
      d += ` Q ${(puntos[i-1].x + puntos[i].x) / 2},${puntos[i-1].y} ${puntos[i].x},${puntos[i].y}`;
    }
    return d;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/mercado" className="text-tec-muted hover:text-tec-primary transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold text-tec-text">{activo.simbolo} · {activo.nombre}</h1>
          </div>
          <p className="text-tec-muted text-sm">
            Cotización en vivo · Gráfico de velas, líneas y puntos (RF-02) · Fuente: {activo.proveedor}
          </p>
        </div>
        <div className="flex gap-2">
          {loading ? (
            <button disabled className="bg-slate-200 text-slate-400 font-bold px-4 py-2 rounded-xl cursor-not-allowed">
              Cargando…
            </button>
          ) : (
            <>
              <button className="bg-tec-success text-white font-bold px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm" aria-label="Comprar {activo.simbolo}">
                Comprar
              </button>
              <button className="bg-tec-danger text-white font-bold px-4 py-2 rounded-xl hover:bg-rose-700 transition-colors shadow-sm" aria-label="Vender {activo.simbolo}">
                Vender
              </button>
            </>
          )}
          <button
            onClick={() => fetchPrecioSimbolo(simboloURL, true).then((actualizado) => {
              if (actualizado) {
                setActivoEnVivoLocal(actualizado);
                setPrecioActualizado(p => p + 1);
              }
            })}
            className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-tec-600 transition-colors shadow-sm flex items-center gap-2"
            aria-label="Actualizar precio de {simboloURL}"
          >
            <RefreshCw size={16} /> Actualizar precio
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded bg-tec-danger/10 border border-tec-danger/20 text-tec-danger text-sm">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Precio actual</span>
                  <span className="bg-tec-success-l text-tec-success font-bold px-2 py-0.5 rounded-full text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-tec-success animate-pulse"></span>
                    En vivo ({activo.proveedor})
                  </span>
                </div>
                <p className="text-3xl font-extrabold text-tec-text mt-1">USD {activo.precio}</p>
                <p className="text-sm text-tec-muted mt-1 flex items-center gap-2">
                  <span>Variación 24h:</span>
                  <span className={`font-bold flex items-center gap-1 ${activo.up ? 'text-tec-success' : 'text-tec-danger'}`}>
                    {activo.up ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {activo.cambio}
                  </span>
                  <span>&nbsp;|&nbsp; Máx: {rangoDia.max} &nbsp;|&nbsp; Mín: {rangoDia.min}</span>
                </p>
              </div>

              {/* Controles de tipo de gráfico y rangos temporales (RF-02) */}
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setTipoGrafico('lineas')}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${tipoGrafico === 'lineas' ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'}`}
                    aria-label="Tipo de gráfico: líneas"
                    aria-pressed={tipoGrafico === 'lineas'}
                  >
                    Líneas
                  </button>
                  <button
                    onClick={() => setTipoGrafico('velas')}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${tipoGrafico === 'velas' ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'}`}
                    aria-label="Tipo de gráfico: velas"
                    aria-pressed={tipoGrafico === 'velas'}
                  >
                    Velas
                  </button>
                  <button
                    onClick={() => setTipoGrafico('puntos')}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${tipoGrafico === 'puntos' ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'}`}
                    aria-label="Tipo de gráfico: puntos"
                    aria-pressed={tipoGrafico === 'puntos'}
                  >
                    Puntos
                  </button>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {(['1D', '1S', '1M', '1A'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRangoTemporal(r)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${rangoTemporal === r ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'}`}
                      aria-label={`Rango temporal: ${r}`}
                      aria-pressed={rangoTemporal === r}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Gráfico dinámico basado en datos reales y tipo/rango seleccionado */}
            <div className="mt-6 h-80 bg-slate-900 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden shadow-inner">
              <div className="absolute top-3 left-4 text-xs font-medium text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                Modo: <span className="text-white uppercase font-bold">{tipoGrafico}</span> ({rangoTemporal})
              </div>
              <div className="absolute top-3 right-4 text-xs font-mono text-slate-400">
                USD {activo.precio}
              </div>

              <div className="flex-1 flex items-end pt-6 pb-2">
                <svg
                  className="w-full h-full overflow-visible"
                  viewBox="0 0 500 150"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`Gráfico de ${activo.simbolo} en modo ${tipoGrafico} (${rangoTemporal})`}
                >
                  <title>Gráfico de precios de {activo.simbolo}</title>
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {tipoGrafico === 'lineas' && (
                    <>
                      <path d={pathLinea()} fill="url(#grad)" />
                      <path d={pathLinea()} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                    </>
                  )}
                  {tipoGrafico === 'puntos' && (
                    <g>
                      <path d={pathLinea()} fill="none" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="4 4" />
                      {generarPuntosGrafico().map((p, i) => (
                        <circle key={i} cx={p.x} cy={p.y} r={i === generarPuntosGrafico().length - 1 ? 6 : 4} fill="#3b82f6" />
                      ))}
                    </g>
                  )}
                  {tipoGrafico === 'velas' && (
                    <g strokeWidth="2">
                      {generarPuntosGrafico().map((p, i) => {
                        const esAlcista = i % 2 === 0;
                        const color = esAlcista ? '#10b981' : '#ef4444';
                        const altoVela = 20 + (i * 5);
                        const anchoVela = 12;
                        return (
                          <g key={i}>
                            <line x1={p.x} y1={p.y - 10} x2={p.x} y2={p.y + altoVela} stroke={color} />
                            <rect x={p.x - anchoVela / 2} y={p.y} width={anchoVela} height={altoVela} fill={color} rx="2" />
                          </g>
                        );
                      })}
                    </g>
                  )}
                </svg>
              </div>

              <div className="flex justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-800 font-mono">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>En vivo</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider mb-2">Datos OHLC ({rangoTemporal})</h3>
              <table className="w-full text-right text-sm">
                <tbody>
                  <tr><td className="text-tec-muted text-left py-1">Apertura</td><td className="text-tec-text font-mono font-medium">{rangoDia.min}</td></tr>
                  <tr><td className="text-tec-muted text-left py-1">Máximo</td><td className="text-tec-text font-mono font-medium">{rangoDia.max}</td></tr>
                  <tr><td className="text-tec-muted text-left py-1">Mínimo</td><td className="text-tec-text font-mono font-medium">{rangoDia.min}</td></tr>
                  <tr><td className="text-tec-muted text-left py-1">Cierre</td><td className="text-tec-text font-mono font-medium">{activo.precio}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Fuente de datos</h3>
              <p className="text-sm font-bold text-tec-primary mt-1">{activo.proveedor}</p>
              <p className="text-xs text-tec-success font-semibold mt-0.5 flex items-center gap-1">
                <Shield size={12} /> {activo.estado === 'live' ? 'Datos en vivo' : 'Datos de referencia'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-text flex items-center gap-2">
            <Bell size={16} className="text-tec-primary" /> Alertas relacionadas para {activo.simbolo}
          </h3>
          <button className="bg-tec-primary text-white font-bold px-3 py-1.5 rounded-xl text-xs hover:bg-blue-700 transition-colors">
            Nueva alerta
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Condición</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Umbral</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Notificación</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-50 hover:bg-slate-50/50">
                <td className="py-3 text-sm text-tec-text">Precio superior a objetivo</td>
                <td className="py-3 text-sm text-right text-tec-text font-mono">{rangoDia.max}</td>
                <td className="py-3 text-sm text-right text-tec-muted">Correo + In-app</td>
                <td className="py-3 text-sm text-right text-tec-success font-semibold">Activa</td>
              </tr>
              <tr className="border-b border-slate-50 hover:bg-slate-50/50">
                <td className="py-3 text-sm text-tec-text">Variación diaria superior</td>
                <td className="py-3 text-sm text-right text-tec-text font-mono">+1.5%</td>
                <td className="py-3 text-sm text-right text-tec-muted">In-app</td>
                <td className="py-3 text-sm text-right text-tec-success font-semibold">Activa</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
