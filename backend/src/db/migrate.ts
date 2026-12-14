import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  createDatabasePool,
  loadLocalEnvFileIfPresent,
  sanitizeDbError,
} from './pool.js';

interface MigrationReport {
  readonly connection: 'OK';
  readonly pgvectorActive: boolean;
  readonly pgvectorVersion: string | null;
  readonly migration001Applied: boolean;
  readonly idempotencyVerified: boolean;
  readonly publicTablesCount: number;
  readonly publishedVersesCount: number;
}

function resolveMigration001Path(): string {
  const candidates = [
    resolve(process.cwd(), 'database', 'migrations', '001_initial_schema.sql'),
    resolve(
      process.cwd(),
      '..',
      'database',
      'migrations',
      '001_initial_schema.sql',
    ),
  ];

  for (const candidate of candidates) {
    try {
      readFileSync(candidate, 'utf-8');
      return candidate;
    } catch {
      // tenta próximo caminho
    }
  }

  throw new Error('Arquivo database/migrations/001_initial_schema.sql não encontrado.');
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();

  const args = new Set(process.argv.slice(2));
  const checkOnly = args.has('--check');
  const verifyIdempotency = args.has('--verify-idempotency');

  const pool = createDatabasePool();

  try {
    // 1. Teste de conexão sem expor URL/senha
    await pool.query('select 1 as ok');

    if (checkOnly) {
      const extRes = await pool.query<{ extname: string; extversion: string }>(
        "select extname, extversion from pg_extension where extname = 'vector'",
      );
      const extRow = extRes.rows[0];
      const tablesRes = await pool.query<{ count: string }>(
        "select count(*)::text as count from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'",
      );
      const result = {
        connection: 'OK',
        pgvectorActive: Boolean(extRow),
        pgvectorVersion: extRow?.extversion ?? null,
        publicTablesCount: Number(tablesRes.rows[0]?.count ?? 0),
      };
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    // 2. Garantir extensão pgvector
    await pool.query('create extension if not exists vector');

    const migrationPath = resolveMigration001Path();
    const sql = readFileSync(migrationPath, 'utf-8');
    const checksum = createHash('sha256').update(sql).digest('hex');

    // 3. Aplicar migration 001 (idempotente)
    await pool.query(sql);
    await pool.query(
      `insert into public.schema_migrations (version, checksum)
       values ($1, $2)
       on conflict (version) do update set checksum = excluded.checksum`,
      ['001_initial_schema', checksum],
    );

    let idempotencyVerified = false;
    if (verifyIdempotency) {
      // Reexecuta a migration 001 para comprovar idempotência sem duplicar nem apagar nada
      await pool.query(sql);
      idempotencyVerified = true;
    }

    // 4. Verificações finais
    const extRes = await pool.query<{ extname: string; extversion: string }>(
      "select extname, extversion from pg_extension where extname = 'vector'",
    );
    const extRow = extRes.rows[0];

    const migRes = await pool.query<{ version: string }>(
      "select version from public.schema_migrations where version = '001_initial_schema'",
    );

    const tablesRes = await pool.query<{ count: string }>(
      "select count(*)::text as count from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'",
    );

    const versesRes = await pool.query<{ count: string }>(
      'select count(*)::text as count from public.published_scripture_verses',
    );

    const report: MigrationReport = {
      connection: 'OK',
      pgvectorActive: Boolean(extRow),
      pgvectorVersion: extRow?.extversion ?? null,
      migration001Applied: migRes.rows.length === 1,
      idempotencyVerified,
      publicTablesCount: Number(tablesRes.rows[0]?.count ?? 0),
      publishedVersesCount: Number(versesRes.rows[0]?.count ?? 0),
    };

    console.log(JSON.stringify(report, null, 2));
  } finally {
    await pool.end();
  }
}

run().catch((err: unknown) => {
  console.error('Erro na operação de banco:', sanitizeDbError(err));
  process.exit(1);
});
