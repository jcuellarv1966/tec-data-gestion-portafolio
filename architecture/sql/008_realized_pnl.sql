-- ============================================================================
-- Migración 008 (Idempotente): Tabla y políticas RLS para P&L Realizado
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: Diciembre 2026
-- ============================================================================

-- 1. Tabla de P&L Realizado por transacciones de venta
CREATE TABLE IF NOT EXISTS public.realized_pnl (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    portfolio_id UUID NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
    asset_id UUID NOT NULL REFERENCES public.assets(id),
    transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
    cantidad NUMERIC(18, 6) NOT NULL,
    precio_compra_promedio NUMERIC(18, 2) NOT NULL, -- en centavos
    precio_venta NUMERIC(18, 2) NOT NULL,          -- en centavos
    ganancia_realizada NUMERIC(18, 2) NOT NULL,    -- en centavos (neto de costo y comisiones)
    rentabilidad_pct NUMERIC(8, 4) NOT NULL,       -- porcentaje de retorno de la operación
    fecha TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);

-- 2. Índices para consultas eficientes por cartera
CREATE INDEX IF NOT EXISTS idx_realized_pnl_portfolio ON public.realized_pnl(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_realized_pnl_asset ON public.realized_pnl(asset_id);

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE public.realized_pnl ENABLE ROW LEVEL SECURITY;

-- 4. Limpiar políticas previas si ya existen (idempotencia)
DROP POLICY IF EXISTS "lectura realized_pnl por gestor o dueño" ON public.realized_pnl;
DROP POLICY IF EXISTS "escritura realized_pnl backend" ON public.realized_pnl;

-- 5. Políticas RLS (join con accounts para validar client_id y rol en profiles)
CREATE POLICY "lectura realized_pnl por gestor o dueño" ON public.realized_pnl
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.portfolios p
            JOIN public.accounts a ON a.id = p.account_id
            WHERE p.id = realized_pnl.portfolio_id
            AND (
                a.client_id = auth.uid() OR
                EXISTS (
                    SELECT 1 FROM public.profiles pr
                    WHERE pr.id = auth.uid() AND pr.rol IN ('gestor', 'admin', 'analista')
                )
            )
        )
    );

-- 6. Escritura restringida a service_role / backend
CREATE POLICY "escritura realized_pnl backend" ON public.realized_pnl
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');
