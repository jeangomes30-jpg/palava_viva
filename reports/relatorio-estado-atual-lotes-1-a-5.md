# Palavra Viva IA — Relatório de Estado Real (Lotes 1 a 5)

**Data da conferência ao vivo (UTC):** `2026-12-17T13:36:50Z` (17/12/2026, horário de Brasília)
**Banco verificado:** PostgreSQL `17.12` (Supabase) | Extensão `pgvector` `0.8.2` ativa | Tamanho total: **`98 MB`** (`103.200.435` bytes) | `default_transaction_read_only = off`
**Migrations aplicadas:** `001` a `006` (6/6 aplicadas e registradas em `public.schema_migrations`)

> **GARANTIA DE GOVERNANÇA (REGRA 9): NENHUM REGISTRO FOI PUBLICADO.**
> Todas as 10 tabelas `published_*` possuem exatamente **`0` registros** (`totalPublished = 0`).
> A tabela `batch_reviews` possui **`0` revisões registradas**, e nenhum dos 7 lotes em `ingestion_batches` possui `approved_by`, `approved_at` ou `published_at`.
> O backend em produção/fundação continua operando com RAG vazio, respondendo explicitamente que não encontrou na base.

---

## 1. Resumo Executivo por Lote (Lotes 1 a 5)

| Lote | `batch_code` | Conteúdo | Status no Banco (`ingestion_batches`) | Contagem em Staging / Arquivo | Publicado | Revisão Humana |
| ---: | --- | --- | --- | --- | ---: | --- |
| **1** | `lote-1-almeida-1911-gutenberg-62383` | Almeida Antiga 1911 (texto-base) | `in_review` (Supabase) | **31.103** versículos (66 livros, 1.189 capítulos; 0 embeddings) | **0** | Pendente (`aguardando_revisao`) |
| **2** | `lote-2-blivre-2018-ebible-porbr2018` | Bíblia Livre / BLIVRE 2018 | `in_review` (Supabase) | **31.100** versículos (66 livros, 1.189 capítulos; 0 embeddings) | **0** | Pendente (`aguardando_revisao`) |
| **3a** | `lote-3a-openbible-cross-references` | OpenBible.info — Referências Cruzadas | `arquivado_fora_do_banco` (`arquivo-lotes/`) | **344.799** referências cruzadas em arquivo verificado (0 linhas no Supabase) | **0** | Pendente (`aguardando_revisao`) |
| **3b** | `lote-3b-openbible-geocoding` | OpenBible.info — Geocodificação Bíblica | `arquivado_fora_do_banco` (`arquivo-lotes/`) | **1.342** lugares (1.335 com coordenadas, 7 em quarentena) + **8.742** ligações lugar–versículo em arquivo verificado (0 linhas no Supabase) | **0** | Pendente (`aguardando_revisao`) |
| **4** | `lote-4-stepbible-data-esdras` | STEPBible-Data (camada Esdras) | `arquivado_fora_do_banco` (`arquivo-lotes/`) | **447.743** palavras originais (305.648 AT + 142.095 NT), **17.001** números Strong, **22.717** léxicos, **2.565** morfologias + **16** quarentenas em arquivo verificado (0 linhas no Supabase) | **0** | Pendente (`aguardando_revisao`) |
| **5a** | `lote-5a-festas-biblicas-chanukah` | Festas Bíblicas e Chanukah | `in_review` (Supabase) | **8** festas bíblicas (Levítico 23 + Chanukah com João 10:22 e 1–2 Macabeus marcados como deuterocanônicos) | **0** | Pendente (`aguardando_revisao`) |
| **5b** | `lote-5b-religioes-comparadas` | Religiões Comparadas | `in_review` (Supabase) | **18** temas em **6** tradições (40 afirmações com fonte no Lote 5; 0 sem fonte) + **4** fontes barradas em `staging_quarantine_records` | **0** | Pendente (`aguardando_revisao`) |

> **Nota sobre o arquivamento dos Lotes 3 e 4:** Em 14/12/2026, para reduzir o uso do banco Supabase de `922 MB` para `98 MB` (liberando a escrita), os dados brutos de staging dos Lotes 3 e 4 foram exportados com integridade SHA-256 em `arquivo-lotes/data/` (rastreados em `arquivo-lotes/manifest.json`), com restauração integral testada em PostgreSQL local (`PGlite 0.6.3` / PostgreSQL `19.0`, 100% das contagens e amostras validadas). Metadados, licenças, atribuições e checksums permanecem registrados no Supabase.

