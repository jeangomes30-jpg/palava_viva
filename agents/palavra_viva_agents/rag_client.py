"""Cliente RAG da fundação (Prompt 0) — retorna estritamente vazio."""

from __future__ import annotations

from .contracts import AgentCode, RagResult


class EmptyRagClient:
    """RAG vazio do Prompt 0: garante resposta 'não encontrei na base' sem alucinação."""

    def search(self, query_text: str, agent_code: AgentCode, limit: int = 5) -> RagResult:
        _ = (query_text, agent_code, limit)
        return RagResult(grounded=False, hits=(), total_published_verses=0)
