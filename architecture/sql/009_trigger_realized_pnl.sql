-- ============================================================================
-- Migración 009: Trigger atómico para calcular y registrar P&L Realizado en Ventas
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Descripción: Calcula automáticamente la ganancia/pérdida realizada al insertar 
--              una transacción de tipo 'venta', cruzando el precio de venta 
--              con el precio medio ponderado actual del holding.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.fn_calcular_pnl_realizado()
RETURNS TRIGGER AS $$
DECLARE
    v_precio_medio NUMERIC(18, 2);
    v_ganancia NUMERIC(18, 2);
    v_retorno_pct NUMERIC(8, 4);
BEGIN
    -- Solo aplica para transacciones de venta
    IF NEW.tipo = 'venta' THEN
        -- 1. Obtener el precio medio ponderado actual del holding para este activo y cartera
        SELECT precio_medio INTO v_precio_medio
        FROM public.holdings
        WHERE portfolio_id = NEW.portfolio_id AND asset_id = NEW.asset_id;

        -- Si no hay holding previo, asumimos costo igual al precio de venta (ganancia 0)
        IF v_precio_medio IS NULL OR v_precio_medio = 0 THEN
            v_precio_medio := NEW.precio;
        END IF;

        -- 2. Calcular ganancia realizada en centavos: (Precio Venta - Precio Medio) * Cantidad
        -- Nota: NEW.precio y v_precio_medio están en centavos.
        v_ganancia := (NEW.precio - v_precio_medio) * NEW.cantidad;

        -- 3. Calcular porcentaje de retorno de la operación
        IF v_precio_medio > 0 THEN
            v_retorno_pct := ((NEW.precio - v_precio_medio) / v_precio_medio) * 100;
        ELSE
            v_retorno_pct := 0;
        END IF;

        -- 4. Registrar en la tabla realized_pnl
        INSERT INTO public.realized_pnl (
            portfolio_id,
            asset_id,
            transaction_id,
            cantidad,
            precio_compra_promedio,
            precio_venta,
            ganancia_realizada,
            rentabilidad_pct,
            fecha
        ) VALUES (
            NEW.portfolio_id,
            NEW.asset_id,
            NEW.id,
            NEW.cantidad,
            v_precio_medio,
            NEW.precio,
            v_ganancia,
            v_retorno_pct,
            COALESCE(NEW.fecha, NOW())
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Asociar el trigger a la tabla transactions
DROP TRIGGER IF EXISTS trg_calcular_pnl_realizado ON public.transactions;
CREATE TRIGGER trg_calcular_pnl_realizado
    AFTER INSERT ON public.transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_calcular_pnl_realizado();
