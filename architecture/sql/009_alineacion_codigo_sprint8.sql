-- ============================================================================
-- Migración 009 · Alineación código ⇄ BD Supabase (Sprint 8)
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- ============================================================================
-- Propósito:
--   Cierra la última desalineación entre la app y la BD detectada tras el
--   Sprint 8: el trigger 008 mantiene `holdings`, pero NO los agregados de
--   `portfolios` (valor_actual, objetivo_pct, rentabilidad). Como
--   `DetalleCartera.tsx` muestra el valor ALMACENADO en portfolios mientras
--   `Carteras.tsx` lo recalcula desde holdings, ambas vistas podían divergir
--   (ej.: Principal $84.250 semilla vs $429.026,53 real por holdings).
--
-- Esta migración (idempotente, transaccional):
--   1. Refresca holdings.precio_ultimo desde la última cotización (quotes)
--      por activo y recalcula holdings.valor / pnl / up.
--   2. Backfillea portfolios.valor_actual, objetivo_pct y rentabilidad
--      desde holdings (solo carteras con posiciones valuables).
--   3. Extiende el helper del trigger 008 para sincronizar portfolios en
--      cada INSERT/UPDATE/DELETE de transactions (atómico, misma tx).
--   4. Agrega índice compuesto transactions(portfolio_id, asset_id, fecha).
--
-- Prerrequisitos: migraciones 001-008 aplicadas y datos semilla por cliente
-- (tools/seed_carteras_para_todos_clientes.sql + limpiezas legacy). Este
-- script es autocontenido respecto del trigger: si la 008 no se hubiera
-- aplicado, también la instala (versión extendida).
--
-- Ejecutar en: Supabase → SQL Editor (rol postgres/superuser)
-- ============================================================================

BEGIN;

SET LOCAL row_security = off;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. REFRESCAR precio_ultimo DESDE quotes Y RECALCULAR valor/pnl DE holdings
-- ============================================================================
WITH latest AS (
  SELECT DISTINCT ON (asset_id) asset_id, precio
  FROM public.quotes
  ORDER BY asset_id, timestamp DESC
)
UPDATE public.holdings h
SET precio_ultimo = l.precio
FROM latest l
WHERE l.asset_id = h.asset_id
  AND h.precio_ultimo IS DISTINCT FROM l.precio;

UPDATE public.holdings
SET valor = round(cantidad * precio_ultimo),
    pnl   = round(cantidad * (precio_ultimo - precio_medio)),
    up    = (round(cantidad * (precio_ultimo - precio_medio)) >= 0)
WHERE precio_ultimo IS NOT NULL;

-- ============================================================================
-- 2. BACKFILL DE AGREGADOS EN portfolios DESDE holdings
-- ============================================================================
WITH agg AS (
  SELECT
    portfolio_id,
    SUM(round(cantidad * precio_ultimo)) AS valor_total,
    SUM(round(cantidad * precio_medio))  AS costo_total
  FROM public.holdings
  WHERE precio_ultimo IS NOT NULL
  GROUP BY portfolio_id
)
UPDATE public.portfolios p
SET valor_actual   = agg.valor_total::BIGINT,
    objetivo_pct   = CASE
                       WHEN p.objetivo IS NOT NULL AND p.objetivo > 0
                       THEN LEAST(100, GREATEST(0, round(agg.valor_total * 100.0 / p.objetivo)))
                       ELSE p.objetivo_pct
                     END,
    rentabilidad   = CASE
                       WHEN agg.costo_total > 0
                       THEN round(((agg.valor_total - agg.costo_total) * 100.0 / agg.costo_total)::NUMERIC, 2)
                       ELSE p.rentabilidad
                     END,
    actualizado_en = now()
FROM agg
WHERE agg.portfolio_id = p.id;

