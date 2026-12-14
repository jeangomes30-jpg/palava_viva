import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AGENT_CODES } from '../domain/agents.js';
import type { ChatService } from '../services/chatService.js';

const chatBodySchema = z.object({
  agentCode: z.enum(AGENT_CODES),
  message: z.string().trim().min(1, 'A mensagem não pode estar vazia.').max(4000),
  userId: z.string().uuid().optional(),
});

export async function registerChatRoutes(
  app: FastifyInstance,
  chatService: ChatService,
): Promise<void> {
  app.post('/v1/chat', async (request, reply) => {
    const parsed = chatBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: 'validation_error',
        details: parsed.error.flatten(),
      });
    }

    const payload =
      parsed.data.userId !== undefined
        ? {
            agentCode: parsed.data.agentCode,
            message: parsed.data.message,
            userId: parsed.data.userId,
          }
        : {
            agentCode: parsed.data.agentCode,
            message: parsed.data.message,
          };

    const result = await chatService.handleMessage(payload);
    return reply.status(200).send(result);
  });
}
