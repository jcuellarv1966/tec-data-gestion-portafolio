import { Link } from 'react-router-dom';

export default function RecuperarContrasena() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">Recuperar contraseña</h2>
          <p className="text-sm text-tec-muted mt-2">Ingresa tu correo electrónico para restablecer el acceso</p>
        </div>

        <form className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Correo electrónico</label>
            <input type="email" placeholder="nombre@tecdata.com" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Correo electrónico" />
          </div>

          <button type="submit" className="w-full bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors">
            Enviar enlace de recuperación
          </button>

          <div className="mt-6 p-3 bg-blue-50 rounded-xl border border-blue-200">
            <div className="flex items-start gap-2">
              <span className="text-blue-600 flex-shrink-0 mt-0.5" aria-hidden="true">⚠</span>
              <span className="sr-only">Advertencia</span>
              <div className="text-xs text-blue-800 leading-relaxed">
                <strong className="font-bold">Enlace válido por 60 minutos.</strong><br />
                No compartas el enlace con terceros.
              </div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-xs font-medium text-tec-primary hover:underline">¿Recuerdas tu contraseña? Iniciar sesión</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
