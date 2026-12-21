-- ============================================================================
-- Migración 001 (corregida e idempotente) — Esquema núcleo Tec Data (14 tablas)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fuente: ADR-03 · Modelo de datos y políticas RLS
-- Fecha: 2026-12-21
-- Corrección: evita recursión infinita en políticas RLS de profiles
-- Idempotente: se puede ejecutar sobre tablas existentes
-- ============================================================================

-- Extensiones requeridas
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- FUNCIONES HELPER: verificar roles sin recursión RLS
-- Usan SECURITY DEFINER para evitar recursión en políticas de profiles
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
-- TABLA 1: profiles (extiende Supabase Auth)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id              UUID        REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email           TEXT        NOT NULL,
  nombre_completo TEXT        NOT NULL,
  rol             TEXT        NOT NULL DEFAULT 'cliente' CHECK (rol IN ('admin','gestor','analista','cliente')),
  telefono        TEXT,
  avatar_url      TEXT,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Políticas de profiles (sin recursión):
DROP POLICY IF EXISTS "profiles_lectura_propia" ON profiles;
DROP POLICY IF EXISTS "profiles_escritura_propia" ON profiles;
DROP POLICY IF EXISTS "profiles_admin_total" ON profiles;

CREATE POLICY "profiles_lectura_propia" ON profiles
  FOR SELECT USING (id = auth.uid());
CREATE POLICY "profiles_escritura_propia" ON profiles
  FOR UPDATE USING (id = auth.uid());
CREATE POLICY "profiles_admin_total" ON profiles
  FOR ALL USING (es_admin());

