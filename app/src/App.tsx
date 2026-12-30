import { Suspense, lazy } from 'react';
import { Routes as ReactRouterRoutes, Route as ReactRouterRoute } from 'react-router-dom';

// Componentes de layout
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import ErrorFallback from './components/layout/ErrorFallback';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pantallas críticas (carga inmediata)
import Dashboard from './components/pages/Dashboard';
import Mercado from './components/pages/Mercado';
import DetalleActivo from './components/pages/DetalleActivo';

// Pantallas diferidas (carga bajo demanda con React.lazy)
const Login = lazy(() => import('./components/pages/Login'));
const Register = lazy(() => import('./components/pages/Register'));
const Landing = lazy(() => import('./components/pages/Landing'));
const NuevoActivo = lazy(() => import('./components/pages/NuevoActivo'));
const VerificacionDosPasos = lazy(() => import('./components/pages/VerificacionDosPasos'));
const RecuperarContrasena = lazy(() => import('./components/pages/RecuperarContrasena'));
const SaludSupabase = lazy(() => import('./components/pages/SaludSupabase'));
const MonitorUptime = lazy(() => import('./components/pages/MonitorUptime'));
const Clientes = lazy(() => import('./components/pages/Clientes'));
const NuevoCliente = lazy(() => import('./components/pages/NuevoCliente'));
const Carteras = lazy(() => import('./components/pages/Carteras'));
const NuevaCartera = lazy(() => import('./components/pages/NuevaCartera'));
const DetalleCartera = lazy(() => import('./components/pages/DetalleCartera'));
const NuevoMovimiento = lazy(() => import('./components/pages/NuevoMovimiento'));
const Alertas = lazy(() => import('./components/pages/Alertas'));
const NuevaAlerta = lazy(() => import('./components/pages/NuevaAlerta'));
const Reportes = lazy(() => import('./components/pages/Reportes'));
const VistaPreviaReporte = lazy(() => import('./components/pages/VistaPreviaReporte'));
const Auditoria = lazy(() => import('./components/pages/Auditoria'));
const Preferencias = lazy(() => import('./components/pages/Preferencias'));
const ModoOscuro = lazy(() => import('./components/pages/ModoOscuro'));
const AvisoRiesgo = lazy(() => import('./components/pages/AvisoRiesgo'));
const BusquedaGlobal = lazy(() => import('./components/pages/BusquedaGlobal'));
const EstadoFuentes = lazy(() => import('./components/pages/EstadoFuentes'));
const CRMLeads = lazy(() => import('./components/pages/CRMLeads'));
const Publicaciones = lazy(() => import('./components/pages/Publicaciones'));
const PanelMóvil = lazy(() => import('./components/pages/PanelMóvil'));
const ClientesMóvil = lazy(() => import('./components/pages/ClientesMóvil'));
const PaginaNoEncontrada = lazy(() => import('./components/pages/PaginaNoEncontrada'));

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Header superior (solo escritorio) */}
      <Header className="hidden md:flex" />

      {/* Cuerpo: Sidebar + Contenido */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar (solo escritorio) - se oculta para guest */}
        <Sidebar className="hidden md:block" />

        {/* Contenido principal */}
        <main className="flex-1 overflow-y-auto pt-0 md:pt-4 px-4 md:px-6 pb-8">
          <div className="max-w-7xl mx-auto w-full">
            <ErrorBoundary fallback={ErrorFallback}>
              <Suspense fallback={
                <div className="flex flex-col items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-tec-primary mb-2"></div>
                  <span className="text-tec-muted text-sm">Cargando página…</span>
                </div>
              }>
                <ReactRouterRoutes>
                  {/* =========================================================
                       RUTAS PÚBLICAS (sin sesión, rol guest)
                       ========================================================= */}
                  <ReactRouterRoute path="/login" element={<Login />} />
                  <ReactRouterRoute path="/register" element={<Register />} />
                  <ReactRouterRoute path="/login/verify" element={<VerificacionDosPasos />} />
                  <ReactRouterRoute path="/login/recover" element={<RecuperarContrasena />} />
                  <ReactRouterRoute path="/aviso-riesgo" element={<AvisoRiesgo />} />
                  <ReactRouterRoute path="/inicio" element={<Landing />} />

                  {/* Utilidades públicas de diagnóstico */}
                  <ReactRouterRoute path="/salud-supabase" element={<SaludSupabase />} />
                  <ReactRouterRoute path="/monitor-uptime" element={<MonitorUptime />} />

                  {/* =========================================================
                       RUTAS PARA CLIENT (requiere sesión: client o admin)
                       ========================================================= */}
                  <ReactRouterRoute element={<ProtectedRoute rolRequerido="client" />}>
                    {/* Dashboard principal */}
                    <ReactRouterRoute path="/" element={<Dashboard />} />

                    {/* Mercado */}
                    <ReactRouterRoute path="/mercado" element={<Mercado />} />
                    <ReactRouterRoute path="/mercado/nuevo" element={<NuevoActivo />} />
                    <ReactRouterRoute path="/mercado/:symbol" element={<DetalleActivo />} />

                    {/* Carteras */}
                    <ReactRouterRoute path="/carteras" element={<Carteras />} />
                    <ReactRouterRoute path="/carteras/nueva" element={<NuevaCartera />} />
                    <ReactRouterRoute path="/carteras/:id" element={<DetalleCartera />} />
                    <ReactRouterRoute path="/carteras/:id/nuevo-movimiento" element={<NuevoMovimiento />} />

                    {/* Alertas */}
                    <ReactRouterRoute path="/alertas" element={<Alertas />} />
                    <ReactRouterRoute path="/alertas/nueva" element={<NuevaAlerta />} />

                    {/* Reportes */}
                    <ReactRouterRoute path="/reportes" element={<Reportes />} />
                    <ReactRouterRoute path="/reportes/:id/preview" element={<VistaPreviaReporte />} />

                    {/* Preferencias */}
                    <ReactRouterRoute path="/ajustes" element={<Preferencias />} />
                    <ReactRouterRoute path="/ajustes/tema" element={<ModoOscuro />} />

                    {/* Búsqueda y utilidades */}
                    <ReactRouterRoute path="/busqueda" element={<BusquedaGlobal />} />
                    <ReactRouterRoute path="/fuentes" element={<EstadoFuentes />} />
                    <ReactRouterRoute path="/leads" element={<CRMLeads />} />
                    <ReactRouterRoute path="/publicaciones" element={<Publicaciones />} />

                    {/* Vistas móviles */}
                    <ReactRouterRoute path="/movil" element={<PanelMóvil />} />
                    <ReactRouterRoute path="/movil/clientes" element={<ClientesMóvil />} />
                  </ReactRouterRoute>

                  {/* =========================================================
                       RUTAS PARA ADMIN (requiere rol admin)
                       ========================================================= */}
                  <ReactRouterRoute element={<ProtectedRoute rolRequerido="admin" />}>
                    {/* Clientes (gestión de usuarios) */}
                    <ReactRouterRoute path="/clientes" element={<Clientes />} />
                    <ReactRouterRoute path="/clientes/nuevo" element={<NuevoCliente />} />

                    {/* Administración / Auditoría */}
                    <ReactRouterRoute path="/auditoria" element={<Auditoria />} />
                  </ReactRouterRoute>

                  {/* 404 — Página no encontrada dedicada */}
                  <ReactRouterRoute path="*" element={<PaginaNoEncontrada />} />
                </ReactRouterRoutes>
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Footer global (aviso de riesgo y licencia de datos) */}
      <Footer />

      {/* Navbar global (solo móvil - se coloca arriba del contenido en móvil) */}
      <Navbar className="md:hidden" />
    </div>
  );
}

export default App;
