"""Palavra Viva — Fundação dos Agentes (Prompt 0)."""

from .contracts import (
    AI_IDENTITY_DISCLOSURE,
    EMPTY_RAG_MESSAGE,
    PASTORAL_DISCLAIMER,
    AgentCode,
    AgentProfile,
    AgentTurnResult,
    RagCitation,
    RagResult,
    VoiceProfileContract,
)
from .graph import FoundationAgentGraph
from .rag_client import EmptyRagClient
from .registry import AGENT_REGISTRY, get_agent_profile

__all__ = [
    "AI_IDENTITY_DISCLOSURE",
    "AGENT_REGISTRY",
    "EMPTY_RAG_MESSAGE",
    "PASTORAL_DISCLAIMER",
    "AgentCode",
    "AgentProfile",
    "AgentTurnResult",
    "EmptyRagClient",
    "FoundationAgentGraph",
    "RagCitation",
    "RagResult",
    "VoiceProfileContract",
    "get_agent_profile",
]