-- ============================================================================
-- TABLA 2: clients (alta de clientes, KYC, perfil de riesgo)
-- ============================================================================
CREATE TABLE IF NOT EXISTS clients (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id      UUID        REFERENCES profiles(id) ON DELETE CASCADE,
  nombre          TEXT        NOT NULL,
  documento       TEXT        NOT NULL UNIQUE,
  correo          TEXT        NOT NULL,
  telefono        TEXT,
  perfil_riesgo   TEXT        NOT NULL CHECK (perfil_riesgo IN ('conservador','moderado','agresivo')),
  estado_kyc      TEXT        NOT NULL DEFAULT 'pendiente' CHECK (estado_kyc IN ('pendiente','verificado','rechazado')),
  estado_cuenta   TEXT        NOT NULL DEFAULT 'activo' CHECK (estado_cuenta IN ('activo','bloqueado')),
  fecha_contacto  DATE,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clients_admin_total" ON clients;
DROP POLICY IF EXISTS "clients_lectura_gestor" ON clients;
DROP POLICY IF EXISTS "clients_lectura_propia" ON clients;

CREATE POLICY "clients_admin_total" ON clients
  FOR ALL USING (es_admin());
CREATE POLICY "clients_lectura_gestor" ON clients
  FOR SELECT USING (es_gestor_o_admin());
CREATE POLICY "clients_lectura_propia" ON clients
  FOR SELECT USING (profile_id = auth.uid());

-- ============================================================================
-- TABLA 3: accounts (cuentas de cartera por cliente)
-- ============================================================================
CREATE TABLE IF NOT EXISTS accounts (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_id       UUID        NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  nombre          TEXT        NOT NULL,
  moneda          TEXT        NOT NULL DEFAULT 'USD',
  saldo_actual    BIGINT      NOT NULL DEFAULT 0 CHECK (saldo_actual >= 0),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "accounts_admin_total" ON accounts;
DROP POLICY IF EXISTS "accounts_lectura_gestor" ON accounts;
DROP POLICY IF EXISTS "accounts_lectura_propia" ON accounts;

CREATE POLICY "accounts_admin_total" ON accounts
  FOR ALL USING (es_admin());
CREATE POLICY "accounts_lectura_gestor" ON accounts
  FOR SELECT USING (es_gestor_o_admin());
CREATE POLICY "accounts_lectura_propia" ON accounts
  FOR SELECT USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

-- ============================================================================
-- TABLA 4: assets (catálogo de 14 activos)
-- ============================================================================
CREATE TABLE IF NOT EXISTS assets (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  simbolo         TEXT        NOT NULL UNIQUE,
  nombre          TEXT        NOT NULL,
  categoria       TEXT        NOT NULL CHECK (categoria IN ('materia_prima','cripto','indice','accion')),
  proveedor       TEXT        NOT NULL,
  estado          TEXT        NOT NULL DEFAULT 'live' CHECK (estado IN ('live','suspendido')),
  precio_actual   BIGINT,
  cambio_pct      NUMERIC(6,2),
  up              BOOLEAN     NOT NULL DEFAULT true,
  rango_min       BIGINT,
  rango_max       BIGINT,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assets_admin_total" ON assets;
DROP POLICY IF EXISTS "assets_lectura_publica" ON assets;

CREATE POLICY "assets_admin_total" ON assets
  FOR ALL USING (es_admin());
CREATE POLICY "assets_lectura_publica" ON assets
  FOR SELECT USING (true);

-- ============================================================================
-- TABLA 5: quotes (cotizaciones en vivo con caché y fallback)
-- ============================================================================
CREATE TABLE IF NOT EXISTS quotes (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  asset_id        UUID        NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  precio          BIGINT      NOT NULL,
  cambio_pct      NUMERIC(6,2),
  timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_simulated    BOOLEAN     NOT NULL DEFAULT false,
  proveedor       TEXT        NOT NULL,
  UNIQUE (asset_id, timestamp)
);

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "quotes_admin_total" ON quotes;
DROP POLICY IF EXISTS "quotes_lectura_publica" ON quotes;

CREATE POLICY "quotes_admin_total" ON quotes
  FOR ALL USING (es_admin());
CREATE POLICY "quotes_lectura_publica" ON quotes
  FOR SELECT USING (true);

-- ============================================================================
-- TABLA 6: portfolios (carteras con objetivo y benchmark)
-- ============================================================================
CREATE TABLE IF NOT EXISTS portfolios (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  account_id      UUID        NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  nombre          TEXT        NOT NULL,
  valor_actual    BIGINT      NOT NULL DEFAULT 0 CHECK (valor_actual >= 0),
  rentabilidad    NUMERIC(6,2) NOT NULL DEFAULT 0,
  objetivo        BIGINT,
  objetivo_pct    INTEGER     CHECK (objetivo_pct >= 0 AND objetivo_pct <= 100),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "portfolios_admin_total" ON portfolios;
DROP POLICY IF EXISTS "portfolios_lectura_gestor" ON portfolios;
DROP POLICY IF EXISTS "portfolios_lectura_propia" ON portfolios;

CREATE POLICY "portfolios_admin_total" ON portfolios
  FOR ALL USING (es_admin());
CREATE POLICY "portfolios_lectura_gestor" ON portfolios
  FOR SELECT USING (es_gestor_o_admin());
CREATE POLICY "portfolios_lectura_propia" ON portfolios
  FOR SELECT USING (
    account_id IN (SELECT id FROM accounts WHERE client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid()))
  );

-- ============================================================================
-- TABLA 7: holdings (posiciones por cartera y activo)
-- ============================================================================
CREATE TABLE IF NOT EXISTS holdings (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_id    UUID        NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  asset_id        UUID        NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  cantidad        NUMERIC(18,8) NOT NULL CHECK (cantidad > 0),
  precio_medio    BIGINT      NOT NULL,
  precio_ultimo   BIGINT,
  valor           BIGINT      NOT NULL DEFAULT 0,
  pnl             BIGINT      NOT NULL DEFAULT 0,
  up              BOOLEAN     NOT NULL DEFAULT true,
  UNIQUE (portfolio_id, asset_id)
);

ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "holdings_admin_total" ON holdings;
DROP POLICY IF EXISTS "holdings_lectura_propia" ON holdings;

CREATE POLICY "holdings_admin_total" ON holdings
  FOR ALL USING (es_admin());
CREATE POLICY "holdings_lectura_propia" ON holdings
  FOR SELECT USING (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- ============================================================================
-- TABLA 8: transactions (movimientos: compra, venta, dividendos, comisiones)
-- ============================================================================
CREATE TABLE IF NOT EXISTS transactions (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_id    UUID        NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  asset_id        UUID        NOT NULL REFERENCES assets(id),
  tipo            TEXT        NOT NULL CHECK (tipo IN ('compra','venta','dividendo','comision')),
  cantidad        NUMERIC(18,8) NOT NULL CHECK (cantidad > 0),
  precio          BIGINT      NOT NULL,
  valor           BIGINT      NOT NULL,
  estado          TEXT        NOT NULL DEFAULT 'completado' CHECK (estado IN ('completado','pendiente','fallido')),
  fecha           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "transactions_admin_total" ON transactions;
DROP POLICY IF EXISTS "transactions_lectura_propia" ON transactions;
DROP POLICY IF EXISTS "transactions_insercion_propia" ON transactions;

CREATE POLICY "transactions_admin_total" ON transactions
  FOR ALL USING (es_admin());
CREATE POLICY "transactions_lectura_propia" ON transactions
  FOR SELECT USING (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );
CREATE POLICY "transactions_insercion_propia" ON transactions
  FOR INSERT WITH CHECK (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- ============================================================================
-- TABLA 9: alerts (reglas de alerta por precio, variación o volatilidad)
-- ============================================================================
CREATE TABLE IF NOT EXISTS alerts (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id      UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  simbolo         TEXT        NOT NULL,
  condicion       TEXT        NOT NULL CHECK (condicion IN ('precio >','precio <','variacion_24h >','volatilidad >')),
  umbral          NUMERIC(12,4) NOT NULL,
  estado          TEXT        NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa','disparada','desactivada')),
  notificacion    TEXT        NOT NULL DEFAULT 'in-app' CHECK (notificacion IN ('correo','in-app','correo+in-app')),
  disparo_en      TIMESTAMPTZ,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "alerts_admin_total" ON alerts;
DROP POLICY IF EXISTS "alerts_total_propia" ON alerts;

CREATE POLICY "alerts_admin_total" ON alerts
  FOR ALL USING (es_admin());
CREATE POLICY "alerts_total_propia" ON alerts
  FOR ALL USING (profile_id = auth.uid());

-- ============================================================================
-- TABLA 10: alert_events (disparos de alertas)
-- ============================================================================
CREATE TABLE IF NOT EXISTS alert_events (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  alert_id        UUID        NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  simbolo         TEXT        NOT NULL,
  precio_disparo  BIGINT,
  disparado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notificado      BOOLEAN     NOT NULL DEFAULT false
);

ALTER TABLE alert_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "alert_events_admin_total" ON alert_events;
DROP POLICY IF EXISTS "alert_events_lectura_propia" ON alert_events;

CREATE POLICY "alert_events_admin_total" ON alert_events
  FOR ALL USING (es_admin());
CREATE POLICY "alert_events_lectura_propia" ON alert_events
  FOR SELECT USING (
    alert_id IN (SELECT id FROM alerts WHERE profile_id = auth.uid())
  );

-- ============================================================================
-- TABLA 11: reports (reportes PDF y CSV generados)
-- ============================================================================
CREATE TABLE IF NOT EXISTS reports (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id      UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  nombre          TEXT        NOT NULL,
  formato         TEXT        NOT NULL CHECK (formato IN ('pdf','csv')),
  tamaño_kb       INTEGER     NOT NULL DEFAULT 0 CHECK (tamaño_kb >= 0),
  fecha           DATE        NOT NULL DEFAULT CURRENT_DATE,
  estado          TEXT        NOT NULL DEFAULT 'listo' CHECK (estado IN ('listo','error','pendiente')),
  url_archivo     TEXT,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reports_admin_total" ON reports;
DROP POLICY IF EXISTS "reports_lectura_propia" ON reports;
DROP POLICY IF EXISTS "reports_insercion_propia" ON reports;

CREATE POLICY "reports_admin_total" ON reports
  FOR ALL USING (es_admin());
CREATE POLICY "reports_lectura_propia" ON reports
  FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "reports_insercion_propia" ON reports
  FOR INSERT WITH CHECK (profile_id = auth.uid());

-- ============================================================================
-- TABLA 12: integrations (estado de integraciones y secretos de proveedores)
-- ============================================================================
CREATE TABLE IF NOT EXISTS integrations (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  nombre          TEXT        NOT NULL UNIQUE,
  tipo            TEXT        NOT NULL CHECK (tipo IN ('backend_auth','datos_mercado','datos_cripto','datos_fundamentales','redes_sociales')),
  estado          TEXT        NOT NULL DEFAULT 'configurada' CHECK (estado IN ('conectada','sin_credenciales','configurada','error')),
  ultima_sinc     TIMESTAMPTZ,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "integrations_admin_total" ON integrations;
DROP POLICY IF EXISTS "integrations_lectura_publica" ON integrations;

CREATE POLICY "integrations_admin_total" ON integrations
  FOR ALL USING (es_admin());
CREATE POLICY "integrations_lectura_publica" ON integrations
  FOR SELECT USING (true);

-- ============================================================================
-- TABLA 13: audit_log (bitácora de auditoría)
-- ============================================================================
CREATE TABLE IF NOT EXISTS audit_log (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  hora            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor           TEXT        NOT NULL,
  accion          TEXT        NOT NULL,
  tabla           TEXT        NOT NULL,
  registro_id     UUID,
  detalles        JSONB       DEFAULT '{}'
);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "audit_log_admin_total" ON audit_log;
DROP POLICY IF EXISTS "audit_log_insercion_publica" ON audit_log;

CREATE POLICY "audit_log_admin_total" ON audit_log
  FOR ALL USING (es_admin());
CREATE POLICY "audit_log_insercion_publica" ON audit_log
  FOR INSERT WITH CHECK (true);

-- ============================================================================
-- TABLA 14: notification_queue (notificaciones por correo y bandeja interna)
-- ============================================================================
CREATE TABLE IF NOT EXISTS notification_queue (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id      UUID        REFERENCES profiles(id) ON DELETE CASCADE,
  tipo            TEXT        NOT NULL CHECK (tipo IN ('correo','in-app')),
  destinatario    TEXT        NOT NULL,
  asunto          TEXT        NOT NULL,
  contenido       TEXT        NOT NULL,
  estado          TEXT        NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','enviado','fallido')),
  enviado_en      TIMESTAMPTZ,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notification_queue_admin_total" ON notification_queue;
DROP POLICY IF EXISTS "notification_queue_lectura_propia" ON notification_queue;
DROP POLICY IF EXISTS "notification_queue_insercion_propia" ON notification_queue;

CREATE POLICY "notification_queue_admin_total" ON notification_queue
  FOR ALL USING (es_admin());
CREATE POLICY "notification_queue_lectura_propia" ON notification_queue
  FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "notification_queue_insercion_propia" ON notification_queue
  FOR INSERT WITH CHECK (profile_id = auth.uid());

-- ============================================================================
-- ÍNDICES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_quotes_asset_timestamp ON quotes(asset_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_holdings_portfolio ON holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_holdings_asset ON holdings(asset_id);
CREATE INDEX IF NOT EXISTS idx_transactions_portfolio ON transactions(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_transactions_asset ON transactions(asset_id);
CREATE INDEX IF NOT EXISTS idx_transactions_fecha ON transactions(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_profile ON alerts(profile_id);
CREATE INDEX IF NOT EXISTS idx_alert_events_alert ON alert_events(alert_id);
CREATE INDEX IF NOT EXISTS idx_reports_profile ON reports(profile_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_hora ON audit_log(hora DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor ON audit_log(actor);
CREATE INDEX IF NOT EXISTS idx_notification_queue_estado ON notification_queue(estado);
CREATE INDEX IF NOT EXISTS idx_clients_documento ON clients(documento);
CREATE INDEX IF NOT EXISTS idx_clients_profile ON clients(profile_id);
CREATE INDEX IF NOT EXISTS idx_accounts_client ON accounts(client_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_account ON portfolios(account_id);

-- ============================================================================
-- COMENTARIOS
-- ============================================================================
COMMENT ON TABLE profiles IS 'Perfiles de usuario (extiende Supabase Auth).';
COMMENT ON TABLE clients IS 'Alta de clientes, KYC documental y perfil de riesgo.';
COMMENT ON TABLE accounts IS 'Cuentas de cartera por cliente.';
COMMENT ON TABLE assets IS 'Catálogo de 14 activos (materias primas, cripto, índices, acciones).';
COMMENT ON TABLE quotes IS 'Cotizaciones en vivo con caché y fallback.';
COMMENT ON TABLE portfolios IS 'Carteras con objetivo y benchmark.';
COMMENT ON TABLE holdings IS 'Posiciones por cartera y activo.';
COMMENT ON TABLE transactions IS 'Movimientos (compra, venta, dividendos, comisiones).';
COMMENT ON TABLE alerts IS 'Reglas de alerta por precio, variación o volatilidad.';
COMMENT ON TABLE alert_events IS 'Disparos de alertas.';
COMMENT ON TABLE reports IS 'Reportes PDF y CSV generados.';
COMMENT ON TABLE integrations IS 'Estado de integraciones y secretos de proveedores.';
COMMENT ON TABLE audit_log IS 'Bitácora de auditoría (actor, acción, tabla, registro, fecha).';
COMMENT ON TABLE notification_queue IS 'Notificaciones por correo y bandeja interna.';

-- ============================================================================
-- FIN DE MIGRACIÓN 001 (CORREGIDA E IDEMPOTENTE)
-- ============================================================================
