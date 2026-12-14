# Banco de Dados — PostgreSQL / Supabase + pgvector

## Migrations

- [001_initial_schema.sql](./migrations/001_initial_schema.sql): fundação completa do schema (DDL puro, **zero conteúdo real inserido** no Prompt 0).

## Garantias de Governança no Banco

1. **Licenciamento estrito (`content_sources`):** Apenas `PUBLIC_DOMAIN`, `CC_BY_4_0` e `LICENSED_COMMERCIAL` (com `license_document_ref` obrigatório) são aceitos. Fontes `CC BY-NC` ou textos protegidos sem licença são bloqueados já na restrição `CHECK`.
2. **Separação Staging vs. Publicado:** Lotes entram exclusivamente em `staging_scripture_verses` e `staging_study_entries`. O RAG de produção consulta apenas `published_scripture_verses` e `published_study_entries`.
3. **Aprovação humana obrigatória (`ingestion_batches` + `batch_reviews`):** Uma constraint impede o status `approved` ou `published` sem `approved_by` e `approved_at`.
4. **Identificação explícita:** Comentários exigem `is_commentary = true`; textos deuterocanônicos (ex.: 1–2 Macabeus no contexto histórico de Chanukah) exigem `is_deuterocanonical = true` e `testament = 'deuterocanonical'`.
5. **LGPD e RLS:** Todas as tabelas em `public` possuem Row-Level Security ativo, com políticas por `(select auth.uid()) = user_id` nas tabelas privadas e índices explícitos em todas as chaves estrangeiras.
6. **Voz e Avatar (Prompt 11):** `voice_profiles` bloqueia `is_real_person_likeness = true` sem `written_authorization_ref` e bloqueia ativação (`is_active = true`) sem aprovação de naturalidade (`naturalness_approved_by` / `naturalness_approved_at`).
