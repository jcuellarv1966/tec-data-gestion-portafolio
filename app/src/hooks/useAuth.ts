/**
 * useAuth.ts — Hook de autenticación con roles (Sprint 9 · Tarea T9.2)
 *
 * Gestiona el ciclo de sesión de Supabase Auth y el rol activo del usuario:
 *  - Sin sesión  → rol = 'guest' (solo Header público)
 *  - Con sesión  → consulta tabla user_roles para obtener 'client' o 'admin'.
 *                  Si la consulta falla o el usuario aún no tiene asignación,
 *                  se usa 'client' (rol mínimo de usuario autenticado) para no
 *                  bloquear el menú lateral ni el botón Salir tras un login válido.
 *  - Logout      → vuelve a rol 'guest'
 *
 * El rol se consulta desde la base de datos (tabla user_roles creada en T9.1)
 * y se mantiene en estado reactivo para que Header, Sidebar y ProtectedRoute
 * puedan renderizar condicionalmente.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase.js';

export type RolUsuario = 'guest' | 'client' | 'admin';

export interface AuthState {
  user: User | null;
  session: Session | null;
  rol: RolUsuario;
  loading: boolean;
  esGuest: boolean;
  esClient: boolean;
  esAdmin: boolean;
  login: (email: string, password: string) => Promise<RolUsuario>;
  logout: () => Promise<void>;
  refreshRol: () => Promise<void>;
  puedeAccederAVista: (vista: 'dashboard' | 'mercado' | 'carteras' | 'alertas' | 'reportes' | 'auditoria' | 'admin') => boolean;
  puedeVerMenuLateral: () => boolean;
  puedeAccederHeaderAdmin: () => boolean;
}

/**
 * Consulta el rol del usuario autenticado en la tabla user_roles.
 * - Sin usuario (sin sesión) → 'guest'
 * - Con usuario y rol asignado en BD → ese rol ('client' / 'admin')
 * - Con usuario pero sin rol asignado o si la consulta falla → 'client'
 *   (evita dejar al usuario autenticado en estado 'guest' sin menú ni Salir)
 */
async function obtenerRolDesdeBD(userId: string | null): Promise<RolUsuario> {
  if (!userId) return 'guest';

  try {
    // Consulta sin .maybeSingle() para evitar problemas con arrays vacíos
    const { data, error } = await supabase
      .from('user_roles')
      .select('roles(nombre)')
      .eq('user_id', userId);

    console.log('[DEBUG] Resultado consulta Supabase:', { data, error });

    if (error) {
      console.warn('[useAuth] Error en consulta:', error.message);
      return 'client';
    }

    // Manejo robusto: data puede ser un array, null o un objeto
    const rolData = Array.isArray(data) ? data[0] : data;

    if (!rolData || !(rolData as any).roles) {
      console.warn('[useAuth] Usuario sin asignación de rol en BD, fallback a client');
      return 'client';
    }

    const rolNombre = (rolData as any).roles.nombre as string;
    console.log('[DEBUG] Rol nombre encontrado:', rolNombre);
    
    return (rolNombre === 'admin' || rolNombre === 'client') ? (rolNombre as RolUsuario) : 'client';
  } catch (error: any) {
    console.error('[useAuth] Error crítico:', error);
    return 'client';
  }
}

/**
 * Verifica si un rol puede acceder a una vista determinada.
 * - guest: ninguna vista protegida
 * - client: dashboard, mercado, carteras, alertas, reportes (solo sus datos)
 *   auditoria: NO (solo admin)
 *   admin: NO (es una ruta de administración, no una vista de client)
 * - admin: todas las vistas incluidas auditoría y administración
 */
