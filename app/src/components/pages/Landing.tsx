import { Link } from 'react-router-dom';
import { TrendingUp, Briefcase, FileText, Bell, ArrowRight } from 'lucide-react';

const servicios = [
  {
    icon: Briefcase,
    titulo: 'Carteras y valoración',
    texto: 'Posiciones, movimientos y rentabilidad diaria por cliente, con respaldo en Supabase.',
    ruta: '/carteras',
  },
  {
    icon: TrendingUp,
    titulo: 'Mercado en vivo',
    texto: 'Cotizaciones en tiempo real de 14 activos con minigráficos e historia real por rangos.',
    ruta: '/mercado',
  },
  {
    icon: FileText,
    titulo: 'Reportes PDF y CSV',
    texto: 'Estados de cartera y exportación de movimientos con filtros por fecha y tipo.',
    ruta: '/reportes',
  },
  {
    icon: Bell,
    titulo: 'Alertas y auditoría',
    texto: 'Alertas por precio, variación y volatilidad, con bitácora de auditoría trazable.',
    ruta: '/alertas',
  },
];

export default function Landing() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:px-6 py-10 space-y-16">
      <section id="inicio" aria-labelledby="titulo-inicio" className="space-y-4">
        <h1 id="titulo-inicio" className="text-4xl font-extrabold text-tec-text">
          Gestión integral de activos financieros
        </h1>
        <p className="text-lg text-tec-muted max-w-2xl">
          Clientes, carteras, cotizaciones en vivo, reportes y alertas en una sola plataforma
          web segura y trazable para Tec Data.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-tec-primary text-white font-bold px-5 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Iniciar sesión <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            to="/mercado"
            className="inline-flex items-center gap-2 bg-white text-tec-text border border-slate-200 font-bold px-5 py-3 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Ver mercado en vivo
          </Link>
        </div>
      </section>

      <section id="servicios" aria-labelledby="titulo-servicios" className="space-y-4">
        <h2 id="titulo-servicios" className="text-2xl font-bold text-tec-text">
          Servicios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {servicios.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.titulo} className="card p-5 space-y-3">
                <div className="w-10 h-10 bg-tec-primary-l rounded-lg flex items-center justify-center">
                  <Icon size={20} className="text-tec-primary" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-tec-text">{s.titulo}</h3>
                <p className="text-sm text-tec-muted">{s.texto}</p>
                <Link
                  to={s.ruta}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-tec-primary hover:underline"
                >
                  Acceder <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section id="nosotros" aria-labelledby="titulo-nosotros" className="space-y-3">
        <h2 id="titulo-nosotros" className="text-2xl font-bold text-tec-text">
          Nosotros
        </h2>
        <p className="text-tec-muted max-w-3xl">
          Tec Data centraliza clientes, carteras, posiciones y cotizaciones en una única
          plataforma web, construida con seguridad por diseño: Row Level Security en Supabase,
          autenticación con segundo factor y trazabilidad completa de movimientos y accesos.
        </p>
      </section>

      <section id="contacto" aria-labelledby="titulo-contacto" className="space-y-3">
        <h2 id="titulo-contacto" className="text-2xl font-bold text-tec-text">
          Contacto
        </h2>
        <p className="text-tec-muted max-w-3xl">
          ¿Necesitas acceso a tu cuenta o información comercial? Ingresa con tu usuario o
          escríbenos desde el panel de clientes.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-tec-primary text-white font-bold px-5 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Ingresar a mi cuenta <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            to="/aviso-riesgo"
            className="inline-flex items-center gap-2 bg-white text-tec-text border border-slate-200 font-bold px-5 py-3 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Aviso de riesgo
          </Link>
        </div>
      </section>
    </div>
  );
}
