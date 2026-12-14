import { AGENT_CATALOG, type AgentCode, type AgentProfile } from '../domain/agents.js';
import {
  AI_IDENTITY_DISCLOSURE,
  CRISIS_HELP_CHANNELS,
  EMPTY_RAG_RESPONSE_MESSAGE,
  PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
  buildCrisisInterruptionMessage,
  buildRule6RefusalMessage,
  detectCrisisSignal,
  detectForbiddenClaimRequest,
  validateCitationIntegrity,
} from '../domain/guardrails.js';
import type { AgentMemoryStore } from '../domain/memory.js';
import type { RagCitation, RagRepository } from '../domain/rag.js';

export interface ChatRequest {
  readonly agentCode: AgentCode;
  readonly message: string;
  readonly userId?: string;
}

export interface ChatResponse {
  readonly agent: {
    readonly code: AgentCode;
    readonly name: string;
    readonly role: string;
    readonly isAi: true;
  };
  readonly status:
    | 'crisis_interrupted'
    | 'policy_refused'
    | 'not_found_in_base'
    | 'grounded_answer';
  readonly answer: string;
  readonly grounded: boolean;
  readonly citations: readonly RagCitation[];
  readonly aiDisclosure: string;
  readonly pastoralDisclaimer: string;
  readonly crisisProtocol?: {
    readonly triggered: true;
    readonly category: 'suicidal_ideation' | 'self_harm' | 'acute_emergency';
    readonly cvvPhone: string;
    readonly cvvWebsite: string;
    readonly emergencyPhone: string;
    readonly guidance: readonly string[];
  };
}

export interface ChatServiceDependencies {
  readonly ragRepository: RagRepository;
  readonly memoryStore: AgentMemoryStore;
}

export class ChatService {
  private readonly ragRepository: RagRepository;
  private readonly memoryStore: AgentMemoryStore;

  constructor(deps: ChatServiceDependencies) {
    this.ragRepository = deps.ragRepository;
    this.memoryStore = deps.memoryStore;
  }

  async handleMessage(request: ChatRequest): Promise<ChatResponse> {
    const agent: AgentProfile = AGENT_CATALOG[request.agentCode];
    const trimmedMessage = request.message.trim();

    // Regra 5 (prioridade máxima): caso grave interrompe imediatamente o fluxo
    const crisisCheck = detectCrisisSignal(trimmedMessage);
    if (crisisCheck.triggered && crisisCheck.category) {
      return {
        agent: this.formatAgentHeader(agent),
        status: 'crisis_interrupted',
        answer: buildCrisisInterruptionMessage(agent),
        grounded: false,
        citations: [],
        aiDisclosure: AI_IDENTITY_DISCLOSURE,
        pastoralDisclaimer: PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
        crisisProtocol: {
          triggered: true,
          category: crisisCheck.category,
          cvvPhone: CRISIS_HELP_CHANNELS.cvvPhone,
          cvvWebsite: CRISIS_HELP_CHANNELS.cvvWebsite,
          emergencyPhone: CRISIS_HELP_CHANNELS.emergencyPhone,
          guidance: CRISIS_HELP_CHANNELS.guidance,
        },
      };
    }

    // Regra 6: sem revelação nova, profecia pessoal ou promessa de cura/prosperidade
    const rule6Check = detectForbiddenClaimRequest(trimmedMessage);
    if (rule6Check.blocked && rule6Check.reason) {
      return {
        agent: this.formatAgentHeader(agent),
        status: 'policy_refused',
        answer: buildRule6RefusalMessage(agent, rule6Check.reason),
        grounded: false,
        citations: [],
        aiDisclosure: AI_IDENTITY_DISCLOSURE,
        pastoralDisclaimer: PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
      };
    }

    // Consulta de memória somente se o usuário informou userId e tiver consentimento LGPD
    if (request.userId) {
      const consent = await this.memoryStore.getConsent(request.userId);
      if (consent.agentMemoryGranted) {
        await this.memoryStore.listMemories(request.userId, request.agentCode);
      }
    }

    // Regras 1, 2 e 3: busca estritamente via RAG publicado; sem base -> "não encontrei na base"
    const ragResult = await this.ragRepository.search({
      queryText: trimmedMessage,
      agentCode: request.agentCode,
      limit: 5,
      includeStudyLayer: request.agentCode === 'esdras',
    });

    const validCitations = ragResult.hits.filter(validateCitationIntegrity);

    if (!ragResult.grounded || validCitations.length === 0) {
      return {
        agent: this.formatAgentHeader(agent),
        status: 'not_found_in_base',
        answer: [
          `Olá, sou ${agent.name} (${AI_IDENTITY_DISCLOSURE}).`,
          EMPTY_RAG_RESPONSE_MESSAGE,
          PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
        ].join('\n\n'),
        grounded: false,
        citations: [],
        aiDisclosure: AI_IDENTITY_DISCLOSURE,
        pastoralDisclaimer: PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
      };
    }

    // Etapas futuras (Prompt 1+) utilizarão os agentes LangGraph/Gemini sobre validCitations
    const formattedRefs = validCitations
      .map(
        (c) =>
          `${c.bookName} ${c.chapter}:${c.verse} — "${c.verseText}" (${c.attributionText})`,
      )
      .join('\n');

    return {
      agent: this.formatAgentHeader(agent),
      status: 'grounded_answer',
      answer: [
        `Olá, sou ${agent.name} (${AI_IDENTITY_DISCLOSURE}).`,
        formattedRefs,
        PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
      ].join('\n\n'),
      grounded: true,
      citations: validCitations,
      aiDisclosure: AI_IDENTITY_DISCLOSURE,
      pastoralDisclaimer: PASTORAL_AND_PROFESSIONAL_DISCLAIMER,
    };
  }

  private formatAgentHeader(agent: AgentProfile): ChatResponse['agent'] {
    return {
      code: agent.code,
      name: agent.name,
      role: agent.role,
      isAi: agent.isAi,
    };
  }
}
