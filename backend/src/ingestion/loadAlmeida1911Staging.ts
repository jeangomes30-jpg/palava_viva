import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { PoolClient } from 'pg';
import {
  createDatabasePool,
  loadLocalEnvFileIfPresent,
  sanitizeDbError,
} from '../db/pool.js';
import {
  ALMEIDA_1911_METADATA,
  parseAlmeida1911Text,
  type ParsedVerse,
} from './almeida1911Parser.js';
import {
  writeReviewReports,
  type SampleVerificationRow,
  type StagingReviewReportData,
} from './reportGenerator.js';

const BATCH_INSERT_SIZE = 500;

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) {
      return dir;
    }
  }
  return process.cwd();
}

function isGeminiApiKeyConfigured(): boolean {
  const key = (process.env.GEMINI_API_KEY ?? '').trim();
  return (
    key.length > 0 &&
    key !== 'CHANGE_ME' &&
    !key.startsWith('YOUR_') &&
    !key.startsWith('PLACEHOLDER')
  );
}

async function upsertStagingVersesBatch(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  verses: readonly ParsedVerse[],
  embeddingStatus: 'embeddings_pendentes' | 'gerado' | 'erro',
): Promise<void> {
  for (let start = 0; start < verses.length; start += BATCH_INSERT_SIZE) {
    const chunk = verses.slice(start, start + BATCH_INSERT_SIZE);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < chunk.length; i++) {
      const v = chunk[i];
      if (!v) continue;
      const base = i * 16;
      placeholders.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13}, $${base + 14}, $${base + 15}, $${base + 16})`,
      );
      values.push(
        batchId,
        sourceId,
        ALMEIDA_1911_METADATA.baseVersion,
        v.bookCode,
        v.bookName,
        v.testament,
        v.chapter,
        v.verse,
        v.verseText,
        false,
        JSON.stringify({
          bookOrder: v.bookOrder,
          sourceLineStart: v.sourceLineStart,
          ...(v.acrosticLetter ? { acrosticLetter: v.acrosticLetter } : {}),
        }),
        ALMEIDA_1911_METADATA.translationEdition,
        ALMEIDA_1911_METADATA.sourceName,
        ALMEIDA_1911_METADATA.licenseCode,
        ALMEIDA_1911_METADATA.reviewStatus,
        embeddingStatus,
      );
    }

    await client.query(
      `insert into public.staging_scripture_verses (
         batch_id,
         source_id,
         base_version,
         book_code,
         book_name,
         testament,
         chapter,
         verse,
         verse_text,
         is_deuterocanonical,
         metadata,
         translation_edition,
         source_name,
         license_code,
         review_status,
         embedding_status
       ) values ${placeholders.join(', ')}
       on conflict (batch_id, book_code, chapter, verse) do update set
         source_id = excluded.source_id,
         base_version = excluded.base_version,
         book_name = excluded.book_name,
         testament = excluded.testament,
         verse_text = excluded.verse_text,
         is_deuterocanonical = excluded.is_deuterocanonical,
         metadata = excluded.metadata,
         translation_edition = excluded.translation_edition,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         review_status = excluded.review_status,
         embedding_status = excluded.embedding_status`,
      values,
    );
  }
}

async function verifyLiteralSamples(
  client: PoolClient,
  batchId: number,
  verses: readonly ParsedVerse[],
): Promise<SampleVerificationRow[]> {
  const byKey = new Map<string, ParsedVerse>();
  const firstByBook = new Map<string, ParsedVerse>();
  for (const v of verses) {
    byKey.set(`${v.bookCode}:${v.chapter}:${v.verse}`, v);
    if (!firstByBook.has(v.bookCode)) {
      firstByBook.set(v.bookCode, v);
    }
  }

  const targets: Array<{
    readonly scope: SampleVerificationRow['scope'];
    readonly verse: ParsedVerse;
  }> = [];
  const addedKeys = new Set<string>();

  const pushTarget = (
    scope: SampleVerificationRow['scope'],
    verse: ParsedVerse | undefined,
  ): void => {
    if (!verse) return;
    const key = `${verse.bookCode}:${verse.chapter}:${verse.verse}`;
    if (addedKeys.has(key)) return;
    addedKeys.add(key);
    targets.push({ scope, verse });
  };

  // Início da Bíblia
  pushTarget('inicio', byKey.get('GEN:1:1'));
  pushTarget('inicio', byKey.get('GEN:1:2'));

  // Meio da Bíblia
  pushTarget('meio', byKey.get('PSA:117:1'));
  pushTarget('meio', byKey.get('PSA:118:8'));
  pushTarget('meio', byKey.get('PSA:119:105'));
  pushTarget('meio', byKey.get('ISA:53:5'));

  // Fim da Bíblia
  pushTarget('fim', byKey.get('APO:22:20'));
  pushTarget('fim', byKey.get('APO:22:21'));

  // Pelo menos um versículo de cada livro (todos os 66 livros)
  for (const v of firstByBook.values()) {
    pushTarget('livro', v);
  }

  const results: SampleVerificationRow[] = [];

  for (const target of targets) {
    const res = await client.query<{
      verse_text: string;
      review_status: string;
      license_code: string;
      base_version: string;
      source_name: string;
      translation_edition: string;
    }>(
      `select verse_text, review_status, license_code, base_version, source_name, translation_edition
       from public.staging_scripture_verses
       where batch_id = $1 and book_code = $2 and chapter = $3 and verse = $4`,
      [batchId, target.verse.bookCode, target.verse.chapter, target.verse.verse],
    );

    const row = res.rows[0];
    const exactMatch = row !== undefined && row.verse_text === target.verse.verseText;
    const reviewStatusOk =
      row !== undefined && row.review_status === ALMEIDA_1911_METADATA.reviewStatus;
    const metadataOk =
      row !== undefined &&
      row.license_code === ALMEIDA_1911_METADATA.licenseCode &&
      row.base_version === ALMEIDA_1911_METADATA.baseVersion &&
      row.source_name === ALMEIDA_1911_METADATA.sourceName &&
      row.translation_edition === ALMEIDA_1911_METADATA.translationEdition;

    results.push({
      scope: target.scope,
      reference: `${target.verse.bookName} ${target.verse.chapter}:${target.verse.verse}`,
      bookCode: target.verse.bookCode,
      chapter: target.verse.chapter,
      verse: target.verse.verse,
      exactMatch,
      reviewStatusOk,
      metadataOk,
    });
  }

  return results;
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();

  const repoRoot = resolveRepoRoot();
  const sourceFilePath = resolve(repoRoot, 'tmp', 'gutenberg-62383', 'pg62383.txt');
  if (!existsSync(sourceFilePath)) {
    throw new Error(
      'Arquivo fonte tmp/gutenberg-62383/pg62383.txt não encontrado. Baixe a edição Project Gutenberg #62383 antes de executar.',
    );
  }

  const rawBuffer = readFileSync(sourceFilePath);
  const checksumSha256 = createHash('sha256').update(rawBuffer).digest('hex');
  const rawText = rawBuffer.toString('utf-8');
  const collectedAtIso = new Date().toISOString();

  const parseResult = parseAlmeida1911Text(rawText);

  const geminiConfigured = isGeminiApiKeyConfigured();
  const embeddingStatus: 'embeddings_pendentes' | 'gerado' | 'erro' =
    'embeddings_pendentes';
  const embeddingReason = geminiConfigured
    ? 'GEMINI_API_KEY detectada localmente, porém geração automática de embeddings requer confirmação explícita de cota/modelo (--with-embeddings); mantido embeddings_pendentes.'
    : 'GEMINI_API_KEY ainda em placeholder no .env local; estrutura vetorial vector(768) pronta em staging e nenhum embedding falso foi gerado.';

  const pool = createDatabasePool();
  const client = await pool.connect();

  let batchId = 0;
  let batchReused = false;
  let stagingRowsInDb = 0;
  let publishedRowsInDb = 0;

  try {
    await client.query('begin');

    // 1. Upsert da fonte (Almeida 1911 Domínio Público — production_eligible = false até revisão humana)
    const sourceRes = await client.query<{ id: string }>(
      `insert into public.content_sources (
         source_code,
         display_name,
         content_kind,
         license_code,
         attribution_required,
         attribution_text,
         source_url,
         production_eligible
       ) values ($1, $2, 'scripture_canonical', $3, true, $4, $5, false)
       on conflict (source_code) do update set
         display_name = excluded.display_name,
         attribution_text = excluded.attribution_text,
         source_url = excluded.source_url,
         updated_at = now()
       returning id::text as id`,
      [
        ALMEIDA_1911_METADATA.sourceCode,
        ALMEIDA_1911_METADATA.displayName,
        ALMEIDA_1911_METADATA.licenseCode,
        ALMEIDA_1911_METADATA.attributionText,
        ALMEIDA_1911_METADATA.sourceUrl,
      ],
    );
    const sourceId = Number(sourceRes.rows[0]?.id);

    // 2. Verifica se já existe lote igual em staging para reutilização idempotente
    const existingBatchRes = await client.query<{ id: string }>(
      'select id::text as id from public.ingestion_batches where batch_code = $1',
      [ALMEIDA_1911_METADATA.batchCode],
    );
    batchReused = existingBatchRes.rows.length > 0;

    const reviewReportJson = {
      sourceCode: ALMEIDA_1911_METADATA.sourceCode,
      sourceUrl: ALMEIDA_1911_METADATA.sourceUrl,
      licenseCode: ALMEIDA_1911_METADATA.licenseCode,
      baseVersion: ALMEIDA_1911_METADATA.baseVersion,
      checksumSha256,
      collectedAtIso,
      embeddingStatus,
      embeddingReason,
      totals: parseResult.totals,
      anomaliesCount: parseResult.anomalies.length,
      anomalies: parseResult.anomalies,
    };

    const batchRes = await client.query<{ id: string }>(
      `insert into public.ingestion_batches (
         batch_code,
         base_version,
         source_id,
         status,
         record_count,
         review_report,
         created_by,
         source_url,
         source_checksum_sha256,
         collected_at,
         embedding_status
       ) values ($1, $2, $3, 'in_review', $4, $5::jsonb, 'ingestion-script-prompt-2', $6, $7, $8::timestamptz, $9)
       on conflict (batch_code) do update set
         base_version = excluded.base_version,
         source_id = excluded.source_id,
         status = 'in_review',
         record_count = excluded.record_count,
         review_report = excluded.review_report,
         source_url = excluded.source_url,
         source_checksum_sha256 = excluded.source_checksum_sha256,
         collected_at = excluded.collected_at,
         embedding_status = excluded.embedding_status,
         approved_by = null,
         approved_at = null,
         published_at = null,
         updated_at = now()
       returning id::text as id`,
      [
        ALMEIDA_1911_METADATA.batchCode,
        ALMEIDA_1911_METADATA.baseVersion,
        sourceId,
        parseResult.verses.length,
        JSON.stringify(reviewReportJson),
        ALMEIDA_1911_METADATA.sourceUrl,
        checksumSha256,
        collectedAtIso,
        embeddingStatus,
      ],
    );
    batchId = Number(batchRes.rows[0]?.id);

    // 3. Carga idempotente em lotes dentro da mesma transação
    await upsertStagingVersesBatch(
      client,
      batchId,
      sourceId,
      parseResult.verses,
      embeddingStatus,
    );

    // 4. Validação transacional de contagem e garantia de 0 publicados
    const stagingCountRes = await client.query<{ count: string }>(
      'select count(*)::text as count from public.staging_scripture_verses where batch_id = $1',
      [batchId],
    );
    stagingRowsInDb = Number(stagingCountRes.rows[0]?.count ?? 0);

    if (stagingRowsInDb !== parseResult.verses.length) {
      throw new Error(
        `Divergência de contagem em staging (${stagingRowsInDb} no banco vs ${parseResult.verses.length} parseados). Transação revertida.`,
      );
    }

    const publishedCountRes = await client.query<{ count: string }>(
      'select count(*)::text as count from public.published_scripture_verses',
    );
    publishedRowsInDb = Number(publishedCountRes.rows[0]?.count ?? 0);
    if (publishedRowsInDb !== 0) {
      throw new Error(
        `Violação de governança: published_scripture_verses deveria ter 0 registros, mas possui ${publishedRowsInDb}.`,
      );
    }

    await client.query('commit');

    // 5. Conferência literal pós-commit: fonte vs banco staging
    const sampleVerifications = await verifyLiteralSamples(
      client,
      batchId,
      parseResult.verses,
    );

    const reportData: StagingReviewReportData = {
      batchCode: ALMEIDA_1911_METADATA.batchCode,
      batchReused,
      translationEdition: ALMEIDA_1911_METADATA.translationEdition,
      sourceName: ALMEIDA_1911_METADATA.sourceName,
      sourceUrl: ALMEIDA_1911_METADATA.sourceUrl,
      licenseCode: ALMEIDA_1911_METADATA.licenseCode,
      attributionText: ALMEIDA_1911_METADATA.attributionText,
      baseVersion: ALMEIDA_1911_METADATA.baseVersion,
      collectedAtIso,
      sourceFileBytes: rawBuffer.length,
      sourceChecksumSha256: checksumSha256,
      embeddingStatus,
      embeddingReason,
      stagingRowsInDb,
      publishedRowsInDb,
      parseResult,
      sampleVerifications,
    };

    const mdPath = resolve(repoRoot, 'reports', 'revisao-almeida-1911-staging.md');
    const pdfPath = resolve(repoRoot, 'reports', 'revisao-almeida-1911-staging.pdf');
    await writeReviewReports(reportData, mdPath, pdfPath);

    const passedSamples = sampleVerifications.filter(
      (s) => s.exactMatch && s.reviewStatusOk && s.metadataOk,
    ).length;

    console.log(
      JSON.stringify(
        {
          status: 'OK',
          batchCode: ALMEIDA_1911_METADATA.batchCode,
          batchReused,
          checksumSha256,
          embeddingStatus,
          totals: parseResult.totals,
          stagingRowsInDb,
          publishedRowsInDb,
          anomaliesCount: parseResult.anomalies.length,
          sampleVerificationsPassed: passedSamples,
          sampleVerificationsTotal: sampleVerifications.length,
          reports: {
            markdown: 'reports/revisao-almeida-1911-staging.md',
            pdf: 'reports/revisao-almeida-1911-staging.pdf',
          },
        },
        null,
        2,
      ),
    );
  } catch (err) {
    await client.query('rollback').catch(() => undefined);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((err: unknown) => {
  console.error('Erro na carga de staging Almeida 1911:', sanitizeDbError(err));
  process.exit(1);
});
