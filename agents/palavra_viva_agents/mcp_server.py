"""Definição declarativa das ferramentas MCP expostas pela fundação do Palavra Viva."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class McpToolSpec:
    name: str
    description: str
    stage: str


FOUNDATION_MCP_TOOLS: tuple[McpToolSpec, ...] = (
    McpToolSpec(
        name="search_scripture_rag",
        description="Busca passagens bíblicas exclusivamente nas tabelas publicadas (Prompt 0: retorna vazio).",
        stage="prompt-0-foundation",
    ),
    McpToolSpec(
        name="check_crisis_guardrail",
        description="Avalia sinais de crise grave para interrupção imediata e encaminhamento ao CVV 188.",
        stage="prompt-0-foundation",
    ),
    McpToolSpec(
        name="get_agent_profile",
        description="Retorna papel, capacidades e identificação de IA de um dos 5 agentes.",
        stage="prompt-0-foundation",
    ),
    McpToolSpec(
        name="lookup_biblical_pronunciation",
        description="Consulta o dicionário versionado de pronúncia bíblica (implementação completa no Prompt 11).",
        stage="prompt-11-voice",
    ),
)
