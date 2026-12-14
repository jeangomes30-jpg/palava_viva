-- ============================================================================
-- Palavra Viva — Migration 004: Referências Cruzadas e Geocodificação Bíblica
-- Prompt 4 (Lote 3 — OpenBible.info em Staging):
--   - Tabelas separadas de staging e publicação para referências cruzadas,
--     lugares bíblicos e associações lugar-versículo, além de tabela de
--     quarentena para livros fora dos 66, códigos não mapeados ou anomalias.
--   - Não altera nem apaga registros dos Lotes 1 e 2.
--   - Estritamente idempotente. RLS ativo em todas as tabelas. SEM CONTEÚDO REAL.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Referências Cruzadas — Staging
-- ----------------------------------------------------------------------------
create table if not exists public.staging_cross_references (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  source_ref_raw text not null,
  target_ref_raw text not null,
  source_book_code text not null,
  source_chapter smallint not null check (source_chapter > 0),
  source_verse smallint not null check (source_verse > 0),
  target_book_code text not null,
  target_chapter smallint not null check (target_chapter > 0),
  target_verse_start smallint not null check (target_verse_start > 0),
  target_end_book_code text not null,
  target_end_chapter smallint not null check (target_end_chapter > 0),
  target_verse_end smallint not null check (target_verse_end > 0),
  votes integer not null,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  review_status text not null default 'aguardando_revisao' check (
    review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado')
  ),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_cross_references_unique unique (batch_id, source_ref_raw, target_ref_raw)
);

create index if not exists staging_cross_references_batch_id_idx
  on public.staging_cross_references (batch_id);

create index if not exists staging_cross_references_source_id_idx
  on public.staging_cross_references (source_id);

create index if not exists staging_cross_references_source_ref_idx
  on public.staging_cross_references (source_book_code, source_chapter, source_verse);

create index if not exists staging_cross_references_target_ref_idx
  on public.staging_cross_references (target_book_code, target_chapter, target_verse_start);

create index if not exists staging_cross_references_review_status_idx
  on public.staging_cross_references (review_status);

-- ----------------------------------------------------------------------------
-- 2. Referências Cruzadas — Publicadas (inicia vazia até revisão humana)
-- ----------------------------------------------------------------------------
create table if not exists public.published_cross_references (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  source_ref_raw text not null,
  target_ref_raw text not null,
  source_book_code text not null,
  source_chapter smallint not null check (source_chapter > 0),
  source_verse smallint not null check (source_verse > 0),
  target_book_code text not null,
  target_chapter smallint not null check (target_chapter > 0),
  target_verse_start smallint not null check (target_verse_start > 0),
  target_end_book_code text not null,
  target_end_chapter smallint not null check (target_end_chapter > 0),
  target_verse_end smallint not null check (target_verse_end > 0),
  votes integer not null,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_cross_references_unique unique (source_id, source_ref_raw, target_ref_raw)
);

create index if not exists published_cross_references_batch_id_idx
  on public.published_cross_references (batch_id);

create index if not exists published_cross_references_source_id_idx
  on public.published_cross_references (source_id);

create index if not exists published_cross_references_source_ref_idx
  on public.published_cross_references (source_book_code, source_chapter, source_verse);

create index if not exists published_cross_references_target_ref_idx
  on public.published_cross_references (target_book_code, target_chapter, target_verse_start);

-- ----------------------------------------------------------------------------
-- 3. Lugares Bíblicos (Geocodificação) — Staging
-- ----------------------------------------------------------------------------
create table if not exists public.staging_biblical_places (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  external_place_id text not null,
  friendly_name text not null check (length(btrim(friendly_name)) > 0),
  name_variants jsonb not null default '[]'::jsonb,
  place_types jsonb not null default '[]'::jsonb,
  modern_location_id text,
  modern_location_name text,
  raw_lonlat text,
  longitude double precision,
  latitude double precision,
  coord_status text not null check (coord_status in ('valid', 'missing', 'invalid')),
  confidence_score integer,
  verse_references_count integer not null default 0 check (verse_references_count >= 0),
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  review_status text not null default 'aguardando_revisao' check (
    review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado')
  ),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_biblical_places_unique unique (batch_id, external_place_id),
  constraint staging_biblical_places_valid_coords_range check (
    coord_status <> 'valid'
    or (
      latitude is not null
      and longitude is not null
      and latitude between -90 and 90
      and longitude between -180 and 180
    )
  )
);

create index if not exists staging_biblical_places_batch_id_idx
  on public.staging_biblical_places (batch_id);

create index if not exists staging_biblical_places_source_id_idx
  on public.staging_biblical_places (source_id);

create index if not exists staging_biblical_places_coord_status_idx
  on public.staging_biblical_places (coord_status);

create index if not exists staging_biblical_places_review_status_idx
  on public.staging_biblical_places (review_status);

create index if not exists staging_biblical_places_variants_gin_idx
  on public.staging_biblical_places using gin (name_variants);

