import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  createDatabasePool,
  loadLocalEnvFileIfPresent,
  sanitizeDbError,
} from '../db/pool.js';
import { ALMEIDA_1911_METADATA } from './almeida1911Parser.js';
import { BLIVRE_METADATA } from './blivreParser.js';
import { OPENBIBLE_METADATA } from './openbibleParser.js';
import { STEPBIBLE_METADATA } from './stepbibleParser.js';
import type { ArchiveManifest } from './exportArchiveLotes3And4.js';

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

function assertArchiveAndRestoreVerified(repoRoot: string): {
  manifestPath: string;
  manifest: ArchiveManifest;
} {
  const archiveRoot = resolve(repoRoot, 'arquivo-lotes');
  const manifestPath = resolve(archiveRoot, 'manifest.json');
  if (!existsSync(manifestPath)) {
    throw new Error('BLOQUEIO DE SEGURANÇA: arquivo-lotes/manifest.json não encontrado. Nada será apagado.');
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as ArchiveManifest;

  if (
    !manifest.restoreTest?.executed ||
    !manifest.restoreTest.allCountsMatched ||
    Object.values(manifest.restoreTest.samplesVerified ?? {}).length === 0 ||
    !Object.values(manifest.restoreTest.samplesVerified).every(Boolean)
  ) {
    throw new Error(
      'BLOQUEIO DE SEGURANÇA: teste obrigatório de restauração local não aprovado no manifest.json. Nada será apagado.',
    );
  }

  for (const t of manifest.tables) {
    const abs = resolve(archiveRoot, t.relativeFile);
    if (!existsSync(abs)) {
      throw new Error(`BLOQUEIO DE SEGURANÇA: arquivo exportado ausente: ${t.relativeFile}. Nada será apagado.`);
    }
    const actualSha = createHash('sha256').update(readFileSync(abs)).digest('hex');
    if (actualSha !== t.sha256Compressed) {
      throw new Error(
        `BLOQUEIO DE SEGURANÇA: SHA-256 divergiu em ${t.relativeFile}. Nada será apagado.`,
      );
    }
  }

  return { manifestPath, manifest };
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();
  const repoRoot = resolveRepoRoot();

  // 1. Trava obrigatória: verifica export + SHA-256 + restauração local 100% aprovados
  const { manifestPath, manifest } = assertArchiveAndRestoreVerified(repoRoot);

  const pool = createDatabasePool();
  const client = await pool.connect();

  try {
    const beforeSizeRes = await client.query<{ bytes: string; pretty: string; ro: string }>(`
      select
        pg_database_size(current_database())::text as bytes,
        pg_size_pretty(pg_database_size(current_database())) as pretty,
        current_setting('default_transaction_read_only') as ro
    `);
    const before = beforeSizeRes.rows[0]!;

    // 2. Caminho oficial documentado do Supabase para liberação de espaço em modo read-only:
    //    habilita transação read-write somente na sessão de manutenção para truncar/limpar espaço.
    await client.query('set session characteristics as transaction read write');

    // 3. Garante que ingestion_batches.status aceita 'arquivado_fora_do_banco' (idempotente)
    await client.query(`
      do $$
      declare
        v_conname text;
      begin
        select c.conname into v_conname
        from pg_constraint c
        join pg_class t on t.oid = c.conrelid
        join pg_namespace n on n.oid = t.relnamespace
        where n.nspname = 'public'
          and t.relname = 'ingestion_batches'
          and c.contype = 'c'
          and pg_get_constraintdef(c.oid) like '%staging_loaded%'
          and pg_get_constraintdef(c.oid) not like '%arquivado_fora_do_banco%'
        limit 1;

        if v_conname is not null then
          execute format('alter table public.ingestion_batches drop constraint %I', v_conname);
          alter table public.ingestion_batches
            add constraint ingestion_batches_status_check
            check (
              status in (
                'draft',
                'staging_loaded',
                'in_review',
                'approved',
                'published',
                'rejected',
                'rolled_back',
                'arquivado_fora_do_banco'
              )
            );
        end if;
      end $$;
    `);

    const archivedBatchCodes = [
      OPENBIBLE_METADATA.crossReferences.batchCode,
      OPENBIBLE_METADATA.geocoding.batchCode,
      STEPBIBLE_METADATA.batchCode,
    ];

    // 4. Transação atômica: remove apenas os dados em staging dos Lotes 3 e 4 e registra metadados de arquivo
    await client.query('begin');

    // TRUNCATE apenas nas 6 tabelas exclusivas de staging dos Lotes 3 e 4 (libera espaço imediatamente ao SO)
    await client.query(`
      truncate table
        public.staging_cross_references,
        public.staging_place_verse_links,
        public.staging_biblical_places,
        public.staging_word_tokens,
        public.staging_lexicon_entries,
        public.staging_morphology_codes
    `);

    // Remove apenas as 23 linhas de quarentena dos Lotes 3 e 4 (preservadas no arquivo + manifest)
    await client.query(
      `delete from public.staging_quarantine_records
        where batch_id in (
          select id from public.ingestion_batches where batch_code = any($1::text[])
        )`,
      [archivedBatchCodes],
    );

    const archivedAtIso = new Date().toISOString();

    // Atualiza os 3 lotes em ingestion_batches preservando fonte, licença, atribuição, totais, SHA-256 e status arquivado_fora_do_banco
    const archiveByBatch: Record<string, Record<string, unknown>> = {
      [OPENBIBLE_METADATA.crossReferences.batchCode]: {
        archivedAtIso,
        archiveStatus: 'arquivado_fora_do_banco',
        archiveFolder: 'arquivo-lotes/',
        manifestFile: 'arquivo-lotes/manifest.json',
        restoreTestVerified: true,
        restoreEngine: manifest.restoreTest.engine,
        files: manifest.tables
          .filter((t) => t.tableName === 'staging_cross_references')
          .map((t) => ({
            table: t.tableName,
            file: t.relativeFile,
            rows: t.rowCount,
            compressedBytes: t.compressedBytes,
            sha256Compressed: t.sha256Compressed,
            licenseCode: t.licenseCode,
            attributionText: t.attributionText,
          })),
      },
      [OPENBIBLE_METADATA.geocoding.batchCode]: {
        archivedAtIso,
        archiveStatus: 'arquivado_fora_do_banco',
        archiveFolder: 'arquivo-lotes/',
        manifestFile: 'arquivo-lotes/manifest.json',
        restoreTestVerified: true,
        restoreEngine: manifest.restoreTest.engine,
        files: manifest.tables
          .filter(
            (t) =>
              t.tableName === 'staging_biblical_places' ||
              t.tableName === 'staging_place_verse_links' ||
              t.tableName === 'staging_quarantine_records',
          )
          .map((t) => ({
            table: t.tableName,
            file: t.relativeFile,
            rows: t.rowCount,
            compressedBytes: t.compressedBytes,
            sha256Compressed: t.sha256Compressed,
            licenseCode: t.licenseCode,
            attributionText: t.attributionText,
          })),
      },
      [STEPBIBLE_METADATA.batchCode]: {
        archivedAtIso,
        archiveStatus: 'arquivado_fora_do_banco',
        archiveFolder: 'arquivo-lotes/',
        manifestFile: 'arquivo-lotes/manifest.json',
        restoreTestVerified: true,
        restoreEngine: manifest.restoreTest.engine,
        files: manifest.tables
          .filter(
            (t) =>
              t.tableName === 'staging_word_tokens' ||
              t.tableName === 'staging_lexicon_entries' ||
              t.tableName === 'staging_morphology_codes' ||
              t.tableName === 'staging_quarantine_records',
          )
          .map((t) => ({
            table: t.tableName,
            file: t.relativeFile,
            rows: t.rowCount,
            compressedBytes: t.compressedBytes,
            sha256Compressed: t.sha256Compressed,
            licenseCode: t.licenseCode,
            attributionText: t.attributionText,
          })),
      },
    };

    for (const [batchCode, archivePayload] of Object.entries(archiveByBatch)) {
      await client.query(
        `update public.ingestion_batches
            set status = 'arquivado_fora_do_banco',
                review_report = coalesce(review_report, '{}'::jsonb) || jsonb_build_object('archive', $2::jsonb),
                updated_at = now()
          where batch_code = $1`,
        [batchCode, JSON.stringify(archivePayload)],
      );
    }

    await client.query('commit');

    // 5. VACUUM ANALYZE nas tabelas afetadas (fora de transação)
    const vacuumTables = [
      'staging_cross_references',
      'staging_place_verse_links',
      'staging_biblical_places',
      'staging_word_tokens',
      'staging_lexicon_entries',
      'staging_morphology_codes',
      'staging_quarantine_records',
      'ingestion_batches',
    ];
    for (const tbl of vacuumTables) {
      await client.query(`vacuum analyze public.${tbl}`);
    }

    // 6. Medir tamanho depois + confirmar integridade dos Lotes 1 e 2 e 0 publicado
    const afterRes = await client.query<{
      bytes: string;
      pretty: string;
      lote1: string;
      lote2: string;
      pub_verses: string;
      pub_xrefs: string;
      pub_places: string;
      pub_tokens: string;
    }>(
      `select
        pg_database_size(current_database())::text as bytes,
        pg_size_pretty(pg_database_size(current_database())) as pretty,
        (select count(*)::text from public.staging_scripture_verses v
           join public.ingestion_batches b on b.id = v.batch_id
          where b.batch_code = $1) as lote1,
        (select count(*)::text from public.staging_scripture_verses v
           join public.ingestion_batches b on b.id = v.batch_id
          where b.batch_code = $2) as lote2,
        (select count(*)::text from public.published_scripture_verses) as pub_verses,
        (select count(*)::text from public.published_cross_references) as pub_xrefs,
        (select count(*)::text from public.published_biblical_places) as pub_places,
        (select count(*)::text from public.published_word_tokens) as pub_tokens`,
      [ALMEIDA_1911_METADATA.batchCode, BLIVRE_METADATA.batchCode],
    );
    const after = afterRes.rows[0]!;

    // 7. Atualizar manifest.json para 'archived_outside_db'
    const updatedManifest = {
      ...manifest,
      archiveStatus: 'archived_outside_db' as const,
      supabaseArchivedAtIso: archivedAtIso,
      supabaseSizeBeforeBytes: Number(before.bytes),
      supabaseSizeBeforePretty: before.pretty,
      supabaseSizeAfterBytes: Number(after.bytes),
      supabaseSizeAfterPretty: after.pretty,
    };
    writeFileSync(manifestPath, `${JSON.stringify(updatedManifest, null, 2)}\n`, 'utf-8');

    // 8. Testar nova conexão limpa para ver default_transaction_read_only
    const freshCheck = await pool.query<{ ro: string }>(
      "select current_setting('default_transaction_read_only') as ro",
    );

    console.log(
      JSON.stringify(
        {
          status: 'ARCHIVE_CLEANUP_OK',
          before: { bytes: Number(before.bytes), pretty: before.pretty, readOnly: before.ro },
          after: {
            bytes: Number(after.bytes),
            pretty: after.pretty,
            freshConnectionReadOnly: freshCheck.rows[0]?.ro ?? 'unknown',
          },
          integrity: {
            lote1AlmeidaStaging: Number(after.lote1),
            lote2BlivreStaging: Number(after.lote2),
            publishedTotal:
              Number(after.pub_verses) +
              Number(after.pub_xrefs) +
              Number(after.pub_places) +
              Number(after.pub_tokens),
          },
        },
        null,
        2,
      ),
    );
  } catch (err) {
    try {
      await client.query('rollback');
    } catch {
      // ignore rollback error
    }
    console.error('Erro na limpeza de arquivamento no Supabase:', sanitizeDbError(err));
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

run();
