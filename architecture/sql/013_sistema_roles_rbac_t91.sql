-- ============================================================================
-- Migración 013 · Sistema de Roles RBAC (Sprint 9 · Tarea T9.1)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-29
-- Descripción: Tablas roles y user_roles, políticas RLS, seed inicial,
--              y columnas de auditoría compatibles con audit_log existente (migración 003)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tabla roles (catálogo de roles del sistema RBAC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre          TEXT NOT NULL UNIQUE CHECK (nombre IN ('guest', 'client', 'admin')),
    descripcion     TEXT NOT NULL,
    es_por_defecto  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE roles IS 'Catálogo de roles del sistema RBAC (guest, client, admin)';
COMMENT ON COLUMN roles.es_por_defecto IS 'Indica si el rol se asigna automáticamente a usuarios sin rol explícito (solo guest = true)';

-- ----------------------------------------------------------------------------
-- 2. Tabla user_roles (asignación usuario → rol)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_roles (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role_id        UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    asignado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    asignado_por   UUID REFERENCES auth.users(id),
    UNIQUE (user_id, role_id)
);

COMMENT ON TABLE user_roles IS 'Asignación de roles a usuarios autenticados (Supabase Auth)';
COMMENT ON COLUMN user_roles.asignado_por IS 'Usuario administrador que asignó el rol (NULL si es asignación automática por defecto)';

-- ----------------------------------------------------------------------------
-- 3. Columnas adicionales en audit_log (si la tabla ya existe de la migración 003)
-- ----------------------------------------------------------------------------
-- La migración 003 creó audit_log con: actor_id, accion, tabla_afectada, registro_id,
-- datos_previos, datos_nuevos, created_at. Aquí agregamos rol e ip si faltan.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'audit_log') THEN
        -- Agregar columna 'rol' si no existe
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'rol') THEN
            ALTER TABLE public.audit_log ADD COLUMN rol TEXT;
        END IF;
        -- Agregar columna 'ip' si no existe
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'ip') THEN
            ALTER TABLE public.audit_log ADD COLUMN ip TEXT;
        END IF;
    ELSE
        -- Si no existe, crearla con la estructura completa
        CREATE TABLE public.audit_log (
            id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            actor       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
            rol         TEXT,
            accion      TEXT NOT NULL CHECK (accion IN ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'ASSIGN_ROLE', 'REVOKE_ROLE')),
            tabla       TEXT NOT NULL,
            registro_id UUID,
            fecha       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            ip          TEXT
        );
    END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 4. Índices para rendimiento de consultas RLS y auditoría
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);

-- Índices en audit_log solo si las columnas existen
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'actor') THEN
        CREATE INDEX IF NOT EXISTS idx_audit_log_actor ON public.audit_log(actor);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'actor_id') THEN
        CREATE INDEX IF NOT EXISTS idx_audit_log_actor_id ON public.audit_log(actor_id);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'fecha') THEN
        CREATE INDEX IF NOT EXISTS idx_audit_log_fecha ON public.audit_log(fecha);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'created_at') THEN
        CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON public.audit_log(created_at);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'tabla') THEN
        CREATE INDEX IF NOT EXISTS idx_audit_log_tabla_registro ON public.audit_log(tabla, registro_id);
    END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 5. Habilitar Row Level Security (RLS) en tablas nuevas
-- ----------------------------------------------------------------------------
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Habilitar RLS en audit_log si existe
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'audit_log') THEN
        ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 6. Políticas RLS — Tabla roles (lectura pública para todos los roles autenticados)
-- ----------------------------------------------------------------------------
-- Cualquier usuario autenticado puede leer el catálogo de roles
DROP POLICY IF EXISTS roles_select_authenticated ON roles;
CREATE POLICY roles_select_authenticated ON roles
    FOR SELECT
    TO authenticated
    USING (true);

-- Solo service_role (Edge Functions) puede insertar/actualizar/eliminar roles
DROP POLICY IF EXISTS roles_insert_service_role ON roles;
CREATE POLICY roles_insert_service_role ON roles
    FOR INSERT
    TO service_role
    WITH CHECK (true);

DROP POLICY IF EXISTS roles_update_service_role ON roles;
CREATE POLICY roles_update_service_role ON roles
    FOR UPDATE
    TO service_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS roles_delete_service_role ON roles;
