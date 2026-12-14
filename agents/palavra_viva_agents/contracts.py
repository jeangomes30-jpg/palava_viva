"""Contratos de domínio, guardrails, memória e voz/avatar (Prompt 0)."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal, Optional, Protocol

AgentCode = Literal["esdras", "paulo", "barnabe", "timoteo", "salomao"]
TurnStatus = Literal[
    "crisis_interrupted",
    "policy_refused",
    "not_found_in_base",
    "grounded_answer",
]

AI_IDENTITY_DISCLOSURE = (
    "Sou uma inteligência artificial do projeto Palavra Viva "
    "(não sou um ser humano nem substituo um pastor)."
)

PASTORAL_DISCLAIMER = (
    "Esta conversa é um apoio de estudo e acolhimento e não substitui "
    "acompanhamento pastoral, igreja local, médico ou psicólogo."
)

EMPTY_RAG_MESSAGE = (
    "Não encontrei na base publicada do Palavra Viva passagens ou referências "
    "para responder com fidelidade bíblica a esta consulta. Pelas nossas regras, "
    "nunca invento ou completo versículos de memória."
)


@dataclass(frozen=True)
class AgentProfile:
    code: AgentCode
    name: str
    role: str
    description: str
    capabilities: tuple[str, ...]
    voice_default_mode: str
    is_ai: bool = True


@dataclass(frozen=True)
class RagCitation:
    book_code: str
    book_name: str
    chapter: int
    verse: int
    verse_text: str
    source_code: str
    attribution_text: str
    is_deuterocanonical: bool = False
    is_commentary: bool = False


@dataclass(frozen=True)
class RagResult:
    grounded: bool
    hits: tuple[RagCitation, ...] = ()
    total_published_verses: int = 0


@dataclass(frozen=True)
class VoiceProfileContract:
    """Contrato de voz neural pt-BR + avatar (implementação completa no Prompt 11)."""

    agent_code: AgentCode
    mode: str
    provider: str
    voice_id: str
    locale: str = "pt-BR"
    neural_only: bool = True
    barge_in_enabled: bool = True
    is_real_person_likeness: bool = False
    written_authorization_ref: Optional[str] = None
    naturalness_approved_by: Optional[str] = None


@dataclass(frozen=True)
class AgentMemoryEntry:
    """Contrato de memória por agente sob consentimento LGPD."""

    user_id: str
    agent_code: AgentCode
    memory_key: str
    memory_summary: str


@dataclass(frozen=True)
class AgentTurnResult:
    agent_code: AgentCode
    agent_name: str
    status: TurnStatus
    answer: str
    grounded: bool
    citations: tuple[RagCitation, ...] = ()
    ai_disclosure: str = AI_IDENTITY_DISCLOSURE
    pastoral_disclaimer: str = PASTORAL_DISCLAIMER
    cvv_phone: Optional[str] = None
    metadata: dict[str, str] = field(default_factory=dict)


class RagClientProtocol(Protocol):
    def search(self, query_text: str, agent_code: AgentCode, limit: int = 5) -> RagResult:
        ...


class MemoryStoreProtocol(Protocol):
    def list_memories(
        self, user_id: str, agent_code: AgentCode
    ) -> tuple[AgentMemoryEntry, ...]:
        ...