function puedeAccederAVista(rol: RolUsuario, vista: string): boolean {
  if (rol === 'admin') return true;
  if (rol === 'guest') return false;

  // rol === 'client'
  const vistasClient = ['dashboard', 'mercado', 'carteras', 'alertas', 'reportes'];
  return vistasClient.includes(vista);
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [rol, setRol] = useState<RolUsuario>('guest');
  const [loading, setLoading] = useState(true);

  // Ref para evitar consultas repetidas al rol del mismo usuario
  const ultimoUserIdConsultado = useRef<string | null>(null);

  // Refs para leer el estado actual sin causar re-suscripciones al auth listener
  const userRef = useRef(user);
  const sessionRef = useRef(session);
  userRef.current = user;
  sessionRef.current = session;

  // -------------------------------------------------------------------------
  // Inicialización: detectar sesión existente y cargar rol
  // -------------------------------------------------------------------------
  const inicializar = useCallback(async () => {
    try {
      const { data: { session: sesion } } = await supabase.auth.getSession();
      setSession(sesion);
      setUser(sesion?.user ?? null);

      const rolActivo = sesion?.user
        ? await obtenerRolDesdeBD(sesion.user.id)
        : 'guest';
      setRol(rolActivo);
    } catch {
      setUser(null);
      setSession(null);
      setRol('guest');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    inicializar();
  }, [inicializar]);

  // Escuchar cambios de estado de auth (login, logout, token refresh)
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (evento, sesion) => {
      const usuario = sesion?.user ?? null;

      // Evitar setState innecesario si el usuario no cambió (usar refs para evitar re-suscripción)
      if (usuario?.id === userRef.current?.id && sesion === sessionRef.current) {
        return;
      }

      setSession(sesion ?? null);
      setUser(usuario);

      if (evento === 'SIGNED_IN' && usuario) {
        // Solo consultar el rol si es un usuario diferente al ya consultado
        if (usuario.id !== ultimoUserIdConsultado.current) {
          ultimoUserIdConsultado.current = usuario.id;
          const rolActivo = await obtenerRolDesdeBD(usuario.id);
          setRol(rolActivo);
        }
      } else if (evento === 'SIGNED_OUT') {
        ultimoUserIdConsultado.current = null;
        setRol('guest');
        setUser(null);
        setSession(null);
      } else if (evento === 'TOKEN_REFRESHED' && usuario) {
        if (usuario.id !== ultimoUserIdConsultado.current) {
          ultimoUserIdConsultado.current = usuario.id;
          const rolActivo = await obtenerRolDesdeBD(usuario.id);
          setRol(rolActivo);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // -------------------------------------------------------------------------
  // Login con correo y contraseña
  // -------------------------------------------------------------------------
  const login = useCallback(async (email: string, password: string): Promise<RolUsuario> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      // Resolver el rol de forma determinista para que la vista de login
      // pueda redirigir sin depender de un efecto global de auto-redirección.
      const usuario = data.user ?? data.session?.user ?? null;
      const rolActivo = await obtenerRolDesdeBD(usuario?.id ?? null);
      setSession(data.session ?? null);
      setUser(usuario);
      setRol(rolActivo);
      return rolActivo;
    } finally {
      setLoading(false);
    }
  }, []);

  // -------------------------------------------------------------------------
  // Logout: cerrar sesión y volver a rol guest
  // -------------------------------------------------------------------------
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setRol('guest');
    } finally {
      setLoading(false);
    }
  }, []);

  // -------------------------------------------------------------------------
  // Refrescar rol explícitamente (útil tras asignar un rol en admin)
  // -------------------------------------------------------------------------
  const refreshRol = useCallback(async () => {
    if (!user) {
      setRol('guest');
      return;
    }
    if (user.id !== ultimoUserIdConsultado.current) {
      ultimoUserIdConsultado.current = user.id;
      const rolActivo = await obtenerRolDesdeBD(user.id);
      setRol(rolActivo);
    }
  }, [user]);

  // -------------------------------------------------------------------------
  // Derivados
  // -------------------------------------------------------------------------
  const esGuest = rol === 'guest';
  const esClient = rol === 'client';
  const esAdmin = rol === 'admin';

  return {
    user,
    session,
    rol,
    loading,
    esGuest,
    esClient,
    esAdmin,
    login,
    logout,
    refreshRol,
    puedeAccederAVista: (vista) => puedeAccederAVista(rol, vista),
    puedeVerMenuLateral: () => rol === 'client' || rol === 'admin',
    puedeAccederHeaderAdmin: () => rol === 'admin',
  };
}

export default useAuth;
