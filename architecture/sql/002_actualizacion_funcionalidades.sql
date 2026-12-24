-- ============================================================================
-- Migración 002 — Actualización de funcionalidades (idempotente)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-24
--
-- Aplica las directivas de las funcionalidades recientes:
--   1. Helpers de rol (es_admin / es_gestor_o_admin) — se re-crean sin efecto
--      si ya existen (mismo cuerpo que la migración 001).
--   2. Alta de activos por gestores: nueva política INSERT en `assets`
--      (antes solo admin_total). Los clientes siguen sin poder escribir.
--   3. Perfil automático al registrarse (email u OAuth): trigger sobre
--      auth.users que crea la fila en `profiles` (rol por defecto 'cliente').
--   4. Backfill: crea `profiles` para usuarios ya registrados que no la tengan.
--
-- CÓMO EJECUTAR: Supabase Dashboard → SQL Editor → New query → pegar este
-- archivo completo → Run. Es idempotente: se puede re-ejecutar sin daño.
--
-- NOTA (no es SQL): el acceso con Google se habilita en Dashboard →
-- Authentication → Providers → Google (Client ID/Secret de Google Cloud,
-- redirect URI https://<tu-ref>.supabase.co/auth/v1/callback). Sin eso,
-- el botón Google responde 400 "provider is not enabled" y la app lo
-- muestra con un mensaje claro.
-- ============================================================================

-- ============================================================================
-- 1. FUNCIONES HELPER DE ROL (idénticas a la migración 001)
-- ============================================================================
CREATE OR REPLACE FUNCTION es_admin() RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  SELECT rol INTO v_rol FROM profiles WHERE id = auth.uid();
  RETURN v_rol = 'admin';
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION es_gestor_o_admin() RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  SELECT rol INTO v_rol FROM profiles WHERE id = auth.uid();
  RETURN v_rol IN ('admin', 'gestor');
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

-- ============================================================================
-- 2. PERMISO DE INSERCIÓN DE ACTIVOS PARA GESTORES (además de admins)
--    La app (formulario /mercado/nuevo) inserta con las columnas reales:
--    simbolo, nombre, categoria, proveedor.
-- ============================================================================
DROP POLICY IF EXISTS "assets_gestor_insert" ON assets;
CREATE POLICY "assets_gestor_insert" ON assets
  FOR INSERT TO authenticated
  WITH CHECK (es_gestor_o_admin());

-- ============================================================================
-- 3. PERFIL AUTOMÁTICO AL REGISTRARSE (email u OAuth)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nombre_completo, rol)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
      'Usuario'
    ),
    'cliente'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 4. BACKFILL: perfiles para usuarios existentes sin fila en profiles
-- ============================================================================
INSERT INTO public.profiles (id, email, nombre_completo, rol)
SELECT
  u.id,
  COALESCE(u.email, ''),
  COALESCE(
    u.raw_user_meta_data->>'full_name',
    u.raw_user_meta_data->>'name',
    NULLIF(split_part(COALESCE(u.email, ''), '@', 1), ''),
    'Usuario'
  ),
  'cliente'
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- VERIFICACIÓN (informativa, no modifica datos):
--   SELECT email, nombre_completo, rol FROM profiles ORDER BY creado_en;
--   SELECT policyname, cmd, roles FROM pg_policies WHERE tablename = 'assets';
-- Promoción de un usuario existente a gestor/admin (cuando aplique):
--   UPDATE profiles SET rol = 'gestor' WHERE email = 'tu-correo@ejemplo.com';
-- ============================================================================