-- ----------------------------------------------------------------------------
-- 4. Lugares Bíblicos (Geocodificação) — Publicados (inicia vazia)
-- ----------------------------------------------------------------------------
create table if not exists public.published_biblical_places (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  external_place_id text not null,
  friendly_name text not null check (length(btrim(friendly_name)) > 0),
  name_variants jsonb not null default '[]'::jsonb,
  place_types jsonb not null default '[]'::jsonb,
  modern_location_id text,
  modern_location_name text,
  raw_lonlat text,
  longitude double precision,
  latitude double precision,
  coord_status text not null check (coord_status in ('valid', 'missing', 'invalid')),
  confidence_score integer,
  verse_references_count integer not null default 0 check (verse_references_count >= 0),
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_biblical_places_unique unique (source_id, external_place_id)
);

create index if not exists published_biblical_places_batch_id_idx
  on public.published_biblical_places (batch_id);

create index if not exists published_biblical_places_source_id_idx
  on public.published_biblical_places (source_id);

create index if not exists published_biblical_places_variants_gin_idx
  on public.published_biblical_places using gin (name_variants);

-- ----------------------------------------------------------------------------
-- 5. Associações Lugar-Versículo — Staging e Publicadas
-- ----------------------------------------------------------------------------
create table if not exists public.staging_place_verse_links (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  place_id bigint not null references public.staging_biblical_places(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  external_place_id text not null,
  osis_ref_raw text not null,
  book_code text not null,
  chapter smallint not null check (chapter > 0),
  verse smallint not null check (verse > 0),
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  review_status text not null default 'aguardando_revisao' check (
    review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado')
  ),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_place_verse_links_unique unique (batch_id, external_place_id, osis_ref_raw)
);

create index if not exists staging_place_verse_links_batch_id_idx
  on public.staging_place_verse_links (batch_id);

create index if not exists staging_place_verse_links_place_id_idx
  on public.staging_place_verse_links (place_id);

create index if not exists staging_place_verse_links_source_id_idx
  on public.staging_place_verse_links (source_id);

create index if not exists staging_place_verse_links_ref_idx
  on public.staging_place_verse_links (book_code, chapter, verse);

create table if not exists public.published_place_verse_links (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  place_id bigint not null references public.published_biblical_places(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  external_place_id text not null,
  osis_ref_raw text not null,
  book_code text not null,
  chapter smallint not null check (chapter > 0),
  verse smallint not null check (verse > 0),
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_place_verse_links_unique unique (source_id, external_place_id, osis_ref_raw)
);

create index if not exists published_place_verse_links_batch_id_idx
  on public.published_place_verse_links (batch_id);

create index if not exists published_place_verse_links_place_id_idx
  on public.published_place_verse_links (place_id);

create index if not exists published_place_verse_links_source_id_idx
  on public.published_place_verse_links (source_id);

create index if not exists published_place_verse_links_ref_idx
  on public.published_place_verse_links (book_code, chapter, verse);

-- ----------------------------------------------------------------------------
-- 6. Quarentena de Staging (livros fora dos 66, códigos não mapeados, anomalias)
-- ----------------------------------------------------------------------------
create table if not exists public.staging_quarantine_records (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  dataset_kind text not null check (
    dataset_kind in ('cross_reference', 'biblical_place', 'place_verse_link')
  ),
  record_key text not null,
  reason_code text not null,
  description text not null,
  raw_payload jsonb not null default '{}'::jsonb,
  review_status text not null default 'aguardando_revisao' check (
    review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado')
  ),
  created_at timestamptz not null default now(),
  constraint staging_quarantine_records_unique unique (batch_id, dataset_kind, record_key, reason_code)
);

create index if not exists staging_quarantine_records_batch_id_idx
  on public.staging_quarantine_records (batch_id);

create index if not exists staging_quarantine_records_source_id_idx
  on public.staging_quarantine_records (source_id);

create index if not exists staging_quarantine_records_reason_idx
  on public.staging_quarantine_records (reason_code);

-- ----------------------------------------------------------------------------
-- 7. Row-Level Security (RLS) em todas as novas tabelas
-- ----------------------------------------------------------------------------
alter table public.staging_cross_references enable row level security;
alter table public.published_cross_references enable row level security;
alter table public.staging_biblical_places enable row level security;
alter table public.published_biblical_places enable row level security;
alter table public.staging_place_verse_links enable row level security;
alter table public.published_place_verse_links enable row level security;
alter table public.staging_quarantine_records enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_cross_references' and policyname = 'published_cross_references_public_select'
  ) then
    create policy published_cross_references_public_select on public.published_cross_references
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_biblical_places' and policyname = 'published_biblical_places_public_select'
  ) then
    create policy published_biblical_places_public_select on public.published_biblical_places
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_place_verse_links' and policyname = 'published_place_verse_links_public_select'
  ) then
    create policy published_place_verse_links_public_select on public.published_place_verse_links
      for select to anon, authenticated using (true);
  end if;
end
$$;

commit;
