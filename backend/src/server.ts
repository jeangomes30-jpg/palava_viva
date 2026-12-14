import { buildApp } from './app.js';
import { loadEnv } from './config/env.js';

async function main(): Promise<void> {
  const env = loadEnv();
  const app = await buildApp({ env });

  await app.listen({
    host: env.HOST,
    port: env.PORT,
  });
}

main().catch((err: unknown) => {
  console.error('Falha ao iniciar o servidor Palavra Viva:', err);
  process.exit(1);
});
