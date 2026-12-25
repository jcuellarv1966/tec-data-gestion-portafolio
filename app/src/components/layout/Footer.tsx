import { Shield, FileText, Database } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Aviso de riesgo */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wider mb-1">Aviso de riesgo</h3>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero. Tec Data no se
                  hace responsable por decisiones de inversión basadas en esta información. Verifique siempre con fuentes
                  oficiales antes de operar.
                </p>
              </div>
            </div>
          </div>

          {/* Licencia comercial */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-tec-primary rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-tec-text uppercase tracking-wider mb-1">Licencia comercial de datos</h3>
                <p className="text-xs text-tec-muted leading-relaxed">
                  Proveedores: Gold API · Twelve Data · Binance · Alpha Vantage · Meta Graph API. Acta de licencia
                  comercial pendiente de archivo definitivo.
                </p>
              </div>
            </div>
          </div>

          {/* Modo de datos */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-tec-secondary rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-tec-text uppercase tracking-wider mb-1">Estado de datos</h3>
                <p className="text-xs text-tec-muted leading-relaxed">
                  Modo: <span className="font-bold text-tec-primary">En vivo (14/14 activos)</span> · Caché: hasta 15 min ·
                  Fallback: serie determinista simulada sin licencia comercial.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="text-xs text-tec-muted">
            © 2026 Tec Data · Gestión Integral de Activos Financieros · Todos los derechos reservados
          </div>
          <div className="flex gap-4 text-xs text-tec-muted">
            <a href="/aviso-riesgo" className="hover:text-tec-primary transition-colors">Aviso de riesgo</a>
            <span className="text-slate-400">|</span>
            <a href="/ajustes" className="hover:text-tec-primary transition-colors">Preferencias</a>
            <span className="text-slate-400">|</span>
            <a href="/auditoria" className="hover:text-tec-primary transition-colors">Bitácora de auditoría</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
