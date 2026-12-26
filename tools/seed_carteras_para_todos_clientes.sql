-- ============================================================================
-- SCRIPT: Generar 3 carteras (portfolios) + holdings para TODOS los clientes
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- ============================================================================
-- Propósito:
--   1. Para cada cliente existente en la tabla `clients`, crear 3 carteras:
--      - Cartera Principal (perfil moderado)
--      - Cartera Conservadora (perfil conservador)
--      - Cartera Agresiva (perfil agresivo)
--   2. Asociar cada cartera a la cuenta (account) del cliente.
--   3. Insertar holdings (posiciones) diversificadas para cada cartera,
--      usando los assets existentes en la tabla `assets`.
-- ============================================================================
-- Ejecutar en: Supabase → SQL Editor (con rol postgres/superuser)
-- ============================================================================

-- 1. Desactivar RLS y foreign keys temporalmente para poder insertar como superuser
SET session_replication_role = replica;
SET row_security = off;

-- 2. Asegurar extensión pgcrypto para gen_random_uuid() (ya viene activa en Supabase por defecto)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 3. Bloque procedural: crear 3 portfolios por cliente y sus holdings asociados
DO $$
DECLARE
  rec_client RECORD;
  rec_portfolio RECORD;
  v_asset_id UUID;
  v_simbolo TEXT;
  v_cantidad NUMERIC(18,8);
  v_precio_medio BIGINT;
  v_precio_ultimo BIGINT;
  v_valor BIGINT;
  v_pnl BIGINT;
  v_up BOOLEAN;
