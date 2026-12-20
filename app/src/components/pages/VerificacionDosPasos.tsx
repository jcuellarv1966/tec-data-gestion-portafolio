import { Link } from 'react-router-dom';

export default function VerificacionDosPasos() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.608 3.276c-.522 2.107-.262 4.39.525 6.328l-.76 2.1c-.57 1.58-.36 3.39.38 4.87a11.97 11.97 0 012.487 4.277zM15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">Verificación en dos pasos</h2>
          <p className="text-sm text-tec-muted mt-2">Ingresa el código de 6 dígitos enviado a tu correo</p>
        </div>

        <form className="space-y-6">
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                aria-label={`Dígito ${i} del código`}
                className="w-10 h-10 text-center text-2xl font-bold text-tec-text bg-slate-100 border border-slate-200 rounded-lg focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              />
            ))}
          </div>

          <button type="button" className="text-sm text-tec-primary font-medium underline underline-offset-4 hover:text-tec-primary">
            ¿No recibiste el código? Reenviar código
          </button>

          <button type="button" className="w-full bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors mt-6">
            Verificar
          </button>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-xs font-medium text-tec-primary hover:underline">¿Recuerdas tu contraseña? Iniciar sesión</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
