import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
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
  readonly migrationsApplied: readonly string[];
  readonly idempotencyVerified: boolean;
  readonly publicTablesCount: number;
  readonly publishedVersesCount: number;
}

function resolveMigrationsDir(): string {
  const candidates = [
    resolve(process.cwd(), 'database', 'migrations'),
    resolve(process.cwd(), '..', 'database', 'migrations'),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error('Diretório database/migrations não encontrado.');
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

    const migrationsDir = resolveMigrationsDir();
    const migrationFiles = readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    // 3. Aplicar todas as migrations em ordem (idempotentes)
    for (const fileName of migrationFiles) {
      const version = fileName.replace(/\.sql$/i, '');
      const sql = readFileSync(resolve(migrationsDir, fileName), 'utf-8');
      const checksum = createHash('sha256').update(sql).digest('hex');

      await pool.query(sql);
      await pool.query(
        `insert into public.schema_migrations (version, checksum)
         values ($1, $2)
         on conflict (version) do update set checksum = excluded.checksum`,
        [version, checksum],
      );
    }

    let idempotencyVerified = false;
    if (verifyIdempotency) {
      for (const fileName of migrationFiles) {
        const sql = readFileSync(resolve(migrationsDir, fileName), 'utf-8');
        await pool.query(sql);
      }
      idempotencyVerified = true;
    }

    // 4. Verificações finais
    const extRes = await pool.query<{ extname: string; extversion: string }>(
      "select extname, extversion from pg_extension where extname = 'vector'",
    );
    const extRow = extRes.rows[0];

    const migRes = await pool.query<{ version: string }>(
      'select version from public.schema_migrations order by version asc',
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
      migrationsApplied: migRes.rows.map((r) => r.version),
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
