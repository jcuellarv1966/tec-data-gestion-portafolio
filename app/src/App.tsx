import { Routes, Route } from 'react-router-dom';

// Componentes de layout
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Header from './components/layout/Header';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import ErrorFallback from './components/layout/ErrorFallback';

// Pantallas
import Login from './components/pages/Login';
import Dashboard from './components/pages/Dashboard';
import Mercado from './components/pages/Mercado';
import DetalleActivo from './components/pages/DetalleActivo';
import Clientes from './components/pages/Clientes';
import NuevoCliente from './components/pages/NuevoCliente';
import Carteras from './components/pages/Carteras';
import DetalleCartera from './components/pages/DetalleCartera';
import NuevoMovimiento from './components/pages/NuevoMovimiento';
import Alertas from './components/pages/Alertas';
import Reportes from './components/pages/Reportes';
import VistaPreviaReporte from './components/pages/VistaPreviaReporte';
import Auditoria from './components/pages/Auditoria';
import Preferencias from './components/pages/Preferencias';
import PanelMóvil from './components/pages/PanelMóvil';
import ClientesMóvil from './components/pages/ClientesMóvil';
import BusquedaGlobal from './components/pages/BusquedaGlobal';
import EstadoFuentes from './components/pages/EstadoFuentes';
import RecuperarContrasena from './components/pages/RecuperarContrasena';
import NuevaAlerta from './components/pages/NuevaAlerta';
import CRMLeads from './components/pages/CRMLeads';
import Publicaciones from './components/pages/Publicaciones';
import ModoOscuro from './components/pages/ModoOscuro';
import AvisoRiesgo from './components/pages/AvisoRiesgo';
import VerificacionDosPasos from './components/pages/VerificacionDosPasos';
import SaludSupabase from './components/pages/SaludSupabase';
import PaginaNoEncontrada from './components/pages/PaginaNoEncontrada';

function App() {
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header superior (solo escritorio) */}
      <Header className="hidden md:flex" />

      {/* Cuerpo: Sidebar + Contenido */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar (solo escritorio) */}
        <Sidebar className="hidden md:block" />

        {/* Contenido principal */}
        <main className="flex-1 overflow-y-auto pt-0 md:pt-18 px-4 md:px-6 pb-8">
          <div className="max-w-7xl mx-auto w-full">
            <ErrorBoundary fallback={ErrorFallback}>
              <Routes>
                {/* Autenticación */}
                <Route path="/login" element={<Login />} />
                <Route path="/login/verify" element={<VerificacionDosPasos />} />
                <Route path="/login/recover" element={<RecuperarContrasena />} />

                {/* Utilidades / diagnóstico */}
                <Route path="/salud-supabase" element={<SaludSupabase />} />

                {/* Dashboard principal */}
                <Route path="/" element={<Dashboard />} />

                {/* Mercado */}
                <Route path="/mercado" element={<Mercado />} />
                <Route path="/mercado/:symbol" element={<DetalleActivo />} />

                {/* Clientes */}
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/clientes/nuevo" element={<NuevoCliente />} />

                {/* Carteras */}
                <Route path="/carteras" element={<Carteras />} />
                <Route path="/carteras/:id" element={<DetalleCartera />} />
                <Route path="/carteras/:id/nuevo-movimiento" element={<NuevoMovimiento />} />

                {/* Alertas */}
                <Route path="/alertas" element={<Alertas />} />
                <Route path="/alertas/nueva" element={<NuevaAlerta />} />

                {/* Reportes */}
                <Route path="/reportes" element={<Reportes />} />
                <Route path="/reportes/:id/preview" element={<VistaPreviaReporte />} />

                {/* Administración / Auditoría */}
                <Route path="/auditoria" element={<Auditoria />} />

                {/* Preferencias */}
                <Route path="/ajustes" element={<Preferencias />} />
                <Route path="/ajustes/tema" element={<ModoOscuro />} />

                <Route path="/aviso-riesgo" element={<AvisoRiesgo />} />

                {/* Búsqueda y utilidades */}
                <Route path="/busqueda" element={<BusquedaGlobal />} />
                <Route path="/fuentes" element={<EstadoFuentes />} />
                <Route path="/leads" element={<CRMLeads />} />
                <Route path="/publicaciones" element={<Publicaciones />} />

                {/* Vistas móviles */}
                <Route path="/movil" element={<PanelMóvil />} />
                <Route path="/movil/clientes" element={<ClientesMóvil />} />

                {/* 404 — Página no encontrada dedicada */}
                <Route path="*" element={<PaginaNoEncontrada />} />
              </Routes>
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Navbar global (solo móvil - se coloca arriba del contenido en móvil) */}
      <Navbar className="md:hidden" />
    </div>
  );
}

export default App;
