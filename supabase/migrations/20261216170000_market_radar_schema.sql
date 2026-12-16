-- Radar Imobiliário: canonical persistence schema.
-- This migration intentionally does not alter the existing leads model.
create table if not exists public.condominiums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  address text,
  is_in_scope boolean not null default true,
  source text,
  verified_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.radar_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running'
    check (status in ('running','partial','succeeded','failed')),
  methodology_version text not null,
  source_summary jsonb not null default '{}'::jsonb,
  records_seen integer not null default 0 check (records_seen >= 0),
  records_normalized integer not null default 0 check (records_normalized >= 0),
  records_persisted integer not null default 0 check (records_persisted >= 0),
  error_summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  operation_type text not null check (operation_type in ('sale','rent')),
  property_type text not null default 'apartment',
  condominium_id uuid references public.condominiums(id),
  tower text,
  unit_reference text,
  property_condition text not null default 'unknown'
    check (property_condition in ('new','used','unknown')),
  bedrooms integer check (bedrooms is null or bedrooms >= 0),
  suites integer check (suites is null or suites >= 0),
  bathrooms integer check (bathrooms is null or bathrooms >= 0),
  parking_spots integer check (parking_spots is null or parking_spots >= 0),
  usable_area_m2 numeric(12,2) check (usable_area_m2 is null or usable_area_m2 > 0),
  total_area_m2 numeric(12,2) check (total_area_m2 is null or total_area_m2 > 0),
  layout_type text,
  currency char(3) not null default 'BRL',
  asking_price_brl numeric(15,2) check (asking_price_brl is null or asking_price_brl >= 0),
  asking_rent_brl numeric(15,2) check (asking_rent_brl is null or asking_rent_brl >= 0),
  condo_fee_brl numeric(15,2) check (condo_fee_brl is null or condo_fee_brl >= 0),
  iptu_brl numeric(15,2) check (iptu_brl is null or iptu_brl >= 0),
  status text not null default 'unknown'
    check (status in ('active','inactive','not_seen','unknown')),
  first_seen_at timestamptz,
  last_seen_at timestamptz,
  removed_at timestamptz,
  dedupe_group_id uuid,
  evidence_grade text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_operation_price_check check (
    (asking_price_brl is null or operation_type = 'sale')
    and (asking_rent_brl is null or operation_type = 'rent')
  )
);

create table if not exists public.listing_sources (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id),
  source_name text not null,
  source_listing_id text,
  canonical_url text not null,
  first_seen_at timestamptz,
  last_seen_at timestamptz,
  source_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listing_sources_source_identity_unique unique (source_name, source_listing_id)
);

create table if not exists public.listing_observations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id),
  run_id uuid not null references public.radar_runs(id),
  observed_at timestamptz not null,
  asking_price_brl numeric(15,2),
  asking_rent_brl numeric(15,2),
  condo_fee_brl numeric(15,2),
  iptu_brl numeric(15,2),
  usable_area_m2 numeric(12,2),
  status text not null,
  raw_attributes jsonb not null default '{}'::jsonb,
  evidence_url text,
  created_at timestamptz not null default now(),
  constraint listing_observations_run_listing_unique unique (listing_id, run_id)
);

create table if not exists public.market_snapshots (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.radar_runs(id),
  operation_type text not null check (operation_type in ('sale','rent')),
  condominium_id uuid references public.condominiums(id),
  property_condition text,
  typology_key text,
  area_min_m2 numeric(12,2),
  area_max_m2 numeric(12,2),
  sample_size integer not null check (sample_size >= 0),
  price_median_brl numeric(15,2),
  price_mean_brl numeric(15,2),
  price_p25_brl numeric(15,2),
  price_p75_brl numeric(15,2),
  price_per_m2_median_brl numeric(15,2),
  rent_median_brl numeric(15,2),
  rent_per_m2_median_brl numeric(15,2),
  coverage jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint market_snapshots_operation_metrics_check check (
    (operation_type = 'sale' and rent_median_brl is null and rent_per_m2_median_brl is null)
    or
    (operation_type = 'rent' and price_median_brl is null and price_mean_brl is null
      and price_p25_brl is null and price_p75_brl is null
      and price_per_m2_median_brl is null)
  )
);

