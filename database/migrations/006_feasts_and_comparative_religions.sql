-- ============================================================================
-- Palavra Viva — Migration 006: Festas Bíblicas, Chanukah e Religiões Comparadas
-- Prompt 6 (Lote 5 em Staging):
--   - Tabelas separadas de staging e publicação para:
--       1) festas bíblicas (Levítico 23 + Chanukah com 1–2 Macabeus marcados
--          como deuterocanônicos e Flávio Josefo / EB 1911 em Domínio Público)
--       2) religiões comparadas (visão factual e respeitosa com afirmações
--          rastreadas por fonte e divergências marcadas explicitamente)
--   - Permite 'CC0_1_0' nas constraints de licença (mantendo proibição estrita
--     de CC BY-NC e textos protegidos sem licença).
--   - Não altera nem apaga registros dos Lotes 1, 2, 3 e 4.
--   - Estritamente idempotente. RLS ativo em todas as tabelas. SEM CONTEÚDO REAL.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Festas Bíblicas e Chanukah — Staging
-- ----------------------------------------------------------------------------
create table if not exists public.staging_biblical_feasts (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  feast_slug text not null,
  name_pt text not null check (length(btrim(name_pt)) > 0),
  name_hebrew text not null check (length(btrim(name_hebrew)) > 0),
  transliteration text not null,
  calendar_season text not null,
  duration_days smallint not null check (duration_days > 0),
  meaning_summary text not null check (length(btrim(meaning_summary)) > 0),
  observance_summary text not null check (length(btrim(observance_summary)) > 0),
  canonical_references jsonb not null default '[]'::jsonb,
  deuterocanonical_references jsonb not null default '[]'::jsonb,
  historical_references jsonb not null default '[]'::jsonb,
  sourced_claims jsonb not null default '[]'::jsonb,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'CC0_1_0', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  review_status text not null default 'aguardando_revisao' check (
    review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado')
  ),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_biblical_feasts_unique unique (batch_id, feast_slug)
);

create index if not exists staging_biblical_feasts_batch_id_idx
  on public.staging_biblical_feasts (batch_id);

create index if not exists staging_biblical_feasts_source_id_idx
  on public.staging_biblical_feasts (source_id);

create index if not exists staging_biblical_feasts_review_status_idx
  on public.staging_biblical_feasts (review_status);

-- ----------------------------------------------------------------------------
-- 2. Festas Bíblicas e Chanukah — Publicadas (inicia vazia até revisão humana)
-- ----------------------------------------------------------------------------
create table if not exists public.published_biblical_feasts (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  feast_slug text not null,
  name_pt text not null check (length(btrim(name_pt)) > 0),
  name_hebrew text not null check (length(btrim(name_hebrew)) > 0),
  transliteration text not null,
  calendar_season text not null,
  duration_days smallint not null check (duration_days > 0),
  meaning_summary text not null check (length(btrim(meaning_summary)) > 0),
  observance_summary text not null check (length(btrim(observance_summary)) > 0),
  canonical_references jsonb not null default '[]'::jsonb,
  deuterocanonical_references jsonb not null default '[]'::jsonb,
  historical_references jsonb not null default '[]'::jsonb,
  sourced_claims jsonb not null default '[]'::jsonb,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'CC0_1_0', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_biblical_feasts_unique unique (source_id, feast_slug)
);

create index if not exists published_biblical_feasts_batch_id_idx
  on public.published_biblical_feasts (batch_id);

create index if not exists published_biblical_feasts_source_id_idx
  on public.published_biblical_feasts (source_id);

-- ----------------------------------------------------------------------------
-- 3. Religiões Comparadas — Staging
-- ----------------------------------------------------------------------------
create table if not exists public.staging_comparative_religions (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  tradition_slug text not null,
  topic_slug text not null,
  tradition_name_pt text not null check (length(btrim(tradition_name_pt)) > 0),
  topic_title_pt text not null check (length(btrim(topic_title_pt)) > 0),
  factual_summary text not null check (length(btrim(factual_summary)) > 0),
  is_doctrinal_divergence boolean not null default false,
  divergence_note text,
  canonical_references jsonb not null default '[]'::jsonb,
  sourced_claims jsonb not null default '[]'::jsonb,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'CC0_1_0', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  review_status text not null default 'aguardando_revisao' check (
    review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado')
  ),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_comparative_religions_unique unique (batch_id, tradition_slug, topic_slug),
  constraint staging_comparative_divergence_note_check check (
    is_doctrinal_divergence = false or (divergence_note is not null and length(btrim(divergence_note)) > 0)
  )
);