---

## 2. Estado Completo das 32 Tabelas no Supabase (`public`)

### 2.1 Tabelas Publicadas (10 tabelas — TODAS ZERADAS)

| Tabela | Registros | Tamanho | Status |
| --- | ---: | ---: | --- |
| `published_scripture_verses` | **0** | 88 kB | Vazia (bloqueada sem revisão assinada) |
| `published_study_entries` | **0** | 80 kB | Vazia |
| `published_cross_references` | **0** | 56 kB | Vazia |
| `published_biblical_places` | **0** | 56 kB | Vazia |
| `published_place_verse_links` | **0** | 56 kB | Vazia |
| `published_word_tokens` | **0** | 56 kB | Vazia |
| `published_lexicon_entries` | **0** | 48 kB | Vazia |
| `published_morphology_codes` | **0** | 40 kB | Vazia |
| `published_biblical_feasts` | **0** | 40 kB | Vazia |
| `published_comparative_religions` | **0** | 40 kB | Vazia |
| **Total publicado** | **0** | — | **Zero publicação sem revisão pastoral** |

### 2.2 Tabelas de Staging (11 tabelas)

| Tabela | Registros no Supabase | Registros em `arquivo-lotes/` | Tamanho no Supabase | Observação |
| --- | ---: | ---: | ---: | --- |
| `staging_scripture_verses` | **62.203** | — | 84 MB | Lote 1 (`31.103`) + Lote 2 (`31.100`); `aguardando_revisao` |
| `staging_biblical_feasts` | **8** | — | 200 kB | Lote 5a (`aguardando_revisao`) |
| `staging_comparative_religions` | **18** | — | 200 kB | Lote 5b — 6 tradições / 18 temas (`aguardando_revisao`) |
| `staging_quarantine_records` | **4** | **23** | 112 kB | 4 fontes barradas do Lote 5 no banco + 23 quarentenas dos Lotes 3 e 4 no arquivo |
| `staging_cross_references` | **0** | **344.799** | 64 kB | Arquivado em `arquivo-lotes/data/staging_cross_references.csv.gz` |
| `staging_biblical_places` | **0** | **1.342** | 72 kB | Arquivado em `arquivo-lotes/data/staging_biblical_places.csv.gz` |
| `staging_place_verse_links` | **0** | **8.742** | 56 kB | Arquivado em `arquivo-lotes/data/staging_place_verse_links.csv.gz` |
| `staging_word_tokens` | **0** | **447.743** | 64 kB | Arquivado em `arquivo-lotes/data/staging_word_tokens.csv.gz` |
| `staging_lexicon_entries` | **0** | **22.717** | 48 kB | Arquivado em `arquivo-lotes/data/staging_lexicon_entries.csv.gz` |
| `staging_morphology_codes` | **0** | **2.565** | 40 kB | Arquivado em `arquivo-lotes/data/staging_morphology_codes.csv.gz` |
| `staging_study_entries` | **0** | — | 32 kB | Reservada para estudos futuros |

### 2.3 Governança, Auditoria, LGPD e Voz/Avatar (11 tabelas)

| Tabela | Registros | Tamanho | Observação |
| --- | ---: | ---: | --- |
| `schema_migrations` | **6** | 32 kB | Migrations `001` a `006` |
| `content_sources` | **7** | 48 kB | Todas com `production_eligible = false` e `attribution_required = true` |
| `ingestion_batches` | **7** | 184 kB | Lotes `1`, `2`, `3a`, `3b`, `4`, `5a`, `5b` |
| `batch_reviews` | **0** | 24 kB | Aguardando registro do parecer pastoral assinado |
| `agent_memories` | **0** | 48 kB | LGPD — sem uso em produção |
| `user_privacy_consents` | **0** | 32 kB | LGPD — sem usuários cadastrados |
| `conversations` | **0** | 32 kB | Fundação |
| `conversation_messages` | **0** | 32 kB | Fundação |
| `crisis_events_audit` | **0** | 32 kB | Auditoria do protocolo de crise (CVV 188) |
| `voice_profiles` | **0** | 24 kB | Reservada para Prompt 11 (voz/avatar) |
| `biblical_pronunciation_dictionary` | **0** | 32 kB | Reservada para Prompt 11 (pronúncia bíblica) |

---

## 3. Licenças e Atribuições Obrigatórias

