-- ============================================================================
-- MIGRACIÓN IDEMPOTENTE: EFECTIVO + POSICIONES = VALOR TOTAL (AUM)
-- Unifica columnas monetarias a DÓLARES numeric(18,2) SOLO si aún son bigint
-- (evita dividir dos veces entre 100 si se ejecuta más de una vez).
-- Ejecutar en el SQL Editor de Supabase ANTES de ajustar el importe inicial.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Agregar columnas de efectivo y capital inicial a portfolios
-- ----------------------------------------------------------------------------
alter table public.portfolios
  add column if not exists efectivo_disponible numeric(18, 2) default 0 not null,
  add column if not exists capital_inicial     numeric(18, 2) default 0 not null;

-- ----------------------------------------------------------------------------
-- 2. Helper: convierte de centavos (bigint/integer) a dólares (numeric),
--    solo si la columna todavía es entera. Si ya es numeric, no la toca.
-- ----------------------------------------------------------------------------
create or replace function public._centavos_a_dolares(p_tabla text, p_columna text)
returns void language plpgsql as $$
declare v_tipo text;
begin
  select data_type into v_tipo
  from information_schema.columns
  where table_schema = 'public'
    and table_name = p_tabla
    and column_name = p_columna;

  if v_tipo in ('bigint', 'integer', 'smallint') then
    execute format(
      'alter table public.%I alter column %I type numeric(18, 2) using (%I::numeric / 100.0)',
      p_tabla, p_columna, p_columna
    );
  end if;
end $$;

-- transactions
select public._centavos_a_dolares('transactions', 'precio');
select public._centavos_a_dolares('transactions', 'valor');

-- holdings
select public._centavos_a_dolares('holdings', 'precio_medio');
select public._centavos_a_dolares('holdings', 'precio_ultimo');
select public._centavos_a_dolares('holdings', 'valor');
select public._centavos_a_dolares('holdings', 'pnl');

-- assets
select public._centavos_a_dolares('assets', 'precio_actual');

-- quotes (puede no existir)
do $$
begin
  if to_regclass('public.quotes') is not null then
    perform public._centavos_a_dolares('quotes', 'precio');
  end if;
end $$;

drop function if exists public._centavos_a_dolares(text, text);

-- ----------------------------------------------------------------------------
-- 3. Eliminar SOLO los triggers de usuario antiguos de transactions
--    (NO tocar los system triggers de FK: RI_ConstraintTrigger_*)
-- ----------------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select tgname
    from pg_trigger
    where tgrelid = 'public.transactions'::regclass
      and not tgisinternal
  loop
    execute format('drop trigger if exists %I on public.transactions', r.tgname);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 4. Recalcular estado inicial de carteras existentes en DÓLARES
-- ----------------------------------------------------------------------------
update public.portfolios p
set
  valor_actual        = coalesce((select sum(h.valor) from public.holdings h where h.portfolio_id = p.id), 0),
  efectivo_disponible = 0,
  capital_inicial     = coalesce((select sum(h.valor) from public.holdings h where h.portfolio_id = p.id), 0),
  objetivo_pct        = case
                          when p.objetivo is not null and p.objetivo > 0
                          then least(100, greatest(0, round(
                            (coalesce((select sum(h.valor) from public.holdings h where h.portfolio_id = p.id), 0)
                             / p.objetivo::numeric * 100)::numeric)))
                          else p.objetivo_pct
                        end;

-- Asegurar que valor_actual sea numeric(18,2) (el esquema original lo creó BIGINT)
-- Se ejecuta DESPUÉS del recálculo en dólares, por eso no se divide entre 100.
alter table public.portfolios
  alter column valor_actual type numeric(18, 2) using valor_actual::numeric;

-- ----------------------------------------------------------------------------
-- 5. Función atómica que procesa cada movimiento
-- ----------------------------------------------------------------------------
create or replace function public.procesar_movimiento_cartera()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_portfolio          public.portfolios%rowtype;
  v_holding            public.holdings%rowtype;
  v_cantidad           numeric;
  v_precio             numeric;
  v_valor              numeric;
  v_nueva_cantidad     numeric;
  v_nuevo_precio_medio numeric;
  v_nuevo_pnl          numeric;
  v_efectivo           numeric;
  v_valor_posiciones   numeric;
  v_valor_total        numeric;
  v_ganancia_realizada numeric;
