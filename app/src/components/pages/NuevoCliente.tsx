import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';
import CarteraForm from '../common/CarteraForm.js';

export default function NuevoCliente() {
  const navigate = useNavigate();
  const location = useLocation();

  // Estados del Paso 1 (Cliente & KYC)
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [documento, setDocumento] = useState('');
  const [perfilRiesgo, setPerfilRiesgo] = useState('moderado');
  const [telefono, setTelefono] = useState('');
  const [pais, setPais] = useState('Costa Rica');
  const [consentimiento, setConsentimiento] = useState(false);
  const [rolSeleccionado, setRolSeleccionado] = useState('cliente');
  const [esAdmin, setEsAdmin] = useState(false);

  // Control del flujo por pasos (1: Cliente, 2: Cartera Inicial)
  const [pasoActual, setPasoActual] = useState<1 | 2>(1);
  const [createdAccountId, setCreatedAccountId] = useState<string | null>(null);
  const [createdPortfolioId, setCreatedPortfolioId] = useState<string | null>(null);

  // Estados del Paso 2 (alineados con los valores creados en el Paso 1)
  const [nombreCuenta, setNombreCuenta] = useState('Cuenta Principal');
  const [saldoInicial, setSaldoInicial] = useState('0');
  const [moneda, setMoneda] = useState('USD');
  const [nombreCartera, setNombreCartera] = useState('Cartera Principal');
  const [objetivoCartera, setObjetivoCartera] = useState('100000');
  const [benchmark, setBenchmark] = useState('S&P 500');
  const [horizonte, setHorizonte] = useState('Largo plazo');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Verificar si el usuario actual es admin
  useEffect(() => {
    const verificarRolAdmin = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: rolData } = await supabase
            .from('user_roles')
            .select('roles(nombre)')
            .eq('user_id', user.id)
            .single();
          if (rolData?.roles?.nombre === 'admin') {
            setEsAdmin(true);
          }
        }
      } catch {
        // Fallback
      }
    };
    verificarRolAdmin();
  }, []);

  // Manejar el Paso 1: Crear el Cliente
  const handleSiguienteCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nombre.trim() || !correo.trim() || !password.trim() || !documento.trim()) {
      setErrorMsg('Complete los campos obligatorios: nombres, correo, contraseña y documento de identidad.');
      return;
    }
    if (!consentimiento) {
      setErrorMsg('Debe autorizar el tratamiento de datos personales para continuar.');
      return;
    }

    setLoading(true);
    try {
      const { data: { user: usuarioActual } } = await supabase.auth.getUser();
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

      const response = await fetch(`${supabaseUrl}/functions/v1/crear-cliente-completo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          email: correo.trim(),
          password: password.trim(),
          nombre_completo: nombre.trim(),
          documento: documento.trim(),
          telefono: telefono.trim() || null,
          pais: pais.trim(),
          perfil_riesgo: perfilRiesgo,
          estado_kyc: 'pendiente',
          estado_cuenta: 'activo',
          rol: esAdmin ? rolSeleccionado : 'cliente',
          actor_id: usuarioActual?.id,
        }),
      });

      const resultado = await response.json();

      if (!response.ok || !resultado.success) {
        setErrorMsg(resultado.error || resultado.errores?.join(', ') || `HTTP ${response.status}: Error al crear el cliente.`);
        setLoading(false);
        return;
      }

      // Usar los IDs devueltos por la Edge Function (Paso 1 ya creó cuenta y cartera)
      setCreatedAccountId(resultado.cuenta_id ?? null);
      setCreatedPortfolioId(resultado.portfolio_id ?? null);

      setSuccessMsg('Cliente registrado exitosamente. Ahora configure su cartera inicial.');
      setLoading(false);
      setPasoActual(2); // Pasar al Paso 2: Ajustar la cartera creada
    } catch (err: any) {
      console.error('[Register] Error:', err);
      setErrorMsg(err.message || 'Error al conectar con el servicio.');
      setLoading(false);
    }
  };

  // Manejar el Paso 2: Ajustar la cuenta y cartera ya creadas en el Paso 1
  const handleCrearCarteraFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!createdAccountId || !createdPortfolioId) {
      setErrorMsg('No se encontró la cuenta/cartera creada en el Paso 1.');
      return;
    }

    setLoading(true);
    try {
      // 1. Actualizar la cuenta creada en el Paso 1
      const { error: accountError } = await supabase
        .from('accounts')
        .update({
          nombre: nombreCuenta.trim() || 'Cuenta Principal',
          saldo_actual: parseFloat(saldoInicial) || 0,
          moneda: moneda,
        })
        .eq('id', createdAccountId);

      if (accountError) {
        throw new Error(accountError.message || 'Error al actualizar la cuenta del cliente.');
      }

      // 2. Actualizar la cartera creada en el Paso 1
      const { error: portfolioError } = await supabase
        .from('portfolios')
        .update({
          nombre: nombreCartera.trim() || 'Cartera Principal',
          objetivo: parseInt(objetivoCartera) || 100000,
          efectivo_disponible: parseFloat(saldoInicial) || 0,
          capital_inicial: parseFloat(saldoInicial) || 0,
          valor_actual: parseFloat(saldoInicial) || 0,
          benchmark: benchmark,
          horizonte: horizonte,
        })
        .eq('id', createdPortfolioId);

      if (portfolioError) {
        throw new Error(portfolioError.message || 'Error al actualizar la cartera de inversión.');
      }

      setSuccessMsg('¡Cliente y cartera inicial configurados con éxito!');
      const esDesdeClientes = location.pathname.startsWith('/clientes');
      setTimeout(() => {
        window.location.replace(esDesdeClientes ? '/clientes' : '/');
      }, 800);
    } catch (err: any) {
      console.error('[Cartera] Error:', err);
      setErrorMsg(err.message || 'Error al configurar la cartera inicial.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-full py-8 md:py-12 sm:py-16">
      <div className="w-full max-w-2xl p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-tec-primary rounded-lg flex items-center justify-center mx-auto mb-4" aria-label="Logo Tec Data">
            <span className="text-white font-bold text-lg">TEC</span>
          </div>
          <h2 className="text-2xl font-bold text-tec-text">
            {pasoActual === 1 ? 'Nuevo cliente' : 'Paso 2: Cartera de inversión inicial'}
          </h2>
          <p className="text-sm text-tec-muted mt-2">
            {pasoActual === 1 ? 'Registro con KYC y consentimiento (RF-06)' : 'Asignación de cuenta y portafolio inicial'}
          </p>
        </div>

        {errorMsg && (
          <div role="alert" className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div role="status" className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
            {successMsg}
          </div>
        )}

        {/* Indicador visual de pasos */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider">Flujo de Alta</h3>
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${pasoActual === 1 ? 'bg-tec-primary text-white' : 'bg-emerald-600 text-white'}`}>
              {pasoActual > 1 ? '✓' : '1'}
            </div>
            <span className="text-xs font-medium text-tec-text">Cliente</span>
            <div className="w-6 h-0.5 bg-slate-200" />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${pasoActual === 2 ? 'bg-tec-primary text-white' : 'bg-slate-200 text-tec-muted'}`}>
              2
            </div>
            <span className="text-xs font-medium text-tec-muted">Cartera</span>
          </div>
        </div>

        {pasoActual === 1 ? (
          <form onSubmit={handleSiguienteCliente} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="nombre" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombres y apellidos</label>
                <input id="nombre" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="María Gabriela Rojas" required className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
              </div>
              <div className="space-y-2">
                <label htmlFor="correo" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Correo electrónico</label>
                <input id="correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="m.rojas@tecdata.com" required className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Contraseña de acceso</label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="············" required className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
              </div>
              <div className="space-y-2">
                <label htmlFor="documento" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Documento de identidad</label>
                <input id="documento" type="text" value={documento} onChange={(e) => setDocumento(e.target.value)} placeholder="12.345.678-A" required className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
              </div>
              <div className="space-y-2">
                <label htmlFor="perfil-riesgo" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Perfil de riesgo</label>
                <select id="perfil-riesgo" value={perfilRiesgo} onChange={(e) => setPerfilRiesgo(e.target.value)} className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Perfil de riesgo">
                  <option value="conservador">Conservador</option>
                  <option value="moderado">Moderado</option>
                  <option value="agresivo">Agresivo</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="telefono" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Teléfono</label>
                <input id="telefono" type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+506 0000 0000" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" />
              </div>
              <div className="space-y-2">
                <label htmlFor="pais" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">País de residencia</label>
                <select id="pais" value={pais} onChange={(e) => setPais(e.target.value)} className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="País de residencia">
                  <option>Costa Rica</option>
                  <option>México</option>
                  <option>Colombia</option>
                  <option>Perú</option>
                  <option>Chile</option>
                </select>
              </div>
            </div>

            {esAdmin && (
              <div className="space-y-2">
                <label htmlFor="rol" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Rol de usuario</label>
                <select id="rol" value={rolSeleccionado} onChange={(e) => setRolSeleccionado(e.target.value)} className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none" aria-label="Rol de usuario">
                  <option value="cliente">Cliente</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            )}

            <div className="border border-slate-200 rounded-xl p-6">
              <h3 className="text-xs font-semibold text-tec-muted uppercase tracking-wider mb-4">Documentos KYC</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors">
                  <div className="w-10 h-10 text-tec-muted" aria-hidden="true">📄</div>
                  <p className="text-xs text-tec-muted">Identificación oficial</p>
                </div>
                <div className="aspect-square bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-tec-primary transition-colors">
                  <div className="w-10 h-10 text-tec-muted" aria-hidden="true">📄</div>
                  <p className="text-xs text-tec-muted">Comprobante de domicilio</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 mb-6">
              <input type="checkbox" id="consentimiento" checked={consentimiento} onChange={(e) => setConsentimiento(e.target.checked)} className="w-4 h-4 rounded border-slate-200 text-tec-primary focus:ring-tec-primary mt-1" />
              <label htmlFor="consentimiento" className="text-sm text-tec-muted leading-relaxed">
                Autorizo el tratamiento de mis datos personales para fines KYC y acepto los términos y condiciones.
              </label>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => navigate('/clientes')} className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button type="submit" disabled={loading} className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50">
                {loading ? 'Registrando cliente…' : 'Siguiente: Crear Cartera →'}
              </button>
            </div>
          </form>
        ) : (
          <CarteraForm
            nombreCuenta={nombreCuenta}
            setNombreCuenta={setNombreCuenta}
            saldoInicial={saldoInicial}
            setSaldoInicial={setSaldoInicial}
            moneda={moneda}
            setMoneda={setMoneda}
            nombreCartera={nombreCartera}
            setNombreCartera={setNombreCartera}
            objetivoCartera={objetivoCartera}
            setObjetivoCartera={setObjetivoCartera}
            benchmark={benchmark}
            setBenchmark={setBenchmark}
            horizonte={horizonte}
            setHorizonte={setHorizonte}
            onSubmit={handleCrearCarteraFinal}
            onVolver={() => setPasoActual(1)}
            loading={loading}
            textoBoton="Finalizar y Guardar"
          />
        )}
      </div>
    </div>
  );
}
