# Palavra Viva IA

IA bíblica para pastores, pregadores e pessoas que buscam conforto, conversa e conselho bíblico em horas difíceis — construída com governança estrita, RAG auditado e revisão humana obrigatória.

- **Versão atual:** consulte [VERSION](./VERSION) (`0.1.0`) · [CHANGELOG.md](./CHANGELOG.md) · [CHECKLIST-FECHAMENTO.md](./CHECKLIST-FECHAMENTO.md)
- **Governança:** consulte [REGRAS.md](./REGRAS.md) para as **10 Regras Inegociáveis**, política de fontes/licenças e critérios de voz/avatar.

## Arquitetura (Stack Oficial)

- **Backend API (`backend/`):** Node.js + TypeScript + Fastify
- **Banco de Dados (`database/`):** PostgreSQL / Supabase com `pgvector` e Row-Level Security (RLS)
- **Agentes (`agents/`):** Python + LangGraph + Gemini via Google ADK + MCP
- **Web (`web/`):** React / Next.js (primeiro), seguido por Flutter consumindo o mesmo backend
- **Relatórios e Curadoria (`reports/`):** Relatórios de revisão por lote, estado real, pacote do pastor e carta de envio
- **Produção de Conteúdo (`content/`):** Roteiros de vídeo curto, folder institucional (Palavra Viva + FaceGospel) e calendário de 30 dias

## Os 5 Agentes

- **Esdras:** leitor e intérprete da Escritura, contexto histórico e camada de estudo
- **Paulo:** construtor de sermões (tema, texto-base, introdução, 3 pontos, aplicação, conclusão/apelo por público e tempo)
- **Barnabé:** consolador e conselheiro (com protocolo imediato de crise → CVV 188)
- **Timóteo:** discipulador (planos de leitura de 7, 21 e 30 dias)
- **Salomão:** sabedoria prática para decisões do dia a dia

## Status Atual — Versão `0.1.0` (Pré-lançamento · 0 Publicado)

- **Banco e migrations (`database/migrations/001`–`006`):** 32 tabelas em `public`, `pgvector 0.8.2` ativo, RLS aplicado, `98 MB` no Supabase com escrita liberada.
- **Lotes 1 a 5 em pré-revisão (`0` registros publicados):**
  - Lote 1 (Almeida 1911 — Domínio Público) e Lote 2 (Bíblia Livre — `CC BY 3.0 BR`) em staging no Supabase (`62.203` versículos).
  - Lote 3 (OpenBible.info — `CC BY 4.0`) e Lote 4 (STEPBible-Data — `CC BY 4.0`) arquivados fora do banco em `arquivo-lotes/` com checksums SHA-256 e restauração local 100% verificada.
  - Lote 5 (Festas Bíblicas, Chanukah e Religiões Comparadas — Domínio Público + `CC BY 4.0`) em staging no Supabase (`8` festas, `6` tradições / `18` temas, `4` quarentenas).
- **Pacote do Pastor pronto:** [reports/pacote-revisao-pastor-lotes-1-a-5.pdf](./reports/pacote-revisao-pastor-lotes-1-a-5.pdf), [reports/carta-envio-pastor-revisor.pdf](./reports/carta-envio-pastor-revisor.pdf) e [reports/relatorio-estado-atual-lotes-1-a-5.pdf](./reports/relatorio-estado-atual-lotes-1-a-5.pdf).
- **Backend Fastify:** RAG vazio respondendo explicitamente que não encontrou na base, guardrails ativos e versão única exposta em `GET /health`.
- **Produção de conteúdo:** [content/roteiros-video-curto.md](./content/roteiros-video-curto.md), [content/folder-institucional-palavra-viva-facegospel.pdf](./content/folder-institucional-palavra-viva-facegospel.pdf) e [content/calendario-30-dias.md](./content/calendario-30-dias.md).

## Comandos

```powershell
# Backend (Node.js + TypeScript + Fastify)
npm run typecheck
npm run build
npm test

# Verificação de banco (usa DATABASE_URL apenas do .env local)
npm run db:check

# Agentes Python (testes da fundação)
python -m unittest discover -s agents/tests -p "test_*.py" -v
```
