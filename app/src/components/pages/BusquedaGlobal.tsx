const clientes = [
  { nombre: 'María Gabriela Rojas', correo: 'm.rojas@email.com', estado: 'Activo' },
  { nombre: 'Carlos Mendoza', correo: 'c.mendoza@email.com', estado: 'Activo' },
  { nombre: 'Lucía Fernández', correo: 'l.fernandez@email.com', estado: 'Pendiente KYC' },
];
const activos = [
  { nombre: 'AAPL · Apple', precio: '218,50 · +1,20%', categoria: 'Acciones' },
  { nombre: 'XAU/USD · Oro', precio: '3.657,75 · +0,27%', categoria: 'Materias primas' },
  { simbolo: 'BTC/USD', nombre: 'Bitcoin', precio: '97.432,10 · -1,15%', categoria: 'Cripto' },
];
const movimientos = [
  { nombre: 'Compra AAPL · 120 ud.', valor: '26.220,00', fecha: '18/12/2026' },
  { nombre: 'Venta XAU/USD · 1,5 ud.', valor: '5.486,63', fecha: '17/12/2026' },
];

export default function BusquedaGlobal() {
  return (
    <div className="space-y-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-tec-primary rounded-xl flex items-center justify-center">
              <svg aria-hidden="true" className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 017 7z" /></svg>
            </div>
            <input type="text" placeholder="Buscar clientes, activos y movimientos…" className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"  aria-label="Buscar clientes, activos y movimientos" />
          </div>
          <p className="text-xs text-tec-muted mt-2">Resultados instantáneos por tipo de entidad</p>
        </div>
      </div>

      <div className="space-y-6">
        {[
          {
            titulo: 'Clientes',
            items: clientes.map(c => ({
              nombre: c.nombre,
              detalle: c.correo,
              estado: c.estado,
              estadoColor: c.estado === 'Activo' ? 'text-tec-success bg-tec-success-l' : 'text-tec-warning bg-tec-warning-l',
            })),
          },
          {
            titulo: 'Activos',
            items: activos.map(a => ({
              nombre: a.nombre,
              detalle: a.precio,
              estado: a.categoria,
              estadoColor: 'text-tec-muted text-slate-600',
            })),
          },
          {
            titulo: 'Movimientos',
            items: movimientos.map(m => ({
              nombre: m.nombre,
              detalle: m.valor,
              estado: m.fecha,
              estadoColor: 'text-tec-muted text-slate-600',
            })),
          },
        ].map((cat) => (
          <div key={cat.titulo} className="card">
            <h3 className="text-sm font-semibold text-tec-text mb-3">{cat.titulo}</h3>
            <div className="space-y-2">
              {cat.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-tec-text">{item.nombre}</p>
                    <p className="text-xs text-tec-muted">{item.detalle}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.estadoColor}`}>{item.estado}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
