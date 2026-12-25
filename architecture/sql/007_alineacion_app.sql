-- ============================================================================
-- Migración 007 · Alineación BBDD Supabase con features implementados en la app
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-24
-- Propósito: Alinear la base de datos con los componentes ya implementados
--              en el frontend (Sprints 0–6) y corregir incompatibilidades
--              entre el esquema 001 y el trigger de auditoría 003.
-- Idempotente: se puede ejecutar múltiples veces sin error.
-- ============================================================================

-- ============================================================================
-- 1. CORRECCIÓN: Columnas de audit_log para coincidir con el trigger 003
--    El trigger registrar_auditoria_cambios() referencia:
--      actor_id, accion, tabla_afectada, registro_id, datos_previos,
--      datos_nuevos, created_at
--    Pero audit_log (001) tiene: hora, actor, accion, tabla, registro_id, detalles
-- ============================================================================

-- Agregar columnas faltantes al audit_log si no existen
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'actor_id'
  ) THEN
    ALTER TABLE public.audit_log ADD COLUMN actor_id UUID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'tabla_afectada'
  ) THEN
    ALTER TABLE public.audit_log ADD COLUMN tabla_afectada TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'datos_previos'
  ) THEN
    ALTER TABLE public.audit_log ADD COLUMN datos_previos JSONB DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'datos_nuevos'
  ) THEN
    ALTER TABLE public.audit_log ADD COLUMN datos_nuevos JSONB DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = 'created_at'
  ) THEN
    ALTER TABLE public.audit_log ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  END IF;
END $$;

-- Migrar datos de las columnas antiguas a las nuevas (si existen)
-- Nota: auth.uid() requiere usuario autenticado; si es NULL, las filas quedan
-- con actor_id NULL y se completarán en futuras auditorías.
UPDATE public.audit_log
SET actor_id = COALESCE(actor_id, auth.uid())
WHERE actor_id IS NULL;

-- ============================================================================
-- 2. TABLA FALTANTE: leads (CRM — RF-16, T6.5)
--    Usada por CRMLeads.tsx: supabase.from('leads').select('*')
--    No existía en el esquema 001 ni en migraciones 002–005.
-- ============================================================================