CREATE POLICY roles_delete_service_role ON roles
    FOR DELETE
    TO service_role
    USING (true);

-- ----------------------------------------------------------------------------
-- 7. Políticas RLS — Tabla user_roles
-- ----------------------------------------------------------------------------
-- Un usuario puede leer sus propias asignaciones de rol
DROP POLICY IF EXISTS user_roles_select_own ON user_roles;
CREATE POLICY user_roles_select_own ON user_roles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Un usuario puede leer el rol de otros usuarios (necesario para UI de admin)
DROP POLICY IF EXISTS user_roles_select_all_auth ON user_roles;
CREATE POLICY user_roles_select_all_auth ON user_roles
    FOR SELECT
    TO authenticated
    USING (true);

-- Solo service_role puede asignar/revocar roles
DROP POLICY IF EXISTS user_roles_insert_service_role ON user_roles;
CREATE POLICY user_roles_insert_service_role ON user_roles
    FOR INSERT
    TO service_role
    WITH CHECK (true);

DROP POLICY IF EXISTS user_roles_update_service_role ON user_roles;
CREATE POLICY user_roles_update_service_role ON user_roles
    FOR UPDATE
    TO service_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS user_roles_delete_service_role ON user_roles;
CREATE POLICY user_roles_delete_service_role ON user_roles
    FOR DELETE
    TO service_role
    USING (true);

-- ----------------------------------------------------------------------------
-- 8. Políticas RLS — Tabla audit_log (compatibles con estructura existente)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'audit_log') THEN
        -- Lectura autenticada
        DROP POLICY IF EXISTS audit_log_select_auth ON public.audit_log;
        CREATE POLICY audit_log_select_auth ON public.audit_log
            FOR SELECT
            TO authenticated
            USING (true);

        -- Escritura solo vía service_role (trigger o Edge Function)
        DROP POLICY IF EXISTS audit_log_insert_service_role ON public.audit_log;
        CREATE POLICY audit_log_insert_service_role ON public.audit_log
            FOR INSERT
            TO service_role
            WITH CHECK (true);

        -- Inmutabilidad: nadie puede actualizar ni eliminar registros de auditoría
        DROP POLICY IF EXISTS audit_log_no_update ON public.audit_log;
        CREATE POLICY audit_log_no_update ON public.audit_log
            FOR UPDATE
            TO authenticated
            USING (false);

        DROP POLICY IF EXISTS audit_log_no_delete ON public.audit_log;
        CREATE POLICY audit_log_no_delete ON public.audit_log
            FOR DELETE
            TO authenticated
            USING (false);
    END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 9. Seed inicial — Roles por defecto
-- ----------------------------------------------------------------------------
INSERT INTO roles (nombre, descripcion, es_por_defecto) VALUES
    ('guest',  'Usuario no autenticado. Solo puede interactuar con las opciones del menú Header.', TRUE),
    ('client', 'Usuario registrado y logueado. Acceso a menú lateral y vistas propias (Dashboard, Mercado, Carteras, Alertas, Reportes).', FALSE),
    ('admin',  'Administrador con acceso total a todas las vistas, modales y operaciones CRUD de la aplicación.', FALSE)
ON CONFLICT (nombre) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 10. Función helper para obtener el rol activo de un usuario
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION obtener_rol_usuario(p_user_id UUID)
RETURNS TEXT LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_rol TEXT;
BEGIN
    SELECT r.nombre INTO v_rol
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
    ORDER BY r.es_por_defecto DESC, r.nombre
    LIMIT 1;

    IF v_rol IS NULL THEN
        SELECT nombre INTO v_rol FROM roles WHERE es_por_defecto = TRUE LIMIT 1;
    END IF;

    RETURN v_rol;
END;
$$;

COMMENT ON FUNCTION obtener_rol_usuario(UUID) IS 'Devuelve el rol activo de un usuario. Si no tiene rol asignado, retorna el rol por defecto (guest).';

-- ----------------------------------------------------------------------------
-- 11. Verificación rápida (ejecutar en Supabase SQL Editor):
--     SELECT * FROM roles;
--     SELECT * FROM user_roles;
--     SELECT obtener_rol_usuario(auth.uid()) AS rol_activo;
-- ============================================================================
