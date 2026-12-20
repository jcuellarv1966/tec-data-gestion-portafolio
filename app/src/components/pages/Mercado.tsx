const activos = [
  { simbolo: 'XAU/USD', nombre: 'Oro', precio: '3.657,75', cambio: '+0,27%', up: true },
  { simbolo: 'BTC/USD', nombre: 'Bitcoin', precio: '97.432,10', cambio: '-1,15%', up: false },
  { simbolo: 'SPX', nombre: 'S&P 500', precio: '5.842,10', cambio: '+0,42%', up: true },
  { simbolo: 'IXIC', nombre: 'NASDAQ', precio: '18.350,20', cambio: '+0,68%', up: true },
  { simbolo: 'WTI/USD', nombre: 'Petróleo WTI', precio: '71,85', cambio: '+0,90%', up: true },
  { simbolo: 'AAPL', nombre: 'Apple', precio: '218,50', cambio: '+1,20%', up: true },
  { simbolo: 'MSFT', nombre: 'Microsoft', precio: '382,10', cambio: '-0,30%', up: false },
  { simbolo: 'GOOGL', nombre: 'Alphabet', precio: '168,40', cambio: '+0,55%', up: true },
  { simbolo: 'AMZN', nombre: 'Amazon', precio: '194,70', cambio: '+2,10%', up: true },
  { simbolo: 'NVDA', nombre: 'NVIDIA', precio: '134,20', cambio: '-1,80%', up: false },
  { simbolo: 'META', nombre: 'Meta', precio: '512,30', cambio: '+0,85%', up: true },
  { simbolo: 'TSLA', nombre: 'Tesla', precio: '245,90', cambio: '-2,40%', up: false },
  { simbolo: 'XAG/USD', nombre: 'Plata', precio: '30,12', cambio: '+0,15%', up: true },
  { simbolo: 'HG/USD', nombre: 'Cobre', precio: '4,312', cambio: '+0,60%', up: true },
];

const categorias = ['Todos', 'Materias primas', 'Cripto', 'Índices', 'Acciones'];

export default function Mercado() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Mercado</h1>
          <p className="text-tec-muted text-sm">Consultar y filtrar cotizaciones con procedencia visible</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            Refrescar datos
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {categorias.map((cat) => (
          <button
            key={cat}
            className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-tec-primary transition-colors"
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <div className="relative w-64">
            <input
              type="text"
              aria-label="Buscar activos por símbolo o nombre"
              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2 pl-10 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              placeholder="Buscar activos por símbolo o nombre…"
            />
          </div>
          <div className="flex gap-2">
            <select className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white">
              <option>Todos los tipos</option>
              <option>Materias primas</option>
              <option>Cripto</option>
              <option>Índices</option>
              <option>Acciones</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-3 text-xs font-semibold text-tec-muted">Símbolo</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted">Nombre</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Precio</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Variación</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Fuente</th>
                <th className="pb-3 text-xs font-semibold text-tec-muted text-right">Estado</th>
              </tr>
            </thead>
            <tbody>
              {activos.map((a) => (
                <tr key={a.simbolo} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 text-sm font-medium text-tec-text">{a.simbolo}</td>
                  <td className="py-3 text-sm text-tec-muted">{a.nombre}</td>
                  <td className="py-3 text-sm text-right text-tec-text">{a.precio}</td>
                  <td className="py-3 text-sm text-right font-bold">{a.up ? '▲' : '▼'} {a.cambio}</td>
                  <td className="py-3 text-sm text-right text-tec-muted">Gold API</td>
                  <td className="py-3 text-sm text-right">
                    <span className="bg-tec-success-l text-tec-success font-bold px-2 py-0.5 rounded-full text-xs">
                      En vivo
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <span className="text-xs text-tec-warning">⚠ Modo simulación activado — datos de referencia, no precio vigente.</span>
          <span className="text-xs text-tec-muted">Última sincronización: hace 2 min</span>
        </div>
      </div>
    </div>
  );
}
