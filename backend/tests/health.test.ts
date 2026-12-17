import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { APP_VERSION, readAppVersion } from '../src/config/version.js';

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

  it('retorna status ok com versão da fonte única e RAG vazio na fundação em GET /health', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.status).toBe('ok');
    expect(body.version).toBe(APP_VERSION);
    expect(body.version).toBe(readAppVersion());
    expect(body.stage).toBe('prompt-0-foundation');
    expect(body.rag.mode).toBe('empty-foundation');
    expect(body.rag.publishedVersesCount).toBe(0);
    expect(body.voice.targetStage).toBe('prompt-11');
  });

  it('mantém paridade entre a fonte única VERSION, package.json, backend/package.json e agents/pyproject.toml', () => {
    const repoRoot = resolve(process.cwd(), '..');
    const singleVersion = readFileSync(resolve(repoRoot, 'VERSION'), 'utf-8').trim();
    const rootPkg = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf-8')) as {
      version: string;
    };
    const backendPkg = JSON.parse(
      readFileSync(resolve(repoRoot, 'backend/package.json'), 'utf-8'),
    ) as { version: string };
    const pyproject = readFileSync(resolve(repoRoot, 'agents/pyproject.toml'), 'utf-8');
    const pyprojectMatch = pyproject.match(/^version\s*=\s*"([^"]+)"/m);

    expect(singleVersion).toBe(APP_VERSION);
    expect(rootPkg.version).toBe(singleVersion);
    expect(backendPkg.version).toBe(singleVersion);
    expect(pyprojectMatch?.[1]).toBe(singleVersion);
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
