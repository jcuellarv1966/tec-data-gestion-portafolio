import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      // 1. Crear el usuario
      // El Trigger en la base de datos (on_auth_user_created)
      // se encargará de crear el perfil, el cliente y asignar el rol.
      // 1. Llamar a Edge Function para crear cliente completo (usa service_role, no inicia sesión)
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(`${supabaseUrl}/functions/v1/crear-cliente-completo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
          nombre_completo: nombre.trim(),
          documento: null,
          telefono: null,
          pais: null,
          perfil_riesgo: 'moderado',
          estado_kyc: 'pendiente',
          estado_cuenta: 'activo',
        }),
      });

      const resultado = await response.json();
      if (!resultado.success) {
        setErrorMsg(resultado.error || resultado.errores?.join(', ') || 'No se pudo registrar el usuario.');
        setLoading(false);
        return;
      }

      // 2. Iniciar sesión automáticamente para que el usuario quede logueado
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (signInError) {
        setErrorMsg('Usuario creado. Por favor inicia sesión manualmente.');
        setLoading(false);
        return;
      }

      setSuccessMsg('Registro exitoso. Bienvenido a Tec Data.');
      // Navegar directamente al Dashboard
      setTimeout(() => navigate('/', { replace: true }), 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al registrar usuario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <h2 className="text-2xl font-bold text-tec-text mb-6">Registro de Cliente</h2>
        {errorMsg && <div className="mb-4 bg-rose-50 p-3 rounded-xl text-rose-700 text-sm">{errorMsg}</div>}
        {successMsg && <div className="mb-4 bg-emerald-50 p-3 rounded-xl text-emerald-700 text-sm">{successMsg}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Nombre completo" required className="w-full bg-slate-100 p-3 rounded-xl" value={nombre} onChange={e => setNombre(e.target.value)} />
          <input type="email" placeholder="Correo electrónico" required className="w-full bg-slate-100 p-3 rounded-xl" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Contraseña" required className="w-full bg-slate-100 p-3 rounded-xl" value={password} onChange={e => setPassword(e.target.value)} />
          <button type="submit" disabled={loading} className="w-full bg-tec-primary text-white font-bold p-3 rounded-xl hover:bg-blue-700">
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>
        <p className="mt-4 text-sm text-center">
          ¿Ya tienes cuenta? <Link to="/login" className="text-tec-primary font-bold">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
