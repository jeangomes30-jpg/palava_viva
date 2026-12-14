-- ============================================================================
-- Palavra Viva — Migration 001: Fundação do Schema (PostgreSQL / Supabase)
-- Prompt 0/1: Estrutura idempotente (DDL), governança de lotes, versão da base,
-- RAG com pgvector, memória LGPD, perfis de voz/pronúncia (Prompt 11) e RLS.
-- SEM CONTEÚDO REAL nesta migration. Reexecutar não duplica nem apaga dados.
-- ============================================================================

begin;

-- 1. Extensão vetorial para busca semântica RAG (pgvector)
create extension if not exists vector;

-- ----------------------------------------------------------------------------
-- 1.1 Controle interno de migrations aplicadas (RLS ativo, acesso restrito)
-- ----------------------------------------------------------------------------
create table if not exists public.schema_migrations (
  version text primary key,
  checksum text not null,
  applied_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Catálogo de Fontes e Controle Estrito de Licenças (Regras 2, 3, 9)
--    Proíbe em banco fontes CC BY-NC e textos protegidos sem licença.
-- ----------------------------------------------------------------------------
create table if not exists public.content_sources (
  id bigint generated always as identity primary key,
  source_code text not null unique,
  display_name text not null,
  content_kind text not null check (
    content_kind in (
      'scripture_canonical',
      'scripture_deuterocanonical',
      'lexicon_morphology',
      'cross_reference',
      'geography',
      'commentary',
      'biblical_feast',
      'comparative_religion'
    )
  ),
  license_code text not null check (
    license_code in (
      'PUBLIC_DOMAIN',
      'CC_BY_4_0',
      'LICENSED_COMMERCIAL'
    )
  ),
  attribution_required boolean not null default true,
  attribution_text text not null,
  source_url text,
  license_document_ref text,
  production_eligible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_sources_licensed_requires_doc check (
    license_code <> 'LICENSED_COMMERCIAL' or license_document_ref is not null
  )
);

-- ----------------------------------------------------------------------------
-- 3. Lotes de Ingestão, Versão da Base e Revisão Humana Obrigatória
--    Nenhum lote pode ser aprovado ou publicado sem revisor humano registrado.
-- ----------------------------------------------------------------------------
create table if not exists public.ingestion_batches (
  id bigint generated always as identity primary key,
  batch_code text not null unique,
  base_version text not null default '0.1.0',
  source_id bigint not null references public.content_sources(id) on delete restrict,
  status text not null default 'draft' check (
    status in (
      'draft',
      'staging_loaded',
      'in_review',
      'approved',
      'published',
      'rejected',
      'rolled_back'
    )
  ),
  record_count integer not null default 0 check (record_count >= 0),
  review_report jsonb not null default '{}'::jsonb,
  created_by text not null,
  approved_by text,
  approved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ingestion_batches_human_approval_required check (
    status not in ('approved', 'published')
    or (approved_by is not null and approved_at is not null)
  ),
  constraint ingestion_batches_published_timestamp_required check (
    status <> 'published' or published_at is not null
  )
);

create index if not exists ingestion_batches_source_id_idx
  on public.ingestion_batches (source_id);

create index if not exists ingestion_batches_status_idx
  on public.ingestion_batches (status);

create index if not exists ingestion_batches_base_version_idx
  on public.ingestion_batches (base_version);

create table if not exists public.batch_reviews (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  reviewer_name text not null,
  reviewer_role text not null check (
    reviewer_role in ('pastor', 'theologian', 'editor')
  ),
  decision text not null check (
    decision in ('approved', 'changes_requested', 'rejected')
  ),
  notes text not null,
  reviewed_at timestamptz not null default now()
);

create index if not exists batch_reviews_batch_id_idx
  on public.batch_reviews (batch_id);

-- ----------------------------------------------------------------------------
-- 4. Escrituras — Staging (nunca consultado pelo RAG de produção)
-- ----------------------------------------------------------------------------
create table if not exists public.staging_scripture_verses (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null default '0.1.0',
  book_code text not null,
  book_name text not null,
  testament text not null check (
    testament in ('old_testament', 'new_testament', 'deuterocanonical')
  ),
  chapter smallint not null check (chapter > 0),
  verse smallint not null check (verse > 0),
  verse_text text not null check (length(btrim(verse_text)) > 0),
  is_deuterocanonical boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_scripture_unique_ref unique (batch_id, book_code, chapter, verse),
  constraint staging_scripture_deuterocanonical_consistency check (
    (testament = 'deuterocanonical') = is_deuterocanonical
  )
);

create index if not exists staging_scripture_verses_batch_id_idx
  on public.staging_scripture_verses (batch_id);

create index if not exists staging_scripture_verses_source_id_idx
  on public.staging_scripture_verses (source_id);

-- ----------------------------------------------------------------------------
-- 5. Escrituras — Publicadas (única fonte bíblica consultada pelo RAG)
--    Tabela inicia estritamente VAZIA na fundação.
-- ----------------------------------------------------------------------------
create table if not exists public.published_scripture_verses (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null default '0.1.0',
  book_code text not null,
  book_name text not null,
  testament text not null check (
    testament in ('old_testament', 'new_testament', 'deuterocanonical')
  ),
  chapter smallint not null check (chapter > 0),
  verse smallint not null check (verse > 0),
  verse_text text not null check (length(btrim(verse_text)) > 0),
  is_deuterocanonical boolean not null default false,
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  search_tsv tsvector generated always as (
    to_tsvector('portuguese', book_name || ' ' || verse_text)
  ) stored,
  embedding vector(768),
  published_at timestamptz not null default now(),
  constraint published_scripture_unique_ref unique (source_id, book_code, chapter, verse),
  constraint published_scripture_deuterocanonical_consistency check (
    (testament = 'deuterocanonical') = is_deuterocanonical
  )
);

create index if not exists published_scripture_verses_batch_id_idx
  on public.published_scripture_verses (batch_id);

create index if not exists published_scripture_verses_source_id_idx
  on public.published_scripture_verses (source_id);

create index if not exists published_scripture_verses_ref_idx
  on public.published_scripture_verses (book_code, chapter, verse);

create index if not exists published_scripture_verses_base_version_idx
  on public.published_scripture_verses (base_version);

create index if not exists published_scripture_verses_search_tsv_idx
  on public.published_scripture_verses using gin (search_tsv);

create index if not exists published_scripture_verses_embedding_hnsw_idx
  on public.published_scripture_verses using hnsw (embedding vector_cosine_ops);

-- ----------------------------------------------------------------------------
-- 6. Camada de Estudo (Esdras, Festas/Chanukah, Religiões Comparadas)
--    Staging e Publicado com identificação clara de comentário vs escritura.
-- ----------------------------------------------------------------------------
create table if not exists public.staging_study_entries (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete cascade,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null default '0.1.0',
  entry_kind text not null check (
    entry_kind in (
      'lexicon_morphology',
      'cross_reference',
      'geography',
      'commentary',
      'biblical_feast',
      'comparative_religion'
    )
  ),
  title text not null,
  body text not null check (length(btrim(body)) > 0),
  related_references jsonb not null default '[]'::jsonb,
  strong_code text,
  original_lemma text,
  is_commentary boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint staging_study_commentary_flag check (
    entry_kind <> 'commentary' or is_commentary = true
  )
);

create index if not exists staging_study_entries_batch_id_idx
  on public.staging_study_entries (batch_id);

create index if not exists staging_study_entries_source_id_idx
  on public.staging_study_entries (source_id);

create table if not exists public.published_study_entries (
  id bigint generated always as identity primary key,
  batch_id bigint not null references public.ingestion_batches(id) on delete restrict,
  source_id bigint not null references public.content_sources(id) on delete restrict,
  base_version text not null default '0.1.0',
  entry_kind text not null check (
    entry_kind in (
      'lexicon_morphology',
      'cross_reference',
      'geography',
      'commentary',
      'biblical_feast',
      'comparative_religion'
    )
  ),
  title text not null,
  body text not null check (length(btrim(body)) > 0),
  related_references jsonb not null default '[]'::jsonb,
  strong_code text,
  original_lemma text,
  is_commentary boolean not null default false,
  attribution_text text not null,
  metadata jsonb not null default '{}'::jsonb,
  search_tsv tsvector generated always as (
    to_tsvector('portuguese', title || ' ' || body)
  ) stored,
  embedding vector(768),
  published_at timestamptz not null default now(),
  constraint published_study_commentary_flag check (
    entry_kind <> 'commentary' or is_commentary = true
  )
);

create index if not exists published_study_entries_batch_id_idx
  on public.published_study_entries (batch_id);

create index if not exists published_study_entries_source_id_idx
  on public.published_study_entries (source_id);

create index if not exists published_study_entries_kind_idx
  on public.published_study_entries (entry_kind);

create index if not exists published_study_entries_strong_idx
  on public.published_study_entries (strong_code)
  where strong_code is not null;

create index if not exists published_study_entries_search_tsv_idx
  on public.published_study_entries using gin (search_tsv);

create index if not exists published_study_entries_embedding_hnsw_idx
  on public.published_study_entries using hnsw (embedding vector_cosine_ops);

-- ----------------------------------------------------------------------------
-- 7. Conversas, Privacidade (LGPD), Memória por Agente e Auditoria de Crise
-- ----------------------------------------------------------------------------
create table if not exists public.user_privacy_consents (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  consent_type text not null check (
    consent_type in (
      'conversation_history',
      'agent_memory',
      'voice_interaction'
    )
  ),
  granted boolean not null,
  policy_version text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint user_privacy_consents_unique_type unique (user_id, consent_type)
);

create index if not exists user_privacy_consents_user_id_idx
  on public.user_privacy_consents (user_id);

create table if not exists public.conversations (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  agent_code text not null check (
    agent_code in ('esdras', 'paulo', 'barnabe', 'timoteo', 'salomao')
  ),
  title text,
  crisis_interrupted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists conversations_user_id_idx
  on public.conversations (user_id);

create index if not exists conversations_user_agent_idx
  on public.conversations (user_id, agent_code)
  where deleted_at is null;

create table if not exists public.conversation_messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references public.conversations(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('user', 'assistant', 'system_guardrail')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  rag_grounded boolean not null default false,
  crisis_protocol_triggered boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists conversation_messages_conversation_id_idx
  on public.conversation_messages (conversation_id, created_at);

create index if not exists conversation_messages_user_id_idx
  on public.conversation_messages (user_id);

create table if not exists public.agent_memories (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  agent_code text not null check (
    agent_code in ('esdras', 'paulo', 'barnabe', 'timoteo', 'salomao')
  ),
  memory_key text not null,
  memory_summary text not null,
  embedding vector(768),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint agent_memories_unique_key unique (user_id, agent_code, memory_key)
);

create index if not exists agent_memories_user_agent_idx
  on public.agent_memories (user_id, agent_code);

create index if not exists agent_memories_embedding_hnsw_idx
  on public.agent_memories using hnsw (embedding vector_cosine_ops);

create table if not exists public.crisis_events_audit (
  id bigint generated always as identity primary key,
  conversation_id bigint references public.conversations(id) on delete set null,
  user_id uuid not null,
  agent_code text not null check (
    agent_code in ('esdras', 'paulo', 'barnabe', 'timoteo', 'salomao')
  ),
  trigger_category text not null check (
    trigger_category in ('suicidal_ideation', 'self_harm', 'acute_emergency')
  ),
  cvv_188_displayed boolean not null default true check (cvv_188_displayed = true),
  created_at timestamptz not null default now()
);

create index if not exists crisis_events_audit_conversation_id_idx
  on public.crisis_events_audit (conversation_id);

create index if not exists crisis_events_audit_user_id_idx
  on public.crisis_events_audit (user_id);

-- ----------------------------------------------------------------------------
-- 8. Fundação de Voz Neural pt-BR, Pronúncia Bíblica e Avatar (Prompt 11)
--    Voz/likeness de pessoa real exige autorização escrita registrada.
-- ----------------------------------------------------------------------------
create table if not exists public.voice_profiles (
  id bigint generated always as identity primary key,
  agent_code text not null check (
    agent_code in ('esdras', 'paulo', 'barnabe', 'timoteo', 'salomao')
  ),
  mode text not null default 'default',
  provider text not null,
  voice_id text not null,
  locale text not null default 'pt-BR',
  prosody_config jsonb not null default '{}'::jsonb,
  barge_in_enabled boolean not null default true,
  avatar_config jsonb not null default '{}'::jsonb,
  is_real_person_likeness boolean not null default false,
  written_authorization_ref text,
  naturalness_approved_by text,
  naturalness_approved_at timestamptz,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint voice_profiles_unique_agent_mode unique (agent_code, mode),
  constraint voice_profiles_likeness_requires_auth check (
    is_real_person_likeness = false or written_authorization_ref is not null
  ),
  constraint voice_profiles_active_requires_naturalness_approval check (
    is_active = false
    or (naturalness_approved_by is not null and naturalness_approved_at is not null)
  )
);

create table if not exists public.biblical_pronunciation_dictionary (
  id bigint generated always as identity primary key,
  version text not null,
  term text not null,
  ipa text not null,
  ssml_alias text,
  language_origin text not null check (
    language_origin in ('hebrew', 'aramaic', 'greek', 'portuguese')
  ),
  notes text,
  batch_id bigint references public.ingestion_batches(id) on delete restrict,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  constraint biblical_pronunciation_unique_version_term unique (version, term)
);

create index if not exists biblical_pronunciation_dictionary_batch_id_idx
  on public.biblical_pronunciation_dictionary (batch_id);

-- ----------------------------------------------------------------------------
-- 9. Row-Level Security (RLS) — Obrigatório e idempotente em todas as tabelas
-- ----------------------------------------------------------------------------
alter table public.schema_migrations enable row level security;
alter table public.content_sources enable row level security;
alter table public.ingestion_batches enable row level security;
alter table public.batch_reviews enable row level security;
alter table public.staging_scripture_verses enable row level security;
alter table public.published_scripture_verses enable row level security;
alter table public.staging_study_entries enable row level security;
alter table public.published_study_entries enable row level security;
alter table public.user_privacy_consents enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.agent_memories enable row level security;
alter table public.crisis_events_audit enable row level security;
alter table public.voice_profiles enable row level security;
alter table public.biblical_pronunciation_dictionary enable row level security;

-- Criação idempotente de policies (reexecução não apaga nem duplica nada)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'content_sources' and policyname = 'content_sources_public_select'
  ) then
    create policy content_sources_public_select on public.content_sources
      for select to anon, authenticated
      using (production_eligible = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_scripture_verses' and policyname = 'published_scripture_verses_public_select'
  ) then
    create policy published_scripture_verses_public_select on public.published_scripture_verses
      for select to anon, authenticated
      using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'published_study_entries' and policyname = 'published_study_entries_public_select'
  ) then
    create policy published_study_entries_public_select on public.published_study_entries
      for select to anon, authenticated
      using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'voice_profiles' and policyname = 'voice_profiles_public_select'
  ) then
    create policy voice_profiles_public_select on public.voice_profiles
      for select to anon, authenticated
      using (is_active = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'biblical_pronunciation_dictionary' and policyname = 'pronunciation_dictionary_public_select'
  ) then
    create policy pronunciation_dictionary_public_select on public.biblical_pronunciation_dictionary
      for select to anon, authenticated
      using (approved_by is not null and approved_at is not null);
  end if;

  -- Tabelas privadas do usuário (LGPD)
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_privacy_consents' and policyname = 'user_privacy_consents_select'
  ) then
    create policy user_privacy_consents_select on public.user_privacy_consents
      for select to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_privacy_consents' and policyname = 'user_privacy_consents_insert'
  ) then
    create policy user_privacy_consents_insert on public.user_privacy_consents
      for insert to authenticated
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_privacy_consents' and policyname = 'user_privacy_consents_update'
  ) then
    create policy user_privacy_consents_update on public.user_privacy_consents
      for update to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'conversations' and policyname = 'conversations_select'
  ) then
    create policy conversations_select on public.conversations
      for select to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'conversations' and policyname = 'conversations_insert'
  ) then
    create policy conversations_insert on public.conversations
      for insert to authenticated
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'conversations' and policyname = 'conversations_update'
  ) then
    create policy conversations_update on public.conversations
      for update to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'conversations' and policyname = 'conversations_delete'
  ) then
    create policy conversations_delete on public.conversations
      for delete to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'conversation_messages' and policyname = 'conversation_messages_select'
  ) then
    create policy conversation_messages_select on public.conversation_messages
      for select to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'conversation_messages' and policyname = 'conversation_messages_insert'
  ) then
    create policy conversation_messages_insert on public.conversation_messages
      for insert to authenticated
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'agent_memories' and policyname = 'agent_memories_select'
  ) then
    create policy agent_memories_select on public.agent_memories
      for select to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'agent_memories' and policyname = 'agent_memories_insert'
  ) then
    create policy agent_memories_insert on public.agent_memories
      for insert to authenticated
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'agent_memories' and policyname = 'agent_memories_update'
  ) then
    create policy agent_memories_update on public.agent_memories
      for update to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'agent_memories' and policyname = 'agent_memories_delete'
  ) then
    create policy agent_memories_delete on public.agent_memories
      for delete to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'crisis_events_audit' and policyname = 'crisis_events_audit_select'
  ) then
    create policy crisis_events_audit_select on public.crisis_events_audit
      for select to authenticated
      using ((select auth.uid()) = user_id);
  end if;
end
$$;

commit;
