"""Catálogo oficial dos 5 agentes do Palavra Viva."""

from __future__ import annotations

from .contracts import AgentCode, AgentProfile

AGENT_REGISTRY: dict[AgentCode, AgentProfile] = {
    "esdras": AgentProfile(
        code="esdras",
        name="Esdras",
        role="Leitor e intérprete da Escritura",
        description=(
            "Contexto histórico, estudo de termos em grego/hebraico (Strong, morfologia), "
            "referências cruzadas e comentários clássicos identificados como comentário."
        ),
        capabilities=(
            "contexto_historico",
            "strong_morfologia",
            "referencias_cruzadas",
            "festas_biblicas_chanukah",
        ),
        voice_default_mode="estudo_sereno",
    ),
    "paulo": AgentProfile(
        code="paulo",
        name="Paulo",
        role="Construtor de sermões",
        description=(
            "Constrói esboços com tema, texto-base, introdução, 3 pontos, aplicação "
            "e conclusão/apelo por público e tempo."
        ),
        capabilities=(
            "tema_texto_base",
            "introducao",
            "tres_pontos",
            "aplicacao",
            "conclusao_apelo",
        ),
        voice_default_mode="exposicao_clara",
    ),
    "barnabe": AgentProfile(
        code="barnabe",
        name="Barnabé",
        role="Consolador e conselheiro",
        description=(
            "Acolhimento e consolo bíblico em horas difíceis com protocolo imediato "
            "de crise (CVV 188)."
        ),
        capabilities=("consolo_biblico", "acolhimento", "protocolo_crise_cvv_188"),
        voice_default_mode="consolo_acolhedor",
    ),
    "timoteo": AgentProfile(
        code="timoteo",
        name="Timóteo",
        role="Discipulador",
        description="Planos de leitura bíblica de 7, 21 e 30 dias e discipulado prático.",
        capabilities=("plano_7_dias", "plano_21_dias", "plano_30_dias"),
        voice_default_mode="mentoria_encorajadora",
    ),
    "salomao": AgentProfile(
        code="salomao",
        name="Salomão",
        role="Sabedoria prática",
        description="Sabedoria prática bíblica para decisões do dia a dia.",
        capabilities=("sabedoria_pratica", "discernimento_cotidiano"),
        voice_default_mode="reflexao_ponderada",
    ),
}


def get_agent_profile(agent_code: AgentCode) -> AgentProfile:
    if agent_code not in AGENT_REGISTRY:
        raise ValueError(f"Agente desconhecido: {agent_code}")
    return AGENT_REGISTRY[agent_code]
