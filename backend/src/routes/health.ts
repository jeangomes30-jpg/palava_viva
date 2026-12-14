import type { FastifyInstance } from 'fastify';
import type { RagRepository } from '../domain/rag.js';

export interface HealthRouteDeps {
  readonly ragRepository: RagRepository;
  readonly voiceProvider: string;
  readonly avatarProvider: string;
}

export async function registerHealthRoutes(
  app: FastifyInstance,
  deps: HealthRouteDeps,
): Promise<void> {
  app.get('/health', async () => {
    const publishedVersesCount = await deps.ragRepository.getPublishedCount();

    return {
      status: 'ok',
      service: 'palavra-viva-backend',
      stage: 'prompt-0-foundation',
      rag: {
        mode: publishedVersesCount === 0 ? 'empty-foundation' : 'published',
        publishedVersesCount,
      },
      voice: {
        status: deps.voiceProvider,
        targetStage: 'prompt-11',
      },
      avatar: {
        status: deps.avatarProvider,
        targetStage: 'prompt-11',
      },
    };
  });
}
