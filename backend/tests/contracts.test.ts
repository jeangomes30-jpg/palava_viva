import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NoopAgentMemoryStore } from '../src/domain/memory.js';
import {
  EmptyPronunciationDictionary,
  FoundationDisabledVoiceRuntime,
  validateVoiceProfileGovernance,
} from '../src/domain/voice.js';

describe('Contratos da fundação: Voz/Avatar (Prompt 11), Memória LGPD e Migration 001', () => {
  it('Voz/Avatar: exige autorização escrita para pessoa real e aprovação de naturalidade', async () => {
    const missingAuth = validateVoiceProfileGovernance({
      agentCode: 'barnabe',
      mode: 'consolo_acolhedor',
      locale: 'pt-BR',
      provider: 'neural-premium',
      voiceId: 'voice-real-01',
      neuralOnly: true,
      prosody: {
        speakingRate: 0.95,
        pitchSemitones: 0,
        warmth: 'warm',
        pauseAfterVerseMs: 450,
      },
      bargeInEnabled: true,
      isRealPersonLikeness: true,
    });

    expect(missingAuth.eligible).toBe(false);
    expect(
      missingAuth.reasons.some((r) => r.includes('autorização escrita')),
    ).toBe(true);
    expect(
      missingAuth.reasons.some((r) => r.includes('aprovação de naturalidade')),
    ).toBe(true);

    const approvedSynthetic = validateVoiceProfileGovernance({
      agentCode: 'esdras',
      mode: 'estudo_sereno',
      locale: 'pt-BR',
      provider: 'neural-premium',
      voiceId: 'voice-synthetic-ptbr-01',
      neuralOnly: true,
      prosody: {
        speakingRate: 1.0,
        pitchSemitones: 0,
        warmth: 'clear',
        pauseAfterVerseMs: 400,
      },
      bargeInEnabled: true,
      isRealPersonLikeness: false,
      naturalnessApprovedBy: 'Pastor Revisor Teste',
      naturalnessApprovedAtIso: '2026-12-13T20:00:00Z',
    });

    expect(approvedSynthetic.eligible).toBe(true);

    const runtime = new FoundationDisabledVoiceRuntime();
    const session = await runtime.openRealtimeSession({
      userId: '00000000-0000-0000-0000-000000000001',
      agentCode: 'esdras',
      profile: {
        agentCode: 'esdras',
        mode: 'estudo_sereno',
        locale: 'pt-BR',
        provider: 'neural-premium',
        voiceId: 'voice-synthetic-ptbr-01',
        neuralOnly: true,
        prosody: {
          speakingRate: 1.0,
          pitchSemitones: 0,
          warmth: 'clear',
          pauseAfterVerseMs: 400,
        },
        bargeInEnabled: true,
        isRealPersonLikeness: false,
      },
      maxLatencyMs: 350,
      allowBargeIn: true,
      avatarEnabled: true,
    });
    expect(session.status).toBe('disabled_until_prompt_11');

    const dict = new EmptyPronunciationDictionary();
    expect(await dict.getVersion()).toContain('empty-foundation');
    expect(await dict.lookup('Chanukah')).toBeNull();
  });

  it('Memória LGPD: nasce sem consentimento implícito e vazia na fundação', async () => {
    const store = new NoopAgentMemoryStore();
    const consent = await store.getConsent('00000000-0000-0000-0000-000000000001');
    expect(consent.agentMemoryGranted).toBe(false);
    expect(
      await store.listMemories('00000000-0000-0000-0000-000000000001', 'timoteo'),
    ).toEqual([]);
  });

  it('Migration 001: contém pgvector, RLS, staging/publicado, aprovação humana e ZERO inserts de conteúdo real', () => {
    const sqlPath = resolve(
      process.cwd(),
      '..',
      'database',
      'migrations',
      '001_initial_schema.sql',
    );
    const sql = readFileSync(sqlPath, 'utf-8');

    expect(sql).toMatch(/create extension if not exists vector/i);
    expect(sql).toMatch(/create table if not exists public\.schema_migrations/i);
    expect(sql).toMatch(/create table if not exists public\.staging_scripture_verses/i);
    expect(sql).toMatch(/create table if not exists public\.published_scripture_verses/i);
    expect(sql).toMatch(/create table if not exists public\.ingestion_batches/i);
    expect(sql).toMatch(/create table if not exists public\.batch_reviews/i);
    expect(sql).toMatch(/create table if not exists public\.agent_memories/i);
    expect(sql).toMatch(/create table if not exists public\.voice_profiles/i);
    expect(sql).toMatch(/create table if not exists public\.biblical_pronunciation_dictionary/i);
    expect(sql).toMatch(/base_version text not null/i);
    expect(sql).toMatch(/create index if not exists/i);
    expect(sql).toMatch(/from pg_policies/i);
    expect(sql).toMatch(/enable row level security/i);
    expect(sql).toMatch(/written_authorization_ref/i);
    expect(sql).toMatch(/ingestion_batches_human_approval_required/i);
    expect(sql).not.toMatch(/CC_BY_NC/i);
    // Fundação/Prompt 1 não pode inserir nenhum conteúdo bíblico real
    expect(sql).not.toMatch(/\binsert\s+into\b/i);
  });
});
