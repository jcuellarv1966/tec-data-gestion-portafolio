-- ============================================================================
-- Migración 003 — Trigger de Auditoría Automatizada y Aislamiento RLS (Sprint 3)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fuente: ADR-04 · SOP_autenticacion_roles
-- Fecha: 2026-12-21
-- ============================================================================

-- Asegurar extensión pgcrypto
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. FUNCIÓN DE AUDITORÍA AUTOMÁTICA (Trigger Function)
-- Registra actor, acción, tabla afectada, ID del registro y timestamp UTC
-- ============================================================================
CREATE OR REPLACE FUNCTION registrar_auditoria_cambios()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_actor UUID;
  v_accion TEXT;
  v_registro_id TEXT;
BEGIN
  -- Obtener el usuario actual de Supabase Auth
  v_actor := auth.uid();
  
  -- Determinar la acción realizada
  IF (TG_OP = 'INSERT') THEN
    v_accion := 'INSERT';
    v_registro_id := NEW.id::TEXT;
  ELSIF (TG_OP = 'UPDATE') THEN
    v_accion := 'UPDATE';
    v_registro_id := NEW.id::TEXT;
  ELSIF (TG_OP = 'DELETE') THEN
    v_accion := 'DELETE';
    v_registro_id := OLD.id::TEXT;
  END IF;

  -- Insertar en audit_log
  INSERT INTO public.audit_log (
    actor_id,
    accion,
    tabla_afectada,
    registro_id,
    datos_previos,
    datos_nuevos,
    created_at
  ) VALUES (
    v_actor,
    v_accion,
    TG_TABLE_NAME,
    v_registro_id,
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END,
    NOW()
  );

  IF (TG_OP = 'DELETE') THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. APLICAR TRIGGERS DE AUDITORÍA A LAS TABLAS CRÍTICAS
-- ============================================================================
DROP TRIGGER IF EXISTS trg_audit_portfolios ON portfolios;
CREATE TRIGGER trg_audit_portfolios
  AFTER INSERT OR UPDATE OR DELETE ON portfolios
  FOR EACH ROW EXECUTE FUNCTION registrar_auditoria_cambios();

DROP TRIGGER IF EXISTS trg_audit_transactions ON transactions;
CREATE TRIGGER trg_audit_transactions
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION registrar_auditoria_cambios();

DROP TRIGGER IF EXISTS trg_audit_clients ON clients;
CREATE TRIGGER trg_audit_clients
  AFTER INSERT OR UPDATE OR DELETE ON clients
  FOR EACH ROW EXECUTE FUNCTION registrar_auditoria_cambios();

DROP TRIGGER IF EXISTS trg_audit_alerts ON alerts;
CREATE TRIGGER trg_audit_alerts
  AFTER INSERT OR UPDATE OR DELETE ON alerts
  FOR EACH ROW EXECUTE FUNCTION registrar_auditoria_cambios();


-- ============================================================================
-- 3. VERIFICACIÓN DE AISLAMIENTO RLS (Script auxiliar pgTAP simulado)
-- ============================================================================
-- Nota: Las pruebas pgTAP reales se ejecutan en entorno Postgres con:
-- SELECT tests.plan(3);
-- SELECT tests.results_eq('SELECT count(*) FROM portfolios WHERE client_id = auth.uid()', ARRAY[...]);
-- ============================================================================
