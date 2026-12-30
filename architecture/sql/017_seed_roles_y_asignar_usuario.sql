-- ============================================================================
-- Migración 017 · Seed de roles y asignación de rol a usuario (Sprint 9)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-29
-- Descripción: Corrige el login que deja al usuario como 'guest' (sin menú
--              lateral ni botón Salir) poblando el catálogo `roles` y
--              asignando un rol explícito en `user_roles`.
-- Dependencia: migración 013 (tablas roles, user_roles y funciones helper).
-- Ejecución: Supabase SQL Editor (requiere permisos de administrador del proyecto).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Seed idempotente del catálogo de roles
--    Sin estos 3 registros, user_roles no puede tener asignaciones (FK) y
--    obtener_rol_usuario() devuelve NULL incluso para usuarios logueados.
-- ----------------------------------------------------------------------------
INSERT INTO public.roles (nombre, descripcion, es_por_defecto) VALUES
    ('guest',  'Usuario no autenticado. Solo puede interactuar con las opciones del menú Header.', TRUE),
    ('client', 'Usuario registrado y logueado. Acceso a menú lateral y vistas propias (Dashboard, Mercado, Carteras, Alertas, Reportes).', FALSE),
    ('admin',  'Administrador con acceso total a todas las vistas, modales y operaciones CRUD de la aplicación.', FALSE)
ON CONFLICT (nombre) DO UPDATE
    SET descripcion    = EXCLUDED.descripcion,
        es_por_defecto = EXCLUDED.es_por_defecto;

-- ----------------------------------------------------------------------------
-- 2. Asignar rol 'client' al usuario que reportó el problema (idempotente)
--    Cambiar el correo si se desea asignar a otra cuenta.
--    Para otorgar 'admin' se requiere autorización de Nivel Rojo; sustituir
--    'client' por 'admin' en el bloque siguiente una vez aprobada.
-- ----------------------------------------------------------------------------
DO $$
DECLARE
    v_user_id UUID;
    v_role_id UUID;
BEGIN
    SELECT id INTO v_user_id FROM auth.users WHERE email = 'jcuellarrv1966@gmail.com' LIMIT 1;
    SELECT id INTO v_role_id FROM public.roles WHERE nombre = 'client' LIMIT 1;

    IF v_user_id IS NULL THEN
        RAISE NOTICE 'No existe en auth.users el usuario jcuellarrv1966@gmail.com';
    ELSIF v_role_id IS NULL THEN
        RAISE NOTICE 'No existe el rol client en public.roles';
    ELSE
        INSERT INTO public.user_roles (user_id, role_id)
        VALUES (v_user_id, v_role_id)
        ON CONFLICT (user_id, role_id) DO NOTHING;
        RAISE NOTICE 'Rol client asignado a %', v_user_id;
    END IF;
END $$;

-- Alternativa para asignar rol 'admin' (SOLO con autorización Nivel Rojo):
-- Nota: NO usar asignar_rol_usuario() desde el SQL Editor, porque esa función
-- exige auth.uid() = admin y en el SQL Editor auth.uid() es NULL.
-- Se reemplaza la asignación anterior (p. ej. client) para evitar que el
-- usuario tenga dos filas en user_roles con rol ambiguo.
-- DO $$
-- DECLARE
--     v_user_id UUID;
--     v_admin_id UUID;
-- BEGIN
--     SELECT id INTO v_user_id FROM auth.users WHERE email = 'jcuellarrv1966@gmail.com' LIMIT 1;
--     SELECT id INTO v_admin_id FROM public.roles WHERE nombre = 'admin' LIMIT 1;
--     IF v_user_id IS NULL OR v_admin_id IS NULL THEN
--         RAISE EXCEPTION 'No existe el usuario o el rol admin';
--     END IF;
--     DELETE FROM public.user_roles WHERE user_id = v_user_id;
--     INSERT INTO public.user_roles (user_id, role_id) VALUES (v_user_id, v_admin_id);
--     RAISE NOTICE 'Rol admin asignado a %', v_user_id;
-- END $$;

-- ----------------------------------------------------------------------------
-- 3. Endurecimiento de seguridad
--    asignar_rol_usuario() es SECURITY DEFINER: si PUBLIC/anon conserva
--    EXECUTE, cualquier visitante con la clave pública podría otorgarse
--    'admin'. Se revoca el acceso anónimo y se exige que el llamador sea admin.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.asignar_rol_usuario(
    p_user_id UUID,
    p_rol_nombre TEXT
) RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_role_id UUID;
    v_rol_actual TEXT;
BEGIN
    IF public.obtener_rol_usuario(auth.uid()) <> 'admin' THEN
        RAISE EXCEPTION 'Solo un administrador puede asignar roles';
    END IF;

    SELECT id INTO v_role_id FROM public.roles WHERE nombre = p_rol_nombre LIMIT 1;
    IF v_role_id IS NULL THEN
        RETURN 'Error: Rol "' || p_rol_nombre || '" no existe. Roles válidos: guest, client, admin.';
    END IF;

    SELECT public.obtener_rol_usuario(p_user_id) INTO v_rol_actual;
    IF v_rol_actual = p_rol_nombre THEN
        RETURN 'El usuario ya tiene el rol "' || p_rol_nombre || '".';
    END IF;

    INSERT INTO public.user_roles (user_id, role_id, asignado_por)
    VALUES (p_user_id, v_role_id, auth.uid())
    ON CONFLICT (user_id, role_id) DO NOTHING;

    RETURN 'Rol "' || p_rol_nombre || '" asignado correctamente al usuario ' || p_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.asignar_rol_usuario(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.asignar_rol_usuario(UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.obtener_rol_usuario(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obtener_rol_usuario(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. Verificación (resultado esperado: 3 roles y al menos 1 asignación)
-- ----------------------------------------------------------------------------
-- SELECT * FROM public.roles;
-- SELECT au.email, r.nombre AS rol
-- FROM auth.users au
-- LEFT JOIN public.user_roles ur ON ur.user_id = au.id
-- LEFT JOIN public.roles r ON r.id = ur.role_id
-- ORDER BY au.email;
-- SELECT public.obtener_rol_usuario((SELECT id FROM auth.users WHERE email = 'jcuellarrv1966@gmail.com' LIMIT 1));

-- ============================================================================
-- FIN DE MIGRACIÓN 017
-- ============================================================================
