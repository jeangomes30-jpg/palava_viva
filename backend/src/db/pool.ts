import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { Pool, type PoolConfig } from 'pg';

const CONNECTION_STRING_REGEX = /postgres(?:ql)?:\/\/[^\s'"]+/gi;

export function sanitizeDbError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  return raw.replace(CONNECTION_STRING_REGEX, '[REDACTED_DATABASE_URL]');
}

export function loadLocalEnvFileIfPresent(): void {
  const candidates = [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), '..', '.env'),
  ];

  for (const envPath of candidates) {
    if (existsSync(envPath)) {
      process.loadEnvFile(envPath);
      return;
    }
  }
}

export function createDatabasePool(connectionString?: string): Pool {
  const url = connectionString ?? process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error('DATABASE_URL não configurada no ambiente local.');
  }

  let isLocalHost = false;
  try {
    const parsed = new URL(url);
    isLocalHost =
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '::1';
  } catch {
    throw new Error('Formato inválido em DATABASE_URL.');
  }

  const config: PoolConfig = {
    connectionString: url,
    max: 5,
    idleTimeoutMillis: 15_000,
    connectionTimeoutMillis: 15_000,
    ...(isLocalHost ? {} : { ssl: { rejectUnauthorized: false } }),
  };

  return new Pool(config);
}
