-- DIGITAL CASH 2027 — schéma de la boutique
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Toutes les tables ont la RLS activée SANS politique publique : seul le serveur
-- (clé service_role, jamais exposée au navigateur) peut lire et écrire.

create extension if not exists pgcrypto;

-- Marchés et prix -----------------------------------------------------------
create table if not exists public.markets (
  code          text primary key check (code ~ '^[A-Z]{2,8}$'),
  label         text not null,
  flag          text not null default '',
  currency      text not null check (currency ~ '^[A-Z]{3}$'),
  amount_minor  integer not null check (amount_minor > 0),
  compare_at_minor integer check (compare_at_minor is null or compare_at_minor > 0),
  provider      text not null default 'default',
  active        boolean not null default true,
  sort          integer not null default 0,
  updated_at    timestamptz not null default now()
);

insert into public.markets (code, label, flag, currency, amount_minor, provider, sort) values
  ('SN', 'Afrique', '🌍', 'XOF', 5000, 'default', 1),
  ('EU', 'Europe',  '🇪🇺', 'EUR',  990, 'default', 3)
on conflict (code) do nothing;
-- Le Maroc n'est plus ciblé (décision du 24/12/2026).
update public.markets set active = false where code = 'MA';

-- Codes promo ----------------------------------------------------------------
create table if not exists public.promo_codes (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,32}$'),
  kind        text not null check (kind in ('percent', 'fixed')),
  value       integer not null check (value > 0),
  currency    text check (currency is null or currency ~ '^[A-Z]{3}$'),
  markets     text[],
  max_uses    integer check (max_uses is null or max_uses > 0),
  uses        integer not null default 0,
  expires_at  timestamptz,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  constraint percent_range check (kind <> 'percent' or value between 1 and 90),
  constraint fixed_currency check (kind <> 'fixed' or currency is not null)
);

-- Commandes ------------------------------------------------------------------
create table if not exists public.orders (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  status             text not null default 'pending'
                     check (status in ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
  is_test            boolean not null default false,
  market             text not null,
  currency           text not null,
  base_amount_minor  integer not null,
  discount_minor     integer not null default 0,
  amount_minor       integer not null check (amount_minor > 0),
  promo_code         text,
  customer_name      text not null,
  customer_email     text not null,
  customer_phone     text,
  provider           text not null,
  provider_session_id text,
  provider_ref       text,
  access_key_hash    text not null,
  download_token_hash text,
  download_expires_at timestamptz,
  download_count     integer not null default 0,
  paid_at            timestamptz,
  email_sent_at      timestamptz,
  email_error        text,
  capi_sent_at       timestamptz,
  utm                jsonb not null default '{}'::jsonb,
  tracking           jsonb not null default '{}'::jsonb
);

create unique index if not exists orders_provider_ref_uidx
  on public.orders (provider, provider_ref) where provider_ref is not null;
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
-- Ajouté après la première version (téléphone demandé par Chariow)
alter table public.orders add column if not exists customer_phone text;

create index if not exists orders_email_idx on public.orders (lower(customer_email));
create unique index if not exists orders_download_token_uidx
  on public.orders (download_token_hash) where download_token_hash is not null;

-- Journal des webhooks (anti-doublon) ----------------------------------------
create table if not exists public.payment_events (
  id           bigint generated always as identity primary key,
  provider     text not null,
  event_id     text not null,
  order_id     uuid references public.orders(id) on delete set null,
  type         text not null,
  payload      jsonb not null,
  received_at  timestamptz not null default now(),
  unique (provider, event_id)
);

-- Réglages clé/valeur (ex. chemin du PDF actif) ------------------------------
create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- Incrément atomique d'un code promo (appelé une fois par commande payée)
create or replace function public.increment_promo_use(p_code text)
returns void language sql security definer set search_path = public as $$
  update public.promo_codes set uses = uses + 1 where code = upper(p_code);
$$;

-- Incrément atomique du compteur de téléchargements, avec plafond
create or replace function public.consume_download(p_order_id uuid, p_max integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  update public.orders
     set download_count = download_count + 1, updated_at = now()
   where id = p_order_id and status = 'paid' and download_count < p_max
  returning true into ok;
  return coalesce(ok, false);
end $$;

revoke all on function public.increment_promo_use(text) from public, anon, authenticated;
revoke all on function public.consume_download(uuid, integer) from public, anon, authenticated;
grant execute on function public.increment_promo_use(text) to service_role;
grant execute on function public.consume_download(uuid, integer) to service_role;

-- RLS : aucune politique = aucun accès pour anon/authenticated
alter table public.markets        enable row level security;
alter table public.promo_codes    enable row level security;
alter table public.orders         enable row level security;
alter table public.payment_events enable row level security;
alter table public.settings       enable row level security;

-- Stockage privé du PDF (bucket non public, accès par liens signés uniquement)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ebooks', 'ebooks', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false;

-- Vues d'agrégation pour le tableau de bord (lecture serveur uniquement)
create or replace view public.revenue_by_currency with (security_invoker = on) as
  select currency, count(*)::int as orders, coalesce(sum(amount_minor), 0)::bigint as total_minor
    from public.orders where status = 'paid' and not is_test group by currency;

create or replace view public.order_status_counts with (security_invoker = on) as
  select status, is_test, count(*)::int as orders from public.orders group by status, is_test;

revoke all on public.revenue_by_currency, public.order_status_counts from anon, authenticated;
