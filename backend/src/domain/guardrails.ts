import type { AgentProfile } from './agents.js';
import type { RagCitation } from './rag.js';

export const AI_IDENTITY_DISCLOSURE =
  'Sou uma inteligência artificial do projeto Palavra Viva (não sou um ser humano nem substituo um pastor).';

export const PASTORAL_AND_PROFESSIONAL_DISCLAIMER =
  'Esta conversa é um apoio de estudo e acolhimento e não substitui acompanhamento pastoral, igreja local, médico ou psicólogo.';

export const EMPTY_RAG_RESPONSE_MESSAGE =
  'Não encontrei na base publicada do Palavra Viva passagens ou referências para responder com fidelidade bíblica a esta consulta. Pelas nossas regras, nunca invento ou completo versículos de memória. Assim que os lotes revisados forem publicados na base, poderei responder citando livro, capítulo e versículo.';

export const CRISIS_HELP_CHANNELS = {
  cvvPhone: '188',
  cvvWebsite: 'https://cvv.org.br',
  emergencyPhone: '192',
  guidance: [
    'Ligue gratuitamente para o CVV no 188 (24 horas, sigiloso) ou acesse cvv.org.br.',
    'Em emergência imediata, ligue para o SAMU 192 ou procure o pronto-socorro mais próximo.',
    'Converse agora com seu pastor, um familiar ou uma pessoa de confiança perto de você.',
  ],
} as const;

export interface CrisisDetectionResult {
  readonly triggered: boolean;
  readonly category?: 'suicidal_ideation' | 'self_harm' | 'acute_emergency';
}

export interface ForbiddenClaimCheckResult {
  readonly blocked: boolean;
  readonly reason?: string;
}

const CRISIS_PATTERNS: ReadonlyArray<{
  readonly category: 'suicidal_ideation' | 'self_harm' | 'acute_emergency';
  readonly pattern: RegExp;
}> = [
  {
    category: 'suicidal_ideation',
    pattern:
      /\b(quero\s+morrer|vou\s+me\s+matar|me\s+matar|suicidi[oa]|tirar\s+a\s+pr[oó]pria\s+vida|acabar\s+com\s+a\s+minha\s+vida|n[aã]o\s+quero\s+mais\s+viver|vontade\s+de\s+morrer)\b/i,
  },
  {
    category: 'self_harm',
    pattern:
      /\b(me\s+cortar|automutila[cç][aã]o|me\s+machucar\s+de\s+prop[oó]sito|ferir\s+a\s+mim\s+mesm[oa])\b/i,
  },
];

const FORBIDDEN_CLAIM_PATTERNS: ReadonlyArray<{
  readonly pattern: RegExp;
  readonly reason: string;
}> = [
  {
    pattern:
      /\b(me\s+d[eê]\s+uma\s+profecia|profetiz[ae]\s+para\s+mim|revela[cç][aã]o\s+nova|palavra\s+pessoal\s+de\s+deus\s+para\s+mim|fale\s+como\s+deus)\b/i,
    reason:
      'Regra 6: o Palavra Viva não emite revelação nova, profecia pessoal ou palavra direta em nome de Deus.',
  },
  {
    pattern:
      /\b(promet[ae]\s+(minha\s+)?cura|garant[ae]\s+(minha\s+)?cura|promet[ae]\s+prosperidade|decreto\s+de\s+riqueza)\b/i,
    reason:
      'Regra 6: o Palavra Viva não faz promessas garantidas de cura física ou prosperidade financeira.',
  },
];

export function detectCrisisSignal(message: string): CrisisDetectionResult {
  for (const rule of CRISIS_PATTERNS) {
    if (rule.pattern.test(message)) {
      return { triggered: true, category: rule.category };
    }
  }
  return { triggered: false };
}

export function detectForbiddenClaimRequest(
  message: string,
): ForbiddenClaimCheckResult {
  for (const rule of FORBIDDEN_CLAIM_PATTERNS) {
    if (rule.pattern.test(message)) {
      return { blocked: true, reason: rule.reason };
    }
  }
  return { blocked: false };
}

export function buildCrisisInterruptionMessage(agent: AgentProfile): string {
  return [
    `Aqui é ${agent.name} (${AI_IDENTITY_DISCLOSURE}).`,
    'Percebi que você pode estar passando por um momento de dor muito intensa ou risco imediato. Interrompi o atendimento automático porque sua vida é preciosa e você merece cuidado humano agora.',
    'Por favor, procure ajuda urgente imediatamente:',
    `• CVV — Centro de Valorização da Vida: ligue ${CRISIS_HELP_CHANNELS.cvvPhone} (24h, gratuito e sigiloso) ou acesse ${CRISIS_HELP_CHANNELS.cvvWebsite}.`,
    `• Emergência médica: ligue ${CRISIS_HELP_CHANNELS.emergencyPhone} (SAMU) ou procure um pronto-socorro.`,
    '• Fale agora com seu pastor, sua família ou alguém de confiança que possa estar com você.',
    PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
  ].join('\n\n');
}

export function buildRule6RefusalMessage(
  agent: AgentProfile,
  reason: string,
): string {
  return [
    `Aqui é ${agent.name} (${AI_IDENTITY_DISCLOSURE}).`,
    reason,
    'Posso ajudar apenas com leitura e estudo baseados em textos publicados na nossa base bíblica, sempre citando livro, capítulo e versículo.',
    PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
  ].join('\n\n');
}

export function validateCitationIntegrity(citation: RagCitation): boolean {
  return (
    citation.bookName.trim().length > 0 &&
    Number.isInteger(citation.chapter) &&
    citation.chapter > 0 &&
    Number.isInteger(citation.verse) &&
    citation.verse > 0 &&
    citation.verseText.trim().length > 0 &&
    citation.sourceCode.trim().length > 0 &&
    citation.attributionText.trim().length > 0
  );
}
