-- ============================================================================
-- Migración 015 · Limpieza de políticas RLS antiguas (Sprint 9 · T9.3 complemento)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-29
-- Descripción: Elimina todas las políticas RLS del modelo antiguo
--              (profiles.rol, es_admin(), es_gestor_o_admin()) que se
--              solapan con las nuevas políticas RBAC (_rbac) de la migración 014.
--              Esto evita que políticas permisivas antiguas otorguen acceso
--              indebido mediante combinación OR de políticas.
-- Dependencia: requiere la migración 014 aplicada previamente.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Lista de tablas y sus políticas antiguas a eliminar
-- (todas las políticas que NO terminan en _rbac)
-- ----------------------------------------------------------------------------

DO $$
DECLARE
    v_tabla TEXT;
    v_politica TEXT;
BEGIN
    -- Tablas de negocio con políticas antiguas
    FOR v_tabla IN
        SELECT unnest(ARRAY[
            'profiles', 'clients', 'accounts', 'portfolios', 'holdings',
            'transactions', 'alerts', 'alert_events', 'reports',
            'notification_queue', 'assets', 'quotes', 'integrations', 'audit_log'
        ])
    LOOP
        -- Eliminar políticas antiguas (que no terminan en _rbac)
        FOR v_politica IN
            SELECT policyname
            FROM pg_policies
            WHERE schemaname = 'public'
              AND tablename = v_tabla
              AND policyname NOT LIKE '%_rbac'
        LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', v_politica, 'public', v_tabla);
            RAISE NOTICE 'Eliminada política antigua: %.% en tabla %', v_politica, 'public', v_tabla;
        END LOOP;
    END LOOP;

    RAISE NOTICE 'Limpieza completada. Solo quedan políticas RBAC (_rbac).';
END $$;

-- ----------------------------------------------------------------------------
-- Verificación: listar políticas restantes por tabla
-- ----------------------------------------------------------------------------
SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles', 'clients', 'accounts', 'portfolios', 'holdings',
    'transactions', 'alerts', 'alert_events', 'reports',
    'notification_queue', 'assets', 'quotes', 'integrations', 'audit_log'
  )
ORDER BY tablename, policyname;

-- ============================================================================
-- FIN DE MIGRACIÓN 015
-- ============================================================================
