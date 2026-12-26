-- ============================================================================
-- Script de Alineación Completa de Base de Datos en Supabase
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Descripción: Consolida el esquema núcleo, RLS, triggers, CRM, preferencias
--              y soporte de P&L Realizado de forma idempotente.
-- ============================================================================

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLA PROFILES (Usuarios y roles)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    rol TEXT NOT NULL DEFAULT 'cliente' CHECK (rol IN ('admin', 'gestor', 'analista', 'cliente')),
    nombre_completo TEXT,
    avatar_url TEXT,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Perfiles lectura propia o admin" ON public.profiles;
CREATE POLICY "Perfiles lectura propia o admin" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol = 'admin'));

DROP POLICY IF EXISTS "Perfiles escritura propia o admin" ON public.profiles;
CREATE POLICY "Perfiles escritura propia o admin" ON public.profiles
    FOR ALL USING (auth.uid() = id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol = 'admin'));


-- 3. TABLA CLIENTES (KYC y perfil de riesgo)
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id),
    nombre TEXT NOT NULL,
    email TEXT,
    telefono TEXT,
    documento_tipo TEXT,
    documento_numero TEXT,
    perfil_riesgo TEXT DEFAULT 'Moderado',
    estado_kyc TEXT DEFAULT 'pendiente',
    gestor_id UUID REFERENCES public.profiles(id),
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Clientes lectura gestor o propio" ON public.clients;
CREATE POLICY "Clientes lectura gestor o propio" ON public.clients
    FOR SELECT USING (
        auth.uid() = profile_id OR 
        auth.uid() = gestor_id OR 
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol IN ('admin', 'gestor', 'analista'))
    );


-- 4. TABLA ACCOUNTS (Cuentas de efectivo)
CREATE TABLE IF NOT EXISTS public.accounts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
    moneda TEXT DEFAULT 'USD',
    saldo_actual NUMERIC(18, 2) DEFAULT 0 NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;


-- 5. TABLA ASSETS (Catálogo de instrumentos)
CREATE TABLE IF NOT EXISTS public.assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    simbolo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    clase TEXT NOT NULL,
    proveedor TEXT,
    precio_actual NUMERIC(18, 2),
    actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Assets lectura autenticada" ON public.assets;
CREATE POLICY "Assets lectura autenticada" ON public.assets
    FOR SELECT USING (auth.role() = 'authenticated');


-- 6. TABLA QUOTES (Series de precios y velas OHLC)
CREATE TABLE IF NOT EXISTS public.quotes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    asset_id UUID REFERENCES public.assets(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    open NUMERIC(18, 2),
    high NUMERIC(18, 2),
    low NUMERIC(18, 2),
    close NUMERIC(18, 2) NOT NULL,
    volume NUMERIC(18, 2),
    UNIQUE(asset_id, timestamp)
);
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Quotes lectura autenticada" ON public.quotes;
CREATE POLICY "Quotes lectura autenticada" ON public.quotes
    FOR SELECT USING (auth.role() = 'authenticated');


-- 7. TABLA PORTFOLIOS (Carteras)
CREATE TABLE IF NOT EXISTS public.portfolios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    account_id UUID REFERENCES public.accounts(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    valor_actual NUMERIC(18, 2) DEFAULT 0 NOT NULL,
    rentabilidad NUMERIC(8, 4) DEFAULT 0 NOT NULL,
    objetivo NUMERIC(18, 2),
    objetivo_pct NUMERIC(5, 2) DEFAULT 0,
    benchmark TEXT,
    horizonte TEXT,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Portfolios lectura cliente o gestor" ON public.portfolios;
CREATE POLICY "Portfolios lectura cliente o gestor" ON public.portfolios
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.accounts a 
            WHERE a.id = portfolios.account_id 
            AND (a.client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol IN ('admin', 'gestor', 'analista')))
        )
    );


-- 8. TABLA HOLDINGS (Posiciones por cartera)
CREATE TABLE IF NOT EXISTS public.holdings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    portfolio_id UUID REFERENCES public.portfolios(id) ON DELETE CASCADE,
    asset_id UUID REFERENCES public.assets(id) ON DELETE CASCADE,
    cantidad NUMERIC(18, 6) NOT NULL,
    precio_medio NUMERIC(18, 2) NOT NULL,
    precio_ultimo NUMERIC(18, 2),
    valor NUMERIC(18, 2) NOT NULL,
    pnl NUMERIC(18, 2) DEFAULT 0,
    up BOOLEAN DEFAULT true,
    UNIQUE(portfolio_id, asset_id)
);
ALTER TABLE public.holdings ENABLE ROW LEVEL SECURITY;


