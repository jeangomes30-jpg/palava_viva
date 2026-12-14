import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { PoolClient } from 'pg';
import {
  createDatabasePool,
  loadLocalEnvFileIfPresent,
  sanitizeDbError,
} from '../db/pool.js';
import { ALMEIDA_1911_METADATA } from './almeida1911Parser.js';
import {
  BLIVRE_METADATA,
  compareBatchReferences,
  parseBlivreVplText,
  verifyBlivreCcByLicenseNotice,
  type BlivreParsedVerse,
} from './blivreParser.js';
import {
  writeBlivreReviewReports,
  type BlivreReviewReportData,
  type BlivreSampleVerificationRow,
} from './blivreReportGenerator.js';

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

async function upsertBlivreStagingBatch(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  verses: readonly BlivreParsedVerse[],
  embeddingStatus: 'embeddings_pendentes' | 'gerado' | 'erro',
): Promise<void> {
  for (let start = 0; start < verses.length; start += BATCH_INSERT_SIZE) {
    const chunk = verses.slice(start, start + BATCH_INSERT_SIZE);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < chunk.length; i++) {
      const v = chunk[i];
      if (!v) continue;
      const base = i * 17;
      placeholders.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13}, $${base + 14}, $${base + 15}, $${base + 16}, $${base + 17})`,
      );
      values.push(
        batchId,
        sourceId,
        BLIVRE_METADATA.baseVersion,
        v.bookCode,
        v.bookName,
        v.testament,
        v.chapter,
        v.verse,
        v.verseText,
        false,
        JSON.stringify({
          bookOrder: v.bookOrder,
          sourceBookCode: v.sourceBookCode,
          sourceLine: v.sourceLine,
        }),
        BLIVRE_METADATA.translationEdition,
        BLIVRE_METADATA.sourceName,
        BLIVRE_METADATA.licenseCode,
        BLIVRE_METADATA.attributionText,
        BLIVRE_METADATA.reviewStatus,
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
         attribution_text,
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
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         embedding_status = excluded.embedding_status`,
      values,
    );
  }
}

