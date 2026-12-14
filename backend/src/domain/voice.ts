import type { AgentCode } from './agents.js';

/**
 * Contratos de Voz Neural pt-BR, Pronúncia Bíblica, Barge-in e Avatar Lip-Sync.
 * Nascem na fundação (Prompt 0); implementação completa fica para o Prompt 11.
 */

export interface VoiceProsodyConfig {
  readonly speakingRate: number;
  readonly pitchSemitones: number;
  readonly warmth: 'gentle' | 'warm' | 'clear' | 'reflective';
  readonly pauseAfterVerseMs: number;
}

export interface VoiceProfileContract {
  readonly agentCode: AgentCode;
  readonly mode: string;
  readonly locale: 'pt-BR';
  readonly provider: string;
  readonly voiceId: string;
  readonly neuralOnly: true;
  readonly prosody: VoiceProsodyConfig;
  readonly bargeInEnabled: boolean;
  readonly isRealPersonLikeness: boolean;
  readonly writtenAuthorizationRef?: string;
  readonly naturalnessApprovedBy?: string;
  readonly naturalnessApprovedAtIso?: string;
}

export interface BiblicalPronunciationEntry {
  readonly version: string;
  readonly term: string;
  readonly ipa: string;
  readonly ssmlAlias?: string;
  readonly languageOrigin: 'hebrew' | 'aramaic' | 'greek' | 'portuguese';
}

export interface AvatarLipSyncFrame {
  readonly timestampMs: number;
  readonly viseme: string;
  readonly intensity: number;
}

export interface RealtimeVoiceSessionRequest {
  readonly userId: string;
  readonly agentCode: AgentCode;
  readonly profile: VoiceProfileContract;
  readonly maxLatencyMs: number;
  readonly allowBargeIn: boolean;
  readonly avatarEnabled: boolean;
}

export interface VoiceValidationResult {
  readonly eligible: boolean;
  readonly reasons: readonly string[];
}

export interface PronunciationDictionaryProvider {
  getVersion(): Promise<string>;
  lookup(term: string): Promise<BiblicalPronunciationEntry | null>;
}

export interface VoiceSynthesisResult {
  readonly status: 'disabled_until_prompt_11' | 'ready';
  readonly reason?: string;
}

export interface VoiceRuntimeService {
  validateProfile(profile: VoiceProfileContract): VoiceValidationResult;
  openRealtimeSession(
    request: RealtimeVoiceSessionRequest,
  ): Promise<VoiceSynthesisResult>;
}

export function validateVoiceProfileGovernance(
  profile: VoiceProfileContract,
): VoiceValidationResult {
  const reasons: string[] = [];

  if (profile.locale !== 'pt-BR') {
    reasons.push('A voz principal do Palavra Viva deve ser pt-BR.');
  }

  if (profile.neuralOnly !== true) {
    reasons.push('Voz robótica não é permitida; apenas voz neural premium.');
  }

  if (
    profile.isRealPersonLikeness &&
    (!profile.writtenAuthorizationRef ||
      profile.writtenAuthorizationRef.trim().length === 0)
  ) {
    reasons.push(
      'Voz ou likeness de pessoa real exige autorização escrita registrada (writtenAuthorizationRef).',
    );
  }

  if (!profile.naturalnessApprovedBy || !profile.naturalnessApprovedAtIso) {
    reasons.push(
      'Perfil de voz só pode ser ativado em produção após aprovação de naturalidade por pastor/revisor e testes.',
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export class FoundationDisabledVoiceRuntime implements VoiceRuntimeService {
  validateProfile(profile: VoiceProfileContract): VoiceValidationResult {
    return validateVoiceProfileGovernance(profile);
  }

  async openRealtimeSession(
    _request: RealtimeVoiceSessionRequest,
  ): Promise<VoiceSynthesisResult> {
    return {
      status: 'disabled_until_prompt_11',
      reason:
        'Interfaces de voz neural e avatar criadas na fundação (Prompt 0); implementação completa agendada para o Prompt 11.',
    };
  }
}

export class EmptyPronunciationDictionary
  implements PronunciationDictionaryProvider
{
  async getVersion(): Promise<string> {
    return '0.0.0-empty-foundation';
  }

  async lookup(_term: string): Promise<BiblicalPronunciationEntry | null> {
    return null;
  }
}
