-- ============================================================================
-- Migración 001 — Esquema núcleo Tec Data (14 tablas)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fuente: ADR-03 · Modelo de datos y políticas RLS
-- Fecha: 2026-12-21
-- ============================================================================

-- Extensiones requeridas
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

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

-- ============================================================================
-- TABLA 3: accounts (cuentas de cartera por cliente)
-- ============================================================================
CREATE TABLE IF NOT EXISTS accounts (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_id       UUID        NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  nombre          TEXT        NOT NULL,
  moneda          TEXT        NOT NULL DEFAULT 'USD',
  saldo_actual    BIGINT      NOT NULL DEFAULT 0 CHECK (saldo_actual >= 0), -- en centavos
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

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
  precio_actual   BIGINT, -- en centavos, NULL si no hay cotización
  cambio_pct      NUMERIC(6,2),
  up              BOOLEAN     NOT NULL DEFAULT true,
  rango_min       BIGINT, -- en centavos
  rango_max       BIGINT, -- en centavos
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- TABLA 5: quotes (cotizaciones en vivo con caché y fallback)
-- ============================================================================
CREATE TABLE IF NOT EXISTS quotes (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  asset_id        UUID        NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  precio          BIGINT      NOT NULL, -- en centavos
  cambio_pct      NUMERIC(6,2),
  timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_simulated    BOOLEAN     NOT NULL DEFAULT false,
  proveedor       TEXT        NOT NULL,
  UNIQUE (asset_id, timestamp)
);

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- TABLA 6: portfolios (carteras con objetivo y benchmark)
-- ============================================================================
CREATE TABLE IF NOT EXISTS portfolios (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  account_id      UUID        NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  nombre          TEXT        NOT NULL,
  valor_actual    BIGINT      NOT NULL DEFAULT 0 CHECK (valor_actual >= 0), -- en centavos
  rentabilidad    NUMERIC(6,2) NOT NULL DEFAULT 0,
  objetivo        BIGINT, -- en centavos
  objetivo_pct    INTEGER     CHECK (objetivo_pct >= 0 AND objetivo_pct <= 100),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- TABLA 7: holdings (posiciones por cartera y activo)
-- ============================================================================
CREATE TABLE IF NOT EXISTS holdings (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_id    UUID        NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  asset_id        UUID        NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  cantidad        NUMERIC(18,8) NOT NULL CHECK (cantidad > 0),
  precio_medio    BIGINT      NOT NULL, -- en centavos
  precio_ultimo   BIGINT, -- en centavos
  valor           BIGINT      NOT NULL DEFAULT 0, -- en centavos
  pnl             BIGINT      NOT NULL DEFAULT 0, -- en centavos
  up              BOOLEAN     NOT NULL DEFAULT true,
  UNIQUE (portfolio_id, asset_id)
);

ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- TABLA 8: transactions (movimientos: compra, venta, dividendos, comisiones)
-- ============================================================================
CREATE TABLE IF NOT EXISTS transactions (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_id    UUID        NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  asset_id        UUID        NOT NULL REFERENCES assets(id),
  tipo            TEXT        NOT NULL CHECK (tipo IN ('compra','venta','dividendo','comision')),
  cantidad        NUMERIC(18,8) NOT NULL CHECK (cantidad > 0),
  precio          BIGINT      NOT NULL, -- en centavos
  valor           BIGINT      NOT NULL, -- en centavos
  estado          TEXT        NOT NULL DEFAULT 'completado' CHECK (estado IN ('completado','pendiente','fallido')),
  fecha           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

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

-- ============================================================================
-- TABLA 10: alert_events (disparos de alertas)
-- ============================================================================
CREATE TABLE IF NOT EXISTS alert_events (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  alert_id        UUID        NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  simbolo         TEXT        NOT NULL,
  precio_disparo  BIGINT, -- en centavos
  disparado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notificado      BOOLEAN     NOT NULL DEFAULT false
);

ALTER TABLE alert_events ENABLE ROW LEVEL SECURITY;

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
-- POLÍTICAS RLS (Row Level Security)
-- Estrategia:
--   - admin: acceso total a todas las tablas
--   - gestor: lectura/escritura en datos de clientes y carteras asignadas
--   - analista: lectura en activos, cotizaciones, reportes
--   - cliente: lectura/escritura solo en sus propios datos (profile, clients, portfolios, etc.)
-- ============================================================================

-- --- profiles ---
CREATE POLICY "admin_total_profiles" ON profiles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_lectura_propio_profile" ON profiles
  FOR SELECT USING (id = auth.uid());
CREATE POLICY "cliente_escritura_propio_profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- --- clients ---
CREATE POLICY "admin_total_clients" ON clients
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "gestor_lectura_clients" ON clients
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol IN ('admin','gestor'))
  );
CREATE POLICY "cliente_lectura_propio_client" ON clients
  FOR SELECT USING (
    profile_id = auth.uid()
  );

-- --- accounts ---
CREATE POLICY "admin_total_accounts" ON accounts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "gestor_lectura_accounts" ON accounts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol IN ('admin','gestor'))
  );
