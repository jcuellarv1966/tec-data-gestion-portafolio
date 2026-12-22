import { Link } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

export default function PaginaNoEncontrada() {
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header (solo escritorio) */}
      <header className="h-18 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 z-50 hidden md:flex">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-tec-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs tracking-wider">TD</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-tec-text">TEC DATA</span>
        </div>
        <div className="ml-auto">
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 bg-tec-primary text-white rounded-xl text-sm font-medium hover:bg-tec-600 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Ir al Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-tec-primary/10 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-tec-primary" />
          </div>
          <h1 className="text-3xl font-bold text-tec-text">Página no encontrada</h1>
          <p className="text-slate-600 text-lg">
            La página que buscas no existe o se movió.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-tec-primary text-white rounded-xl text-sm font-medium hover:bg-tec-600 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Volver al Dashboard</span>
          </Link>
        </div>
      </main>

      {/* Navbar móvil (oculta en escritorio) */}
      <nav className="md:hidden" />
    </div>
  );
}
