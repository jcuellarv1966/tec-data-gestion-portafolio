-- ============================================================================
-- Migración 005 · Sprint 5 (RF-07)
-- Agrega benchmark y horizonte a portfolios, y habilita INSERT para gestores
-- Idempotente: puede ejecutarse múltiples veces sin error
-- ============================================================================

ALTER TABLE portfolios
  ADD COLUMN IF NOT EXISTS benchmark TEXT,
  ADD COLUMN IF NOT EXISTS horizonte TEXT;

COMMENT ON COLUMN portfolios.benchmark IS 'Índice de referencia de la cartera (ej. S&P 500, MSCI World)';
COMMENT ON COLUMN portfolios.horizonte IS 'Horizonte de inversión (ej. Corto plazo, Mediano plazo, Largo plazo)';

-- Política de inserción para roles privilegiados (admin y gestor)
DROP POLICY IF EXISTS "portfolios_insert_gestor" ON portfolios;
CREATE POLICY "portfolios_insert_gestor" ON portfolios
  FOR INSERT WITH CHECK (es_gestor_o_admin());

-- Política de actualización para roles privilegiados
DROP POLICY IF EXISTS "portfolios_update_gestor" ON portfolios;
CREATE POLICY "portfolios_update_gestor" ON portfolios
  FOR UPDATE USING (es_gestor_o_admin()) WITH CHECK (es_gestor_o_admin());
