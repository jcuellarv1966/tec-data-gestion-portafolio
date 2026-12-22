-- ============================================================================
-- Migración 004 — Gestión de Roles, Permisos y RBAC (Sprint 3, T3.4)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fuente: ADR-04 · SOP_autenticacion_roles
-- Fecha: 2026-12-21
-- ============================================================================

-- Asegurar columna rol en profiles si no existe
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'rol'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN rol TEXT NOT NULL DEFAULT 'cliente';
  END IF;
END $$;

-- Restricción de valores permitidos para roles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS check_rol_valido;
ALTER TABLE public.profiles ADD CONSTRAINT check_rol_valido 
  CHECK (rol IN ('admin', 'gestor', 'analista', 'cliente'));

-- ============================================================================
-- HELPER FUNCTIONS PARA CONTROL DE ACCESO BASADO EN ROLES (RBAC)
-- ============================================================================

-- Verificar si el usuario actual es Analista o superior
CREATE OR REPLACE FUNCTION es_analista_o_superior() 
RETURNS BOOLEAN
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  SELECT rol INTO v_rol FROM public.profiles WHERE id = auth.uid();
  RETURN v_rol IN ('admin', 'gestor', 'analista');
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

-- Verificar si el usuario actual tiene rol específico
CREATE OR REPLACE FUNCTION tiene_rol(p_rol TEXT) 
RETURNS BOOLEAN
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  SELECT rol INTO v_rol FROM public.profiles WHERE id = auth.uid();
  RETURN v_rol = p_rol;
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

-- ============================================================================
-- POLÍTICAS RLS REFORZADAS CON RBAC PARA TABLAS CRÍTICAS
-- ============================================================================

-- Portfolios: Admin/Gestor ven todo; Cliente ve solo sus portafolios
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS portfolios_policy_select ON portfolios;
CREATE POLICY portfolios_policy_select ON portfolios
  FOR SELECT
  USING (
    es_gestor_o_admin() OR client_id = auth.uid()
  );

DROP POLICY IF EXISTS portfolios_policy_modify ON portfolios;
CREATE POLICY portfolios_policy_modify ON portfolios
  FOR ALL
  USING (es_gestor_o_admin())
  WITH CHECK (es_gestor_o_admin());

-- Transactions: Admin/Gestor control total; Cliente ve sus transacciones
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS transactions_policy_select ON transactions;
CREATE POLICY transactions_policy_select ON transactions
  FOR SELECT
  USING (
    es_gestor_o_admin() OR portfolio_id IN (
      SELECT id FROM portfolios WHERE client_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS transactions_policy_modify ON transactions;
CREATE POLICY transactions_policy_modify ON transactions
  FOR ALL
  USING (es_gestor_o_admin())
  WITH CHECK (es_gestor_o_admin());
