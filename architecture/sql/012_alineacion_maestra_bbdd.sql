-- ============================================================================
-- Migración Maestra de Alineación — Tec Data BBDD Supabase
-- Propósito: Alinear la base de datos con todas las features implementadas
-- (Esquema núcleo, roles admin/client/guest, P&L realizado, holdings y caché)
-- Ejecutar en el SQL Editor de Supabase Dashboard
-- ============================================================================

-- 1. Asegurar extensiones requeridas
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Asegurar que el CHECK constraint de roles permita 'guest' y los roles estándar
DO $$
BEGIN
    -- Actualizar constraint de profiles.rol si existe
    ALTER TABLE IF EXISTS public.profiles 
        DROP CONSTRAINT IF EXISTS profiles_rol_check;
    
    ALTER TABLE IF EXISTS public.profiles
        ADD CONSTRAINT profiles_rol_check 
        CHECK (rol IN ('admin', 'gestor', 'analista', 'cliente', 'guest'));
EXCEPTION
    WHEN undefined_table THEN
        NULL;
END $$;

-- 3. Tabla de caché compartida para históricos de mercado (S8_EXT3 / T8.25)
CREATE TABLE IF NOT EXISTS public.market_history_cache (
    id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
    provider        TEXT        NOT NULL,
    symbol          TEXT        NOT NULL,
    range           TEXT        NOT NULL,
    payload         JSONB       NOT NULL,
    creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (provider, symbol, range)
);

ALTER TABLE public.market_history_cache ENABLE ROW LEVEL SECURITY;

-- Política RLS: lectura pública (anon/authenticated), escritura solo service_role
DROP POLICY IF EXISTS "Lectura pública de market_history_cache" ON public.market_history_cache;
CREATE POLICY "Lectura pública de market_history_cache" ON public.market_history_cache
    FOR SELECT USING (true);

-- 4. Asegurar tabla realized_pnl para ganancias realizadas (S5/S8)
CREATE TABLE IF NOT EXISTS public.realized_pnl (
    id              UUID        DEFAULT uuid_generate_v4() PRIMARY KEY,
    portfolio_id    UUID        NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
    asset_id        UUID        NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
    transaction_id  UUID        REFERENCES public.transactions(id) ON DELETE SET NULL,
    cantidad        NUMERIC(18,8) NOT NULL,
    precio_compra   BIGINT      NOT NULL, -- en centavos
    precio_venta    BIGINT      NOT NULL, -- en centavos
    ganancia        BIGINT      NOT NULL, -- en centavos
    retorno_pct     NUMERIC(10,4) NOT NULL,
    fecha           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.realized_pnl ENABLE ROW LEVEL SECURITY;

-- 5. Índices de optimización recomendados
CREATE INDEX IF NOT EXISTS idx_transactions_portfolio ON public.transactions(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_transactions_asset ON public.transactions(asset_id);
CREATE INDEX IF NOT EXISTS idx_transactions_fecha ON public.transactions(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_market_history_lookup ON public.market_history_cache(provider, symbol, range);

-- 6. Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE '¡Alineación de la base de datos completada exitosamente!';
END $$;
