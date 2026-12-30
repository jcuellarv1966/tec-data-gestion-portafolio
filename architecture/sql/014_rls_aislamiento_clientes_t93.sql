-- ============================================================================
-- Migración 014 · Políticas RLS con aislamiento entre clientes (Sprint 9 · T9.3)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-29
-- Descripción: Aplica políticas RLS a las tablas de negocio usando el nuevo
--              modelo de roles (guest/client/admin vía tabla user_roles).
--              - admin: acceso total a todas las tablas
--              - client: solo ve sus propios datos (filtrado por profile_id o cadena de relaciones)
--              - guest: sin acceso a tablas de negocio (solo lectura pública en assets/quotes)
-- Dependencia: requiere la migración 013 (tablas roles, user_roles, función obtener_rol_usuario)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. FUNCIONES HELPER para verificación de rol (sin recursión RLS)
--    Usan SECURITY DEFINER y consultan la función obtener_rol_usuario() de T9.1
-- ----------------------------------------------------------------------------

-- Retorna TRUE si el usuario autenticado tiene rol admin
CREATE OR REPLACE FUNCTION es_admin_rbac() RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  v_rol := obtener_rol_usuario(auth.uid());
  RETURN v_rol = 'admin';
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

-- Retorna TRUE si el usuario autenticado tiene rol client o admin
CREATE OR REPLACE FUNCTION es_client_o_admin_rbac() RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  v_rol := obtener_rol_usuario(auth.uid());
  RETURN v_rol IN ('client', 'admin');
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

-- Retorna TRUE si el usuario autenticado tiene rol client (no admin)
CREATE OR REPLACE FUNCTION es_client_rbac() RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_rol TEXT;
BEGIN
  v_rol := obtener_rol_usuario(auth.uid());
  RETURN v_rol = 'client';
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

-- Retorna el profile_id del usuario autenticado (o NULL si no tiene profile)
CREATE OR REPLACE FUNCTION profile_id_actual() RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_id UUID;
BEGIN
  SELECT id INTO v_id FROM profiles WHERE id = auth.uid() LIMIT 1;
  RETURN v_id;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. TABLA: profiles (perfil de usuario)
--    - admin: acceso total
--    - client: solo lectura de su propio perfil
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_admin_total_rbac" ON profiles;
DROP POLICY IF EXISTS "profiles_lectura_propia_rbac" ON profiles;

CREATE POLICY "profiles_admin_total_rbac" ON profiles
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "profiles_lectura_propia_rbac" ON profiles
  FOR SELECT USING (id = auth.uid());

-- ----------------------------------------------------------------------------
-- 3. TABLA: clients (alta de clientes, KYC)
--    - admin: acceso total
--    - client: solo lectura de su propio registro (vía profile_id)
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clients_admin_total_rbac" ON clients;
DROP POLICY IF EXISTS "clients_lectura_propia_rbac" ON clients;

