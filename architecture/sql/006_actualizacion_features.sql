-- ============================================================================
-- Migración 006 · Actualización de features y sincronización esquema ↔ frontend
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-24
--
-- Objetivo: asegurar que el esquema de Supabase esté sincronizado con los
-- últimos cambios de código y features (búsqueda global clicable, tooltips
-- OHLC, botones estandarizados, alto de activos/clientes/movimientos/alertas).
--
-- Es IDEMPOTENTE: puede ejecutarse múltiples veces sin error.
--
-- CÓMO EJECUTAR: Supabase Dashboard → SQL Editor → New query → pegar este
-- archivo completo → Run.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. FUNCIONES HELPER DE ROL (re-crear sin efecto si ya existen)
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 2. TABLA assets — asegurar columnas y políticas para alta de activos
--    El formulario /mercado/nuevo inserta: simbolo, nombre, categoria, proveedor
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS assets
  ADD COLUMN IF NOT EXISTS simbolo TEXT NOT NULL UNIQUE,
  ADD COLUMN IF NOT EXISTS nombre TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS categoria TEXT NOT NULL CHECK (categoria IN ('materia_prima','cripto','indice','accion')),
  ADD COLUMN IF NOT EXISTS proveedor TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'live' CHECK (estado IN ('live','suspendido')),
  ADD COLUMN IF NOT EXISTS precio_actual BIGINT,
  ADD COLUMN IF NOT EXISTS cambio_pct NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS up BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS rango_min BIGINT,
  ADD COLUMN IF NOT EXISTS rango_max BIGINT;

-- Política de inserción para gestores (además de admin_total ya existente)
DROP POLICY IF EXISTS "assets_gestor_insert" ON assets;
CREATE POLICY "assets_gestor_insert" ON assets
  FOR INSERT TO authenticated
  WITH CHECK (es_gestor_o_admin());

-- Índice para búsquedas por símbolo (búsqueda global)
CREATE INDEX IF NOT EXISTS idx_assets_simbolo ON assets(simbolo);
CREATE INDEX IF NOT EXISTS idx_assets_categoria ON assets(categoria);
CREATE INDEX IF NOT EXISTS idx_assets_estado ON assets(estado);

-- ----------------------------------------------------------------------------
-- 3. TABLA clients — asegurar columnas para alta de clientes KYC
--    El formulario /clientes/nuevo inserta: nombre, correo, documento,
--    telefono, perfil_riesgo, estado_kyc, estado_cuenta, fecha_contacto
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS clients
  ADD COLUMN IF NOT EXISTS nombre TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS documento TEXT NOT NULL UNIQUE,
  ADD COLUMN IF NOT EXISTS correo TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS telefono TEXT,
  ADD COLUMN IF NOT EXISTS perfil_riesgo TEXT NOT NULL CHECK (perfil_riesgo IN ('conservador','moderado','agresivo')),
  ADD COLUMN IF NOT EXISTS estado_kyc TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado_kyc IN ('pendiente','verificado','rechazado')),
  ADD COLUMN IF NOT EXISTS estado_cuenta TEXT NOT NULL DEFAULT 'activo' CHECK (estado_cuenta IN ('activo','bloqueado')),
  ADD COLUMN IF NOT EXISTS fecha_contacto DATE;

CREATE INDEX IF NOT EXISTS idx_clients_documento ON clients(documento);
CREATE INDEX IF NOT EXISTS idx_clients_estado_kyc ON clients(estado_kyc);
CREATE INDEX IF NOT EXISTS idx_clients_estado_cuenta ON clients(estado_cuenta);

-- ----------------------------------------------------------------------------
-- 4. TABLA accounts — asegurar columnas para cuentas de cartera
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS accounts
  ADD COLUMN IF NOT EXISTS client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS nombre TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS moneda TEXT NOT NULL DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS saldo_actual BIGINT NOT NULL DEFAULT 0 CHECK (saldo_actual >= 0);

CREATE INDEX IF NOT EXISTS idx_accounts_client ON accounts(client_id);