async function verifyBlivreSamples(
  client: PoolClient,
  batchId: number,
  verses: readonly BlivreParsedVerse[],
): Promise<BlivreSampleVerificationRow[]> {
  const byKey = new Map<string, BlivreParsedVerse>();
  const firstByBook = new Map<string, BlivreParsedVerse>();
  for (const v of verses) {
    byKey.set(`${v.bookCode}:${v.chapter}:${v.verse}`, v);
    if (!firstByBook.has(v.bookCode)) {
      firstByBook.set(v.bookCode, v);
    }
  }

  const targets: Array<{
    readonly scope: BlivreSampleVerificationRow['scope'];
    readonly verse: BlivreParsedVerse;
  }> = [];
  const added = new Set<string>();

  const pushTarget = (
    scope: BlivreSampleVerificationRow['scope'],
    verse: BlivreParsedVerse | undefined,
  ): void => {
    if (!verse) return;
    const key = `${verse.bookCode}:${verse.chapter}:${verse.verse}`;
    if (added.has(key)) return;
    added.add(key);
    targets.push({ scope, verse });
  };

  pushTarget('inicio', byKey.get('GEN:1:1'));
  pushTarget('inicio', byKey.get('GEN:1:2'));
  pushTarget('meio', byKey.get('PSA:117:1'));
  pushTarget('meio', byKey.get('PSA:118:8'));
  pushTarget('meio', byKey.get('PSA:119:105'));
  pushTarget('meio', byKey.get('ISA:53:5'));
  pushTarget('fim', byKey.get('APO:22:20'));
  pushTarget('fim', byKey.get('APO:22:21'));

  for (const v of firstByBook.values()) {
    pushTarget('livro', v);
  }

  const results: BlivreSampleVerificationRow[] = [];
  for (const target of targets) {
    const res = await client.query<{
      verse_text: string;
      review_status: string;
      license_code: string;
      attribution_text: string;
      base_version: string;
      source_name: string;
      translation_edition: string;
    }>(
      `select verse_text, review_status, license_code, attribution_text, base_version, source_name, translation_edition
       from public.staging_scripture_verses
       where batch_id = $1 and book_code = $2 and chapter = $3 and verse = $4`,
      [batchId, target.verse.bookCode, target.verse.chapter, target.verse.verse],
    );

    const row = res.rows[0];
    results.push({
      scope: target.scope,
      reference: `${target.verse.bookName} ${target.verse.chapter}:${target.verse.verse}`,
      bookCode: target.verse.bookCode,
      chapter: target.verse.chapter,
      verse: target.verse.verse,
      exactMatch: row !== undefined && row.verse_text === target.verse.verseText,
      reviewStatusOk:
        row !== undefined && row.review_status === BLIVRE_METADATA.reviewStatus,
      attributionOk:
        row !== undefined && row.attribution_text === BLIVRE_METADATA.attributionText,
      metadataOk:
        row !== undefined &&
        row.license_code === BLIVRE_METADATA.licenseCode &&
        row.base_version === BLIVRE_METADATA.baseVersion &&
        row.source_name === BLIVRE_METADATA.sourceName &&
        row.translation_edition === BLIVRE_METADATA.translationEdition,
    });
  }

  return results;
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();

  const repoRoot = resolveRepoRoot();
  const zipPath = resolve(repoRoot, 'tmp', 'blivre-porbr2018', 'porbr2018_vpl.zip');
  const txtPath = resolve(
    repoRoot,
    'tmp',
    'blivre-porbr2018',
    'extracted',
    'porbr2018_vpl.txt',
  );
  const aboutPath = resolve(
    repoRoot,
    'tmp',
    'blivre-porbr2018',
    'extracted',
    'porbr2018_about.htm',
  );

  if (!existsSync(zipPath) || !existsSync(txtPath) || !existsSync(aboutPath)) {
    throw new Error(
      'Arquivos oficiais de tmp/blivre-porbr2018 não encontrados. Baixe e extraia porbr2018_vpl.zip antes de executar.',
    );
  }

  // Confirmação programática obrigatória de licença CC BY na própria fonte antes de carregar
  const aboutHtml = readFileSync(aboutPath, 'utf-8');
  const licenseCheck = verifyBlivreCcByLicenseNotice(aboutHtml);
  if (!licenseCheck.confirmed) {
    throw new Error(`Carga interrompida: ${licenseCheck.reason}`);
  }

  const zipBuffer = readFileSync(zipPath);
  const txtBuffer = readFileSync(txtPath);
  const zipChecksumSha256 = createHash('sha256').update(zipBuffer).digest('hex');
  const txtChecksumSha256 = createHash('sha256').update(txtBuffer).digest('hex');
  const collectedAtIso = new Date().toISOString();

  const parseResult = parseBlivreVplText(txtBuffer.toString('utf-8'));

  const geminiConfigured = isGeminiApiKeyConfigured();
  const embeddingStatus: 'embeddings_pendentes' | 'gerado' | 'erro' =
    'embeddings_pendentes';
  const embeddingReason = geminiConfigured
    ? 'GEMINI_API_KEY detectada localmente, porém geração automática de embeddings requer confirmação explícita; mantido embeddings_pendentes.'
    : 'GEMINI_API_KEY ainda em placeholder no .env local; estrutura vetorial vector(768) pronta em staging e nenhum embedding falso foi gerado.';

  const pool = createDatabasePool();
  const client = await pool.connect();

  let batchId = 0;
  let batchReused = false;
  let stagingRowsInDb = 0;
  let lote1StagingRowsInDb = 0;
  let publishedRowsInDb = 0;

  try {
    await client.query('begin');

    // 1. Upsert da fonte BLIVRE 2018 (CC_BY_3_0_BR, production_eligible = false até revisão)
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
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         source_url = excluded.source_url,
         updated_at = now()
       returning id::text as id`,
      [
        BLIVRE_METADATA.sourceCode,
        BLIVRE_METADATA.displayName,
        BLIVRE_METADATA.licenseCode,
        BLIVRE_METADATA.attributionText,
        BLIVRE_METADATA.sourceUrl,
      ],
    );
    const sourceId = Number(sourceRes.rows[0]?.id);

    // 2. Verifica lote existente para reutilização idempotente (sem tocar no Lote 1)
    const existingBatchRes = await client.query<{ id: string }>(
      'select id::text as id from public.ingestion_batches where batch_code = $1',
      [BLIVRE_METADATA.batchCode],
    );
    batchReused = existingBatchRes.rows.length > 0;

    const reviewReportJson = {
      sourceCode: BLIVRE_METADATA.sourceCode,
      sourceUrl: BLIVRE_METADATA.sourceUrl,
      sourceDetailsUrl: BLIVRE_METADATA.sourceDetailsUrl,
      licenseCode: BLIVRE_METADATA.licenseCode,
      licenseDisplay: BLIVRE_METADATA.licenseDisplay,
      attributionText: BLIVRE_METADATA.attributionText,
      baseVersion: BLIVRE_METADATA.baseVersion,
      zipChecksumSha256,
      txtChecksumSha256,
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
       ) values ($1, $2, $3, 'in_review', $4, $5::jsonb, 'ingestion-script-prompt-3', $6, $7, $8::timestamptz, $9)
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
        BLIVRE_METADATA.batchCode,
        BLIVRE_METADATA.baseVersion,
        sourceId,
        parseResult.verses.length,
        JSON.stringify(reviewReportJson),
        BLIVRE_METADATA.sourceUrl,
        zipChecksumSha256,
        collectedAtIso,
        embeddingStatus,
      ],
    );
    batchId = Number(batchRes.rows[0]?.id);

    // 3. Carga idempotente em lotes (apenas Lote 2)
    await upsertBlivreStagingBatch(
      client,
      batchId,
      sourceId,
      parseResult.verses,
      embeddingStatus,
    );

    // 4. Validações transacionais (Lote 2 exato, Lote 1 intacto, 0 publicados)
    const stagingCountRes = await client.query<{ count: string }>(
      'select count(*)::text as count from public.staging_scripture_verses where batch_id = $1',
      [batchId],
    );
    stagingRowsInDb = Number(stagingCountRes.rows[0]?.count ?? 0);
    if (stagingRowsInDb !== parseResult.verses.length) {
      throw new Error(
        `Divergência de contagem em staging Lote 2 (${stagingRowsInDb} no banco vs ${parseResult.verses.length} parseados).`,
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

    // 5. Comparação estrutural (somente leitura) com o Lote 1 (Almeida 1911)
    const lote1RefsRes = await client.query<{
      book_code: string;
      chapter: number;
      verse: number;
    }>(
      `select s.book_code, s.chapter, s.verse
       from public.staging_scripture_verses s
       join public.ingestion_batches b on b.id = s.batch_id
       where b.batch_code = $1`,
      [ALMEIDA_1911_METADATA.batchCode],
    );
    const lote1Keys = lote1RefsRes.rows.map(
      (r) => `${r.book_code}:${r.chapter}:${r.verse}`,
    );
    lote1StagingRowsInDb = lote1Keys.length;

    const lote2Keys = parseResult.verses.map(
      (v) => `${v.bookCode}:${v.chapter}:${v.verse}`,
    );
    const comparisonWithLote1 = compareBatchReferences(lote1Keys, lote2Keys);

    // 6. Conferência literal pós-commit: fonte vs banco staging (início, meio, fim + 66 livros)
    const sampleVerifications = await verifyBlivreSamples(
      client,
      batchId,
      parseResult.verses,
    );

    const reportData: BlivreReviewReportData = {
      batchCode: BLIVRE_METADATA.batchCode,
      batchReused,
      translationEdition: BLIVRE_METADATA.translationEdition,
      sourceName: BLIVRE_METADATA.sourceName,
      sourceUrl: BLIVRE_METADATA.sourceUrl,
      sourceDetailsUrl: BLIVRE_METADATA.sourceDetailsUrl,
      licenseCode: BLIVRE_METADATA.licenseCode,
      licenseDisplay: BLIVRE_METADATA.licenseDisplay,
      attributionText: BLIVRE_METADATA.attributionText,
      baseVersion: BLIVRE_METADATA.baseVersion,
      collectedAtIso,
      zipBytes: zipBuffer.length,
      zipChecksumSha256,
      txtBytes: txtBuffer.length,
      txtChecksumSha256,
      embeddingStatus,
      embeddingReason,
      stagingRowsInDb,
      lote1StagingRowsInDb,
      publishedRowsInDb,
      parseResult,
      comparisonWithLote1,
      sampleVerifications,
    };

    const mdPath = resolve(repoRoot, 'reports', 'revisao-biblia-livre-staging.md');
    const pdfPath = resolve(repoRoot, 'reports', 'revisao-biblia-livre-staging.pdf');
    await writeBlivreReviewReports(reportData, mdPath, pdfPath);

    const passedSamples = sampleVerifications.filter(
      (s) => s.exactMatch && s.reviewStatusOk && s.attributionOk && s.metadataOk,
    ).length;

    console.log(
      JSON.stringify(
        {
          status: 'OK',
          batchCode: BLIVRE_METADATA.batchCode,
          batchReused,
          licenseCode: BLIVRE_METADATA.licenseCode,
          zipChecksumSha256,
          txtChecksumSha256,
          embeddingStatus,
          totals: parseResult.totals,
          stagingRowsInDb,
          lote1StagingRowsInDb,
          publishedRowsInDb,
          anomaliesCount: parseResult.anomalies.length,
          comparisonWithLote1: {
            lote1Count: comparisonWithLote1.lote1Count,
            lote2Count: comparisonWithLote1.lote2Count,
            commonCount: comparisonWithLote1.commonCount,
            onlyInLote1Count: comparisonWithLote1.onlyInLote1.length,
            onlyInLote2Count: comparisonWithLote1.onlyInLote2.length,
            onlyInLote1: comparisonWithLote1.onlyInLote1,
            onlyInLote2: comparisonWithLote1.onlyInLote2,
          },
          sampleVerificationsPassed: passedSamples,
          sampleVerificationsTotal: sampleVerifications.length,
          reports: {
            markdown: 'reports/revisao-biblia-livre-staging.md',
            pdf: 'reports/revisao-biblia-livre-staging.pdf',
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
  console.error('Erro na carga de staging Bíblia Livre:', sanitizeDbError(err));
  process.exit(1);
});
