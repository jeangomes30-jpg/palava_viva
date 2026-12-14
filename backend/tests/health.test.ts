import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

describe('Health & Agents endpoints (Prompt 0)', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp({
      env: loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }),
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('retorna status ok com RAG vazio na fundação em GET /health', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.status).toBe('ok');
    expect(body.stage).toBe('prompt-0-foundation');
    expect(body.rag.mode).toBe('empty-foundation');
    expect(body.rag.publishedVersesCount).toBe(0);
    expect(body.voice.targetStage).toBe('prompt-11');
  });

  it('lista exatamente os 5 agentes oficiais com identidade de IA em GET /v1/agents', async () => {
    const response = await app.inject({ method: 'GET', url: '/v1/agents' });
    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.aiDisclosure).toContain('inteligência artificial');
    expect(body.agents).toHaveLength(5);

    const codes = body.agents.map((a: { code: string }) => a.code);
    expect(codes).toEqual(['esdras', 'paulo', 'barnabe', 'timoteo', 'salomao']);
    for (const agent of body.agents) {
      expect(agent.isAi).toBe(true);
    }
  });
});
