import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ACTIVOS } from '../../data/mockData';
import { ArrowLeft, TrendingUp, TrendingDown, Bell, Shield } from 'lucide-react';

export default function DetalleActivo() {
  const { symbol } = useParams<{ symbol: string }>();
  const [tipoGrafico, setTipoGrafico] = useState<'velas' | 'lineas' | 'puntos'>('lineas');
  const [rangoTemporal, setRangoTemporal] = useState<'1D' | '1S' | '1M' | '1A'>('1S');

  // Buscar el activo o tomar por defecto XAU/USD
  const activo = ACTIVOS.find(a => a.simbolo === (symbol ? decodeURIComponent(symbol) : 'XAU/USD')) || ACTIVOS[0];
  const rangoDia = activo.rangoDia || { min: '0,00', max: '0,00' };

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
          <p className="text-tec-muted text-sm">Cotización en vivo · Gráfico de velas, líneas y puntos (RF-02)</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-success text-white font-bold px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm">
            Comprar
          </button>
          <button className="bg-tec-danger text-white font-bold px-4 py-2 rounded-xl hover:bg-rose-700 transition-colors shadow-sm">
            Vender
          </button>
        </div>
      </div>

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
                  >
                    Líneas
                  </button>
                  <button
                    onClick={() => setTipoGrafico('velas')}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${tipoGrafico === 'velas' ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'}`}
                  >
                    Velas
                  </button>
                  <button
                    onClick={() => setTipoGrafico('puntos')}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${tipoGrafico === 'puntos' ? 'bg-white text-tec-primary shadow-sm' : 'text-slate-600 hover:text-tec-text'}`}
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
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Simulación interactiva del gráfico según tipo y rango */}
            <div className="mt-6 h-80 bg-slate-900 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden shadow-inner">
              <div className="absolute top-3 left-4 text-xs font-medium text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                Modo: <span className="text-white uppercase font-bold">{tipoGrafico}</span> ({rangoTemporal})
              </div>
              <div className="absolute top-3 right-4 text-xs font-mono text-slate-400">
                USD {activo.precio}
              </div>

              {/* Gráfico visual simulado con SVG responsivo */}
              <div className="flex-1 flex items-end pt-6 pb-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {tipoGrafico === 'lineas' && (
                    <>
                      <path d="M 0,120 Q 80,80 150,95 T 300,45 T 420,60 T 500,20 L 500,150 L 0,150 Z" fill="url(#grad)" />
                      <path d="M 0,120 Q 80,80 150,95 T 300,45 T 420,60 T 500,20" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                    </>
                  )}
                  {tipoGrafico === 'puntos' && (
                    <g>
                      <path d="M 0,120 Q 80,80 150,95 T 300,45 T 420,60 T 500,20" fill="none" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle cx="0" cy="120" r="4" fill="#3b82f6" />
                      <circle cx="125" cy="88" r="4" fill="#3b82f6" />
                      <circle cx="250" cy="70" r="4" fill="#3b82f6" />
                      <circle cx="375" cy="52" r="4" fill="#3b82f6" />
                      <circle cx="500" cy="20" r="6" fill="#10b981" />
                    </g>
                  )}
                  {tipoGrafico === 'velas' && (
                    <g strokeWidth="2">
                      <line x1="50" y1="90" x2="50" y2="130" stroke="#ef4444" />
                      <rect x="44" y="100" width="12" height="20" fill="#ef4444" rx="2" />
                      <line x1="150" y1="60" x2="150" y2="110" stroke="#10b981" />
                      <rect x="144" y="75" width="12" height="25" fill="#10b981" rx="2" />
                      <line x1="250" y1="40" x2="250" y2="90" stroke="#10b981" />
                      <rect x="244" y="50" width="12" height="30" fill="#10b981" rx="2" />
                      <line x1="350" y1="50" x2="350" y2="95" stroke="#ef4444" />
                      <rect x="344" y="60" width="12" height="25" fill="#ef4444" rx="2" />
                      <line x1="450" y1="20" x2="450" y2="70" stroke="#10b981" />
                      <rect x="444" y="30" width="12" height="35" fill="#10b981" rx="2" />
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
                <Shield size={12} /> Licencia comercial activa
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
