# Checklist de Fechamento de Versão — Palavra Viva IA (`v0.1.0`)

**Versão fechada:** `0.1.0` (fonte única: [VERSION](./VERSION))
**Tag Git:** `v0.1.0`
**Data do fechamento:** 17 de dezembro de 2026
**Política de publicação:** **Nenhuma fonte publicada sem revisão pastoral assinada (Regra 9).**

---

## 1. Estado Real do Banco e Repositório

- [x] Conexão ao Supabase verificada ao vivo (`PostgreSQL 17.12`, `pgvector 0.8.2`, `98 MB`, `default_transaction_read_only = off`).
- [x] Todas as 6 migrations (`001` a `006`) aplicadas e registradas em `public.schema_migrations` (`32` tabelas em `public`).
- [x] Lotes 1, 2 e 5 conferidos em staging no Supabase (`31.103` + `31.100` versículos; `8` festas bíblicas; `18` temas em `6` tradições; `4` fontes barradas em quarentena).
- [x] Lotes 3 e 4 com status `arquivado_fora_do_banco` em `arquivo-lotes/` (checksums SHA-256 em `arquivo-lotes/manifest.json` e restauração local 100% testada).
- [x] **Base publicada zerada:** `0` registros em todas as 10 tabelas `published_*` e `0` registros em `batch_reviews`.
- [x] Relatório completo de estado gerado em [reports/relatorio-estado-atual-lotes-1-a-5.md](./reports/relatorio-estado-atual-lotes-1-a-5.md) e `.pdf`, com tabelas, contagens, licenças/atribuições (Almeida 1911 Domínio Público, Bíblia Livre `CC BY 3.0 BR`, OpenBible e STEPBible `CC BY 4.0`, Lote 5 PD + SciELO `CC BY 4.0`), anomalias conhecidas e caminho crítico para publicação.

## 2. Pacote do Pastor

- [x] Pacote consolidado de revisão dos Lotes 1 a 5 conferido e atualizado em [reports/pacote-revisao-pastor-lotes-1-a-5.md](./reports/pacote-revisao-pastor-lotes-1-a-5.md) e `.pdf`.
- [x] Todos os 5 relatórios individuais anexos presentes em `reports/` (`.md` e `.pdf`).
- [x] Carta de envio ao pastor/teólogo revisor em `pt-BR` gerada em [reports/carta-envio-pastor-revisor.md](./reports/carta-envio-pastor-revisor.md) e `.pdf`, explicando o que revisar, como marcar aprovado/reprovado/ajustes e onde assinar.

## 3. Produção de Conteúdo — Vídeo, Folder e Calendário

- [x] Roteiros de vídeo curto (30 a 60s) para os 5 agentes (Esdras, Paulo, Barnabé, Timóteo, Salomão) em [content/roteiros-video-curto.md](./content/roteiros-video-curto.md), com livro/capítulo/versículo, gancho nos 2 primeiros segundos, pergunta final e 3 a 5 hashtags de busca.
- [x] Folder institucional conjunto **Palavra Viva IA + FaceGospel** em [content/folder-institucional-palavra-viva-facegospel.md](./content/folder-institucional-palavra-viva-facegospel.md) e `.pdf`, contendo capa, o que é, os 5 agentes, princípios inegociáveis, status honesto de pré-lançamento, redes sociais reais (`@jcgomes012022`, Facebook `Jean Gomes`, TikTok `@palavra_viva_ai`, sem inventar YouTube nem site) e QR code real da página pública (`content/qr-pagina-publica.png` e `.svg`).
- [x] Calendário de conteúdo de 30 dias em [content/calendario-30-dias.md](./content/calendario-30-dias.md) com tema, versículo, agente e formato.
- [x] Nenhum material promete data de lançamento, download ou acesso que não existe.
- [x] Todo vídeo e folder declara explicitamente conteúdo gerado por IA.

## 4. Controle de Versão

- [x] Fonte única de versão criada em [VERSION](./VERSION) (`0.1.0`).
- [x] Paridade verificada entre `VERSION`, `package.json`, `backend/package.json`, `agents/pyproject.toml` e resposta de `GET /health` (`backend/src/config/version.ts`).
- [x] [CHANGELOG.md](./CHANGELOG.md) criado com o histórico completo da `0.1.0` e lista de pendências.
- [x] Tag Git anotada `v0.1.0` criada e enviada ao remoto.

## 5. Qualidade e Segurança

- [x] `npm run typecheck` limpo (sem erros).
- [x] `npm test` limpo (todos os testes automatizados passando, incluindo paridade de versão e `/health`).
- [x] `npm run build` limpo.
- [x] Nenhum segredo no Git; `.env` ignorado por `.gitignore`; `DATABASE_URL` somente no `.env` local.
- [x] Commit e push realizados no branch `main` + tag `v0.1.0`.

---

## 6. Pendências Registradas (Fora desta Versão `v0.1.0`)

- [ ] **Revisão pastoral assinada:** envio do pacote ao pastor/teólogo revisor, devolução assinada e registro formal em `public.batch_reviews` e `public.ingestion_batches`.
- [ ] **Prompt 8 — Embeddings e MVP interno:** configurar `GEMINI_API_KEY` real no `.env` local, gerar embeddings `vector(768)`, promover somente os lotes aprovados e validar o MVP interno (e avaliar plano de banco para restauração dos Lotes 3 e 4).
- [ ] **Voz e avatar ultra-realista (Prompt 11):** voz neural premium `pt-BR`, dicionário versionado de pronúncia bíblica e avatar em tempo real com *lip-sync* (exigindo autorização escrita se houver pessoa real).
- [ ] **Repositório GitHub:** renomear o repositório remoto de `palava_viva_ai` para `palavra-viva` e torná-lo **privado**.
- [ ] **Redes sociais:** criar o **Instagram dedicado** da Palavra Viva IA.
