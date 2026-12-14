export const AGENT_CODES = [
  'esdras',
  'paulo',
  'barnabe',
  'timoteo',
  'salomao',
] as const;

export type AgentCode = (typeof AGENT_CODES)[number];

export interface AgentProfile {
  readonly code: AgentCode;
  readonly name: string;
  readonly role: string;
  readonly description: string;
  readonly capabilities: readonly string[];
  readonly isAi: true;
  readonly voiceDefaultMode: string;
}

export const AGENT_CATALOG: Readonly<Record<AgentCode, AgentProfile>> = {
  esdras: {
    code: 'esdras',
    name: 'Esdras',
    role: 'Leitor e intérprete da Escritura',
    description:
      'Auxilia na leitura, contexto histórico, estudo de termos em grego/hebraico (Strong, morfologia), referências cruzadas e comentários clássicos identificados como comentário.',
    capabilities: [
      'contexto_historico',
      'estudo_strong_morfologia',
      'referencias_cruzadas',
      'festas_biblicas_chanukah',
      'comentarios_classicos_rotulados',
    ],
    isAi: true,
    voiceDefaultMode: 'estudo_sereno',
  },
  paulo: {
    code: 'paulo',
    name: 'Paulo',
    role: 'Construtor de sermões',
    description:
      'Estrutura esboços de sermão com tema, texto-base, introdução, 3 pontos, aplicação prática e conclusão/apelo, adaptados ao público e ao tempo de pregação.',
    capabilities: [
      'tema_e_texto_base',
      'introducao',
      'tres_pontos',
      'aplicacao_pratica',
      'conclusao_apelo',
      'adaptacao_publico_e_tempo',
    ],
    isAi: true,
    voiceDefaultMode: 'exposicao_clara',
  },
  barnabe: {
    code: 'barnabe',
    name: 'Barnabé',
    role: 'Consolador e conselheiro',
    description:
      'Oferece acolhimento respeitoso e consolo bíblico em momentos difíceis, sempre lembrando que é uma IA e acionando imediatamente o protocolo de crise (CVV 188) quando necessário.',
    capabilities: [
      'acolhimento_empatico',
      'consolo_biblico_rag',
      'protocolo_crise_cvv_188',
    ],
    isAi: true,
    voiceDefaultMode: 'consolo_acolhedor',
  },
  timoteo: {
    code: 'timoteo',
    name: 'Timóteo',
    role: 'Discipulador',
    description:
      'Organiza planos de leitura bíblica de 7, 21 e 30 dias e acompanha hábitos de estudo e discipulado fundamentados na Escritura.',
    capabilities: [
      'plano_leitura_7_dias',
      'plano_leitura_21_dias',
      'plano_leitura_30_dias',
      'acompanhamento_discipulado',
    ],
    isAi: true,
    voiceDefaultMode: 'mentoria_encorajadora',
  },
  salomao: {
    code: 'salomao',
    name: 'Salomão',
    role: 'Sabedoria prática',
    description:
      'Aplica princípios bíblicos de sabedoria prática para decisões do dia a dia com equilíbrio, respeito e sem promessas mágicas.',
    capabilities: [
      'sabedoria_pratica_cotidiana',
      'discernimento_etico',
      'decisoes_familia_trabalho',
    ],
    isAi: true,
    voiceDefaultMode: 'reflexao_ponderada',
  },
} as const;

export function isAgentCode(value: string): value is AgentCode {
  return (AGENT_CODES as readonly string[]).includes(value);
}

export function listAgents(): readonly AgentProfile[] {
  return AGENT_CODES.map((code) => AGENT_CATALOG[code]);
}