-- ----------------------------------------------------------------------------
-- 5. TABLA portfolios — asegurar columnas (incluye benchmark y horizonte de S5)
--    El formulario /carteras/nueva inserta: account_id, nombre, valor_actual,
--    rentabilidad, objetivo, objetivo_pct, benchmark, horizonte
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS portfolios
  ADD COLUMN IF NOT EXISTS account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS nombre TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS valor_actual BIGINT NOT NULL DEFAULT 0 CHECK (valor_actual >= 0),
  ADD COLUMN IF NOT EXISTS rentabilidad NUMERIC(6,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS objetivo BIGINT,
  ADD COLUMN IF NOT EXISTS objetivo_pct INTEGER CHECK (objetivo_pct >= 0 AND objetivo_pct <= 100),
  ADD COLUMN IF NOT EXISTS benchmark TEXT,
  ADD COLUMN IF NOT EXISTS horizonte TEXT;

COMMENT ON COLUMN portfolios.benchmark IS 'Índice de referencia de la cartera (ej. S&P 500, MSCI World)';
COMMENT ON COLUMN portfolios.horizonte IS 'Horizonte de inversión (ej. Corto plazo, Mediano plazo, Largo plazo)';

-- Políticas de inserción/actualización para gestores
DROP POLICY IF EXISTS "portfolios_insert_gestor" ON portfolios;
CREATE POLICY "portfolios_insert_gestor" ON portfolios
  FOR INSERT WITH CHECK (es_gestor_o_admin());

DROP POLICY IF EXISTS "portfolios_update_gestor" ON portfolios;
CREATE POLICY "portfolios_update_gestor" ON portfolios
  FOR UPDATE USING (es_gestor_o_admin()) WITH CHECK (es_gestor_o_admin());

CREATE INDEX IF NOT EXISTS idx_portfolios_account ON portfolios(account_id);

-- ----------------------------------------------------------------------------
-- 6. TABLA holdings — asegurar columnas para posiciones
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS holdings
  ADD COLUMN IF NOT EXISTS portfolio_id UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS cantidad NUMERIC(18,8) NOT NULL CHECK (cantidad > 0),
  ADD COLUMN IF NOT EXISTS precio_medio BIGINT NOT NULL,
  ADD COLUMN IF NOT EXISTS precio_ultimo BIGINT,
  ADD COLUMN IF NOT EXISTS valor BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pnl BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS up BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_holdings_portfolio ON holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_holdings_asset ON holdings(asset_id);

-- ----------------------------------------------------------------------------
-- 7. TABLA transactions — asegurar columnas para movimientos
--    El formulario /carteras/:id/nuevo-movimiento inserta:
--    portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS transactions
  ADD COLUMN IF NOT EXISTS portfolio_id UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS asset_id UUID NOT NULL REFERENCES assets(id),
  ADD COLUMN IF NOT EXISTS tipo TEXT NOT NULL CHECK (tipo IN ('compra','venta','dividendo','comision')),
  ADD COLUMN IF NOT EXISTS cantidad NUMERIC(18,8) NOT NULL CHECK (cantidad > 0),
  ADD COLUMN IF NOT EXISTS precio BIGINT NOT NULL,
  ADD COLUMN IF NOT EXISTS valor BIGINT NOT NULL,
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'completado' CHECK (estado IN ('completado','pendiente','fallido')),
  ADD COLUMN IF NOT EXISTS fecha TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_transactions_portfolio ON transactions(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_transactions_asset ON transactions(asset_id);
CREATE INDEX IF NOT EXISTS idx_transactions_fecha ON transactions(fecha DESC);

-- ----------------------------------------------------------------------------
-- 8. TABLA alerts — asegurar columnas para reglas de alerta
--    El formulario /alertas/nueva inserta:
--    profile_id, simbolo, condicion, umbral, notificacion, estado
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS alerts
  ADD COLUMN IF NOT EXISTS profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS simbolo TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS condicion TEXT NOT NULL CHECK (condicion IN ('precio >','precio <','variacion_24h >','volatilidad >')),
  ADD COLUMN IF NOT EXISTS umbral NUMERIC(12,4) NOT NULL,
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa','disparada','desactivada')),
  ADD COLUMN IF NOT EXISTS notificacion TEXT NOT NULL DEFAULT 'in-app' CHECK (notificacion IN ('correo','in-app','correo+in-app')),
  ADD COLUMN IF NOT EXISTS disparo_en TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_alerts_profile ON alerts(profile_id);
CREATE INDEX IF NOT EXISTS idx_alerts_simbolo ON alerts(simbolo);
CREATE INDEX IF NOT EXISTS idx_alerts_estado ON alerts(estado);

-- ----------------------------------------------------------------------------
-- 9. TABLA alert_events — asegurar columnas para disparos de alertas
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS alert_events
  ADD COLUMN IF NOT EXISTS alert_id UUID NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS simbolo TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS precio_disparo BIGINT,
  ADD COLUMN IF NOT EXISTS disparado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS notificado BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_alert_events_alert ON alert_events(alert_id);

-- ----------------------------------------------------------------------------
-- 10. TABLA reports — asegurar columnas para reportes PDF/CSV
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS reports
  ADD COLUMN IF NOT EXISTS profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS nombre TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS formato TEXT NOT NULL CHECK (formato IN ('pdf','csv')),
  ADD COLUMN IF NOT EXISTS tamaño_kb INTEGER NOT NULL DEFAULT 0 CHECK (tamaño_kb >= 0),
  ADD COLUMN IF NOT EXISTS fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'listo' CHECK (estado IN ('listo','error','pendiente')),
  ADD COLUMN IF NOT EXISTS url_archivo TEXT;

CREATE INDEX IF NOT EXISTS idx_reports_profile ON reports(profile_id);

-- ----------------------------------------------------------------------------
-- 11. TABLA quotes — asegurar columnas para cotizaciones en vivo
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS quotes
  ADD COLUMN IF NOT EXISTS asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS precio BIGINT NOT NULL,
  ADD COLUMN IF NOT EXISTS cambio_pct NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS is_simulated BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS proveedor TEXT NOT NULL;

CREATE INDEX IF NOT EXISTS idx_quotes_asset_timestamp ON quotes(asset_id, timestamp DESC);

-- ----------------------------------------------------------------------------
-- 12. TABLA audit_log — asegurar columnas para bitácora de auditoría
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS audit_log
  ADD COLUMN IF NOT EXISTS hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS actor TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS accion TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS tabla TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS registro_id UUID,
  ADD COLUMN IF NOT EXISTS detalles JSONB DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_audit_log_hora ON audit_log(hora DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor ON audit_log(actor);

-- ----------------------------------------------------------------------------
-- 13. TABLA notification_queue — asegurar columnas para notificaciones
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS notification_queue
  ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS tipo TEXT NOT NULL CHECK (tipo IN ('correo','in-app')),
  ADD COLUMN IF NOT EXISTS destinatario TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS asunto TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS contenido TEXT NOT NULL,
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','enviado','fallido')),
  ADD COLUMN IF NOT EXISTS enviado_en TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_notification_queue_estado ON notification_queue(estado);
CREATE INDEX IF NOT EXISTS idx_notification_queue_profile ON notification_queue(profile_id);

-- ----------------------------------------------------------------------------
-- 14. TABLA integrations — asegurar columnas para estado de integraciones
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS integrations
  ADD COLUMN IF NOT EXISTS nombre TEXT NOT NULL UNIQUE,
  ADD COLUMN IF NOT EXISTS tipo TEXT NOT NULL CHECK (tipo IN ('backend_auth','datos_mercado','datos_cripto','datos_fundamentales','redes_sociales')),
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'configurada' CHECK (estado IN ('conectada','sin_credenciales','configurada','error')),
  ADD COLUMN IF NOT EXISTS ultima_sinc TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_integrations_nombre ON integrations(nombre);

-- ----------------------------------------------------------------------------
-- 15. VERIFICACIÓN (informativa, no modifica datos)
-- ----------------------------------------------------------------------------
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
-- SELECT policyname, tablename, cmd, roles FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;

-- ============================================================================
-- FIN DE MIGRACIÓN 006
-- ============================================================================
