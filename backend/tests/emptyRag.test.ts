import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { AGENT_CODES } from '../src/domain/agents.js';

describe('RAG vazio (Prompt 0 — Regra 2 e Regra 3)', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp({
      env: loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }),
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(AGENT_CODES)(
    'agente %s responde explicitamente que não encontrou na base e não inventa versículos',
    async (agentCode) => {
      const response = await app.inject({
        method: 'POST',
        url: '/v1/chat',
        payload: {
          agentCode,
          message: 'O que a Bíblia diz sobre o Salmo 23 e o conforto em dias difíceis?',
        },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();

      expect(body.status).toBe('not_found_in_base');
      expect(body.grounded).toBe(false);
      expect(body.citations).toEqual([]);
      expect(body.answer.toLowerCase()).toContain('não encontrei na base');
      expect(body.aiDisclosure.toLowerCase()).toContain('inteligência artificial');
      expect(body.pastoralDisclaimer.toLowerCase()).toContain('não substitui');
      expect(body.agent.isAi).toBe(true);
      expect(body.agent.code).toBe(agentCode);
    },
  );

  it('rejeita requisição com agente inválido ou mensagem vazia', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/chat',
      payload: {
        agentCode: 'desconhecido',
        message: '   ',
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toBe('validation_error');
  });
});
