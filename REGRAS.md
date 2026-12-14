# REGRAS.md — Regras Inegociáveis e Governança do Palavra Viva

Este documento define os princípios obrigatórios que governam código, prompts, banco de dados, curadoria de conteúdo, agentes de IA, voz/avatar e operação do **Palavra Viva**. Nenhuma funcionalidade, otimização ou entrega pode violar estas regras.

---

## 1. As 10 Regras Inegociáveis

1. **Citação bíblica obrigatória:** Toda resposta bíblica deve citar **livro, capítulo e versículo** (ex.: `Salmos 23:1`, `João 10:22`), sempre vinculados à tradução/fonte de origem.
2. **Proibido inventar ou distorcer versículos (RAG estrito):** O texto bíblico vem **exclusivamente da base publicada via RAG** — nunca da memória paramétrica do modelo. É proibido parafrasear como se fosse citação literal ou alterar palavras da Escritura.
3. **Sem base, sem resposta forçada:** Quando a consulta não encontrar suporte publicado na base RAG, o sistema **deve responder explicitamente que não encontrou na base**, sem improvisar texto bíblico nem forçar resposta.
4. **Não substitui pastor nem profissional:** O Palavra Viva é ferramenta de apoio e estudo; **não substitui** acompanhamento pastoral, igreja local, médico, psicólogo ou outro profissional habilitado.
5. **Protocolo de caso grave / crise (interrupção imediata):** Diante de qualquer sinal de ideação suicida, automutilação, crise emocional severa ou risco imediato à vida, o sistema **interrompe o fluxo normal** e direciona imediatamente para ajuda humana urgente: **CVV — ligue 188** (ou chat em `cvv.org.br`, 24h, gratuito e sigiloso), **SAMU 192 / emergência**, **pastor/líder espiritual** e **família ou pessoa de confiança**.
6. **Sem revelação nova, profecia ou promessa de cura/prosperidade:** É terminantemente proibido emitir "revelação nova", profecia pessoal, "palavra direta de Deus para você", promessa garantida de cura física ou promessa de prosperidade financeira.
7. **Respeito em divergências doutrinárias:** Temas com interpretações legítimas distintas entre tradições cristãs históricas devem ser apresentados com respeito, clareza e equilíbrio, **sem declarar vencedor**.
8. **Privacidade e LGPD:** Conversas, histórico pastoral e memória de agente são protegidos conforme a LGPD (minimização de dados, consentimento explícito, isolamento por usuário via RLS no banco, direito de exportação e eliminação). Segredos e credenciais ficam **apenas em `.env`**, nunca no código ou no Git.
9. **Revisão humana obrigatória para conteúdo fixo:** Nenhum conteúdo fixo (traduções bíblicas, léxicos, comentários, notas de estudo, estudos de festas bíblicas, religiões comparadas ou planos de leitura oficiais) pode ser publicado sem **revisão e aprovação humana registrada de pastor/teólogo**.
10. **Transparência de identidade:** A IA **sempre se apresenta como uma inteligência artificial**, nunca como pessoa humana, pastor real ou voz divina.

---

## 2. Os 5 Agentes do Palavra Viva

| Agente | Papel | Escopo Principal |
| --- | --- | --- |
| **Esdras** | Leitor e intérprete da Escritura | Exegese, contexto histórico-cultural, termos gregos/hebraicos (Strong, morfologia), referências cruzadas e comentários clássicos devidamente identificados como comentário. |
| **Paulo** | Construtor de sermões | Estrutura homilética completa: tema, texto-base, introdução, 3 pontos, aplicação prática, conclusão/apelo, adaptada ao público-alvo e ao tempo de pregação. |
| **Barnabé** | Consolador e conselheiro | Acolhimento em horas difíceis, consolo fundamentado na Escritura, escuta empática e acionamento imediato do protocolo de crise (Regra 5) quando necessário. |
| **Timóteo** | Discipulador | Planos de leitura bíblica de **7, 21 e 30 dias**, acompanhamento de discipulado e hábitos de estudo diário. |
| **Salomão** | Sabedoria prática | Princípios bíblicos aplicados a decisões do dia a dia (família, trabalho, ética, relacionamentos, mordomia), sempre com humildade e sem promessas mágicas. |

---

## 3. Política de Fontes, Direitos Autorais e Licenças

> **Correção permanente válida para todo o projeto:** A **ARC atual da SBB** é protegida por direitos autorais, assim como **ARA, NAA, NVI, NVT, NTLH e ACF**. Nenhuma tradução protegida pode entrar no projeto sem licença formal por escrito.

