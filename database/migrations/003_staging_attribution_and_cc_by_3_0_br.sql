-- ============================================================================
-- Palavra Viva — Migration 003: Atribuição em Staging e Licença CC BY 3.0 BR
-- Prompt 3:
--   1) Adiciona coluna explícita attribution_text em staging_scripture_verses
--      para que o crédito CC BY acompanhe cada registro desde o staging.
--   2) Inclui 'CC_BY_3_0_BR' (Creative Commons Atribuição 3.0 Brasil — uso
--      comercial permitido, licença oficial verificada da Bíblia Livre 2018)
--      nas constraints de licença, mantendo proibição estrita de CC BY-NC e
--      traduções protegidas sem licença.
-- Estritamente idempotente. SEM CONTEÚDO REAL nesta migration.
-- ============================================================================

begin;

alter table public.staging_scripture_verses
  add column if not exists attribution_text text not null default '';

-- Atualiza constraint de license_code em content_sources de forma idempotente
do $$
declare
  v_conname text;
begin
  select c.conname into v_conname
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'content_sources'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%license_code%'
    and pg_get_constraintdef(c.oid) not like '%CC_BY_3_0_BR%'
  limit 1;

  if v_conname is not null then
    execute format('alter table public.content_sources drop constraint %I', v_conname);
  end if;

  if not exists (
    select 1 from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'content_sources'
      and c.conname = 'content_sources_license_code_check'
  ) then
    alter table public.content_sources
      add constraint content_sources_license_code_check
      check (
        license_code in (
          'PUBLIC_DOMAIN',
          'CC_BY_4_0',
          'CC_BY_3_0_BR',
          'LICENSED_COMMERCIAL'
        )
      );
  end if;
end
$$;

-- Atualiza constraint de license_code em staging_scripture_verses de forma idempotente
do $$
declare
  v_conname text;
begin
  select c.conname into v_conname
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'staging_scripture_verses'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) like '%license_code%'
    and pg_get_constraintdef(c.oid) not like '%CC_BY_3_0_BR%'
  limit 1;

  if v_conname is not null then
    execute format('alter table public.staging_scripture_verses drop constraint %I', v_conname);
  end if;

  if not exists (
    select 1 from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'staging_scripture_verses'
      and c.conname = 'staging_scripture_verses_license_code_check'
  ) then
    alter table public.staging_scripture_verses
      add constraint staging_scripture_verses_license_code_check
      check (
        license_code in (
          'PUBLIC_DOMAIN',
          'CC_BY_4_0',
          'CC_BY_3_0_BR',
          'LICENSED_COMMERCIAL'
        )
      );
  end if;
end
$$;

commit;