CREATE POLICY "clients_admin_total_rbac" ON clients
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "clients_lectura_propia_rbac" ON clients
  FOR SELECT USING (profile_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 4. TABLA: accounts (cuentas de cartera por cliente)
--    - admin: acceso total
--    - client: solo lectura de sus propias cuentas (vía clients.profile_id)
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "accounts_admin_total_rbac" ON accounts;
DROP POLICY IF EXISTS "accounts_lectura_propia_rbac" ON accounts;

CREATE POLICY "accounts_admin_total_rbac" ON accounts
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "accounts_lectura_propia_rbac" ON accounts
  FOR SELECT USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 5. TABLA: portfolios (carteras con objetivo y benchmark)
--    - admin: acceso total
--    - client: solo lectura de sus propias carteras (vía cadena de relaciones)
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "portfolios_admin_total_rbac" ON portfolios;
DROP POLICY IF EXISTS "portfolios_lectura_propia_rbac" ON portfolios;

CREATE POLICY "portfolios_admin_total_rbac" ON portfolios
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "portfolios_lectura_propia_rbac" ON portfolios
  FOR SELECT USING (
    account_id IN (
      SELECT a.id FROM accounts a
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 6. TABLA: holdings (posiciones por cartera y activo)
--    - admin: acceso total
--    - client: solo lectura de sus propias posiciones
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "holdings_admin_total_rbac" ON holdings;
DROP POLICY IF EXISTS "holdings_lectura_propia_rbac" ON holdings;

CREATE POLICY "holdings_admin_total_rbac" ON holdings
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "holdings_lectura_propia_rbac" ON holdings
  FOR SELECT USING (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 7. TABLA: transactions (movimientos: compra, venta, dividendos, comisiones)
--    - admin: acceso total (SELECT, INSERT, UPDATE, DELETE)
--    - client: solo lectura e inserción de sus propias transacciones
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "transactions_admin_total_rbac" ON transactions;
DROP POLICY IF EXISTS "transactions_lectura_propia_rbac" ON transactions;
DROP POLICY IF EXISTS "transactions_insercion_propia_rbac" ON transactions;

CREATE POLICY "transactions_admin_total_rbac" ON transactions
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "transactions_lectura_propia_rbac" ON transactions
  FOR SELECT USING (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

CREATE POLICY "transactions_insercion_propia_rbac" ON transactions
  FOR INSERT WITH CHECK (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 8. TABLA: alerts (reglas de alerta por precio, variación o volatilidad)
--    - admin: acceso total
--    - client: acceso total (CRUD) sobre sus propias alertas (vía profile_id directo)
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "alerts_admin_total_rbac" ON alerts;
DROP POLICY IF EXISTS "alerts_crud_propia_rbac" ON alerts;

CREATE POLICY "alerts_admin_total_rbac" ON alerts
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "alerts_crud_propia_rbac" ON alerts
  FOR ALL USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 9. TABLA: alert_events (disparos de alertas)
--    - admin: acceso total
--    - client: solo lectura de sus propios eventos (vía alert_id → alerts.profile_id)
--    - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE alert_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "alert_events_admin_total_rbac" ON alert_events;
DROP POLICY IF EXISTS "alert_events_lectura_propia_rbac" ON alert_events;

CREATE POLICY "alert_events_admin_total_rbac" ON alert_events
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "alert_events_lectura_propia_rbac" ON alert_events
  FOR SELECT USING (
    alert_id IN (SELECT id FROM alerts WHERE profile_id = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 10. TABLA: reports (reportes PDF y CSV generados)
--     - admin: acceso total
--     - client: lectura e inserción de sus propios reportes
--     - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reports_admin_total_rbac" ON reports;
DROP POLICY IF EXISTS "reports_crud_propia_rbac" ON reports;

CREATE POLICY "reports_admin_total_rbac" ON reports
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "reports_crud_propia_rbac" ON reports
  FOR ALL USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 11. TABLA: notification_queue (notificaciones por correo y bandeja interna)
--     - admin: acceso total
--     - client: lectura e inserción de sus propias notificaciones
--     - guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notification_queue_admin_total_rbac" ON notification_queue;
DROP POLICY IF EXISTS "notification_queue_crud_propia_rbac" ON notification_queue;

CREATE POLICY "notification_queue_admin_total_rbac" ON notification_queue
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "notification_queue_crud_propia_rbac" ON notification_queue
  FOR ALL USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 12. TABLA: assets (catálogo de activos) — lectura pública
--     - admin: acceso total
--     - client y guest: solo lectura (lectura pública del catálogo)
-- ----------------------------------------------------------------------------
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assets_admin_total_rbac" ON assets;
DROP POLICY IF EXISTS "assets_lectura_publica_rbac" ON assets;

CREATE POLICY "assets_admin_total_rbac" ON assets
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "assets_lectura_publica_rbac" ON assets
  FOR SELECT USING (true);

-- ----------------------------------------------------------------------------
-- 13. TABLA: quotes (cotizaciones en vivo) — lectura pública
--     - admin: acceso total
--     - client y guest: solo lectura (lectura pública de cotizaciones)
-- ----------------------------------------------------------------------------
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "quotes_admin_total_rbac" ON quotes;
DROP POLICY IF EXISTS "quotes_lectura_publica_rbac" ON quotes;

CREATE POLICY "quotes_admin_total_rbac" ON quotes
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "quotes_lectura_publica_rbac" ON quotes
  FOR SELECT USING (true);

-- ----------------------------------------------------------------------------
-- 14. TABLA: integrations (estado de integraciones y secretos de proveedores)
--     - solo admin: acceso total
--     - client y guest: sin acceso
-- ----------------------------------------------------------------------------
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "integrations_admin_total_rbac" ON integrations;
DROP POLICY IF EXISTS "integrations_lectura_publica_rbac" ON integrations;

CREATE POLICY "integrations_admin_total_rbac" ON integrations
  FOR ALL USING (es_admin_rbac());

-- integrations no tiene política de lectura pública: solo admin puede ver

-- ----------------------------------------------------------------------------
-- 15. TABLA: audit_log (bitácora de auditoría)
--     - admin: acceso total
--     - client y guest: solo inserción (para triggers), sin lectura ni modificación
-- ----------------------------------------------------------------------------
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "audit_log_admin_total_rbac" ON audit_log;
DROP POLICY IF EXISTS "audit_log_insercion_servicio_rbac" ON audit_log;

CREATE POLICY "audit_log_admin_total_rbac" ON audit_log
  FOR ALL USING (es_admin_rbac());

CREATE POLICY "audit_log_insercion_servicio_rbac" ON audit_log
  FOR INSERT WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 16. ÍNDICES adicionales para consultas RLS (rendimiento)
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_clients_profile_id_rbac ON clients(profile_id);
CREATE INDEX IF NOT EXISTS idx_accounts_client_id_rbac ON accounts(client_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_account_id_rbac ON portfolios(account_id);
CREATE INDEX IF NOT EXISTS idx_holdings_portfolio_id_rbac ON holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_transactions_portfolio_id_rbac ON transactions(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_alerts_profile_id_rbac ON alerts(profile_id);
CREATE INDEX IF NOT EXISTS idx_reports_profile_id_rbac ON reports(profile_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_profile_id_rbac ON notification_queue(profile_id);

-- ----------------------------------------------------------------------------
-- 17. Verificación rápida (ejecutar en Supabase SQL Editor):
--     SELECT * FROM roles;
--     SELECT obtener_rol_usuario(auth.uid()) AS rol_activo;
--     SELECT count(*) FROM portfolios;  -- admin ve todo, client ve solo las suyas
-- ============================================================================
