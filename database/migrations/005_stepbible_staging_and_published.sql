-- ============================================================================
-- Palavra Viva — Migration 005: Camada de Estudo STEPBible (Tokens, Léxicos e Morfologia)
-- Prompt 5 (Lote 4 — STEPBible-Data CC BY 4.0 em Staging):
--   - Tabelas separadas de staging e publicação para:
--       1) palavras/tokens originais (hebraico, aramaico, grego) + lema + Strong + morfologia
--       2) léxicos estendidos de Strong (TBESH / TBESG)
--       3) expansão de códigos morfológicos (TEHMC / TEGMC)
--   - Expande dataset_kind em staging_quarantine_records para incluir STEPBible e
--     conjuntos excluídos por licença (ex.: TTESV CC BY-NC).
--   - Não altera nem apaga registros dos Lotes 1, 2 e 3.
--   - Estritamente idempotente. RLS ativo em todas as tabelas. SEM CONTEÚDO REAL.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Tokens Originais (Hebraico / Aramaico / Grego) — Staging
-- ----------------------------------------------------------------------------
create table if not exists public.staging_word_tokens (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  source_ref_raw text not null,
  testament text not null check (testament in ('old_testament', 'new_testament')),
  language_code text not null check (language_code in ('hebrew', 'aramaic', 'greek')),
  book_code text not null,
  chapter smallint not null check (chapter > 0),
  verse smallint not null check (verse >= 0),
  token_position smallint not null check (token_position > 0),
  token_type text not null,
  surface_form text not null,
  transliteration text,
  lemma text,
  gloss text,
  strong_number text,
  strong_raw text,
  morphology_code text,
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
  constraint staging_word_tokens_unique unique (batch_id, source_ref_raw)
);

create index if not exists staging_word_tokens_batch_id_idx
  on public.staging_word_tokens (batch_id);

create index if not exists staging_word_tokens_source_id_idx
  on public.staging_word_tokens (source_id);

create index if not exists staging_word_tokens_ref_idx
  on public.staging_word_tokens (book_code, chapter, verse, token_position);

create index if not exists staging_word_tokens_strong_idx
  on public.staging_word_tokens (strong_number)
  where strong_number is not null;

create index if not exists staging_word_tokens_review_status_idx
  on public.staging_word_tokens (review_status);

-- ----------------------------------------------------------------------------
-- 2. Tokens Originais — Publicados (inicia vazia até revisão humana)
-- ----------------------------------------------------------------------------
create table if not exists public.published_word_tokens (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  source_ref_raw text not null,
  testament text not null check (testament in ('old_testament', 'new_testament')),
  language_code text not null check (language_code in ('hebrew', 'aramaic', 'greek')),
  book_code text not null,
  chapter smallint not null check (chapter > 0),
  verse smallint not null check (verse >= 0),
  token_position smallint not null check (token_position > 0),
  token_type text not null,
  surface_form text not null,
  transliteration text,
  lemma text,
  gloss text,
  strong_number text,
  strong_raw text,
  morphology_code text,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_word_tokens_unique unique (source_id, source_ref_raw)
);

create index if not exists published_word_tokens_batch_id_idx
  on public.published_word_tokens (batch_id);

create index if not exists published_word_tokens_source_id_idx
  on public.published_word_tokens (source_id);

create index if not exists published_word_tokens_ref_idx
  on public.published_word_tokens (book_code, chapter, verse, token_position);

create index if not exists published_word_tokens_strong_idx
  on public.published_word_tokens (strong_number)
  where strong_number is not null;

-- ----------------------------------------------------------------------------
-- 3. Léxicos Estendidos de Strong (TBESH / TBESG) — Staging e Publicados
-- ----------------------------------------------------------------------------
create table if not exists public.staging_lexicon_entries (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  entry_key text not null,
  language_code text not null check (language_code in ('hebrew', 'aramaic', 'greek')),
  extended_strong text not null,
  disambiguated_strong text not null,
  unified_strong text,
  lemma text not null,
  transliteration text,
  morphology_code text,
  gloss text,
  definition text,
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
  constraint staging_lexicon_entries_unique unique (batch_id, entry_key)
);

create index if not exists staging_lexicon_entries_batch_id_idx
  on public.staging_lexicon_entries (batch_id);