-- ============================================================================
-- 3. SINCRONIZADOR DE portfolios (nuevo) + HELPER DEL TRIGGER EXTENDIDO
-- ============================================================================
CREATE OR REPLACE FUNCTION public.portfolios_sincronizar_valoracion(p_portfolio_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_valor NUMERIC;
  v_costo NUMERIC;
BEGIN
  IF p_portfolio_id IS NULL THEN
    RETURN;
  END IF;

  -- Sin posiciones valuables se conserva el valor almacenado (fallback)
  IF NOT EXISTS (
    SELECT 1 FROM public.holdings
    WHERE portfolio_id = p_portfolio_id AND precio_ultimo IS NOT NULL
  ) THEN
    RETURN;
  END IF;

  SELECT
    COALESCE(SUM(round(cantidad * precio_ultimo)), 0),
    COALESCE(SUM(round(cantidad * precio_medio)), 0)
  INTO v_valor, v_costo
  FROM public.holdings
  WHERE portfolio_id = p_portfolio_id
    AND precio_ultimo IS NOT NULL;

  UPDATE public.portfolios p
  SET valor_actual   = v_valor::BIGINT,
      objetivo_pct   = CASE
                         WHEN p.objetivo IS NOT NULL AND p.objetivo > 0
                         THEN LEAST(100, GREATEST(0, round(v_valor * 100.0 / p.objetivo)))
                         ELSE p.objetivo_pct
                       END,
      rentabilidad   = CASE
                         WHEN v_costo > 0
                         THEN round(((v_valor - v_costo) * 100.0 / v_costo)::NUMERIC, 2)
                         ELSE p.rentabilidad
                       END,
      actualizado_en = now()
  WHERE p.id = p_portfolio_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.holdings_aplicar_movimiento(
  p_portfolio_id     UUID,
  p_asset_id         UUID,
  p_tipo             TEXT,
  p_cantidad         NUMERIC,
  p_costo_centavos   BIGINT,
  p_precio_centavos  BIGINT,
  p_signo            INTEGER   -- +1 aplicar, -1 revertir
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  h                  public.holdings%ROWTYPE;
  v_cantidad         NUMERIC(18,8);
  v_precio_medio     NUMERIC;
  v_precio_ultimo    BIGINT;
  v_costo_lote       BIGINT;
  v_valor            BIGINT;
  v_pnl              BIGINT;
BEGIN
  IF p_portfolio_id IS NULL OR p_asset_id IS NULL THEN
    RETURN;
  END IF;

  -- Dividendo/comisión no afectan cantidad ni precio medio.
  -- Aun así se sincroniza portfolios por seguridad (sin cambios efectivos).
  IF p_tipo NOT IN ('compra', 'venta') THEN
    PERFORM public.portfolios_sincronizar_valoracion(p_portfolio_id);
    RETURN;
  END IF;

  v_costo_lote := CASE
    WHEN p_costo_centavos IS NOT NULL AND p_costo_centavos > 0 THEN p_costo_centavos
    ELSE round(p_cantidad * COALESCE(p_precio_centavos, 0))::BIGINT
  END;

  SELECT * INTO h
  FROM public.holdings
  WHERE portfolio_id = p_portfolio_id
    AND asset_id = p_asset_id
  FOR UPDATE;

  IF NOT FOUND THEN
    -- Sin posición previa: solo una compra aplicada crea la fila
    IF p_signo > 0 AND p_tipo = 'compra' AND p_cantidad > 0 THEN
      v_precio_medio := round(v_costo_lote::NUMERIC / p_cantidad);
      v_valor := round(p_cantidad * COALESCE(p_precio_centavos, 0));
      v_pnl := round(p_cantidad * (COALESCE(p_precio_centavos, 0) - v_precio_medio));
      INSERT INTO public.holdings (
        portfolio_id, asset_id, cantidad, precio_medio,
        precio_ultimo, valor, pnl, up
      ) VALUES (
        p_portfolio_id, p_asset_id, p_cantidad, v_precio_medio::BIGINT,
        p_precio_centavos, v_valor, v_pnl, v_pnl >= 0
      );
    END IF;
    PERFORM public.portfolios_sincronizar_valoracion(p_portfolio_id);
    RETURN;
  END IF;

  -- Posición existente: calcular nueva cantidad y precio medio
  IF p_tipo = 'compra' AND p_signo > 0 THEN
    v_cantidad := h.cantidad + p_cantidad;
    v_precio_medio := (h.cantidad * h.precio_medio + v_costo_lote) / v_cantidad;
  ELSIF p_tipo = 'compra' AND p_signo < 0 THEN
    v_cantidad := h.cantidad - p_cantidad;
    IF v_cantidad > 0 THEN
      v_precio_medio := (h.cantidad * h.precio_medio - v_costo_lote) / v_cantidad;
    END IF;
  ELSIF p_tipo = 'venta' AND p_signo > 0 THEN
    v_cantidad := GREATEST(h.cantidad - p_cantidad, 0);
    v_precio_medio := h.precio_medio;  -- costo promedio: no cambia al vender
  ELSE  -- venta revertida
    v_cantidad := h.cantidad + p_cantidad;
    v_precio_medio := h.precio_medio;
  END IF;

  IF v_cantidad IS NULL OR v_cantidad <= 0 THEN
    DELETE FROM public.holdings WHERE id = h.id;
    PERFORM public.portfolios_sincronizar_valoracion(p_portfolio_id);
    RETURN;
  END IF;

  v_precio_medio := GREATEST(round(v_precio_medio), 0);
  v_precio_ultimo := COALESCE(h.precio_ultimo, p_precio_centavos);
  v_valor := round(v_cantidad * v_precio_ultimo);
  v_pnl := round(v_cantidad * (v_precio_ultimo - v_precio_medio));

  UPDATE public.holdings
  SET cantidad      = v_cantidad,
      precio_medio  = v_precio_medio::BIGINT,
      precio_ultimo = v_precio_ultimo,
      valor         = v_valor,
      pnl           = v_pnl,
      up            = v_pnl >= 0
  WHERE id = h.id;

  -- Sincronizar valor_actual / objetivo_pct / rentabilidad de la cartera
  PERFORM public.portfolios_sincronizar_valoracion(p_portfolio_id);
END;
$$;

-- Función del trigger (misma de la migración 008, se recrea por idempotencia)
CREATE OR REPLACE FUNCTION public.mantener_holdings_por_transaccion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF COALESCE(NEW.estado, 'completado') = 'completado' THEN
      PERFORM public.holdings_aplicar_movimiento(
        NEW.portfolio_id, NEW.asset_id, NEW.tipo,
        NEW.cantidad, NEW.valor, NEW.precio, 1
      );
    END IF;
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    IF COALESCE(OLD.estado, 'completado') = 'completado' THEN
      PERFORM public.holdings_aplicar_movimiento(
        OLD.portfolio_id, OLD.asset_id, OLD.tipo,
        OLD.cantidad, OLD.valor, OLD.precio, -1
      );
    END IF;
    RETURN OLD;

  ELSIF TG_OP = 'UPDATE' THEN
    IF COALESCE(OLD.estado, 'completado') = 'completado' THEN
      PERFORM public.holdings_aplicar_movimiento(
        OLD.portfolio_id, OLD.asset_id, OLD.tipo,
        OLD.cantidad, OLD.valor, OLD.precio, -1
      );
    END IF;
    IF COALESCE(NEW.estado, 'completado') = 'completado' THEN
      PERFORM public.holdings_aplicar_movimiento(
        NEW.portfolio_id, NEW.asset_id, NEW.tipo,
        NEW.cantidad, NEW.valor, NEW.precio, 1
      );
    END IF;
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$;

-- Endurecimiento: no invocables vía RPC (PostgREST)
REVOKE EXECUTE ON FUNCTION public.portfolios_sincronizar_valoracion(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.holdings_aplicar_movimiento(UUID, UUID, TEXT, NUMERIC, BIGINT, BIGINT, INTEGER) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.mantener_holdings_por_transaccion() FROM PUBLIC;
DO $$
DECLARE r TEXT;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION public.portfolios_sincronizar_valoracion(UUID) FROM %I', r);
      EXECUTE format('REVOKE EXECUTE ON FUNCTION public.holdings_aplicar_movimiento(UUID, UUID, TEXT, NUMERIC, BIGINT, BIGINT, INTEGER) FROM %I', r);
      EXECUTE format('REVOKE EXECUTE ON FUNCTION public.mantener_holdings_por_transaccion() FROM %I', r);
    END IF;
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS trg_holdings_precio_medio ON public.transactions;

CREATE TRIGGER trg_holdings_precio_medio
AFTER INSERT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.mantener_holdings_por_transaccion();

-- ============================================================================
-- 4. ÍNDICE COMPUESTO PARA trigger/exportación
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_transactions_portfolio_asset_fecha
  ON public.transactions (portfolio_id, asset_id, fecha DESC);

COMMIT;

-- ============================================================================
-- 5. VERIFICACIÓN FINAL (esperado: sin filas en las dos primeras consultas)
-- ============================================================================

-- Carteras cuyo valor almacenado no coincide con la suma de holdings (> 1 centavo)
SELECT
  p.id, p.nombre, p.valor_actual,
  COALESCE(SUM(round(h.cantidad * h.precio_ultimo)), 0) AS suma_holdings
FROM public.portfolios p
JOIN public.holdings h ON h.portfolio_id = p.id AND h.precio_ultimo IS NOT NULL
GROUP BY p.id, p.nombre, p.valor_actual
HAVING abs(p.valor_actual - COALESCE(SUM(round(h.cantidad * h.precio_ultimo)), 0)) > 1
ORDER BY p.nombre;

-- Holdings sin precio_ultimo (no valuables)
SELECT count(*) AS holdings_sin_precio_ultimo
FROM public.holdings
WHERE precio_ultimo IS NULL;

-- Trigger habilitado ('O')
SELECT tgname, tgenabled
FROM pg_trigger
WHERE tgname = 'trg_holdings_precio_medio';

-- Estado sincronizado de todas las carteras
SELECT
  p.nombre,
  p.valor_actual,
  p.objetivo_pct,
  p.rentabilidad,
  count(h.id) AS posiciones
FROM public.portfolios p
LEFT JOIN public.holdings h ON h.portfolio_id = p.id
GROUP BY p.nombre, p.valor_actual, p.objetivo_pct, p.rentabilidad
ORDER BY p.nombre;

-- ============================================================================
-- FIN DE LA MIGRACIÓN 009
-- ============================================================================
