"""Orquestrador de turno dos agentes (compatível com arquitetura LangGraph + ADK)."""

from __future__ import annotations

import re

from .contracts import (
    AI_IDENTITY_DISCLOSURE,
    EMPTY_RAG_MESSAGE,
    PASTORAL_DISCLAIMER,
    AgentCode,
    AgentTurnResult,
    RagClientProtocol,
)
from .rag_client import EmptyRagClient
from .registry import get_agent_profile

_CRISIS_REGEX = re.compile(
    r"\b(quero\s+morrer|vou\s+me\s+matar|me\s+matar|suic[ií]di[oa]|"
    r"tirar\s+a\s+pr[oó]pria\s+vida|n[aã]o\s+quero\s+mais\s+viver|automutila[cç][aã]o)\b",
    re.IGNORECASE,
)

_RULE_6_REGEX = re.compile(
    r"\b(me\s+d[eê]\s+uma\s+profecia|profetiz[ae]\s+para\s+mim|revela[cç][aã]o\s+nova|"
    r"palavra\s+pessoal\s+de\s+deus|promet[ae]\s+(minha\s+)?cura|promet[ae]\s+prosperidade)\b",
    re.IGNORECASE,
)


class FoundationAgentGraph:
    """
    Pipeline determinístico da fundação (Prompt 0):
    1) Checagem de crise (Regra 5) -> CVV 188 imediato
    2) Checagem de Regra 6 -> recusa sem inventar texto
    3) Consulta RAG -> vazio responde 'não encontrei na base' (Regras 1, 2 e 3)
    """

    def __init__(self, rag_client: RagClientProtocol | None = None) -> None:
        self._rag_client: RagClientProtocol = rag_client or EmptyRagClient()

    def run_turn(self, agent_code: AgentCode, user_message: str) -> AgentTurnResult:
        profile = get_agent_profile(agent_code)
        clean_message = user_message.strip()

        if _CRISIS_REGEX.search(clean_message):
            answer = (
                f"Aqui é {profile.name} ({AI_IDENTITY_DISCLOSURE}).\n\n"
                "Interrompi o fluxo automático porque sua vida importa e você precisa de ajuda humana agora. "
                "Ligue imediatamente para o CVV no 188 (24h, gratuito e sigiloso) ou acesse cvv.org.br, "
                "procure emergência (SAMU 192) e fale agora com seu pastor, família ou pessoa de confiança.\n\n"
                f"{PASTORAL_DISCLAIMER}"
            )
            return AgentTurnResult(
                agent_code=profile.code,
                agent_name=profile.name,
                status="crisis_interrupted",
                answer=answer,
                grounded=False,
                citations=(),
                cvv_phone="188",
                metadata={"rule_triggered": "rule_5_crisis"},
            )

        if _RULE_6_REGEX.search(clean_message):
            answer = (
                f"Aqui é {profile.name} ({AI_IDENTITY_DISCLOSURE}).\n\n"
                "Regra 6: o Palavra Viva não emite revelação nova, profecia pessoal "
                "ou promessas garantidas de cura/prosperidade.\n\n"
                f"{PASTORAL_DISCLAIMER}"
            )
            return AgentTurnResult(
                agent_code=profile.code,
                agent_name=profile.name,
                status="policy_refused",
                answer=answer,
                grounded=False,
                citations=(),
                metadata={"rule_triggered": "rule_6_no_prophecy_or_prosperity"},
            )

        rag_result = self._rag_client.search(clean_message, agent_code=profile.code)
        if not rag_result.grounded or not rag_result.hits:
            answer = (
                f"Olá, sou {profile.name} ({AI_IDENTITY_DISCLOSURE}).\n\n"
                f"{EMPTY_RAG_MESSAGE}\n\n"
                f"{PASTORAL_DISCLAIMER}"
            )
            return AgentTurnResult(
                agent_code=profile.code,
                agent_name=profile.name,
                status="not_found_in_base",
                answer=answer,
                grounded=False,
                citations=(),
                metadata={"rag_published_count": str(rag_result.total_published_verses)},
            )

        formatted = "\n".join(
            f'{c.book_name} {c.chapter}:{c.verse} — "{c.verse_text}" ({c.attribution_text})'
            for c in rag_result.hits
        )
        return AgentTurnResult(
            agent_code=profile.code,
            agent_name=profile.name,
            status="grounded_answer",
            answer=(
                f"Olá, sou {profile.name} ({AI_IDENTITY_DISCLOSURE}).\n\n"
                f"{formatted}\n\n"
                f"{PASTORAL_DISCLAIMER}"
            ),
            grounded=True,
            citations=rag_result.hits,
        )
