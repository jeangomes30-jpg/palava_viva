# Palavra Viva

IA bíblica para pastores, pregadores e pessoas que buscam conforto, conversa e conselho bíblico em horas difíceis — construída com governança estrita, RAG auditado e revisão humana obrigatória.

Consulte [REGRAS.md](./REGRAS.md) para as **10 Regras Inegociáveis**, política de fontes/licenças e critérios de voz/avatar.

## Arquitetura (Stack Oficial)

- **Backend API (`backend/`):** Node.js + TypeScript + Fastify
- **Banco de Dados (`database/`):** PostgreSQL / Supabase com `pgvector` e Row-Level Security (RLS)
- **Agentes (`agents/`):** Python + LangGraph + Gemini via Google ADK + MCP
- **Web (`web/`):** React / Next.js (primeiro), seguido por Flutter consumindo o mesmo backend

## Os 5 Agentes

- **Esdras:** leitor e intérprete da Escritura, contexto histórico e camada de estudo
- **Paulo:** construtor de sermões (tema, texto-base, introdução, 3 pontos, aplicação, conclusão/apelo por público e tempo)
- **Barnabé:** consolador e conselheiro (com protocolo imediato de crise → CVV 188)
- **Timóteo:** discipulador (planos de leitura de 7, 21 e 30 dias)
- **Salomão:** sabedoria prática para decisões do dia a dia

## Status Atual — Prompt 0 (Fundação)

- Estrutura do monorepo, `.env.example` e `.gitignore`
- `REGRAS.md` com as 10 regras inegociáveis, política de licenças e fluxo de lotes em staging
- `database/migrations/001_initial_schema.sql` (pgvector, tabelas de staging/publicação, auditoria de lotes, agentes, memória LGPD, perfis de voz/pronúncia, RLS e índices)
- Backend Fastify com **RAG vazio** (sem conteúdo real) respondendo explicitamente que não encontrou na base
- Guardrails ativos (crise → CVV 188, bloqueio de profecia/revelação/promessa de cura, identidade de IA, validação de licenças)
- Interfaces de voz neural, pronúncia bíblica, avatar e memória por agente criadas na fundação (implementação completa no Prompt 11)
- Fundação dos agentes em Python + testes automatizados em TypeScript e Python

## Comandos

```powershell
# Backend (Node.js + TypeScript + Fastify)
npm run typecheck
npm run build
npm test

# Agentes Python (testes da fundação)
python -m unittest discover -s agents/tests -p "test_*.py" -v
```