Política permanente do projeto (`REGRAS.md`): **zero `CC BY-NC`**, **zero `CC BY-SA`**, **zero traduções protegidas sem licença formal por escrito** (ARC SBB atual, ARA, NAA, NVI, NVT, NTLH, ACF permanecem bloqueadas em código e banco).

| Fonte / Lote | Código em `content_sources` | Licença Verificada | Atribuição Obrigatória Registrada |
| --- | --- | --- | --- |
| **Almeida Antiga 1911** (Lote 1) | `almeida_1911_gutenberg_62383` | **Domínio Público** (`PUBLIC_DOMAIN`) | Domínio Público — A Biblia Sagrada, traduzida em portuguez por João Ferreira d’Almeida (Lisboa, 1911), Project Gutenberg eBook #62383. |
| **Bíblia Livre / BLIVRE 2018** (Lote 2) | `blivre_2018` | **CC BY 3.0 BR** (`CC_BY_3_0_BR`) | Todas as Escrituras em português citadas são da Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio, e Marco Teles, http://sites.google.com/site/biblialivre/ - fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil (http://creativecommons.org/licenses/by/3.0/br/). Reprodução permitida desde que devidamente mencionados fonte e autores. *(Crédito gravado em cada versículo.)* |
| **OpenBible.info — Referências Cruzadas** (Lote 3a) | `openbible_cross_references` | **CC BY 4.0** (`CC_BY_4_0`) | OpenBible.info Bible Cross References (https://www.openbible.info/labs/cross-references/), licenciado sob Creative Commons Attribution 4.0 International (CC BY 4.0), baseado em fontes em domínio público incluindo Treasury of Scripture Knowledge. |
| **OpenBible.info — Geocodificação** (Lote 3b) | `openbible_geocoding` | **CC BY 4.0** (`CC_BY_4_0`) *(elementos OSM sob ODbL 1.0)* | OpenBible.info Bible Geocoding Data (https://www.openbible.info/geo/ — github.com/openbibleinfo/Bible-Geocoding-Data), licenciado sob Creative Commons Attribution 4.0 International (CC BY 4.0). Elementos derivados do OpenStreetMap sob ODbL 1.0. |
| **STEPBible-Data** (Lote 4) | `stepbible_data` | **CC BY 4.0** (`CC_BY_4_0`) | Dados linguísticos, morfológicos e léxicos de STEP Bible (www.STEPBible.org), originalmente criados pela Tyndale House Cambridge e disponibilizados em github.com/STEPBible/STEPBible-Data sob licença Creative Commons Attribution 4.0 International (CC BY 4.0). |
| **Festas Bíblicas e Chanukah** (Lote 5a) | `lote5_festas_biblicas_curadoria_pd` | **Domínio Público** (`PUBLIC_DOMAIN`) | Domínio Público — Almeida 1911 (Gutenberg #62383), 1–2 Macabeus deuterocanônicos (Gutenberg #124), Flávio Josefo (Gutenberg #2848) e Encyclopædia Britannica 1911 (verbetes Hanukkah, Passover, Pentecost, Atonement, Tabernacles). |
| **Religiões Comparadas** (Lote 5b) | `lote5_religioes_comparadas_pd_ccby` | **Domínio Público + CC BY 4.0** (`CC_BY_4_0`) | Domínio Público (EB 1911: Hebrew Religion, Roman Catholic Church, Orthodox Eastern Church, Mahommedan Religion; Alcorão trad. J. M. Rodwell Gutenberg #3434; Allan Kardec, *Le Livre des Esprits*, 1857) + CC BY 4.0: ORO, Ari Pedro. *A desterritorialização das religiões afro-brasileiras*. Horizontes Antropológicos, ano 1, n. 3, 1995 (SciELO Brasil, DOI: 10.1590/S0104-71831995000300006). |

---

## 4. Anomalias Conhecidas e Itens em Quarentena (Sem Edição Silenciosa)

Nenhuma anomalia foi corrigida ou preenchida artificialmente — todas foram preservadas com transparência para decisão do revisor humano:

1. **Lote 1 — Almeida 1911:**
   - **Oseias 11:5:** texto fundido ao versículo 11:4 na fonte Gutenberg #62383 (`verse_gap`).
   - **Marcos 4:31 / 4:34:** numeração duplicada de `4:31` após `4:33` (linha 119357) e lacuna em `4:34` (`duplicate_verse_number` + `verse_gap`).
   - **Marcadores editoriais originais:** `18.411` versículos preservam notas `[1]`/`[A]` e `13.209` preservam `_itálicos_` literais da edição de 1911.
2. **Lote 2 — Bíblia Livre (BLIVRE 2018):**
   - **Marcos 5:19:** ausente na fonte VPL (`verse_gap`).
   - **Atos 28:29:** registro vazio na fonte oficial (`empty_verse` — omitido do staging sem invenção de texto).
   - **Diferenças estruturais entre Lote 1 e Lote 2:** `31.097` referências em comum; `6` presentes só no Lote 1 (`JUI 5:32`, `1SA 20:43`, `1RE 22:54`, `MAR 5:19`, `ACT 28:29`, `3JO 1:15`) e `3` presentes só no Lote 2 (`OSE 11:5`, `MAR 4:34`, `2CO 13:14`).
3. **Lote 3 — OpenBible.info:**
   - **7 lugares sem coordenadas** em quarentena (`Azazel`, `Bamah`, `Biziothiah`, `Holy Place 1`, `Most Holy Place 1`, `Nod`, `Nohah` — `coord_status = missing`).
   - **Pendências de cobertura derivadas dos Lotes 1 e 2:** `123` xrefs e `2` ligações lugar–versículo pendentes contra o Lote 1; `18` xrefs e `0` ligações pendentes contra o Lote 2.
4. **Lote 4 — STEPBible-Data:**
   - **16 registros em quarentena:** `14` ocorrências massoréticas `=Q(K)` (*Ketiv velo Qere*, sem forma Qere) + `2` conjuntos excluídos por licença (`Tagged-Bibles/TTESV` por `CC BY-NC`; `Tagged-Bibles/Arabic Bibles` por `CC BY-SA` e fora de escopo).
   - **Divergência de versificação:** `119` versículos distintos contra o Lote 1 e `120` contra o Lote 2, majoritariamente sobrescritos de Salmos numerados como `verse = 0`.
5. **Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas:**
   - **4 fontes barradas em quarentena no Supabase (`staging_quarantine_records`):** `LLCC World Religions` (`CC BY-NC-SA 4.0`), `Sefaria William Davidson Talmud Shabbat 21b` (`CC-BY-NC`), `SciELO Lewgoy 2008 / Giumbelli 2003` (`CC BY-NC 4.0`) e `JewishEncyclopedia.com` (`All rights reserved` no wrapper web).
   - **6 lacunas documentadas:** divergência fariseus/saduceus em Levítico 23:11 (Primícias); costumes rabínicos contemporâneos em Rosh Hashanah; substituição da edição Sefaria CC-BY-NC pela EB 1911 em Chanukah; EB 1911 anterior ao Concílio Vaticano II (Catolicismo); uso exclusivo de Kardec 1857 após barrar artigos CC BY-NC (Espiritismo); e fontes rituais adicionais de Candomblé/Umbanda barradas por `CC BY-NC`.

---

## 5. O Que Falta Para Publicar (Caminho Crítico)

Nenhuma promoção para tabelas `published_*` pode ocorrer antes de concluir, em ordem:

1. **Revisão pastoral e teológica assinada (Bloqueador nº 1 — Regra 9):**
   - Envio do pacote (`reports/pacote-revisao-pastor-lotes-1-a-5.pdf`), da carta de envio (`reports/carta-envio-pastor-revisor.pdf`) e dos 5 relatórios individuais ao pastor/teólogo revisor.
   - Recebimento do parecer assinado com decisões para cada ponto em aberto e gravação auditável em `public.batch_reviews` e `public.ingestion_batches` (`approved_by`, `approved_at`).
2. **Definição de capacidade de banco para restauração dos Lotes 3 e 4:**
   - Os Lotes 3 e 4 (~824 MB descompactados com índices quando em banco) exigem plano de banco adequado antes de serem restaurados de `arquivo-lotes/` para promoção controlada.
3. **Prompt 8 — Geração de embeddings e MVP interno:**
   - Configurar `GEMINI_API_KEY` real no `.env` local (atualmente em placeholder; 0 embeddings gerados em staging).
   - Promover somente os lotes formalmente aprovados, gerar embeddings `vector(768)` reais e validar o RAG estrito em MVP interno antes de qualquer acesso externo.
4. **Etapas pós-MVP registradas em backlog:**
   - **Prompt 11:** Voz neural premium `pt-BR` + dicionário de pronúncia bíblica + avatar ultra-realista com *lip-sync* e autorização escrita se houver pessoa real.
   - **Governança de repositório e marca:** renomear o repositório remoto de `palava_viva_ai` para `palavra-viva`, torná-lo privado e criar o Instagram dedicado da Palavra Viva.
