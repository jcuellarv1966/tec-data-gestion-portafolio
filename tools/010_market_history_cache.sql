-- 010 · Caché compartida de series históricas de mercado
-- Objetivo: que la cuota de proveedores históricos (Alpha Vantage 25 req/día,
-- Twelve Data 800 créditos/día, Finnhub candles) se consuma una vez por
-- (proveedor, símbolo, rango) y no una vez por visitante/deploy.
--
-- Aplicar en Supabase SQL Editor. Las lecturas son públicas (anon/authenticated);
-- las escrituras se hacen únicamente desde los proxies serverless con
-- SUPABASE_SERVICE_ROLE_KEY (RLS sin política INSERT para anon).

create table if not exists public.market_history_cache (
  cache_key   text primary key,
  provider    text not null,
  simbolo     text not null,
  rango       text not null,
  payload     jsonb not null,
  actualizado timestamptz not null default now()
);

create index if not exists market_history_cache_actualizado_idx
  on public.market_history_cache (actualizado desc);

alter table public.market_history_cache enable row level security;

drop policy if exists "Lectura pública de caché histórica" on public.market_history_cache;
create policy "Lectura pública de caché histórica"
  on public.market_history_cache
  for select
  to anon, authenticated
  using (true);