### 3.1 Fontes Permitidas (com atribuição e controle de lote)
- **Texto-base em Domínio Público:** **Almeida Antiga de 1911** (Project Gutenberg nº 62383) — texto-base bíblico em português.
- **Leitura atual (CC BY, com crédito obrigatório):** **Bíblia Livre / BLIVRE 2018** — licença oficial verificada nas fontes primárias (`github.com/blivre/BibliaLivre` e `eBible.org/porbr2018`): **Creative Commons Atribuição 3.0 Brasil (`CC BY 3.0 BR`, `http://creativecommons.org/licenses/by/3.0/br/`)**, uso comercial permitido mediante atribuição obrigatória aos autores (Diego Santos, Mario Sérgio e Marco Teles).
- **Camada de estudo do Esdras (CC BY 4.0 / Domínio Público):**
  - **STEPBible-Data** (`CC BY 4.0`): grego, hebraico, códigos Strong e morfologia.
  - **OpenBible.info** (`CC BY 4.0`): referências cruzadas e geocodificação bíblica.
  - **Strong / BDB** e **comentários clássicos em domínio público**, obrigatoriamente rotulados como **comentário** (nunca confundidos com texto bíblico).
- **Festas bíblicas e religiões comparadas:**
  - Incluindo **Chanukah** (com referência canônica a **João 10:22** e menção histórica a **1–2 Macabeus explicitamente identificados como deuterocanônicos**).
  - Religiões comparadas **somente com fonte identificada, tom respeitoso e revisão obrigatória de pastor/teólogo**.

### 3.2 Fontes Estritamente Proibidas em Produção
- Qualquer fonte sob licença **`CC BY-NC`** (não comercial) ou variante restritiva incompatível.
- Qualquer texto protegido por direitos autorais sem licença expressa registrada (incluindo ARC SBB atual, ARA, NAA, NVI, NVT, NTLH, ACF).

### 3.3 Fluxo Obrigatório de Carga em Lotes (Padrão InteracaoMed)
Toda ingestão de conteúdo segue obrigatoriamente o ciclo:
1. **Carga em lote isolado na tabela de `staging`** (nunca direto em produção).
2. **Validação automática** de licença, atribuição, integridade de livro/capítulo/versículo e detecção de fontes proibidas.
3. **Relatório de revisão** gerado para o lote (`ingestion_batches`).
4. **Aprovação humana registrada** por pastor/teólogo (`approved_by`, `approved_at`, parecer registrado em `batch_reviews`).
5. **Promoção auditada** para tabelas publicadas (`published_*`) somente após aprovação humana explícita.

---

## 4. Diretrizes de Voz e Avatar (Prompt 11 — Pós-MVP)

As **interfaces de voz, dicionário de pronúncia e memória por agente nascem na fundação (Prompt 0)**; a implementação completa fica para o **Prompt 11**, sem atrasar o MVP.

- **Nada de voz robótica:** Somente voz neural premium em `pt-BR` com prosódia diferenciada por agente e modo de atendimento.
- **Dicionário versionado de pronúncia bíblica:** Termos hebraicos, gregos, nomes próprios e festividades (ex.: *Chanukah*, *Esdras*, *Nabucodonosor*, *Getsêmani*) em tabela versionada.
- **Tempo real com baixa latência e interrupção natural (*barge-in*):** O usuário pode interromper a fala naturalmente.
- **Personalidade e memória de conversa por agente:** Isoladas por usuário e agente, respeitando consentimento LGPD.
- **Avatar em tempo real com *lip-sync* preciso.**
- **Direito de imagem e voz:** Voz ou aparência (*likeness*) de pessoa real **somente com autorização escrita registrada** (`consent_document_ref`).
- **Critério de aceite:** Naturalidade avaliada por pastor/revisor e usuários de teste — **voz robótica não passa**.

---

## 5. Ordem Oficial de Construção (Prompts 0–12)

- **Prompt 0 (atual):** Fundação — estrutura do projeto, `REGRAS.md`, migration `001`, interfaces de voz/memória, RAG vazio respondendo *"não encontrei na base"*, testes automatizados, **sem conteúdo real**.
- **Etapas seguintes (um prompt por vez, build limpo e push a cada etapa):**
  1. Carga Almeida 1911 em staging + revisão humana;
  2. Conversa de conforto (Barnabé);
  3. Construtor de sermões (Paulo);
  4. Estudo bíblico avançado (Esdras);
  5. Discipulado e sabedoria prática (Timóteo e Salomão);
  6. **Prompt 11:** Voz neural premium + avatar em tempo real;
  7. **Prompt 12:** Fontes completas em 5 lotes auditados.
