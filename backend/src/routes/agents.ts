import type { FastifyInstance } from 'fastify';
import { listAgents } from '../domain/agents.js';
import { AI_IDENTITY_DISCLOSURE } from '../domain/guardrails.js';

export async function registerAgentsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/v1/agents', async () => {
    return {
      aiDisclosure: AI_IDENTITY_DISCLOSURE,
      agents: listAgents(),
    };
  });
}
