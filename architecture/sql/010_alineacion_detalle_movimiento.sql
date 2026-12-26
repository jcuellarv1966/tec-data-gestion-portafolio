-- ============================================================================
-- Migración 010 · Alineación código ⇄ BD para DetalleCartera y NuevoMovimiento
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- ============================================================================
-- Contexto (cambios de código posteriores a la migración 009):
--   - NuevoMovimiento ya NO usa el mock como fuente principal: el desplegable
--     de activos y el precio inicial salen de `assets`
--     (id, simbolo, nombre, precio_actual en centavos), y la cartera se
--     resuelve desde portfolios por la URL.
--   - DetalleCartera ya NO muestra datos de ejemplo: calcula valor total,
--     rentabilidad y P&L desde `holdings`, y el saldo desde
--     accounts.saldo_actual (centavos).
--
-- Auditoría previa: el código NO requiere columnas ni tablas nuevas
-- (assets.precio_actual, accounts.saldo_actual, holdings.* y portfolios.*
-- ya existen desde las migraciones 001/005). Lo que puede estar desalineado
-- es el DATO derivado que esas vistas consumen:
--   1. assets.precio_actual NULL/desactualizado -> el precio inicial del
--      formulario caía al mock. Se refresca desde la última cotización.
--   2. holdings.precio_ultimo NULL/desactualizado -> valoración de
--      Carteras/Detalle incorrecta. Se refresca desde quotes y, si no hay
--      cotización, desde valor/cantidad (mismo fallback que usa la app).
--   3. holdings.valor/pnl/up y portfolios.valor_actual/objetivo_pct/
--      rentabilidad: se recalculan/backfillean desde holdings (igual que en
--      la migración 009, por si hubo ediciones directas o seeds posteriores).
--
-- Prerrequisitos: migraciones 001-009 aplicadas (el trigger extendido de la
-- 009 mantiene la sincronización en adelante; este script complementa con
-- el refresco de precios/agregados).
-- Idempotente y transaccional. Ejecutar en: Supabase → SQL Editor.
-- ============================================================================

BEGIN;

SET LOCAL row_security = off;

-- ============================================================================
-- 1. assets.precio_actual (y cambio/up) DESDE LA ÚLTIMA COTIZACIÓN
--    Alimenta el precio inicial de NuevoMovimiento y las tarjetas de mercado.
-- ============================================================================
WITH latest AS (
  SELECT DISTINCT ON (asset_id) asset_id, precio, cambio_pct
  FROM public.quotes
  ORDER BY asset_id, timestamp DESC
)
UPDATE public.assets a
SET precio_actual = l.precio,
    cambio_pct    = COALESCE(l.cambio_pct, a.cambio_pct),
    up            = CASE WHEN l.cambio_pct IS NOT NULL THEN l.cambio_pct >= 0 ELSE a.up END
FROM latest l
WHERE l.asset_id = a.id;

-- ============================================================================
-- 2. holdings.precio_ultimo: DESDE quotes; FALLBACK valor/cantidad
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

-- Sin cotización disponible: mismo criterio que la app (valor ÷ cantidad)
UPDATE public.holdings
SET precio_ultimo = round(valor::NUMERIC / cantidad)
WHERE precio_ultimo IS NULL
  AND cantidad > 0
  AND valor > 0;

-- ============================================================================
-- 3. RECALCULAR holdings.valor / pnl / up
-- ============================================================================
UPDATE public.holdings
SET valor = round(cantidad * precio_ultimo),
    pnl   = round(cantidad * (precio_ultimo - precio_medio)),
    up    = (round(cantidad * (precio_ultimo - precio_medio)) >= 0)
WHERE precio_ultimo IS NOT NULL;

-- ============================================================================
-- 4. BACKFILL DE portfolios DESDE holdings (igual que migración 009 §2)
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

COMMIT;

-- ============================================================================
-- 5. VERIFICACIÓN FINAL
-- ============================================================================

-- Carteras cuyo valor almacenado no coincide con la suma de holdings (> 1 centavo)
-- Esperado: 0 filas
SELECT
  p.id, p.nombre, p.valor_actual,
  COALESCE(SUM(round(h.cantidad * h.precio_ultimo)), 0) AS suma_holdings
FROM public.portfolios p
JOIN public.holdings h ON h.portfolio_id = p.id AND h.precio_ultimo IS NOT NULL
GROUP BY p.id, p.nombre, p.valor_actual
HAVING abs(p.valor_actual - COALESCE(SUM(round(h.cantidad * h.precio_ultimo)), 0)) > 1
ORDER BY p.nombre;

-- Holdings aún sin precio_ultimo (sin cotización ni valor previo) — informativo
SELECT count(*) AS holdings_sin_precio_ultimo
FROM public.holdings
WHERE precio_ultimo IS NULL;

-- Activos aún sin precio_actual (sin ninguna cotización cargada) — informativo
SELECT count(*) AS activos_sin_precio_actual
FROM public.assets
WHERE precio_actual IS NULL;

-- Trigger de la migración 008/009 habilitado ('O')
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
-- FIN DE LA MIGRACIÓN 010
-- ============================================================================
