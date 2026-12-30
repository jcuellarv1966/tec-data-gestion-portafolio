-- ============================================================================
-- Migración 016 · Asignación de rol de usuario (Sprint 9 · Tarea complementaria)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-29
-- Descripción: Asigna un rol (guest, client o admin) a un usuario existente
--              en Supabase Auth, insertando un registro en user_roles.
--              Idempotente: si el usuario ya tiene ese rol, no duplica.
-- Dependencia: requiere la migración 013 (tablas roles y user_roles).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PASO 1: Verificar que el usuario existe en auth.users
-- ----------------------------------------------------------------------------
-- Reemplaza 'UUID_DEL_USUARIO' por el ID real del usuario en auth.users
-- Puedes obtenerlo desde Supabase Auth > Users o con:
--   SELECT id, email FROM auth.users WHERE email = 'usuario@ejemplo.com';
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- PASO 2: Asignar rol (reemplaza 'client' por 'admin' si es necesario)
-- ----------------------------------------------------------------------------
-- Ejemplos de uso:
--   -- Asignar rol client:
--   SELECT asignar_rol_usuario('UUID_DEL_USUARIO', 'client');
--
--   -- Asignar rol admin:
--   SELECT asignar_rol_usuario('UUID_DEL_USUARIO', 'admin');
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- FUNCIÓN HELPER: asignar_rol_usuario
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION asignar_rol_usuario(
    p_user_id UUID,
    p_rol_nombre TEXT
) RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_role_id UUID;
    v_rol_actual TEXT;
BEGIN
    -- Validar que el rol exista
    SELECT id INTO v_role_id FROM roles WHERE nombre = p_rol_nombre LIMIT 1;

    IF v_role_id IS NULL THEN
        RETURN 'Error: Rol "' || p_rol_nombre || '" no existe. Roles válidos: guest, client, admin.';
    END IF;

    -- Verificar rol actual del usuario
    SELECT obtener_rol_usuario(p_user_id) INTO v_rol_actual;

    IF v_rol_actual = p_rol_nombre THEN
        RETURN 'El usuario ya tiene el rol "' || p_rol_nombre || '".';
    END IF;

    -- Insertar asignación (ON CONFLICT para idempotencia)
    INSERT INTO user_roles (user_id, role_id, asignado_por)
    VALUES (p_user_id, v_role_id, auth.uid())
    ON CONFLICT (user_id, role_id) DO NOTHING;

    RETURN 'Rol "' || p_rol_nombre || '" asignado correctamente al usuario ' || p_user_id;
END;
$$;

COMMENT ON FUNCTION asignar_rol_usuario(UUID, TEXT) IS 'Asigna un rol a un usuario. Idempotente. Solo debe ser ejecutado por administradores.';

-- ----------------------------------------------------------------------------
-- EJEMPLOS DE EJECUCIÓN (descomentar y editar antes de ejecutar)
-- ----------------------------------------------------------------------------

-- Ejemplo 1: Asignar rol 'client' a un usuario específico
-- SELECT asignar_rol_usuario('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'client');

-- Ejemplo 2: Asignar rol 'admin' a un usuario específico
-- SELECT asignar_rol_usuario('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin');

-- ----------------------------------------------------------------------------
-- CONSULTAS DE VERIFICACIÓN
-- ----------------------------------------------------------------------------
-- Ver rol de un usuario específico:
-- SELECT obtener_rol_usuario('UUID_DEL_USUARIO') AS rol_activo;

-- Listar todos los usuarios con sus roles:
-- SELECT au.id, au.email, r.nombre AS rol
-- FROM auth.users au
-- LEFT JOIN user_roles ur ON ur.user_id = au.id
-- LEFT JOIN roles r ON r.id = ur.role_id
-- ORDER BY au.email;

-- Verificar cuántos usuarios tienen cada rol:
-- SELECT r.nombre AS rol, count(ur.user_id) AS cantidad_usuarios
-- FROM roles r
-- LEFT JOIN user_roles ur ON ur.role_id = r.id
-- GROUP BY r.nombre
-- ORDER BY r.nombre;

-- ============================================================================
-- FIN DE MIGRACIÓN 016
-- ============================================================================