create index if not exists staging_comparative_religions_batch_id_idx
  on public.staging_comparative_religions (batch_id);

create index if not exists staging_comparative_religions_source_id_idx
  on public.staging_comparative_religions (source_id);

create index if not exists staging_comparative_religions_tradition_idx
  on public.staging_comparative_religions (tradition_slug);

create index if not exists staging_comparative_religions_review_status_idx
  on public.staging_comparative_religions (review_status);

-- ----------------------------------------------------------------------------
-- 4. Religiões Comparadas — Publicadas (inicia vazia até revisão humana)
-- ----------------------------------------------------------------------------
create table if not exists public.published_comparative_religions (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  tradition_slug text not null,
  topic_slug text not null,
  tradition_name_pt text not null check (length(btrim(tradition_name_pt)) > 0),
  topic_title_pt text not null check (length(btrim(topic_title_pt)) > 0),
  factual_summary text not null check (length(btrim(factual_summary)) > 0),
  is_doctrinal_divergence boolean not null default false,
  divergence_note text,
  canonical_references jsonb not null default '[]'::jsonb,
  sourced_claims jsonb not null default '[]'::jsonb,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'CC0_1_0', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_comparative_religions_unique unique (source_id, tradition_slug, topic_slug)
);

create index if not exists published_comparative_religions_batch_id_idx
  on public.published_comparative_religions (batch_id);

create index if not exists published_comparative_religions_source_id_idx
  on public.published_comparative_religions (source_id);

-- ----------------------------------------------------------------------------
-- 5. Expande dataset_kind em staging_quarantine_records e CC0_1_0 em content_sources
-- ----------------------------------------------------------------------------
do $$
declare
  v_conname text;
begin
  select c.conname into v_conname
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'staging_quarantine_records'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%dataset_kind%'
    and pg_get_constraintdef(c.oid) not like '%biblical_feast%'
  limit 1;

  if v_conname is not null then
    execute format('alter table public.staging_quarantine_records drop constraint %I', v_conname);
  end if;

  if not exists (
    select 1 from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'staging_quarantine_records'
      and c.conname = 'staging_quarantine_records_dataset_kind_check'
  ) then
    alter table public.staging_quarantine_records
      add constraint staging_quarantine_records_dataset_kind_check
      check (
        dataset_kind in (
          'cross_reference',
          'biblical_place',
          'place_verse_link',
          'word_token',
          'lexicon_entry',
          'morphology_code',
          'excluded_dataset',
          'biblical_feast',
          'comparative_religion',
          'rejected_source'
        )
      );
  end if;

  -- Permite CC0_1_0 em content_sources de forma idempotente
  select c.conname into v_conname
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'content_sources'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%license_code%'
    and pg_get_constraintdef(c.oid) not like '%CC0_1_0%'
  limit 1;

  if v_conname is not null then
    execute format('alter table public.content_sources drop constraint %I', v_conname);
    alter table public.content_sources
      add constraint content_sources_license_code_check
      check (
        license_code in (
          'PUBLIC_DOMAIN',
          'CC_BY_4_0',
          'CC_BY_3_0_BR',
          'CC0_1_0',
          'LICENSED_COMMERCIAL'
        )
      );
  end if;

  -- Permite status 'arquivado_fora_do_banco' em ingestion_batches de forma idempotente
  select c.conname into v_conname
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'ingestion_batches'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%staging_loaded%'
    and pg_get_constraintdef(c.oid) not like '%arquivado_fora_do_banco%'
  limit 1;

  if v_conname is not null then
    execute format('alter table public.ingestion_batches drop constraint %I', v_conname);
    alter table public.ingestion_batches
      add constraint ingestion_batches_status_check
      check (
        status in (
          'draft',
          'staging_loaded',
          'in_review',
          'approved',
          'published',
          'rejected',
          'rolled_back',
          'arquivado_fora_do_banco'
        )
      );
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 6. Row-Level Security (RLS) em todas as novas tabelas
-- ----------------------------------------------------------------------------
alter table public.staging_biblical_feasts enable row level security;
alter table public.published_biblical_feasts enable row level security;
alter table public.staging_comparative_religions enable row level security;
alter table public.published_comparative_religions enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_biblical_feasts' and policyname = 'published_biblical_feasts_public_select'
  ) then
    create policy published_biblical_feasts_public_select on public.published_biblical_feasts
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_comparative_religions' and policyname = 'published_comparative_religions_public_select'
  ) then
    create policy published_comparative_religions_public_select on public.published_comparative_religions
      for select to anon, authenticated using (true);
  end if;
end
$$;

commit;