-- 9. TABLA TRANSACTIONS (Movimientos)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    portfolio_id UUID REFERENCES public.portfolios(id) ON DELETE CASCADE,
    asset_id UUID REFERENCES public.assets(id),
    tipo TEXT NOT NULL CHECK (tipo IN ('compra', 'venta', 'dividendo', 'comision')),
    cantidad NUMERIC(18, 6) NOT NULL,
    precio NUMERIC(18, 2) NOT NULL,
    valor NUMERIC(18, 2) NOT NULL,
    estado TEXT DEFAULT 'completado',
    fecha TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;


-- 10. TABLA REALIZED_PNL (Ganancias Realizadas)
CREATE TABLE IF NOT EXISTS public.realized_pnl (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    portfolio_id UUID NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
    asset_id UUID NOT NULL REFERENCES public.assets(id),
    transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
    cantidad NUMERIC(18, 6) NOT NULL,
    precio_compra_promedio NUMERIC(18, 2) NOT NULL,
    precio_venta NUMERIC(18, 2) NOT NULL,
    ganancia_realizada NUMERIC(18, 2) NOT NULL,
    rentabilidad_pct NUMERIC(8, 4) NOT NULL,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.realized_pnl ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lectura realized_pnl por gestor o dueño" ON public.realized_pnl;
CREATE POLICY "lectura realized_pnl por gestor o dueño" ON public.realized_pnl
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.portfolios p
            JOIN public.accounts a ON a.id = p.account_id
            WHERE p.id = realized_pnl.portfolio_id
            AND (
                a.client_id = auth.uid() OR
                EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol IN ('gestor', 'admin', 'analista'))
            )
        )
    );


-- 11. TABLA LEADS (CRM Comercial)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre TEXT NOT NULL,
    email TEXT,
    telefono TEXT,
    estado TEXT DEFAULT 'Nuevo' CHECK (estado IN ('Nuevo', 'Contactado', 'Calificado', 'Convertido', 'Descartado')),
    valor_estimado NUMERIC(18, 2) DEFAULT 0,
    fuente TEXT DEFAULT 'Plataforma Web',
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leads acceso autenticado" ON public.leads;
CREATE POLICY "Leads acceso autenticado" ON public.leads
    FOR ALL USING (auth.role() = 'authenticated');


-- 12. TABLA PREFERENCIAS_USUARIOS
CREATE TABLE IF NOT EXISTS public.preferencias_usuarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) UNIQUE NOT NULL,
    modo_oscuro BOOLEAN DEFAULT false,
    notificaciones_email BOOLEAN DEFAULT true,
    umbral_alerta_pct NUMERIC(5, 2) DEFAULT 5.00,
    actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.preferencias_usuarios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Preferencias usuario propio" ON public.preferencias_usuarios;
CREATE POLICY "Preferencias usuario propio" ON public.preferencias_usuarios
    FOR ALL USING (auth.uid() = user_id);


-- 13. TABLA AUDIT_LOG (Trazabilidad)
CREATE TABLE IF NOT EXISTS public.audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    actor_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, NOW()) NOT NULL
);
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Audit log solo admin" ON public.audit_log;
CREATE POLICY "Audit log solo admin" ON public.audit_log
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol = 'admin'));


-- 14. TRIGGER DE P&L REALIZADO EN VENTAS
CREATE OR REPLACE FUNCTION public.fn_calcular_pnl_realizado()
RETURNS TRIGGER AS $$
DECLARE
    v_precio_medio NUMERIC(18, 2);
    v_ganancia NUMERIC(18, 2);
    v_retorno_pct NUMERIC(8, 4);
BEGIN
    IF NEW.tipo = 'venta' THEN
        SELECT precio_medio INTO v_precio_medio
        FROM public.holdings
        WHERE portfolio_id = NEW.portfolio_id AND asset_id = NEW.asset_id;

        IF v_precio_medio IS NULL OR v_precio_medio = 0 THEN
            v_precio_medio := NEW.precio;
        END IF;

        v_ganancia := (NEW.precio - v_precio_medio) * NEW.cantidad;

        IF v_precio_medio > 0 THEN
            v_retorno_pct := ((NEW.precio - v_precio_medio) / v_precio_medio) * 100;
        ELSE
            v_retorno_pct := 0;
        END IF;

        INSERT INTO public.realized_pnl (
            portfolio_id, asset_id, transaction_id, cantidad,
            precio_compra_promedio, precio_venta, ganancia_realizada,
            rentabilidad_pct, fecha
        ) VALUES (
            NEW.portfolio_id, NEW.asset_id, NEW.id, NEW.cantidad,
            v_precio_medio, NEW.precio, v_ganancia, v_retorno_pct,
            COALESCE(NEW.fecha, NOW())
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_calcular_pnl_realizado ON public.transactions;
CREATE TRIGGER trg_calcular_pnl_realizado
    AFTER INSERT ON public.transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_calcular_pnl_realizado();
