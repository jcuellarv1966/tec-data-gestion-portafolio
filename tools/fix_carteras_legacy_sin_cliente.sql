-- ============================================================================
-- SCRIPT DE LIMPIEZA: eliminar carteras legacy sin cliente específico
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- ============================================================================
-- Propósito:
--   Eliminar las carteras del seed original cuyos nombres NO llevan el sufijo
--   del cliente:
--     - 'Cartera Conservadora'   (legacy, UUID 44444444-...-4445)
--     - 'Cartera Agresiva'       (legacy, UUID 44444444-...-4446)
--   La legacy 'Cartera Principal' ya fue eliminada por
--   fix_carteras_duplicadas_y_precios.sql.
--
--   OJO: la comparación es por nombre EXACTO, por lo que las variantes por
--   cliente ('Cartera Conservadora - María Gabriela Rojas', etc.) NO se tocan.
--
-- Ejecutar en: Supabase → SQL Editor (rol postgres/superuser)
-- Idempotente: ejecutarlo dos veces no produce error ni borra nada extra.
-- ============================================================================
-- Nota sobre FKs: NO se usa session_replication_role=replica, para que las
-- claves foráneas sigan activas como red de seguridad (CASCADE). Primero se
-- borran holdings y transactions de forma explícita y al final la cartera.
-- El trigger trg_holdings_precio_medio (migración 008) se desactiva durante
-- la limpieza para que los DELETE no disparen reversiones innecesarias; todo
-- corre dentro de una sola transacción (si algo falla, se revierte y el
-- trigger queda como estaba).
-- ============================================================================

BEGIN;

-- Bypass de RLS solo dentro de esta transacción (el Editor SQL ya usa un rol
-- con privilegios suficientes; esto cubre el caso de políticas restrictivas).
SET LOCAL row_security = off;

-- Desactivar el trigger de holdings durante la limpieza (si existe)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_holdings_precio_medio'
      AND tgrelid = 'public.transactions'::regclass
  ) THEN
    EXECUTE 'ALTER TABLE public.transactions DISABLE TRIGGER trg_holdings_precio_medio';
  END IF;
END $$;

-- ============================================================================
-- 0. VERIFICACIÓN PREVIA: qué se va a borrar (conteos por cartera legacy)
-- ============================================================================
SELECT
  p.id,
  p.nombre,
  p.valor_actual,
  (SELECT count(*) FROM public.holdings h WHERE h.portfolio_id = p.id)      AS holdings_count,
  (SELECT count(*) FROM public.transactions t WHERE t.portfolio_id = p.id) AS transactions_count
FROM public.portfolios p
WHERE p.nombre IN ('Cartera Conservadora', 'Cartera Agresiva')
ORDER BY p.nombre;

-- ============================================================================
-- 1. BORRAR posiciones y movimientos de las carteras legacy (si hubiera)
-- ============================================================================
DELETE FROM public.holdings
WHERE portfolio_id IN (
  SELECT id FROM public.portfolios
  WHERE nombre IN ('Cartera Conservadora', 'Cartera Agresiva')
);

DELETE FROM public.transactions
WHERE portfolio_id IN (
  SELECT id FROM public.portfolios
  WHERE nombre IN ('Cartera Conservadora', 'Cartera Agresiva')
);

-- ============================================================================
-- 2. BORRAR las carteras legacy (nombre exacto, sin sufijo de cliente)
-- ============================================================================
DELETE FROM public.portfolios
WHERE nombre IN ('Cartera Conservadora', 'Cartera Agresiva');

-- ============================================================================
-- 3. REACTIVAR el trigger de holdings (si existe)
-- ============================================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_holdings_precio_medio'
      AND tgrelid = 'public.transactions'::regclass
  ) THEN
    EXECUTE 'ALTER TABLE public.transactions ENABLE TRIGGER trg_holdings_precio_medio';
  END IF;
END $$;

COMMIT;

-- ============================================================================
-- 4. VERIFICACIÓN FINAL
-- ============================================================================

-- No debe quedar ninguna cartera legacy
SELECT count(*) AS carteras_legacy_restantes
FROM public.portfolios
WHERE nombre IN ('Cartera Conservadora', 'Cartera Agresiva');

-- Todas las carteras restantes (por cliente) con su conteo de posiciones
SELECT
  p.nombre AS cartera,
  count(h.id) AS posiciones
FROM public.portfolios p
LEFT JOIN public.holdings h ON h.portfolio_id = p.id
GROUP BY p.nombre
ORDER BY p.nombre;

-- El trigger debe quedar habilitado ('O' = origin / habilitado)
SELECT tgname, tgenabled
FROM pg_trigger
WHERE tgname = 'trg_holdings_precio_medio';

-- ============================================================================
-- FIN DEL SCRIPT
-- ============================================================================