CREATE POLICY "cliente_lectura_propio_account" ON accounts
  FOR SELECT USING (
    client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid())
  );

-- --- assets ---
CREATE POLICY "admin_total_assets" ON assets
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "lectura_activos_publica" ON assets
  FOR SELECT USING (true);

-- --- quotes ---
CREATE POLICY "admin_total_quotes" ON quotes
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "lectura_quotes_publica" ON quotes
  FOR SELECT USING (true);

-- --- portfolios ---
CREATE POLICY "admin_total_portfolios" ON portfolios
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "gestor_lectura_portfolios" ON portfolios
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol IN ('admin','gestor'))
  );
CREATE POLICY "cliente_lectura_propio_portfolio" ON portfolios
  FOR SELECT USING (
    account_id IN (SELECT id FROM accounts WHERE client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid()))
  );

-- --- holdings ---
CREATE POLICY "admin_total_holdings" ON holdings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_lectura_propio_holding" ON holdings
  FOR SELECT USING (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- --- transactions ---
CREATE POLICY "admin_total_transactions" ON transactions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_lectura_propio_transaction" ON transactions
  FOR SELECT USING (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );
CREATE POLICY "cliente_insercion_transaction" ON transactions
  FOR INSERT WITH CHECK (
    portfolio_id IN (
      SELECT p.id FROM portfolios p
      JOIN accounts a ON a.id = p.account_id
      JOIN clients c ON c.id = a.client_id
      WHERE c.profile_id = auth.uid()
    )
  );

-- --- alerts ---
CREATE POLICY "admin_total_alerts" ON alerts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_total_propios_alerts" ON alerts
  FOR ALL USING (profile_id = auth.uid());

-- --- alert_events ---
CREATE POLICY "admin_total_alert_events" ON alert_events
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_lectura_propio_alert_event" ON alert_events
  FOR SELECT USING (
    alert_id IN (SELECT id FROM alerts WHERE profile_id = auth.uid())
  );

-- --- reports ---
CREATE POLICY "admin_total_reports" ON reports
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_lectura_propio_report" ON reports
  FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "cliente_insercion_report" ON reports
  FOR INSERT WITH CHECK (profile_id = auth.uid());

-- --- integrations ---
CREATE POLICY "admin_total_integrations" ON integrations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "lectura_integrations_publica" ON integrations
  FOR SELECT USING (true);

-- --- audit_log ---
CREATE POLICY "admin_total_audit_log" ON audit_log
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_insercion_audit_log" ON audit_log
  FOR INSERT WITH CHECK (true);

-- --- notification_queue ---
CREATE POLICY "admin_total_notification_queue" ON notification_queue
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
CREATE POLICY "cliente_lectura_propio_notificacion" ON notification_queue
  FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "cliente_insercion_notificacion" ON notification_queue
  FOR INSERT WITH CHECK (profile_id = auth.uid());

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
-- FIN DE MIGRACIÓN 001
-- ============================================================================
