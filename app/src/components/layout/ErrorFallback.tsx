import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import type { ErrorInfo } from 'react';

interface Props {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  resetError: () => void;
}

/**
 * ErrorFallback: UI mostrada cuando ErrorBoundary captura un error.
 * Es un componente funcional para poder usar hooks si se necesitara.
 */
export default function ErrorFallback({ error, errorInfo, resetError }: Props) {
  const isDev = import.meta.env.MODE === 'development';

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
        <div className="ml-auto flex items-center gap-4">
          <button
            onClick={resetError}
            className="flex items-center gap-2 px-4 py-2 bg-tec-primary text-white rounded-xl text-sm font-medium hover:bg-tec-600 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Intentar de nuevo</span>
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-tec-primary rounded-xl hover:bg-slate-100 text-sm font-medium transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Ir al Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-tec-danger/10 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8 text-tec-danger" />
          </div>
          <h1 className="text-3xl font-bold text-tec-text">Error inesperado</h1>
          <p className="text-slate-600">
            Ocurrió un error al renderizar esta página:{' '}
            <span className="text-tec-muted">{error?.message}</span>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={resetError}
              className="px-6 py-3 bg-tec-primary text-white rounded-xl text-sm font-medium hover:bg-tec-600 transition-colors"
            >
              Intentar de nuevo
            </button>
            <Link
              to="/"
              className="px-6 py-3 text-slate-600 hover:text-tec-primary rounded-xl hover:bg-slate-100 text-sm font-medium transition-colors border border-slate-200"
            >
              Volver al Dashboard
            </Link>
          </div>
          {errorInfo && isDev && (
            <details className="mt-6 text-left text-xs text-slate-400 bg-slate-100 p-4 rounded-xl overflow-x-auto">
              <summary className="cursor-pointer font-medium text-tec-muted">Detalles técnicos</summary>
              <pre className="mt-2 whitespace-pre-wrap">{errorInfo.componentStack}</pre>
            </details>
          )}
        </div>
      </main>
    </div>
  );
}
