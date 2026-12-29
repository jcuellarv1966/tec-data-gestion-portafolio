-- ============================================================================
-- Diagnóstico: Verificar rol de usuario en Supabase
-- Ejecutar en el SQL Editor de Supabase Dashboard
-- ============================================================================

-- 1. Verificar si el usuario existe en auth.users
SELECT
    u.id AS auth_user_id,
    u.email,
    u.raw_user_meta_data ->> 'full_name' AS nombre_meta,
    u.created_at
FROM auth.users u
WHERE u.email = 'jcuellarv1966@gmail.com';

-- 2. Verificar el perfil en profiles (incluye el rol)
SELECT
    p.id,
    p.email,
    p.nombre_completo,
    p.rol,
    p.creado_en,
    p.actualizado_en
FROM profiles p
WHERE p.email = 'jcuellarv1966@gmail.com';

-- 3. Verificar si hay un cliente vinculado
SELECT
    c.id AS client_id,
    c.profile_id,
    c.nombre,
    c.documento,
    c.correo,
    c.estado_kyc,
    c.estado_cuenta
FROM clients c
WHERE c.profile_id = (
    SELECT p.id FROM profiles p WHERE p.email = 'jcuellarv1966@gmail.com'
);

-- 4. Verificar carteras del cliente
SELECT
    po.id AS portfolio_id,
    po.account_id,
    po.nombre AS cartera_nombre,
    po.valor_actual
FROM portfolios po
JOIN accounts a ON a.id = po.account_id
JOIN clients c ON c.id = a.client_id
JOIN profiles p ON p.id = c.profile_id
WHERE p.email = 'jcuellarv1966@gmail.com';

-- ============================================================================
-- Si el perfil no tiene rol = 'admin', ejecutar:
-- ============================================================================
-- UPDATE profiles SET rol = 'admin', actualizado_en = NOW()
-- WHERE email = 'jcuellarv1966@gmail.com';
-- ============================================================================
