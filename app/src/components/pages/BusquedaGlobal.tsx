import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLiveMarketData } from '../../hooks/useLiveMarketData';

const clientes = [
  { nombre: 'María Gabriela Rojas', correo: 'm.rojas@email.com', estado: 'Activo' },
  { nombre: 'Carlos Mendoza', correo: 'c.mendoza@email.com', estado: 'Activo' },
  { nombre: 'Lucía Fernández', correo: 'l.fernandez@email.com', estado: 'Pendiente KYC' },
];

const movimientos = [
  { nombre: 'Compra AAPL · 120 ud.', valor: '26.220,00', fecha: '18/12/2026' },
  { nombre: 'Venta XAU/USD · 1,5 ud.', valor: '5.486,63', fecha: '17/12/2026' },
];

function normalizar(texto: string): string {
  // NFD separa las letras de sus tildes; al quitar lo no-ASCII quedan
  // sin acentos (ñ -> n, á -> a), para buscar sin importar acentuación.
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^\x00-\x7F]/g, '');
}

function coincide(termino: string, ...campos: string[]): boolean {
  if (!termino.trim()) return true;
  const t = normalizar(termino.trim());
  return campos.some((c) => normalizar(c).includes(t));
}

type ResultadoBusqueda = {
  nombre: string;
  detalle: string;
  estado: string;
  estadoColor: string;
  to?: string;          // Ruta de destino al hacer clic (opcional)
  esClickeable?: boolean; // Si la tarjeta navega a otra página
};

export default function BusquedaGlobal() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [termino, setTermino] = useState(q);

  // Sincronizar con el parámetro q (p. ej. búsqueda hecha desde el Header)
  useEffect(() => {
    setTermino(q);
  }, [q]);

  const { activos } = useLiveMarketData();

  const clientesFiltrados = useMemo(
    () => clientes.filter((c) => coincide(termino, c.nombre, c.correo)),
    [termino],
  );
  const activosFiltrados = useMemo(
    () => activos.filter((a) => coincide(termino, a.simbolo, a.nombre)),
    [activos, termino],
  );
  const movimientosFiltrados = useMemo(
    () => movimientos.filter((m) => coincide(termino, m.nombre, m.valor, m.fecha)),
    [termino],
  );
  const total = clientesFiltrados.length + activosFiltrados.length + movimientosFiltrados.length;

  const secciones: { titulo: string; items: ResultadoBusqueda[] }[] = [
    {
      titulo: 'Clientes',
      items: clientesFiltrados.map((c) => ({
        nombre: c.nombre,
        detalle: c.correo,
        estado: c.estado,
        estadoColor: c.estado === 'Activo' ? 'text-tec-success bg-tec-success-l' : 'text-tec-warning bg-tec-warning-l',
        to: '/clientes',
        esClickeable: true,
      })),
    },
    {
      titulo: 'Activos',
      items: activosFiltrados.map((a) => ({
        nombre: `${a.simbolo} · ${a.nombre}`,
        detalle: `${a.precio} · ${a.cambio}`,
        estado: a.proveedor,
        estadoColor: 'text-tec-muted text-slate-600',
        to: `/mercado/${encodeURIComponent(a.simbolo)}`,
        esClickeable: true,
      })),
    },
    {
      titulo: 'Movimientos',
      items: movimientosFiltrados.map((m) => ({
        nombre: m.nombre,
        detalle: m.valor,
        estado: m.fecha,
        estadoColor: 'text-tec-muted text-slate-600',
        to: '/carteras',
        esClickeable: true,
      })),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-tec-primary rounded-xl flex items-center justify-center">
              <svg aria-hidden="true" className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 017 7z" /></svg>
            </div>
            <input
              type="text"
              value={termino}
              onChange={(e) => setTermino(e.target.value)}
              placeholder="Buscar clientes, activos y movimientos…"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              aria-label="Buscar clientes, activos y movimientos"
            />
          </div>
          <p className="text-xs text-tec-muted mt-2">
            {termino.trim()
              ? `${total} resultado${total === 1 ? '' : 's'} para “${termino.trim()}”`
              : 'Resultados instantáneos por tipo de entidad'}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {secciones.map((cat) => (
          <div key={cat.titulo} className="card">
            <h3 className="text-sm font-semibold text-tec-text mb-3">{cat.titulo}</h3>
            {cat.items.length === 0 ? (
              <p className="text-sm text-tec-muted">
                Sin resultados{termino.trim() ? ` para “${termino.trim()}”` : ''}.
              </p>
            ) : (
              <div className="space-y-2">
                {cat.items.map((item, i) => {
                  const esClickeable = item.esClickeable;
                  const destino = item.to;
                  return (
                    <div key={i} className="space-y-2">
                      {esClickeable && destino ? (
                        <Link
                          to={destino}
                          className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:bg-teal-50 hover:border-tec-primary transition-colors cursor-pointer"
                          aria-label={`Ver detalle de ${item.nombre}`}
                        >
                          <div>
                            <p className="text-sm font-medium text-tec-text">{item.nombre}</p>
                            <p className="text-xs text-tec-muted">{item.detalle}</p>
                          </div>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.estadoColor}`}>{item.estado}</span>
                        </Link>
                      ) : (
                        <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                          <div>
                            <p className="text-sm font-medium text-tec-text">{item.nombre}</p>
                            <p className="text-xs text-tec-muted">{item.detalle}</p>
                          </div>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.estadoColor}`}>{item.estado}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