create index if not exists staging_lexicon_entries_source_id_idx
  on public.staging_lexicon_entries (source_id);

create index if not exists staging_lexicon_entries_strong_idx
  on public.staging_lexicon_entries (extended_strong);

create table if not exists public.published_lexicon_entries (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  entry_key text not null,
  language_code text not null check (language_code in ('hebrew', 'aramaic', 'greek')),
  extended_strong text not null,
  disambiguated_strong text not null,
  unified_strong text,
  lemma text not null,
  transliteration text,
  morphology_code text,
  gloss text,
  definition text,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_lexicon_entries_unique unique (source_id, entry_key)
);

create index if not exists published_lexicon_entries_batch_id_idx
  on public.published_lexicon_entries (batch_id);

create index if not exists published_lexicon_entries_source_id_idx
  on public.published_lexicon_entries (source_id);

create index if not exists published_lexicon_entries_strong_idx
  on public.published_lexicon_entries (extended_strong);

-- ----------------------------------------------------------------------------
-- 4. Expansão de Códigos Morfológicos (TEHMC / TEGMC) — Staging e Publicados
-- ----------------------------------------------------------------------------
create table if not exists public.staging_morphology_codes (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  language_code text not null check (language_code in ('hebrew', 'aramaic', 'greek')),
  morph_code text not null,
  expansion text not null,
  summary text,
  explanation text,
  example text,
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
  constraint staging_morphology_codes_unique unique (batch_id, language_code, morph_code)
);

create index if not exists staging_morphology_codes_batch_id_idx
  on public.staging_morphology_codes (batch_id);

create index if not exists staging_morphology_codes_source_id_idx
  on public.staging_morphology_codes (source_id);

create table if not exists public.published_morphology_codes (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null,
  language_code text not null check (language_code in ('hebrew', 'aramaic', 'greek')),
  morph_code text not null,
  expansion text not null,
  summary text,
  explanation text,
  example text,
  source_name text not null,
  license_code text not null check (
    license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC_BY_3_0_BR', 'LICENSED_COMMERCIAL')
  ),
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  constraint published_morphology_codes_unique unique (source_id, language_code, morph_code)
);

create index if not exists published_morphology_codes_batch_id_idx
  on public.published_morphology_codes (batch_id);

create index if not exists published_morphology_codes_source_id_idx
  on public.published_morphology_codes (source_id);

-- ----------------------------------------------------------------------------
-- 5. Expande dataset_kind permitido em staging_quarantine_records (idempotente)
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
    and pg_get_constraintdef(c.oid) not like '%word_token%'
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
          'excluded_dataset'
        )
      );
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 5.1 Permite verse = 0 (sobrescritos canônicos dos Salmos no TM) de forma idempotente
-- ----------------------------------------------------------------------------
do $$
declare
  v_conname text;
  v_tbl text;
begin
  foreach v_tbl in array array['staging_word_tokens', 'published_word_tokens'] loop
    select c.conname into v_conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = v_tbl
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) like '%verse > 0%'
    limit 1;

    if v_conname is not null then
      execute format('alter table public.%I drop constraint %I', v_tbl, v_conname);
      execute format('alter table public.%I add constraint %I check (verse >= 0)', v_tbl, v_tbl || '_verse_check');
    end if;
  end loop;
end
$$;

-- ----------------------------------------------------------------------------
-- 6. Row-Level Security (RLS) em todas as novas tabelas
-- ----------------------------------------------------------------------------
alter table public.staging_word_tokens enable row level security;
alter table public.published_word_tokens enable row level security;
alter table public.staging_lexicon_entries enable row level security;
alter table public.published_lexicon_entries enable row level security;
alter table public.staging_morphology_codes enable row level security;
alter table public.published_morphology_codes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_word_tokens' and policyname = 'published_word_tokens_public_select'
  ) then
    create policy published_word_tokens_public_select on public.published_word_tokens
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_lexicon_entries' and policyname = 'published_lexicon_entries_public_select'
  ) then
    create policy published_lexicon_entries_public_select on public.published_lexicon_entries
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_morphology_codes' and policyname = 'published_morphology_codes_public_select'
  ) then
    create policy published_morphology_codes_public_select on public.published_morphology_codes
      for select to anon, authenticated using (true);
  end if;
end
$$;

commit;
