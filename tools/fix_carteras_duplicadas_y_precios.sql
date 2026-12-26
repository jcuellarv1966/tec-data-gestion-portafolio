-- ============================================================================
-- SCRIPT DE CORRECCIÓN: Carteras duplicadas, precios XAU/USD y cantidades Conservadora
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- ============================================================================
-- Ejecutar en: Supabase → SQL Editor (rol postgres/superuser)
-- ============================================================================

SET session_replication_role = replica;
SET row_security = off;

-- ============================================================================
-- 1. ELIMINAR cartera duplicada "Cartera Principal" (legacy, sin cliente)
--    y sus holdings asociados. Se quedan solo "Cartera Principal - <cliente>"
-- ============================================================================

-- Primero borrar holdings de la cartera legacy
DELETE FROM holdings
WHERE portfolio_id IN (
  SELECT p.id
  FROM portfolios p
  WHERE p.nombre = 'Cartera Principal'
);

-- Luego borrar la cartera legacy
DELETE FROM portfolios
WHERE nombre = 'Cartera Principal';

-- ============================================================================
-- 2. CORREGIR precio_medio de XAU/USD en todas las carteras
--    Actual: 3.620.000 centavos (= 36.200 USD) → Correcto: 362.000 centavos (= 3.620 USD)
--    Se recalcula pnl basándose en precio_medio corregido y precio_ultimo vigente
-- ============================================================================

UPDATE holdings h
SET precio_medio = 362000,
    pnl = round(h.cantidad * (COALESCE(h.precio_ultimo, 0) - 362000)),
    up = (h.cantidad * (COALESCE(h.precio_ultimo, 0) - 362000)) >= 0,
    valor = round(h.cantidad * COALESCE(h.precio_ultimo, 0))
FROM assets a
WHERE h.asset_id = a.id
  AND a.simbolo = 'XAU/USD'
  AND h.precio_medio = 3620000;

-- ============================================================================
-- 3. AJUSTAR cantidades en Cartera Conservadora para que coincidan con
--    valor_actual declarado (32.100,00 USD = 3.210.000 centavos)
--    Se redistribuye proporcionalmente entre los 4 activos actuales:
--    SPX, IXIC, XAU/USD, MSFT
-- ============================================================================

DO $$
DECLARE
  v_valor_objetivo BIGINT := 3210000; -- 32.100 USD en centavos
  v_valor_total_actual BIGINT;
  v_factor NUMERIC(12,6);
  v_portfolio_id UUID;
  v_asset_id UUID;
  v_simbolo TEXT;
  v_precio_ultimo BIGINT;
  v_cantidad_actual NUMERIC(18,8);
  v_cantidad_ajustada NUMERIC(18,8);
  v_precio_medio_actual BIGINT;
  v_valor_ajustado BIGINT;
  v_pnl_ajustado BIGINT;
  v_up BOOLEAN;
BEGIN
  -- Para cada cartera Conservadora
  FOR v_portfolio_id IN
    SELECT p.id
    FROM portfolios p
    WHERE p.nombre LIKE 'Cartera Conservadora - %'
  LOOP

    -- Calcular valor total actual de las holdings de esta cartera
    SELECT COALESCE(SUM(round(h.cantidad * COALESCE(h.precio_ultimo, 0))), 0)
    INTO v_valor_total_actual
    FROM holdings h
    WHERE h.portfolio_id = v_portfolio_id;

    IF v_valor_total_actual > 0 THEN
      -- Factor de ajuste para que el total sea exactamente v_valor_objetivo
      v_factor := v_valor_objetivo::NUMERIC / v_valor_total_actual;

      -- Ajustar cada holding de esta cartera
      FOR v_asset_id, v_simbolo, v_precio_ultimo, v_cantidad_actual IN
        SELECT h.asset_id, a.simbolo, h.precio_ultimo, h.cantidad
        FROM holdings h
        JOIN assets a ON a.id = h.asset_id
        WHERE h.portfolio_id = v_portfolio_id
      LOOP
        -- Nueva cantidad manteniendo la proporción de valor por activo
        v_cantidad_ajustada := round(v_cantidad_actual * v_factor, 8);

        -- Obtener precio_medio de esta posición para recalcular pnl
        SELECT h.precio_medio
        INTO v_precio_medio_actual
        FROM holdings h
        WHERE h.portfolio_id = v_portfolio_id
          AND h.asset_id = v_asset_id;

        -- Recalcular valor y pnl con la nueva cantidad
        v_valor_ajustado := round(v_cantidad_ajustada * v_precio_ultimo);
        v_pnl_ajustado := round(v_cantidad_ajustada * (v_precio_ultimo - v_precio_medio_actual));
        v_up := v_pnl_ajustado >= 0;

        UPDATE holdings
        SET cantidad = v_cantidad_ajustada,
            valor = v_valor_ajustado,
            pnl = v_pnl_ajustado,
            up = v_up
        WHERE portfolio_id = v_portfolio_id
          AND asset_id = v_asset_id;
      END LOOP;
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- 4. VERIFICACIÓN: mostrar portfolios y holdings resultantes
-- ============================================================================

SELECT
  p.id,
  p.nombre AS cartera,
  p.valor_actual,
  p.rentabilidad,
  count(h.id) AS total_posiciones
FROM portfolios p
LEFT JOIN holdings h ON h.portfolio_id = p.id
WHERE p.nombre LIKE '%Cartera%'
GROUP BY p.id, p.nombre, p.valor_actual, p.rentabilidad
ORDER BY p.nombre;

SELECT
  p.nombre AS cartera,
  a.simbolo AS activo,
  h.cantidad,
  h.precio_medio,
  h.precio_ultimo,
  h.valor,
  h.pnl,
  h.up
FROM holdings h
JOIN portfolios p ON p.id = h.portfolio_id
JOIN assets a ON a.id = h.asset_id
WHERE p.nombre LIKE '%Cartera%'
ORDER BY p.nombre, h.valor DESC;

-- ============================================================================
-- 5. Restaurar RLS y foreign keys
-- ============================================================================

SET session_replication_role = origin;
SET row_security = on;

-- ============================================================================
-- FIN DEL SCRIPT
-- ============================================================================
