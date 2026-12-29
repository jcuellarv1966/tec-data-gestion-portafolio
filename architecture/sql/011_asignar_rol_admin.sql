-- ============================================================================
-- Migración 011 — Asignar rol ADMIN a un usuario por email
-- ============================================================================
-- Uso: ejecutar en el SQL Editor de Supabase Dashboard
-- Reemplazar el email si es necesario
-- ============================================================================

DO $$
DECLARE
    v_user_id UUID;
    v_email   TEXT := 'jcuellarv1966@gmail.com';
BEGIN
    -- 1. Obtener el id del usuario en Supabase Auth por email
    SELECT id INTO v_user_id
    FROM auth.users
    WHERE email = v_email
    LIMIT 1;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'No se encontró ningún usuario en auth.users con el email %', v_email;
    END IF;

    -- 2. Insertar o actualizar el perfil en profiles con rol admin
    INSERT INTO profiles (id, email, nombre_completo, rol, actualizado_en)
    VALUES (
        v_user_id,
        v_email,
        'Usuario Administrador',
        'admin',
        NOW()
    )
    ON CONFLICT (id) DO UPDATE
    SET rol = 'admin',
        email = EXCLUDED.email,
        nombre_completo = EXCLUDED.nombre_completo,
        actualizado_en = NOW();

    RAISE NOTICE 'Rol admin asignado correctamente al usuario % (id: %)', v_email, v_user_id;
END $$;

-- ============================================================================
-- Verificación opcional
-- ============================================================================
SELECT
    u.id,
    u.email,
    p.rol,
    p.nombre_completo
FROM auth.users u
JOIN profiles p ON p.id = u.id
WHERE u.email = 'jcuellarv1966@gmail.com';
