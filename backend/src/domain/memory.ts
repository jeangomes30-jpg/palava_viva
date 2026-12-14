import type { AgentCode } from './agents.js';

export interface AgentMemoryEntry {
  readonly userId: string;
  readonly agentCode: AgentCode;
  readonly memoryKey: string;
  readonly memorySummary: string;
  readonly updatedAtIso: string;
  readonly expiresAtIso?: string;
}

export interface MemoryConsentState {
  readonly userId: string;
  readonly agentMemoryGranted: boolean;
  readonly policyVersion: string;
}

/**
 * Interface de memória por agente (LGPD) — nasce na fundação (Prompt 0),
 * com persistência vetorial e personalização completa evoluídas até o Prompt 11.
 */
export interface AgentMemoryStore {
  getConsent(userId: string): Promise<MemoryConsentState>;
  listMemories(
    userId: string,
    agentCode: AgentCode,
  ): Promise<readonly AgentMemoryEntry[]>;
  saveMemory(entry: AgentMemoryEntry): Promise<void>;
  purgeUserMemories(userId: string): Promise<number>;
}

export class NoopAgentMemoryStore implements AgentMemoryStore {
  async getConsent(userId: string): Promise<MemoryConsentState> {
    return {
      userId,
      agentMemoryGranted: false,
      policyVersion: 'lgpd-foundation-v0',
    };
  }

  async listMemories(
    _userId: string,
    _agentCode: AgentCode,
  ): Promise<readonly AgentMemoryEntry[]> {
    return [];
  }

  async saveMemory(_entry: AgentMemoryEntry): Promise<void> {
    // Fundação (Prompt 0): nenhuma memória é persistida sem consentimento e banco ativo.
  }

  async purgeUserMemories(_userId: string): Promise<number> {
    return 0;
  }
}
