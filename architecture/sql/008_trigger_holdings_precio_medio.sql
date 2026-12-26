-- ============================================================================
-- Migración 008 · Trigger: recalculo atómico de holdings al registrar movimientos
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Propósito:
--   Mantener la tabla `holdings` (cantidad, precio_medio ponderado, valor, pnl, up)
--   sincronizada dentro de la MISMA transacción en que se inserta/actualiza/borra
--   un movimiento en `transactions`. Reemplaza el recálculo que hacía la app en
--   NuevoMovimiento.tsx (evita doble conteo: la app ya NO debe tocar holdings).
-- Reglas:
--   - Solo aplican movimientos con estado = 'completado'.
--   - Compra:      precio_medio = (Q·P.medio + costo_lote) / (Q + q)
--                  donde costo_lote = transactions.valor (en la app incluye
--                  la comisión cuando se registra una compra).
--   - Venta:       precio_medio no cambia (método de costo promedio);
--                  solo disminuye la cantidad.
--   - Dividendo / comisión: no alteran cantidad ni precio_medio.
--   - precio_ultimo se conserva si la posición ya lo tiene (cotización de
--     mercado); valor = cantidad × precio_ultimo y pnl = valor − costo base.
--   - Si la cantidad llega a 0, la fila de holdings se elimina
--     (la tabla exige cantidad > 0).
--   - UPDATE revierte el efecto OLD y aplica el NEW (soporta cambios de
--     cartera/activo, cantidad, precio y estado). DELETE revierte el OLD.
-- Idempotente: se puede ejecutar múltiples veces sin error.
-- IMPORTANTE:
--   - Ejecutar en Supabase → SQL Editor DESPUÉS de aplicar el seed.
--   - No es retroactivo: los movimientos registrados antes de instalarlo no
--     se recalculan (las posiciones del seed conservan su precio_medio).
--   - Si vuelves a ejecutar el seed (que inserta transactions a mano),
--     desactiva temporalmente este trigger para no duplicar efectos:
--       ALTER TABLE public.transactions DISABLE TRIGGER trg_holdings_precio_medio;
--       ... ejecutar seed ...
--       ALTER TABLE public.transactions ENABLE TRIGGER trg_holdings_precio_medio;
-- ============================================================================

-- ============================================================================
-- 1. FUNCIÓN AUXILIAR: aplica (+1) o revierte (-1) un movimiento sobre holdings
-- ============================================================================
CREATE OR REPLACE FUNCTION public.holdings_aplicar_movimiento(
  p_portfolio_id     UUID,
  p_asset_id         UUID,
  p_tipo             TEXT,
  p_cantidad         NUMERIC,
  p_costo_centavos   BIGINT,   -- costo total del lote (transactions.valor); solo compras
  p_precio_centavos  BIGINT,   -- precio unitario (transactions.precio)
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

  -- Dividendo/comisión no afectan cantidad ni precio medio
  IF p_tipo NOT IN ('compra', 'venta') THEN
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
END;
$$;

-- ============================================================================
-- 2. FUNCIÓN DEL TRIGGER: traduce INSERT/UPDATE/DELETE de transactions
-- ============================================================================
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

-- Endurecimiento: las funciones no deben invocarse vía RPC (PostgREST);
-- el trigger las ejecuta como propietario (SECURITY DEFINER).
REVOKE EXECUTE ON FUNCTION public.holdings_aplicar_movimiento(UUID, UUID, TEXT, NUMERIC, BIGINT, BIGINT, INTEGER) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.mantener_holdings_por_transaccion() FROM PUBLIC;
DO $$
DECLARE r TEXT;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION public.holdings_aplicar_movimiento(UUID, UUID, TEXT, NUMERIC, BIGINT, BIGINT, INTEGER) FROM %I', r);
      EXECUTE format('REVOKE EXECUTE ON FUNCTION public.mantener_holdings_por_transaccion() FROM %I', r);
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- 3. TRIGGER sobre transactions
-- ============================================================================
DROP TRIGGER IF EXISTS trg_holdings_precio_medio ON public.transactions;

CREATE TRIGGER trg_holdings_precio_medio
AFTER INSERT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.mantener_holdings_por_transaccion();

-- ============================================================================
-- FIN DE LA MIGRACIÓN 008
-- Verificación manual (opcional,después de registrar una compra desde la app):
--   SELECT portfolio_id, asset_id, cantidad, precio_medio, precio_ultimo, valor, pnl, up
--   FROM public.holdings ORDER BY portfolio_id, asset_id;
-- ============================================================================
