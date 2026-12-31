-- ============================================================================
-- CONVERTIR columna objetivo de portfolios de TEXT a BIGINT
-- Ejecutar en el SQL Editor de Supabase
-- https://supabase.com/dashboard/project/dgfuwxgxbtqqafavqomr/sql
-- ============================================================================

-- 1. Verificar datos actuales problemáticos (textos no numéricos)
select id, nombre, objetivo 
from public.portfolios 
where objetivo is not null 
  and objetivo !~ '^\d+$';

-- 2. Alterar columna: convertir textos numéricos a bigint, los demás a NULL
alter table public.portfolios 
  alter column objetivo type bigint 
  using case 
    when objetivo is null then null
    when objetivo ~ '^\d+$' then objetivo::bigint
    else null
  end;

-- 3. Verificar resultado
select id, nombre, objetivo, pg_typeof(objetivo) as tipo_objetivo
from public.portfolios
order by id;

-- ============================================================================
-- FIN
-- ============================================================================