create table if not exists public.review_queue (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.radar_runs(id),
  source_name text,
  source_listing_id text,
  url text,
  reason text not null,
  candidate_condominiums jsonb,
  status text not null default 'pending'
    check (status in ('pending','resolved','dismissed')),
  resolution_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_operation_status_idx on public.listings(operation_type, status);
create index if not exists listings_condominium_idx on public.listings(condominium_id);
create index if not exists listings_area_idx on public.listings(usable_area_m2);
create index if not exists listing_sources_listing_idx on public.listing_sources(listing_id);
create index if not exists listing_observations_run_idx on public.listing_observations(run_id);
create index if not exists listing_observations_listing_observed_idx on public.listing_observations(listing_id, observed_at desc);
create index if not exists market_snapshots_run_operation_idx on public.market_snapshots(run_id, operation_type);
create index if not exists review_queue_status_idx on public.review_queue(status, created_at);

create or replace function public.reject_listing_observation_mutation()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  raise exception 'listing_observations is append-only';
end;
$$;
revoke all on function public.reject_listing_observation_mutation() from public, anon, authenticated;
drop trigger if exists listing_observations_immutable on public.listing_observations;
create trigger listing_observations_immutable
before update or delete on public.listing_observations
for each row execute function public.reject_listing_observation_mutation();

alter table public.condominiums enable row level security;
alter table public.radar_runs enable row level security;
alter table public.listings enable row level security;
alter table public.listing_sources enable row level security;
alter table public.listing_observations enable row level security;
alter table public.market_snapshots enable row level security;
alter table public.review_queue enable row level security;

revoke all on public.condominiums, public.radar_runs, public.listings,
  public.listing_sources, public.listing_observations, public.market_snapshots,
  public.review_queue from anon, authenticated;
grant all on public.condominiums, public.radar_runs, public.listings,
  public.listing_sources, public.listing_observations, public.market_snapshots,
  public.review_queue to service_role;

insert into public.condominiums (slug, name, address, source, verified_at) values
  ('reserva-manaca','Reserva Manacá',null,'src/data/condominiums.ts','2026-08-31'),
  ('bosque-jequitiba','Bosque Jequitibá',null,'src/data/condominiums.ts','2026-08-31'),
  ('bosque-araucaria','Bosque Araucária',null,'src/data/condominiums.ts','2026-08-31'),
  ('recanto-jacaranda','Recanto Jacarandá',null,'src/data/condominiums.ts','2026-08-31'),
  ('reserva-figueiras','Reserva Figueiras','Rua Marc Chagall, 320 — Jardim das Perdizes, São Paulo/SP','src/data/condominiums.ts','2026-08-31'),
  ('sequoia','Sequoia','R. Pablo Picasso, 150 — Jardim das Perdizes, São Paulo/SP','src/data/condominiums.ts','2026-08-31'),
  ('bosque-cerejeiras','Bosque Cerejeiras','R. Marc Chagall, s/n — Jardim das Perdizes, São Paulo/SP','src/data/condominiums.ts','2026-08-31'),
  ('reserva-flamboyant','Reserva Flamboyant','Rua Pablo Picasso, 50 — Jardim das Perdizes, São Paulo/SP','src/data/condominiums.ts','2026-08-31'),
  ('recanto-oliveiras','Recanto Oliveiras','R. Marc Chagall, 467 — Jardim das Perdizes, São Paulo/SP','src/data/condominiums.ts','2026-08-31')
on conflict (slug) do update set
  name = excluded.name,
  address = coalesce(excluded.address, public.condominiums.address),
  source = excluded.source,
  verified_at = excluded.verified_at,
  updated_at = now();