BEGIN
  -- Para cada cliente, obtenemos su cuenta
  FOR rec_client IN
    SELECT c.id AS client_id, c.nombre AS client_nombre, a.id AS account_id
    FROM clients c
    JOIN accounts a ON a.client_id = c.id
  LOOP

    -- Crear Cartera Principal
    INSERT INTO portfolios (id, account_id, nombre, valor_actual, rentabilidad,
                            objetivo, objetivo_pct, benchmark, horizonte,
                            creado_en, actualizado_en)
    VALUES (gen_random_uuid(), rec_client.account_id,
            'Cartera Principal - ' || rec_client.client_nombre,
            8425000, 6.20, 10000000, 84, 'S&P 500', 'Largo plazo',
            now(), now())
    RETURNING id INTO rec_portfolio;

    -- Holdings para Cartera Principal (diversificada: acciones, cripto, materias primas)
    FOR v_asset_id, v_simbolo IN
      SELECT id, simbolo FROM assets WHERE simbolo IN ('AAPL','MSFT','NVDA','XAU/USD','BTC/USD','SPX')
    LOOP
      v_cantidad := CASE v_simbolo
        WHEN 'AAPL' THEN 120
        WHEN 'MSFT' THEN 60
        WHEN 'NVDA' THEN 200
        WHEN 'XAU/USD' THEN 10
        WHEN 'BTC/USD' THEN 0.25
        WHEN 'SPX' THEN 50
      END;
      v_precio_medio := CASE v_simbolo
        WHEN 'AAPL' THEN 21050
        WHEN 'MSFT' THEN 37500
        WHEN 'NVDA' THEN 12800
        WHEN 'XAU/USD' THEN 3620000
        WHEN 'BTC/USD' THEN 9800000
        WHEN 'SPX' THEN 580000
      END;
      v_precio_ultimo := CASE v_simbolo
        WHEN 'AAPL' THEN 21850
        WHEN 'MSFT' THEN 38210
        WHEN 'NVDA' THEN 13420
        WHEN 'XAU/USD' THEN 365775
        WHEN 'BTC/USD' THEN 9743210
        WHEN 'SPX' THEN 584210
      END;
      v_valor := round(v_cantidad * v_precio_ultimo);
      v_pnl := round(v_cantidad * (v_precio_ultimo - v_precio_medio));
      v_up := v_pnl >= 0;

      INSERT INTO holdings (id, portfolio_id, asset_id, cantidad, precio_medio,
                            precio_ultimo, valor, pnl, up)
      VALUES (gen_random_uuid(), rec_portfolio.id, v_asset_id,
              v_cantidad, v_precio_medio, v_precio_ultimo, v_valor, v_pnl, v_up);
    END LOOP;

    -- Crear Cartera Conservadora
    INSERT INTO portfolios (id, account_id, nombre, valor_actual, rentabilidad,
                            objetivo, objetivo_pct, benchmark, horizonte,
                            creado_en, actualizado_en)
    VALUES (gen_random_uuid(), rec_client.account_id,
            'Cartera Conservadora - ' || rec_client.client_nombre,
            3210000, 3.10, 4000000, 80, 'Bonos del Tesoro', 'Corto plazo',
            now(), now())
    RETURNING id INTO rec_portfolio;

    -- Holdings para Cartera Conservadora (más bonos/índices, menos cripto)
    FOR v_asset_id, v_simbolo IN
      SELECT id, simbolo FROM assets WHERE simbolo IN ('SPX','IXIC','XAU/USD','MSFT')
    LOOP
      v_cantidad := CASE v_simbolo
        WHEN 'SPX' THEN 100
        WHEN 'IXIC' THEN 50
        WHEN 'XAU/USD' THEN 5
        WHEN 'MSFT' THEN 30
      END;
      v_precio_medio := CASE v_simbolo
        WHEN 'SPX' THEN 580000
        WHEN 'IXIC' THEN 1820000
        WHEN 'XAU/USD' THEN 3620000
        WHEN 'MSFT' THEN 37500
      END;
      v_precio_ultimo := CASE v_simbolo
        WHEN 'SPX' THEN 584210
        WHEN 'IXIC' THEN 1835020
        WHEN 'XAU/USD' THEN 365775
        WHEN 'MSFT' THEN 38210
      END;
      v_valor := round(v_cantidad * v_precio_ultimo);
      v_pnl := round(v_cantidad * (v_precio_ultimo - v_precio_medio));
      v_up := v_pnl >= 0;

      INSERT INTO holdings (id, portfolio_id, asset_id, cantidad, precio_medio,
                            precio_ultimo, valor, pnl, up)
      VALUES (gen_random_uuid(), rec_portfolio.id, v_asset_id,
              v_cantidad, v_precio_medio, v_precio_ultimo, v_valor, v_pnl, v_up);
    END LOOP;

    -- Crear Cartera Agresiva
    INSERT INTO portfolios (id, account_id, nombre, valor_actual, rentabilidad,
                            objetivo, objetivo_pct, benchmark, horizonte,
                            creado_en, actualizado_en)
    VALUES (gen_random_uuid(), rec_client.account_id,
            'Cartera Agresiva - ' || rec_client.client_nombre,
            1530000, -1.50, 5000000, 30, 'NASDAQ', 'Mediano plazo',
            now(), now())
    RETURNING id INTO rec_portfolio;

    -- Holdings para Cartera Agresiva (más cripto y acciones de crecimiento)
    FOR v_asset_id, v_simbolo IN
      SELECT id, simbolo FROM assets WHERE simbolo IN ('BTC/USD','TSLA','NVDA','AMZN','META')
    LOOP
      v_cantidad := CASE v_simbolo
        WHEN 'BTC/USD' THEN 0.10
        WHEN 'TSLA' THEN 15
        WHEN 'NVDA' THEN 50
        WHEN 'AMZN' THEN 20
        WHEN 'META' THEN 10
      END;
      v_precio_medio := CASE v_simbolo
        WHEN 'BTC/USD' THEN 9800000
        WHEN 'TSLA' THEN 24590
        WHEN 'NVDA' THEN 12800
        WHEN 'AMZN' THEN 19470
        WHEN 'META' THEN 51230
      END;
      v_precio_ultimo := CASE v_simbolo
        WHEN 'BTC/USD' THEN 9743210
        WHEN 'TSLA' THEN 24590
        WHEN 'NVDA' THEN 13420
        WHEN 'AMZN' THEN 19470
        WHEN 'META' THEN 51230
      END;
      v_valor := round(v_cantidad * v_precio_ultimo);
      v_pnl := round(v_cantidad * (v_precio_ultimo - v_precio_medio));
      v_up := v_pnl >= 0;

      INSERT INTO holdings (id, portfolio_id, asset_id, cantidad, precio_medio,
                            precio_ultimo, valor, pnl, up)
      VALUES (gen_random_uuid(), rec_portfolio.id, v_asset_id,
              v_cantidad, v_precio_medio, v_precio_ultimo, v_valor, v_pnl, v_up);
    END LOOP;

  END LOOP;
END $$;

-- 5. Restaurar RLS y foreign keys
SET session_replication_role = origin;
SET row_security = on;

-- 6. VERIFICACIÓN: conteo de portfolios y holdings por cliente
SELECT
  c.nombre AS cliente,
  a.nombre AS cuenta,
  count(p.id) AS total_carteras
FROM clients c
JOIN accounts a ON a.client_id = c.id
LEFT JOIN portfolios p ON p.account_id = a.id AND p.nombre LIKE '%' || c.nombre || '%'
GROUP BY c.id, c.nombre, a.id, a.nombre
ORDER BY c.nombre;

-- 7. VERIFICACIÓN: detalle de portfolios creados
SELECT
  p.id,
  p.account_id,
  a.nombre AS cuenta_cliente,
  p.nombre AS cartera,
  p.valor_actual,
  p.rentabilidad,
  p.objetivo,
  p.objetivo_pct,
  p.benchmark,
  p.horizonte
FROM portfolios p
JOIN accounts a ON a.id = p.account_id
WHERE p.nombre LIKE '%Cartera%'
ORDER BY a.nombre, p.nombre;

-- 8. VERIFICACIÓN: holdings por cartera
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
-- FIN DEL SCRIPT
-- ============================================================================
