import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

export interface UsuarioActual {
  nombre: string;
  detalle: string;
}

/**
 * Usuario activo real desde Supabase Auth + perfil (profiles).
 * Nombre: profiles.nombre_completo → user_metadata → email.
 * Detalle: rol legible · Activo, o el correo si no hay perfil/rol.
 * Sin sesión devuelve "Invitado" / "Sin sesión".
 * Se actualiza ante cambios de sesión (login/logout).
 */
export function useUsuarioActual(): UsuarioActual {
  const [usuario, setUsuario] = useState<UsuarioActual>({
    nombre: 'Invitado',
    detalle: 'Sin sesión',
  });

  useEffect(() => {
    let activo = true;
    const aplicarSesion = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!activo) return;
      if (!user) {
        setUsuario({ nombre: 'Invitado', detalle: 'Sin sesión' });
        return;
      }
      const meta = (user.user_metadata || {}) as Record<string, string>;
      let nombre = meta.full_name || meta.name || '';
      let rol = '';
      const { data: perfil } = await supabase
        .from('profiles')
        .select('nombre_completo, rol')
        .eq('id', user.id)
        .maybeSingle();
      if (perfil) {
        nombre = nombre || (perfil.nombre_completo as string) || '';
        rol = String(perfil.rol || '');
      }
      if (!activo) return;
      const etiquetasRol: Record<string, string> = {
        admin: 'Administrador',
        gestor: 'Gestor',
        analista: 'Analista',
        cliente: 'Cliente',
      };
      setUsuario({
        nombre: nombre || user.email || 'Usuario',
        detalle: etiquetasRol[rol] ? `${etiquetasRol[rol]} · Activo` : user.email || 'Activo',
      });
    };
    aplicarSesion();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      aplicarSesion();
    });
    return () => {
      activo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return usuario;
}
