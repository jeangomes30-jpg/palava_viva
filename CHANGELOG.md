# CHANGELOG — Palavra Viva IA

Todas as mudanças relevantes do projeto **Palavra Viva IA** são registradas neste arquivo.
O versionamento segue [Semantic Versioning (SemVer)](https://semver.org/lang/pt-BR/), com fonte única de versão em [VERSION](./VERSION).

---

## [0.1.0] — 2026-12-17

Fechamento da versão `0.1.0` de pré-lançamento com fundação técnica, 5 lotes de fontes abertas/licenciadas preparados em staging/arquivo (com **0 registros publicados**), pacote completo para revisão pastoral assinada, estrutura de produção de conteúdo e controle de versão centralizado.

### Adicionado

- **Fundação e Governança (`Prompt 0`):**
  - Estrutura de monorepo (`backend/`, `database/`, `agents/`, `web/`, `reports/`, `content/`), `.env.example`, `.gitignore` e [REGRAS.md](./REGRAS.md) com as **10 Regras Inegociáveis**.
  - Backend Fastify + TypeScript com os 5 agentes oficiais (**Esdras, Paulo, Barnabé, Timóteo e Salomão**), guardrails ativos (protocolo de crise → CVV 188, bloqueio de profecia/revelação/promessa de cura, transparência de identidade de IA e validação estrita de licenças) e **RAG vazio** respondendo explicitamente que não encontrou na base.
  - Interfaces preparatórias de voz neural, dicionário de pronúncia bíblica, avatar e memória LGPD (para implementação completa no Prompt 11).
  - Fundação dos agentes em Python (`agents/palavra_viva_agents/`) + testes automatizados.
- **Banco de Dados PostgreSQL / Supabase (`Prompt 1` e migrations `001`–`006`):**
  - 32 tabelas em `public`, extensão `pgvector` `0.8.2`, RLS ativo, separação rígida `staging_*` vs. `published_*` e restrições de banco impedindo aprovação/publicação sem `approved_by` e `approved_at`.
  - Migrations `001` a `006` aplicadas e validadas com idempotência.
- **Ingestão Auditada em Staging — Lotes 1 a 5 (`0` publicados):**
  - **Lote 1 — Almeida Antiga 1911** (`PUBLIC_DOMAIN`, Gutenberg #62383): 66 livros, 1.189 capítulos, 31.103 versículos em `staging_scripture_verses` (`73/73` amostras literais OK).
  - **Lote 2 — Bíblia Livre / BLIVRE 2018** (`CC_BY_3_0_BR`, atribuição gravada em cada versículo): 66 livros, 1.189 capítulos, 31.100 versículos em `staging_scripture_verses` (`73/73` amostras literais OK).
  - **Lote 3 — OpenBible.info** (`CC_BY_4_0`; elementos OSM sob ODbL 1.0): 344.799 referências cruzadas, 1.342 lugares (1.335 com coordenadas + 7 em quarentena) e 8.742 ligações lugar–versículo (`arquivado_fora_do_banco` em `arquivo-lotes/` com SHA-256 e restauração local 100% testada).
  - **Lote 4 — STEPBible-Data / Camada do Esdras** (`CC_BY_4_0`): 447.743 palavras originais (hebraico, aramaico, grego), 17.001 códigos Strong, 22.717 entradas de léxico, 2.565 códigos morfológicos e 16 registros em quarentena (`arquivado_fora_do_banco` em `arquivo-lotes/` com SHA-256 e restauração local 100% testada).
  - **Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas** (14 fontes `PUBLIC_DOMAIN` + 1 fonte `CC_BY_4_0` puro): 8 festas bíblicas (incl. Chanukah com João 10:22 e 1–2 Macabeus marcados como deuterocanônicos), 6 tradições / 18 temas, 40 afirmações com fonte (`0` sem fonte) e 4 fontes barradas em `staging_quarantine_records`.
  - Arquivamento dos Lotes 3 e 4 reduziu o banco Supabase de `922 MB` para `98 MB` (`default_transaction_read_only = off`).
- **Relatórios e Pacote do Pastor (`reports/`):**
  - Relatórios individuais de revisão dos Lotes 1 a 5 (`.md` e `.pdf`).
  - Pacote consolidado de revisão do pastor/teólogo ([pacote-revisao-pastor-lotes-1-a-5.md](./reports/pacote-revisao-pastor-lotes-1-a-5.md) e `.pdf`).
  - Relatório de estado real conferido ao vivo em 17/12/2026 ([relatorio-estado-atual-lotes-1-a-5.md](./reports/relatorio-estado-atual-lotes-1-a-5.md) e `.pdf`).
  - Carta de envio ao pastor/teólogo revisor em `pt-BR` ([carta-envio-pastor-revisor.md](./reports/carta-envio-pastor-revisor.md) e `.pdf`).
- **Produção de Conteúdo — Pré-lançamento (`content/`):**
  - Roteiros de vídeo curto (30 a 60s) para os 5 agentes ([content/roteiros-video-curto.md](./content/roteiros-video-curto.md)), com citações literais verificadas na Bíblia Livre (`CC BY 3.0 BR`), gancho nos 2 primeiros segundos, pergunta final, 3 a 5 hashtags de busca e selo obrigatório de IA.
  - Folder institucional conjunto **Palavra Viva IA + FaceGospel** ([content/folder-institucional-palavra-viva-facegospel.md](./content/folder-institucional-palavra-viva-facegospel.md) e `.pdf`) com redes sociais reais e QR code oficial da página pública (`qr-pagina-publica.png` e `.svg`).
  - Calendário editorial de 30 dias ([content/calendario-30-dias.md](./content/calendario-30-dias.md)).
- **Controle de Versão:**
  - Fonte única de versão em [VERSION](./VERSION) (`0.1.0`), lida por `backend/src/config/version.ts`, exposta em `GET /health` e validada em testes automatizados contra `package.json`, `backend/package.json` e `agents/pyproject.toml`.
  - [CHECKLIST-FECHAMENTO.md](./CHECKLIST-FECHAMENTO.md) e tag anotada `v0.1.0`.

### Governança e Segurança

- **Zero publicação sem revisão pastoral assinada:** todas as 10 tabelas `published_*` possuem `0` registros; `batch_reviews = 0`.
- **Zero segredos no Git:** `.env` ignorado por `.gitignore`; `DATABASE_URL` e credenciais mantidas exclusivamente no `.env` local.
- **Zero fontes proibidas:** bloqueio ativo em código e banco para `CC BY-NC`, `CC BY-SA` e traduções protegidas sem licença (ARC SBB, ARA, NAA, NVI, NVT, NTLH, ACF).

### Pendências Registradas (Próximas Versões)

1. **Revisão pastoral e teológica assinada (Bloqueador para publicação):** envio e devolução assinada do pacote `reports/pacote-revisao-pastor-lotes-1-a-5.pdf` com registro em `public.batch_reviews`.
2. **Prompt 8 — Embeddings e MVP interno:** configurar `GEMINI_API_KEY` real no `.env` local, gerar embeddings `vector(768)`, promover somente os lotes formalmente aprovados e validar o MVP interno (incluindo plano de banco adequado caso os Lotes 3 e 4 sejam restaurados).
3. **Voz neural premium e avatar ultra-realista (Prompt 11):** implementação de voz neural `pt-BR` sem timbre robótico, dicionário de pronúncia bíblica e avatar com *lip-sync* (com autorização escrita registrada caso utilize voz/imagem de pessoa real).
4. **Repositório GitHub:** renomear o repositório remoto de `palava_viva_ai` para `palavra-viva` e alterá-lo para **privado**.
5. **Redes sociais:** criar o **Instagram dedicado** da Palavra Viva IA.
