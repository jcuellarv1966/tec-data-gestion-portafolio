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
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: nombre }
        }
      });

      if (error) throw error;

      const usuario = data?.user;
      if (!usuario) throw new Error('No se obtuvo el usuario tras el registro.');

      // 2. Llamar a función SQL SECURITY DEFINER para crear perfil, rol y cliente
      const { error: rpcError } = await supabase.rpc('registrar_cliente_completo', {
        p_user_id: usuario.id,
        p_email: usuario.email,
        p_nombre_completo: nombre.trim(),
      });

      if (rpcError) {
        console.warn('[Register] Error en función registrar_cliente_completo:', rpcError);
        // No lanzamos error para no bloquear el registro; el usuario puede completar su perfil después
      }

      setSuccessMsg('Registro exitoso. Bienvenido a Tec Data.');
      // Navegar directamente al Dashboard (la sesión ya está activa tras signUp)
      setTimeout(() => navigate('/', { replace: true }), 2000);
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
