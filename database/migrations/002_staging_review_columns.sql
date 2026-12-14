-- ============================================================================
-- Palavra Viva — Migration 002: Campos de Revisão Humana e Embeddings em Staging
-- Prompt 2: Adiciona colunas explícitas de tradução/edição, fonte, licença,
-- status de revisão ('aguardando_revisao'), checksum/coleta do lote e estrutura
-- de embeddings pendentes em staging (sem alterar tabelas publicadas).
-- Estritamente idempotente. SEM CONTEÚDO REAL nesta migration.
-- ============================================================================

begin;

-- 1. Metadados de coleta, checksum e status de embeddings no lote de ingestão
alter table public.ingestion_batches
  add column if not exists source_url text;

alter table public.ingestion_batches
  add column if not exists source_checksum_sha256 text;

alter table public.ingestion_batches
  add column if not exists collected_at timestamptz;

alter table public.ingestion_batches
  add column if not exists embedding_status text not null default 'embeddings_pendentes';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'ingestion_batches_embedding_status_check'
  ) then
    alter table public.ingestion_batches
      add constraint ingestion_batches_embedding_status_check
      check (embedding_status in ('embeddings_pendentes', 'gerado', 'erro'));
  end if;
end
$$;

-- 2. Campos obrigatórios de governança e revisão em cada registro de staging
alter table public.staging_scripture_verses
  add column if not exists translation_edition text not null default '';

alter table public.staging_scripture_verses
  add column if not exists source_name text not null default '';

alter table public.staging_scripture_verses
  add column if not exists license_code text not null default 'PUBLIC_DOMAIN';

alter table public.staging_scripture_verses
  add column if not exists review_status text not null default 'aguardando_revisao';

alter table public.staging_scripture_verses
  add column if not exists embedding vector(768);

alter table public.staging_scripture_verses
  add column if not exists embedding_status text not null default 'embeddings_pendentes';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'staging_scripture_verses_license_code_check'
  ) then
    alter table public.staging_scripture_verses
      add constraint staging_scripture_verses_license_code_check
      check (license_code in ('PUBLIC_DOMAIN', 'CC_BY_4_0', 'LICENSED_COMMERCIAL'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'staging_scripture_verses_review_status_check'
  ) then
    alter table public.staging_scripture_verses
      add constraint staging_scripture_verses_review_status_check
      check (review_status in ('aguardando_revisao', 'aprovado', 'rejeitado', 'ajuste_solicitado'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'staging_scripture_verses_embedding_status_check'
  ) then
    alter table public.staging_scripture_verses
      add constraint staging_scripture_verses_embedding_status_check
      check (embedding_status in ('embeddings_pendentes', 'gerado', 'erro'));
  end if;
end
$$;

create index if not exists staging_scripture_verses_review_status_idx
  on public.staging_scripture_verses (review_status);

create index if not exists staging_scripture_verses_embedding_status_idx
  on public.staging_scripture_verses (embedding_status);

commit;
