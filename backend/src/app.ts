import Fastify, { type FastifyInstance } from 'fastify';
import { loadEnv, type AppEnv } from './config/env.js';
import { NoopAgentMemoryStore, type AgentMemoryStore } from './domain/memory.js';
import { EmptyRagRepository, type RagRepository } from './domain/rag.js';
import { registerAgentsRoutes } from './routes/agents.js';
import { registerChatRoutes } from './routes/chat.js';
import { registerHealthRoutes } from './routes/health.js';
import { ChatService } from './services/chatService.js';

export interface BuildAppOptions {
  readonly env?: AppEnv;
  readonly ragRepository?: RagRepository;
  readonly memoryStore?: AgentMemoryStore;
}

export async function buildApp(
  options: BuildAppOptions = {},
): Promise<FastifyInstance> {
  const env = options.env ?? loadEnv();
  const ragRepository = options.ragRepository ?? new EmptyRagRepository();
  const memoryStore = options.memoryStore ?? new NoopAgentMemoryStore();

  const app = Fastify({
    logger:
      env.NODE_ENV === 'test'
        ? false
        : {
            level: env.LOG_LEVEL,
          },
  });

  const chatService = new ChatService({ ragRepository, memoryStore });

  await registerHealthRoutes(app, {
    ragRepository,
    voiceProvider: env.VOICE_PROVIDER,
    avatarProvider: env.AVATAR_PROVIDER,
  });
  await registerAgentsRoutes(app);
  await registerChatRoutes(app, chatService);

  return app;
}
