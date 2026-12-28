import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ACTIVOS as MOCK_ACTIVOS } from '../../data/mockData';
import { useLiveMarketData, type ActivoReal } from '../../hooks/useLiveMarketData';
import {
  generarSerieHistorica,
  obtenerExtremos,
  fetchSerieReal,
  reescalarSerie,
  agruparVelas,
  limpiarCacheHistoricos,
  type SerieHistorica,
} from '../../hooks/useHistoricalData';
import { ArrowLeft, TrendingUp, TrendingDown, Bell, Shield, RefreshCw } from 'lucide-react';
import { EjeX } from '../layout/EjeX';
import { EjeY } from '../layout/EjeY';
import { BarrasVolumen } from '../layout/BarrasVolumen';

export default function DetalleActivo() {
  const { symbol } = useParams<{ symbol: string }>();
  const [tipoGrafico, setTipoGrafico] = useState<'velas' | 'lineas' | 'puntos'>('lineas');
  const [rangoTemporal, setRangoTemporal] = useState<'1D' | '1S' | '1M' | '1A' | '5A'>('1S');
  const [activoEnVivoLocal, setActivoEnVivoLocal] = useState<ActivoReal | null>(null); // precio en vivo del símbolo seleccionado
  const [resultadoSerie, setResultadoSerie] = useState<{ clave: string; serie: SerieHistorica | null } | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState<boolean>(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [tooltipContent, setTooltipContent] = useState<string>('');
  const [crosshairPos, setCrosshairPos] = useState<{ x: number; y: number } | null>(null);

  // Scroll al inicio al montar el componente
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { activos, loading, error, fetchPrecioSimbolo } = useLiveMarketData();

  // Buscar el activo en la lista de datos en vivo (o fallback al mock)
  const simboloURL = symbol ? decodeURIComponent(symbol) : 'XAU/USD';
  const activoEnVivo = activos.find(a => a.simbolo === simboloURL);
  const mockActivo = MOCK_ACTIVOS.find(a => a.simbolo === simboloURL) || MOCK_ACTIVOS[0];

  // Prioridad: 1) precio en vivo obtenido por fetchPrecioSimbolo, 2) activo del estado global, 3) mock
  const activoBase = activoEnVivoLocal ?? activoEnVivo ?? mockActivo;
  const claveSerie = `${simboloURL}|${rangoTemporal}`;
  const cargandoSerie = resultadoSerie?.clave !== claveSerie;
  const serieReal = !cargandoSerie ? resultadoSerie?.serie ?? null : null;

  // Serie histórica real para el símbolo y rango seleccionados (RF-02)
  useEffect(() => {
    let cancelado = false;
    fetchSerieReal(simboloURL, rangoTemporal).then((serie) => {
      if (!cancelado) {
        setResultadoSerie({ clave: claveSerie, serie });
      }
    }).catch(() => {
      if (!cancelado) {
        setResultadoSerie({ clave: claveSerie, serie: null });
      }
    });
    return () => { cancelado = true; };
  }, [simboloURL, rangoTemporal, claveSerie]);

  // Serie del rango seleccionado (real si cargó; determinística como respaldo solo tras terminar carga),
  // anclada al precio vigente del activo
  const serieHistorica = useMemo(() => {
    try {
      const valida =
        serieReal && serieReal.simbolo === simboloURL && serieReal.rango === rangoTemporal
          ? serieReal
          : null;
      if (!valida && cargandoSerie) return null;
      const base = valida ?? generarSerieHistorica(simboloURL, rangoTemporal);
      const precioVigente = parseFloat(String(activoBase.precio).replace(/\./g, '').replace(',', '.'));
      return reescalarSerie(base, precioVigente);
    } catch {
      return null;
    }
  }, [serieReal, cargandoSerie, simboloURL, rangoTemporal, activoBase.precio]);

  // Cargar precio en vivo al montar o al cambiar el símbolo (FORZAR llamada real)
  useEffect(() => {
    let cancelado = false;
    setActivoEnVivoLocal(null);
    async function cargarPrecioEnVivo() {
      try {
        const actualizado = await fetchPrecioSimbolo(simboloURL, true); // force=true para ignorar rate limit y caché
        if (!cancelado && actualizado && actualizado.proveedor.includes('(Live)')) {
          // Solo guardar si es realmente datos en vivo, no mock
          setActivoEnVivoLocal(actualizado);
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
      }
    }
  }, [activos, simboloURL]);

  // El rangoDia para la tabla OHLC se toma de la serie histórica si existe.
  // min/máx son los extremos reales de la serie (no el primer/último punto).
  const rangoDia = serieHistorica
    ? {
        min: Math.min(...serieHistorica.puntos.map((p) => p.precio)).toLocaleString('es-ES', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        max: Math.max(...serieHistorica.puntos.map((p) => p.precio)).toLocaleString('es-ES', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      }
    : activoBase.rangoDia || { min: '0,00', max: '0,00' };

  // Escalado de puntos del gráfico basado en la serie histórica real (RF-02)
  const puntosGrafico = useMemo(() => {
    if (!serieHistorica) return [];
    const { min, max } = obtenerExtremos(serieHistorica);
    const rango = max - min || 1;
    const ancho = 500;
    const alto = 150;
    const pasoX = ancho / (serieHistorica.puntos.length - 1 || 1);

    return serieHistorica.puntos.map((p, i) => {
      const x = pasoX * i;
      const y = alto - 40 - ((p.precio - min) / rango) * (alto - 60) - 3;
      const open = p.open ?? p.precio;
      return {
        x,
        y: Math.max(20, Math.min(alto - 30, y)),
        precio: p.precio,
        fecha: p.fecha,
        open,
        high: p.high ?? p.precio,
        low: p.low ?? p.precio,
        volumen: p.volumen ?? 0,
        alcista: p.precio >= open,
      };
    });
  }, [serieHistorica]);

  // Extremos de la serie para el eje Y (escala US$)
  const extremosY = useMemo(() => {
    if (!serieHistorica) return { min: 0, max: 0 };
    const { min, max } = obtenerExtremos(serieHistorica);
    return { min, max };
  }, [serieHistorica]);

  // Volumen máximo de la serie para escalar las barras de volumen (US$)
  const volumenMax = useMemo(() => {
    if (!puntosGrafico.length) return 0;
    return Math.max(...puntosGrafico.map((p) => p.volumen));
  }, [puntosGrafico]);

  // Velas OHLC reales agrupadas (máx. 60) con escala propia high/low:
  // el cuerpo va de open a close y el color depende de close vs open.
  const velasGrafico = useMemo(() => {
    if (!serieHistorica || serieHistorica.puntos.length === 0) return [];
    const velas = agruparVelas(serieHistorica.puntos, 60);
    const min = Math.min(...velas.map((v) => v.low));
    const max = Math.max(...velas.map((v) => v.high));
    const rango = max - min || 1;
    const ancho = 500;
    const alto = 150;
    const pasoX = ancho / (velas.length - 1 || 1);
    const escalaY = (precio: number) => {
      const y = alto - 40 - ((precio - min) / rango) * (alto - 60) - 3;
      return Math.max(12, Math.min(alto - 8, y));
    };
    return velas.map((v, i) => ({
      x: pasoX * i,
      yOpen: escalaY(v.open),
      yClose: escalaY(v.close),
      yHigh: escalaY(v.high),
      yLow: escalaY(v.low),
      fecha: v.fecha,
      alcista: v.close >= v.open,
      open: v.open,
      high: v.high,
      low: v.low,
      close: v.close,
      volumen: v.volumen,
    }));
  }, [serieHistorica]);

  // Texto del tooltip OHLC para cada punto/vela del gráfico, incluido fecha y volumen en US$
  const formatoTooltip = (
    open: number,
    high: number,
    low: number,
    close: number,
    fecha?: string,
    volumen?: number,
  ): string => {
    const f = (n: number) =>
      Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fechaFormateada = fecha
      ? (() => {
          const d = new Date(fecha);
          const dia = String(d.getDate()).padStart(2, '0');
          const mes = String(d.getMonth() + 1).padStart(2, '0');
          const anio = String(d.getFullYear()).slice(-2);
          return `${dia}-${mes}-${anio}`;
        })()
      : '';
    const volLine =
      volumen !== undefined && volumen > 0 ? `\nVolumen: US$ ${f(volumen)}` : '';
    const fechaLine = fechaFormateada ? `${fechaFormateada}\n` : '';
    return `${fechaLine}PA: ${f(open)} | PMin: ${f(low)} | PMax: ${f(high)} | PC: ${f(close)}${volLine}`;
  };

  const pathLinea = () => {
    if (puntosGrafico.length === 0) return '';
    let d = `M ${puntosGrafico[0].x},${puntosGrafico[0].y}`;
    for (let i = 1; i < puntosGrafico.length; i++) {
      d += ` Q ${(puntosGrafico[i-1].x + puntosGrafico[i].x) / 2},${puntosGrafico[i-1].y} ${puntosGrafico[i].x},${puntosGrafico[i].y}`;
    }
    return d;
  };

  console.log("Estado de DetalleActivo:", { 
    rango: rangoTemporal, 
    tipo: tipoGrafico, 
    tieneSerie: !!serieHistorica,
    cargando: cargandoSerie 
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/mercado" className="text-tec-muted hover:text-tec-primary transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold text-tec-text">{activoBase.simbolo} · {activoBase.nombre}</h1>
          </div>
          <p className="text-tec-muted text-sm">
            Cotización en vivo · Gráfico de velas, líneas y puntos (RF-02) · Fuente: {activoBase.proveedor}
          </p>
        </div>
        <div className="flex gap-2">
          {loading ? (
            <button disabled className="bg-slate-200 text-slate-400 font-bold px-4 py-3 text-sm rounded-xl cursor-not-allowed">
              Cargando…
            </button>
          ) : (
            <>
              <button className="bg-tec-success text-white font-bold px-4 py-3 text-sm rounded-xl hover:bg-emerald-700 transition-colors shadow-sm" aria-label={`Comprar ${activoBase.simbolo}`}>
                Comprar
              </button>
              <button className="bg-tec-danger text-white font-bold px-4 py-3 text-sm rounded-xl hover:bg-rose-700 transition-colors shadow-sm" aria-label={`Vender ${activoBase.simbolo}`}>
                Vender
              </button>
            </>
          )}
          <button
            onClick={() => fetchPrecioSimbolo(simboloURL, true).then((actualizado) => {
              if (actualizado) {
                setActivoEnVivoLocal(actualizado);
              }
            })}
            className="bg-tec-primary text-white font-bold px-4 py-3 text-[10px] rounded-xl hover:bg-tec-600 transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
            aria-label={`Actualizar precio de ${simboloURL}`}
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
                  <span
                    className={`font-bold px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${
                      activoBase.estado === 'live'
                        ? 'bg-tec-success-l text-tec-success'
                        : 'bg-tec-warning-l text-tec-warning'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        activoBase.estado === 'live' ? 'bg-tec-success animate-pulse' : 'bg-tec-warning'
                      }`}
                    ></span>
                    {activoBase.estado === 'live' ? 'En vivo' : 'Referencia (stale)'} ({activoBase.proveedor})
                  </span>
                </div>
                <p className="text-3xl font-extrabold text-tec-text mt-1">USD {activoBase.precio}</p>
                <p className="text-sm text-tec-muted mt-1 flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1">
                    Variación 24h:
                    <span className={`font-bold flex items-center gap-1 ${activoBase.up ? 'text-tec-success' : 'text-tec-danger'}`}>
                      {activoBase.up ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {activoBase.cambio}
                    </span>
                  </span>
                  <span className="hidden sm:inline text-tec-muted">|</span>
                  <span>Máx: {rangoDia.max}</span>
                  <span>|</span>
                  <span>Mín: {rangoDia.min}</span>
                </p>
              </div>

              {/* Controles de tipo de gráfico y rangos temporales (RF-02) */}
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {/* Botón para forzar limpieza de caché histórica */}
                  <button
                    onClick={() => limpiarCacheHistoricos()}
                    className="bg-tec-warning text-white text-[8px] px-2 py-1 rounded hover:bg-tec-warning/80"
                  >
                    Limpiar Caché
                  </button>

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
                  {(['1D', '1S', '1M', '1A', '5A'] as const).map((r) => (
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
              <div className="absolute top-3 left-4 text-xs font-medium text-slate-400 flex items-center gap-2 flex-wrap">
                <span className={`w-2 h-2 rounded-full ${cargandoSerie ? 'bg-amber-400 animate-pulse' : serieHistorica?.fuente === 'real' ? 'bg-emerald-400' : 'bg-blue-400'}`}></span>
                <span>
                  Modo: <span className="text-white uppercase font-bold">{tipoGrafico}</span> ({rangoTemporal})
                </span>
                {cargandoSerie ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                    Cargando histórico…
                  </span>
                ) : serieHistorica?.fuente === 'real' ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                    Real · {serieHistorica.proveedorHistorico || 'API'} ({serieHistorica.puntos.length} pts)
                  </span>
                ) : serieHistorica ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                    Referencia local (sintética)
                  </span>
                ) : null}
              </div>
              <div className="absolute top-3 right-4 text-xs font-mono text-slate-400">
                USD {activoBase.precio}
              </div>

              <div className="flex h-full pt-2 pb-2 gap-2">
                <div className="flex-1 flex flex-col items-end justify-between">
                {cargandoSerie && !serieHistorica ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
                    <span>Obteniendo serie histórica ({rangoTemporal})…</span>
                  </div>
                ) : !serieHistorica ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-slate-400 text-xs">
                    <span className="font-semibold text-slate-300">Sin datos históricos disponibles para {simboloURL} ({rangoTemporal})</span>
                    <span>Verifique conectividad o seleccione otra ventana temporal.</span>
                  </div>
                ) : (
                  <>
                    <svg
                  className="w-full h-full overflow-visible cursor-crosshair"
                  viewBox="0 0 500 150"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`Gráfico de ${activoBase.simbolo}`}
                >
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
                      {puntosGrafico.map((p, i) => (
                        <g key={`punto-${i}`} onMouseEnter={(e) => {
                          setTooltipContent(formatoTooltip(p.open, p.high, p.low, p.precio, p.fecha, p.volumen));
                          setTooltipPos({ x: e.clientX + 10, y: e.clientY + 10 });
                          setCrosshairPos({ x: p.x, y: p.y });
                          setTooltipVisible(true);
                        }} onMouseLeave={() => {
                          setTooltipVisible(false);
                          setCrosshairPos(null);
                        }}>
                          {/* Área de hover invisible más grande para facilitar el targeting */}
                          <circle cx={p.x} cy={p.y} r={8} fill="transparent" pointerEvents="all" />
                          <circle cx={p.x} cy={p.y} r={3} fill="#3b82f6" opacity={0.8} />
                        </g>
                      ))}
                    </>
                  )}
                  {tipoGrafico === 'puntos' && (
                    <g>
                      <path d={pathLinea()} fill="none" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="4 4" />
                      {puntosGrafico.map((p, i) => (
                        <g key={i} onMouseEnter={(e) => {
                          setTooltipContent(formatoTooltip(p.open, p.high, p.low, p.precio, p.fecha, p.volumen));
                          setTooltipPos({ x: e.clientX + 10, y: e.clientY + 10 });
                          setCrosshairPos({ x: p.x, y: p.y });
                          setTooltipVisible(true);
                        }} onMouseLeave={() => {
                          setTooltipVisible(false);
                          setCrosshairPos(null);
                        }}>
                          <circle cx={p.x} cy={p.y} r={8} fill="transparent" pointerEvents="all" />
                          <circle cx={p.x} cy={p.y} r={i === puntosGrafico.length - 1 ? 6 : 4} fill="#3b82f6" />
                        </g>
                      ))}
                    </g>
                  )}
                  {tipoGrafico === 'velas' && (
                    <g strokeWidth="1.5">
                      {velasGrafico.map((v, i) => {
                        const pasoX = 500 / (velasGrafico.length - 1 || 1);
                        const anchoVela = Math.min(12, Math.max(1, pasoX * 0.65));
                        const color = v.alcista ? '#10b981' : '#ef4444';
                        const tooltip = formatoTooltip(v.open, v.high, v.low, v.close, v.fecha, v.volumen);
                        return (
                          <g
                            key={i}
                            onMouseEnter={(e) => {
                              setTooltipContent(tooltip);
                              setTooltipPos({ x: e.clientX + 10, y: e.clientY + 10 });
                              setCrosshairPos({ x: v.x, y: v.yClose });
                              setTooltipVisible(true);
                            }}
                            onMouseLeave={() => {
                              setTooltipVisible(false);
                              setCrosshairPos(null);
                            }}
                          >
                            {/* Área de hover ampliada para la vela */}
                            <rect
                              x={v.x - anchoVela / 2 - 4}
                              y={Math.min(v.yHigh, v.yLow) - 4}
                              width={anchoVela + 8}
                              height={Math.max(1, Math.abs(v.yLow - v.yHigh) + 8)}
                              fill="transparent"
                              pointerEvents="all"
                            />
                            <line x1={v.x} y1={v.yHigh} x2={v.x} y2={v.yLow} stroke={color} />
                            <rect
                              x={v.x - anchoVela / 2}
                              y={Math.min(v.yOpen, v.yClose)}
                              width={anchoVela}
                              height={Math.max(1, Math.abs(v.yClose - v.yOpen))}
                              fill={color}
                              rx="1"
                            />
                          </g>
                        );
                      })}
                    </g>
                  )}
                  {crosshairPos && (
                    <>
                      <line
                        x1={crosshairPos.x}
                        y1={0}
                        x2={crosshairPos.x}
                        y2={150}
                        stroke="#94a3b8"
                        strokeWidth={1}
                        strokeDasharray="4 2"
                        opacity="0.6"
                      />
                      {/* Fecha/Hora al pie de la línea vertical */}
                      <text
                        x={crosshairPos.x}
                        y={148}
                        fill="#94a3b8"
                        fontSize="8"
                        textAnchor="middle"
                        className="font-mono"
                      >
                        {(() => {
                          const punto = serieHistorica?.puntos.find((_, i) => 
                            Math.abs((500 / ((serieHistorica?.puntos.length || 1) - 1 || 1)) * i - crosshairPos.x) < 2
                          );
                          if (!punto) return '';
                          const d = new Date(punto.fecha);
                          if (rangoTemporal === '1D') {
                            return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                          }
                          return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getFullYear()).slice(-2)}`;
                        })()}
                      </text>
                      <line
                        x1={0}
                        y1={crosshairPos.y}
                        x2={500}
                        y2={crosshairPos.y}
                        stroke="#94a3b8"
                        strokeWidth={1}
                        strokeDasharray="4 2"
                        opacity="0.6"
                      />
                    </>
                  )}
                </svg>
                    {/* Panel de volumen: barras estadísticas alineadas al eje X (mismo ancho 500) */}
                    <div className="h-[46px] w-full mt-1">
                      {serieHistorica && volumenMax > 0 && (
                        <BarrasVolumen
                          puntos={puntosGrafico}
                          volumenMax={volumenMax}
                          ancho={500}
                          alto={40}
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] text-slate-400 font-mono">Volumen total (US$):</span>
                      <span className="text-[10px] text-tec-muted font-mono">
                        {puntosGrafico.reduce((a, b) => a + b.volumen, 0).toLocaleString('es-ES')}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <EjeY min={extremosY.min} max={extremosY.max} />
            </div>

              {/* Tooltip OHLC personalizado */}
              {tooltipVisible && (
                <div
                  className="fixed z-50 px-2 py-1 bg-slate-900 border border-slate-600 text-xs text-white rounded shadow-lg pointer-events-none whitespace-nowrap"
                  style={{
                    left: tooltipPos.x,
                    top: tooltipPos.y,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  {tooltipContent}
                </div>
              )}

              <EjeX rangoTemporal={rangoTemporal} puntos={serieHistorica?.puntos ?? []} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider mb-2">Datos OHLC ({rangoTemporal})</h3>
              {/*
                Apertura: precio de apertura del primer punto (open si existe, si no precio).
                Máximo/Mínimo: extremos reales de la serie (rangoDia).
                Cierre: precio vigente del activo.
              */}
              <table className="w-full text-right text-sm">
                <tbody>
                  <tr>
                    <td className="text-tec-muted text-left py-1">Apertura</td>
                    <td className="text-tec-text font-mono font-medium">
                      {serieHistorica?.puntos[0]?.open
                        ? Number(serieHistorica.puntos[0].open).toLocaleString('es-ES', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                        : serieHistorica?.puntos[0]?.precio?.toLocaleString('es-ES', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }) ?? '0,00'}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-tec-muted text-left py-1">Máximo</td>
                    <td className="text-tec-text font-mono font-medium">{rangoDia.max}</td>
                  </tr>
                  <tr>
                    <td className="text-tec-muted text-left py-1">Mínimo</td>
                    <td className="text-tec-text font-mono font-medium">{rangoDia.min}</td>
                  </tr>
                  <tr>
                    <td className="text-tec-muted text-left py-1">Cierre</td>
                    <td className="text-tec-text font-mono font-medium">{activoBase.precio}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="card p-4">
              <h3 className="text-xs font-bold text-tec-muted uppercase tracking-wider">Fuente de datos</h3>
              <p className="text-sm font-bold text-tec-primary mt-1">{activoBase.proveedor}</p>
              <p className="text-xs text-tec-success font-semibold mt-0.5 flex items-center gap-1">
                <Shield size={12} /> {activoBase.estado === 'live' ? 'Datos en vivo' : 'Datos de referencia'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-tec-text flex items-center gap-2">
            <Bell size={16} className="text-tec-primary" /> Alertas relacionadas para {activoBase.simbolo}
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
