import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

export interface UsuarioActual {
  nombre: string;
  detalle: string;
}

// Caché en memoria global para evitar consultas repetidas a Supabase
// cuando múltiples componentes usan el hook simultáneamente.
let cacheUsuario: UsuarioActual | null = null;
let cacheUserId: string | null = null;
let promesaEnVuelo: Promise<UsuarioActual> | null = null;

const etiquetasRol: Record<string, string> = {
  admin: 'Administrador',
  gestor: 'Gestor',
  analista: 'Analista',
  cliente: 'Cliente',
};

async function obtenerUsuarioActual(): Promise<UsuarioActual> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;

    if (!user) {
      cacheUsuario = { nombre: 'Invitado', detalle: 'Sin sesión' };
      cacheUserId = null;
      return cacheUsuario;
    }

    // Si ya tenemos caché para este usuario exacto, la devolvemos
    if (cacheUserId === user.id && cacheUsuario) {
      return cacheUsuario;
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

    cacheUserId = user.id;
    cacheUsuario = {
      nombre: nombre || user.email || 'Usuario',
      detalle: etiquetasRol[rol] ? `${etiquetasRol[rol]} · Activo` : user.email || 'Activo',
    };

    return cacheUsuario;
  } catch {
    return { nombre: 'Usuario', detalle: 'Activo' };
  }
}

/**
 * Usuario activo real desde Supabase Auth + perfil (profiles).
 * Optimizado con caché en memoria y deduplicación de promesas
 * para evitar ráfagas de peticiones repetidas en la red.
 */
export function useUsuarioActual(): UsuarioActual {
  const [usuario, setUsuario] = useState<UsuarioActual>(
    cacheUsuario || { nombre: 'Invitado', detalle: 'Sin sesión' }
  );

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      if (!promesaEnVuelo) {
        promesaEnVuelo = obtenerUsuarioActual().finally(() => {
          promesaEnVuelo = null;
        });
      }
      const resultado = await promesaEnVuelo;
      if (activo) {
        setUsuario(resultado);
      }
    };

    cargar();

    const { data: listener } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_IN' || evento === 'SIGNED_OUT' || evento === 'TOKEN_REFRESHED') {
        cacheUserId = null;
        cacheUsuario = null;
        cargar();
      }
    });

    return () => {
      activo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return usuario;
}