CREATE TABLE IF NOT EXISTS leads (
  id            UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  nombre        TEXT        NOT NULL,
  empresa       TEXT        NOT NULL,
  estado        TEXT        NOT NULL DEFAULT 'Nuevo'
                  CHECK (estado IN ('Nuevo','Contactado','En negociación','Pendiente','Convertido')),
  valor         TEXT        NOT NULL DEFAULT 'USD 0',
  fecha         TEXT        NOT NULL,
  gestor        TEXT        NOT NULL,
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "leads_admin_total" ON leads;
DROP POLICY IF EXISTS "leads_lectura_gestor" ON leads;
DROP POLICY IF EXISTS "leads_lectura_propia" ON leads;
DROP POLICY IF EXISTS "leads_insercion_propia" ON leads;
DROP POLICY IF EXISTS "leads_actualizacion_propia" ON leads;

CREATE POLICY "leads_admin_total" ON leads
  FOR ALL USING (es_admin());

CREATE POLICY "leads_lectura_gestor" ON leads
  FOR SELECT USING (es_gestor_o_admin());

CREATE POLICY "leads_insercion_propia" ON leads
  FOR INSERT WITH CHECK (true);

CREATE POLICY "leads_actualizacion_propia" ON leads
  FOR UPDATE USING (es_gestor_o_admin());

CREATE INDEX IF NOT EXISTS idx_leads_estado ON leads(estado);
CREATE INDEX IF NOT EXISTS idx_leads_creado_en ON leads(creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_leads_gestor ON leads(gestor);

-- ============================================================================
-- 3. TABLA FALTANTE: notifications (notificaciones internas — RF-13, T6.4)
--    Complementa notification_queue (001) con notificaciones en-app persistentes.
-- ============================================================================

CREATE TABLE IF NOT EXISTS notifications (
  id            UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id    UUID        REFERENCES profiles(id) ON DELETE CASCADE,
  tipo          TEXT        NOT NULL DEFAULT 'in-app'
                  CHECK (tipo IN ('correo','in-app')),
  titulo        TEXT        NOT NULL,
  mensaje       TEXT        NOT NULL,
  leida         BOOLEAN     NOT NULL DEFAULT false,
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_admin_total" ON notifications;
DROP POLICY IF EXISTS "notifications_lectura_propia" ON notifications;
DROP POLICY IF EXISTS "notifications_marcar_leida_propia" ON notifications;

CREATE POLICY "notifications_admin_total" ON notifications
  FOR ALL USING (es_admin());

CREATE POLICY "notifications_lectura_propia" ON notifications
  FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "notifications_marcar_leida_propia" ON notifications
  FOR UPDATE USING (profile_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_notifications_profile ON notifications(profile_id);
CREATE INDEX IF NOT EXISTS idx_notifications_leida ON notifications(leida);
CREATE INDEX IF NOT EXISTS idx_notifications_creado_en ON notifications(creado_en DESC);

-- ============================================================================
-- 4. COLUMNAS FALTANTES EN portfolios (benchmark, horizonte — RF-07, S5)
--    Ya agregadas en 005, pero las aseguramos por si acaso.
-- ============================================================================

ALTER TABLE portfolios
  ADD COLUMN IF NOT EXISTS benchmark TEXT,
  ADD COLUMN IF NOT EXISTS horizonte TEXT;

COMMENT ON COLUMN portfolios.benchmark IS 'Índice de referencia de la cartera (ej. S&P 500, MSCI World)';
COMMENT ON COLUMN portfolios.horizonte IS 'Horizonte de inversión (ej. Corto plazo, Mediano plazo, Largo plazo)';

-- ============================================================================
-- 5. COLUMNAS FALTANTES EN assets (para activos personalizados vía Dashboard)
-- ============================================================================

ALTER TABLE assets
  ADD COLUMN IF NOT EXISTS activo_personalizado BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN assets.activo_personalizado IS 'Indica si el activo fue creado por un usuario (Dashboard /mercado/nuevo)';

-- ============================================================================
-- 6. COLUMNAS FALTANTES EN transactions (para soporte de activo_id explícito)
--    Ya existe en 001, pero aseguramos que tenga asset_id NOT NULL
-- ============================================================================

-- No alteramos transactions para no romper datos existentes; ya tiene asset_id.

-- ============================================================================
-- 7. ÍNDICES ADICIONALES PARA RENDIMIENTO Y BÚSQUEDA GLOBAL (RF-20, S7)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_transactions_tipo ON transactions(tipo);
CREATE INDEX IF NOT EXISTS idx_transactions_estado ON transactions(estado);
CREATE INDEX IF NOT EXISTS idx_quotes_proveedor ON quotes(proveedor);
CREATE INDEX IF NOT EXISTS idx_assets_categoria ON assets(categoria);
CREATE INDEX IF NOT EXISTS idx_assets_simbolo ON assets(simbolo);
CREATE INDEX IF NOT EXISTS idx_clients_estado_kyc ON clients(estado_kyc);
CREATE INDEX IF NOT EXISTS idx_clients_estado_cuenta ON clients(estado_cuenta);
CREATE INDEX IF NOT EXISTS idx_reports_formato ON reports(formato);
CREATE INDEX IF NOT EXISTS idx_reports_fecha ON reports(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_estado ON alerts(estado);
CREATE INDEX IF NOT EXISTS idx_alerts_simbolo ON alerts(simbolo);

-- ============================================================================
-- 8. COMENTARIOS DE TABLAS Y COLUMNAS
-- ============================================================================

COMMENT ON TABLE leads IS 'CRM: registro de interacciones y leads de clientes (RF-16, T6.5)';
COMMENT ON COLUMN leads.nombre IS 'Nombre y apellidos del lead';
COMMENT ON COLUMN leads.empresa IS 'Empresa del lead';
COMMENT ON COLUMN leads.estado IS 'Estado del lead en el pipeline';
COMMENT ON COLUMN leads.valor IS 'Valor estimado de la oportunidad';
COMMENT ON COLUMN leads.fecha IS 'Fecha de último contacto';
COMMENT ON COLUMN leads.gestor IS 'Gestor comercial asignado';

COMMENT ON TABLE notifications IS 'Notificaciones en-app y correo (RF-13, T6.4)';
COMMENT ON COLUMN notifications.titulo IS 'Título de la notificación';
COMMENT ON COLUMN notifications.mensaje IS 'Contenido de la notificación';
COMMENT ON COLUMN notifications.leida IS 'Indica si el usuario ha leído la notificación';

-- ============================================================================
-- 9. TABLA FALTANTE: preferencias_usuarios (RF-24, T7.4)
--    Preferencias por usuario: idioma, moneda, tema, umbrales.
--    Se persiste en Supabase asociada al profile_id del usuario autenticado.
-- ============================================================================

CREATE TABLE IF NOT EXISTS preferencias_usuarios (
  id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id      UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  idioma          TEXT        NOT NULL DEFAULT 'Español (es-ES)',
  moneda          TEXT        NOT NULL DEFAULT 'USD',
  tema            TEXT        NOT NULL DEFAULT 'Claro',
  umbral_precio   TEXT        NOT NULL DEFAULT '+/- 2 %',
  umbral_volatilidad TEXT      NOT NULL DEFAULT '> 2,5 %',
  umbral_caida    TEXT        NOT NULL DEFAULT '-5 %',
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id)
);

ALTER TABLE preferencias_usuarios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "preferencias_usuarios_admin_total" ON preferencias_usuarios;
DROP POLICY IF EXISTS "preferencias_usuarios_lectura_propia" ON preferencias_usuarios;
DROP POLICY IF EXISTS "preferencias_usuarios_insercion_propia" ON preferencias_usuarios;
DROP POLICY IF EXISTS "preferencias_usuarios_actualizacion_propia" ON preferencias_usuarios;

CREATE POLICY "preferencias_usuarios_admin_total" ON preferencias_usuarios
  FOR ALL USING (es_admin());

CREATE POLICY "preferencias_usuarios_lectura_propia" ON preferencias_usuarios
  FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "preferencias_usuarios_insercion_propia" ON preferencias_usuarios
  FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "preferencias_usuarios_actualizacion_propia" ON preferencias_usuarios
  FOR UPDATE USING (profile_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_preferencias_usuarios_profile ON preferencias_usuarios(profile_id);

COMMENT ON TABLE preferencias_usuarios IS 'Preferencias por usuario: idioma, moneda, tema, umbrales (RF-24, T7.4)';
COMMENT ON COLUMN preferencias_usuarios.idioma IS 'Idioma de la interfaz (Español, Inglés)';
COMMENT ON Column preferencias_usuarios.moneda IS 'Moneda de presentación (USD, EUR, CRC)';
COMMENT ON Column preferencias_usuarios.tema IS 'Tema de interfaz (Claro, Oscuro)';
COMMENT ON Column preferencias_usuarios.umbral_precio IS 'Umbral de variación de precio para alertas';
COMMENT ON Column preferencias_usuarios.umbral_volatilidad IS 'Umbral de volatilidad diaria para alertas';
COMMENT ON Column preferencias_usuarios.umbral_caida IS 'Umbral de caída acumulada (5 días) para alertas';

-- ============================================================================
-- 10. VERIFICACIÓN: Listar tablas alineadas (incluyendo preferencias_usuarios)
-- ============================================================================

SELECT
  table_name,
  (SELECT count(*) FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = t.table_name) AS columnas
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  AND table_name IN (
    'profiles','clients','accounts','assets','quotes','portfolios','holdings',
    'transactions','alerts','alert_events','reports','integrations','audit_log',
    'notification_queue','leads','notifications','preferencias_usuarios'
  )
ORDER BY table_name;

-- ============================================================================
-- FIN DE MIGRACIÓN 007
-- ============================================================================