begin
  if TG_OP <> 'INSERT' then
    return NEW;
  end if;

  select * into v_portfolio
  from public.portfolios
  where id = NEW.portfolio_id
  for update;

  if not found then
    raise exception 'Cartera no encontrada: %', NEW.portfolio_id;
  end if;

  v_cantidad := coalesce(NEW.cantidad, 0);
  v_precio   := coalesce(NEW.precio, 0);
  v_valor    := coalesce(NEW.valor, v_cantidad * v_precio);
  v_efectivo := coalesce(v_portfolio.efectivo_disponible, 0);

  select * into v_holding
  from public.holdings
  where portfolio_id = NEW.portfolio_id and asset_id = NEW.asset_id
  for update;

  case lower(NEW.tipo)
    when 'compra' then
      if v_valor > v_efectivo then
        raise exception 'Saldo insuficiente: se requieren USD %, disponible USD %',
          round(v_valor, 2), round(v_efectivo, 2);
      end if;
      v_efectivo := v_efectivo - v_valor;

      if found then
        v_nueva_cantidad     := v_holding.cantidad + v_cantidad;
        v_nuevo_precio_medio := ((v_holding.cantidad * v_holding.precio_medio)
                                 + (v_cantidad * v_precio)) / nullif(v_nueva_cantidad, 0);
        v_nuevo_pnl          := (v_nueva_cantidad * v_precio)
                                - (v_nueva_cantidad * v_nuevo_precio_medio);

        update public.holdings
        set cantidad         = v_nueva_cantidad,
            precio_medio     = v_nuevo_precio_medio,
            precio_ultimo    = v_precio,
            valor            = v_nueva_cantidad * v_precio,
            pnl              = v_nuevo_pnl,
            up               = (v_nuevo_pnl >= 0),
            valor_actual     = v_nueva_cantidad * v_precio,
            precio_promedio  = v_nuevo_precio_medio
        where id = v_holding.id;
      else
        insert into public.holdings
          (portfolio_id, asset_id, cantidad, precio_medio, precio_ultimo,
           valor, pnl, up, valor_actual, precio_promedio, peso)
        values
          (NEW.portfolio_id, NEW.asset_id, v_cantidad, v_precio, v_precio,
           v_cantidad * v_precio, 0, true, v_cantidad * v_precio, v_precio, 0);
      end if;

    when 'venta' then
      if not found or v_holding.cantidad < v_cantidad then
        raise exception 'No hay suficientes unidades del activo para vender';
      end if;

      v_efectivo           := v_efectivo + v_valor;
      v_ganancia_realizada := (v_precio - v_holding.precio_medio) * v_cantidad;
      v_nueva_cantidad     := v_holding.cantidad - v_cantidad;

      if v_nueva_cantidad > 0 then
        v_nuevo_pnl := (v_nueva_cantidad * v_precio)
                       - (v_nueva_cantidad * v_holding.precio_medio);
        update public.holdings
        set cantidad       = v_nueva_cantidad,
            precio_ultimo  = v_precio,
            valor          = v_nueva_cantidad * v_precio,
            pnl            = v_nuevo_pnl,
            up             = (v_nuevo_pnl >= 0),
            valor_actual   = v_nueva_cantidad * v_precio
        where id = v_holding.id;
      else
        delete from public.holdings where id = v_holding.id;
      end if;

      begin
        insert into public.realized_pnl
          (portfolio_id, asset_id, cantidad, precio_compra_promedio,
           precio_venta, ganancia_realizada, rentabilidad_pct, fecha)
        values
          (NEW.portfolio_id, NEW.asset_id, v_cantidad, v_holding.precio_medio,
           v_precio, v_ganancia_realizada,
           case when v_holding.precio_medio > 0
                then round((v_ganancia_realizada / (v_holding.precio_medio * v_cantidad) * 100)::numeric, 4)
                else 0 end,
           coalesce(NEW.fecha, now()));
      exception when undefined_table or undefined_column then
        null;
      end;

    when 'dividendo' then
      v_efectivo := v_efectivo + v_valor;

    when 'comision' then
      v_efectivo := v_efectivo - v_valor;

    else
      raise exception 'Tipo de movimiento no soportado: %', NEW.tipo;
  end case;

  select coalesce(sum(valor), 0) into v_valor_posiciones
  from public.holdings
  where portfolio_id = NEW.portfolio_id;

  v_valor_total := v_efectivo + v_valor_posiciones;

  update public.portfolios
  set efectivo_disponible = v_efectivo,
      valor_actual        = v_valor_total,
      rentabilidad        = case
                              when coalesce(capital_inicial, 0) > 0
                              then round((((v_valor_total - capital_inicial) / capital_inicial) * 100)::numeric, 2)
                              else rentabilidad
                            end,
      objetivo_pct        = case
                              when objetivo is not null and objetivo > 0
                              then least(100, greatest(0, round((v_valor_total / objetivo::numeric * 100)::numeric)))
                              else objetivo_pct
                            end
  where id = NEW.portfolio_id;

  return NEW;
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. Crear y habilitar ÚNICAMENTE el nuevo trigger
-- ----------------------------------------------------------------------------
drop trigger if exists trg_procesar_movimiento_cartera on public.transactions;
create trigger trg_procesar_movimiento_cartera
  after insert on public.transactions
  for each row execute function public.procesar_movimiento_cartera();

alter table public.transactions enable trigger trg_procesar_movimiento_cartera;

-- ----------------------------------------------------------------------------
-- 7. Verificación
-- ----------------------------------------------------------------------------
select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in ('transactions', 'portfolios', 'holdings')
  and column_name in ('precio', 'valor', 'precio_medio', 'valor_actual',
                      'efectivo_disponible', 'capital_inicial')
order by table_name, column_name;

-- ============================================================================
-- FIN
-- ============================================================================
