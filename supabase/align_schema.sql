-- ============================================================================
-- SCRIPT DE ALINEACIÓN DE BASE DE DATOS (SUPABASE) - TEC DATA GESTIÓN PORTAFOLIO
-- Este script alinea el esquema de la BBDD con las funcionalidades actuales:
-- 1. Tablas principales (profiles, clients, accounts, portfolios, holdings, transactions, user_roles, audit_log, leads, integrations)
-- 2. Restricciones con ON DELETE CASCADE para limpieza automática al eliminar clientes o portafolios.
-- ============================================================================

-- Habilitar extensiones necesarias si no existen
create extension if not exists "uuid-ossp";

-- 1. Tabla de Perfiles (profiles) vinculada a auth.users
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    nombre text not null,
    correo text not null unique,
    rol text default 'cliente' check (rol in ('admin', 'gestor', 'cliente')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tabla de Clientes (clients)
create table if not exists public.clients (
    id uuid primary key default uuid_generate_v4(),
    profile_id uuid references public.profiles(id) on delete cascade,
    nombre text not null,
    correo text not null unique,
    documento text not null unique,
    telefono text,
    pais text default 'Costa Rica',
    perfil_riesgo text default 'moderado' check (perfil_riesgo in ('conservador', 'moderado', 'agresivo')),
    estado_kyc text default 'pendiente' check (estado_kyc in ('pendiente', 'aprobado', 'rechazado')),
    consentimiento boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Tabla de Roles de Usuario (user_roles)
create table if not exists public.user_roles (
    id uuid primary key default uuid_generate_v4(),
    user_id uuid references public.profiles(id) on delete cascade,
    role text not null check (role in ('admin', 'gestor', 'cliente')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Tabla de Cuentas (accounts) vinculada a clients con ON DELETE CASCADE
create table if not exists public.accounts (
    id uuid primary key default uuid_generate_v4(),
    client_id uuid references public.clients(id) on delete cascade not null,
    nombre text not null,
    saldo_actual numeric(15, 2) default 0.00 not null,
    moneda text default 'USD' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Tabla de Portafolios (portfolios) vinculada a accounts con ON DELETE CASCADE
create table if not exists public.portfolios (
    id uuid primary key default uuid_generate_v4(),
    account_id uuid references public.accounts(id) on delete cascade not null,
    nombre text not null,
    objetivo bigint,
    benchmark text default 'S&P 500',
    horizonte text default '3-5 años',
    valor_actual numeric(15, 2) default 0.00 not null,
    rentabilidad numeric(5, 2) default 0.00 not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Tabla de Holdings / Posiciones (holdings) vinculada a portfolios con ON DELETE CASCADE
create table if not exists public.holdings (
    id uuid primary key default uuid_generate_v4(),
    portfolio_id uuid references public.portfolios(id) on delete cascade not null,
    asset_id text not null,
    nombre text not null,
    cantidad numeric(18, 6) default 0 not null,
    precio_promedio numeric(15, 2) default 0 not null,
    valor_actual numeric(15, 2) default 0 not null,
    peso numeric(5, 2) default 0 not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Tabla de Transacciones / Movimientos (transactions) vinculada a portfolios con ON DELETE CASCADE
create table if not exists public.transactions (
    id uuid primary key default uuid_generate_v4(),
    portfolio_id uuid references public.portfolios(id) on delete cascade not null,
    asset_id text not null,
    tipo text not null check (tipo in ('COMPRA', 'VENTA', 'DEPOSITO', 'RETIRO', 'DIVIDENDO')),
    cantidad numeric(18, 6) default 0 not null,
    precio numeric(15, 2) default 0 not null,
    valor numeric(15, 2) default 0 not null,
    estado text default 'completada' check (estado in ('completada', 'pendiente', 'cancelada')),
    fecha timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. Tabla de Leads (CRM / leads)
create table if not exists public.leads (
    id uuid primary key default uuid_generate_v4(),
    nombre text not null,
    correo text not null,
    telefono text,
    estado text default 'nuevo' check (estado in ('nuevo', 'contactado', 'convertido', 'perdido')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. Tabla de Auditoría (audit_log)
create table if not exists public.audit_log (
    id uuid primary key default uuid_generate_v4(),
    actor_id text not null,
    accion text not null,
    tabla_afectada text not null,
    record_id text,
    detalles text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. Tabla de Integraciones / Secretos (integrations)
create table if not exists public.integrations (
    id uuid primary key default uuid_generate_v4(),
    servicio text not null unique,
    api_key text not null,
    estado text default 'activo' check (estado in ('activo', 'inactivo', 'error')),
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================================
-- ASEGURAR RESTRICCIONES ON DELETE CASCADE EN CLAVES FORÁNEAS EXISTENTES
-- ============================================================================

-- Accounts -> Clients
alter table public.accounts
  drop constraint if exists accounts_client_id_fkey,
  add constraint accounts_client_id_fkey 
  foreign key (client_id) references public.clients(id) on delete cascade;

-- Portfolios -> Accounts
alter table public.portfolios
  drop constraint if exists portfolios_account_id_fkey,
  add constraint portfolios_account_id_fkey 
  foreign key (account_id) references public.accounts(id) on delete cascade;

-- Holdings -> Portfolios
alter table public.holdings
  drop constraint if exists holdings_portfolio_id_fkey,
  add constraint holdings_portfolio_id_fkey 
  foreign key (portfolio_id) references public.portfolios(id) on delete cascade;

-- Transactions -> Portfolios
alter table public.transactions
  drop constraint if exists transactions_portfolio_id_fkey,
  add constraint transactions_portfolio_id_fkey 
  foreign key (portfolio_id) references public.portfolios(id) on delete cascade;

-- Clients -> Profiles
alter table public.clients
  drop constraint if exists clients_profile_id_fkey,
  add constraint clients_profile_id_fkey 
  foreign key (profile_id) references public.profiles(id) on delete cascade;

-- User Roles -> Profiles
alter table public.user_roles
  drop constraint if exists user_roles_user_id_fkey,
  add constraint user_roles_user_id_fkey 
  foreign key (user_id) references public.profiles(id) on delete cascade;

-- ============================================================================
-- FIN DEL SCRIPT DE ALINEACIÓN
-- ============================================================================
