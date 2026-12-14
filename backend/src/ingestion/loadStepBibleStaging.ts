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
import { BLIVRE_METADATA } from './blivreParser.js';
import { OPENBIBLE_METADATA } from './openbibleParser.js';
import {
  CANONICAL_BOOK_ORDER,
  STEPBIBLE_EXCLUDED_DATASETS,
  STEPBIBLE_METADATA,
  STEPBIBLE_VERIFIED_FILES,
  parseMorphologyExpansions,
  parseTagntText,
  parseTahotText,
  parseTbesLexicon,
  verifyStepBibleCcByFileHeader,
  type StepBibleLexiconEntry,
  type StepBibleMorphologyEntry,
  type StepBibleQuarantineItem,
  type StepBibleWordToken,
} from './stepbibleParser.js';
import {
  writeStepBibleReviewReports,
  type BookTokenSummary,
  type FileChecksumRecord,
  type StepBibleReviewReportData,
  type StepBibleSampleVerification,
  type StepBibleVerseCoverage,
} from './stepbibleReportGenerator.js';

const TOKEN_CHUNK_SIZE = 5000;
const LEXICON_CHUNK_SIZE = 2000;
const MORPH_CHUNK_SIZE = 1000;

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

async function upsertWordTokens(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  tokens: readonly StepBibleWordToken[],
): Promise<void> {
  for (let start = 0; start < tokens.length; start += TOKEN_CHUNK_SIZE) {
    const chunk = tokens.slice(start, start + TOKEN_CHUNK_SIZE);
    const sourceRefs: string[] = [];
    const testaments: string[] = [];
    const languages: string[] = [];
    const bookCodes: string[] = [];
    const chapters: number[] = [];
    const verses: number[] = [];
    const positions: number[] = [];
    const types: string[] = [];
    const surfaces: string[] = [];
    const translits: (string | null)[] = [];
    const lemmas: (string | null)[] = [];
    const glosses: (string | null)[] = [];
    const strongNums: (string | null)[] = [];
    const strongRaws: (string | null)[] = [];
    const morphs: (string | null)[] = [];
    const metas: string[] = [];

    for (const t of chunk) {
      sourceRefs.push(t.sourceRefRaw);
      testaments.push(t.testament);
      languages.push(t.languageCode);
      bookCodes.push(t.bookCode);
      chapters.push(t.chapter);
      verses.push(t.verse);
      positions.push(t.tokenPosition);
      types.push(t.tokenType);
      surfaces.push(t.surfaceForm);
      translits.push(t.transliteration);
      lemmas.push(t.lemma);
      glosses.push(t.gloss);
      strongNums.push(t.strongNumber);
      strongRaws.push(t.strongRaw);
      morphs.push(t.morphologyCode);
      metas.push(JSON.stringify(t.metadata));
    }

    await client.query(
      `insert into public.staging_word_tokens (
         batch_id, source_id, base_version,
         source_ref_raw, testament, language_code,
         book_code, chapter, verse, token_position, token_type,
         surface_form, transliteration, lemma, gloss,
         strong_number, strong_raw, morphology_code,
         source_name, license_code, attribution_text, review_status, metadata
       )
       select
         $1::bigint, $2::bigint, $3::text,
         t.source_ref_raw, t.testament, t.language_code,
         t.book_code, t.chapter, t.verse, t.token_position, t.token_type,
         t.surface_form, t.transliteration, t.lemma, t.gloss,
         t.strong_number, t.strong_raw, t.morphology_code,
         $4::text, $5::text, $6::text, $7::text, t.metadata::jsonb
       from unnest(
         $8::text[], $9::text[], $10::text[],
         $11::text[], $12::smallint[], $13::smallint[], $14::smallint[], $15::text[],
         $16::text[], $17::text[], $18::text[], $19::text[],
         $20::text[], $21::text[], $22::text[], $23::text[]
       ) as t(
         source_ref_raw, testament, language_code,
         book_code, chapter, verse, token_position, token_type,
         surface_form, transliteration, lemma, gloss,
         strong_number, strong_raw, morphology_code, metadata
       )
       on conflict (batch_id, source_ref_raw) do update set
         source_id = excluded.source_id,
         base_version = excluded.base_version,
         testament = excluded.testament,
         language_code = excluded.language_code,
         book_code = excluded.book_code,
         chapter = excluded.chapter,
         verse = excluded.verse,
         token_position = excluded.token_position,
         token_type = excluded.token_type,
         surface_form = excluded.surface_form,
         transliteration = excluded.transliteration,
         lemma = excluded.lemma,
         gloss = excluded.gloss,
         strong_number = excluded.strong_number,
         strong_raw = excluded.strong_raw,
         morphology_code = excluded.morphology_code,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         metadata = excluded.metadata`,
      [
        batchId,
        sourceId,
        STEPBIBLE_METADATA.baseVersion,
        STEPBIBLE_METADATA.sourceName,
        STEPBIBLE_METADATA.licenseCode,
        STEPBIBLE_METADATA.attributionText,
        STEPBIBLE_METADATA.reviewStatus,
        sourceRefs,
        testaments,
        languages,
        bookCodes,
        chapters,
        verses,
        positions,
        types,
        surfaces,
        translits,
        lemmas,
        glosses,
        strongNums,
        strongRaws,
        morphs,
        metas,
      ],
    );
  }
}

async function upsertLexiconEntries(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  entries: readonly StepBibleLexiconEntry[],
): Promise<void> {
  for (let start = 0; start < entries.length; start += LEXICON_CHUNK_SIZE) {
    const chunk = entries.slice(start, start + LEXICON_CHUNK_SIZE);
    const keys: string[] = [];
    const langs: string[] = [];
    const eStrongs: string[] = [];
    const dStrongs: string[] = [];
    const uStrongs: (string | null)[] = [];
    const lemmas: string[] = [];
    const translits: (string | null)[] = [];
    const morphs: (string | null)[] = [];
    const glosses: (string | null)[] = [];
    const defs: (string | null)[] = [];
    const metas: string[] = [];

    for (const e of chunk) {
      keys.push(e.entryKey);
      langs.push(e.languageCode);
      eStrongs.push(e.extendedStrong);
      dStrongs.push(e.disambiguatedStrong);
      uStrongs.push(e.unifiedStrong);
      lemmas.push(e.lemma);
      translits.push(e.transliteration);
      morphs.push(e.morphologyCode);
      glosses.push(e.gloss);
      defs.push(e.definition);
      metas.push(JSON.stringify(e.metadata));
    }

    await client.query(
      `insert into public.staging_lexicon_entries (
         batch_id, source_id, base_version,
         entry_key, language_code, extended_strong, disambiguated_strong, unified_strong,
         lemma, transliteration, morphology_code, gloss, definition,
         source_name, license_code, attribution_text, review_status, metadata
       )
       select
         $1::bigint, $2::bigint, $3::text,
         t.entry_key, t.language_code, t.extended_strong, t.disambiguated_strong, t.unified_strong,
         t.lemma, t.transliteration, t.morphology_code, t.gloss, t.definition,
         $4::text, $5::text, $6::text, $7::text, t.metadata::jsonb
       from unnest(
         $8::text[], $9::text[], $10::text[], $11::text[], $12::text[],
         $13::text[], $14::text[], $15::text[], $16::text[], $17::text[], $18::text[]
       ) as t(
         entry_key, language_code, extended_strong, disambiguated_strong, unified_strong,
         lemma, transliteration, morphology_code, gloss, definition, metadata
       )
       on conflict (batch_id, entry_key) do update set
         language_code = excluded.language_code,
         extended_strong = excluded.extended_strong,
         disambiguated_strong = excluded.disambiguated_strong,
         unified_strong = excluded.unified_strong,
         lemma = excluded.lemma,
         transliteration = excluded.transliteration,
         morphology_code = excluded.morphology_code,
         gloss = excluded.gloss,
         definition = excluded.definition,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         metadata = excluded.metadata`,
      [
        batchId,
        sourceId,
        STEPBIBLE_METADATA.baseVersion,
        STEPBIBLE_METADATA.sourceName,
        STEPBIBLE_METADATA.licenseCode,
        STEPBIBLE_METADATA.attributionText,
        STEPBIBLE_METADATA.reviewStatus,
        keys,
        langs,
        eStrongs,
        dStrongs,
        uStrongs,
        lemmas,
        translits,
        morphs,
        glosses,
        defs,
        metas,
      ],
    );
  }
}

async function upsertMorphologyCodes(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  entries: readonly StepBibleMorphologyEntry[],
): Promise<void> {
  for (let start = 0; start < entries.length; start += MORPH_CHUNK_SIZE) {
    const chunk = entries.slice(start, start + MORPH_CHUNK_SIZE);
    const langs: string[] = [];
    const codes: string[] = [];
    const expansions: string[] = [];
    const summaries: (string | null)[] = [];
    const explanations: (string | null)[] = [];
    const examples: (string | null)[] = [];
    const metas: string[] = [];

    for (const m of chunk) {
      langs.push(m.languageCode);
      codes.push(m.morphCode);
      expansions.push(m.expansion);
      summaries.push(m.summary);
      explanations.push(m.explanation);
      examples.push(m.example);
      metas.push(JSON.stringify(m.metadata));
    }

    await client.query(
      `insert into public.staging_morphology_codes (
         batch_id, source_id, base_version,
         language_code, morph_code, expansion, summary, explanation, example,
         source_name, license_code, attribution_text, review_status, metadata
       )
       select
         $1::bigint, $2::bigint, $3::text,
         t.language_code, t.morph_code, t.expansion, t.summary, t.explanation, t.example,
         $4::text, $5::text, $6::text, $7::text, t.metadata::jsonb
       from unnest(
         $8::text[], $9::text[], $10::text[], $11::text[], $12::text[], $13::text[], $14::text[]
       ) as t(
         language_code, morph_code, expansion, summary, explanation, example, metadata
       )
       on conflict (batch_id, language_code, morph_code) do update set
         expansion = excluded.expansion,
         summary = excluded.summary,
         explanation = excluded.explanation,
         example = excluded.example,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         metadata = excluded.metadata`,
      [
        batchId,
        sourceId,
        STEPBIBLE_METADATA.baseVersion,
        STEPBIBLE_METADATA.sourceName,
        STEPBIBLE_METADATA.licenseCode,
        STEPBIBLE_METADATA.attributionText,
        STEPBIBLE_METADATA.reviewStatus,
        langs,
        codes,
        expansions,
        summaries,
        explanations,
        examples,
        metas,
      ],
    );
  }
}

async function upsertQuarantine(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  items: readonly StepBibleQuarantineItem[],
): Promise<void> {
  for (const item of items) {
    await client.query(
      `insert into public.staging_quarantine_records (
         batch_id, source_id, dataset_kind, record_key, reason_code,
         description, raw_payload, review_status
       ) values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
       on conflict (batch_id, dataset_kind, record_key, reason_code) do update set
         description = excluded.description,
         raw_payload = excluded.raw_payload,
         review_status = excluded.review_status`,
      [
        batchId,
        sourceId,
        item.datasetKind,
        item.recordKey,
        item.reasonCode,
        item.description,
        JSON.stringify(item.rawPayload),
        STEPBIBLE_METADATA.reviewStatus,
      ],
    );
  }
}

function evaluateVerseCoverage(
  batchLabel: string,
  stepbibleVerses: ReadonlySet<string>,
  stagingScriptureVerses: ReadonlySet<string>,
): StepBibleVerseCoverage {
  let matchedInStaging = 0;
  const pending: string[] = [];

  for (const ref of stepbibleVerses) {
    if (stagingScriptureVerses.has(ref)) {
      matchedInStaging++;
    } else if (pending.length < 12) {
      pending.push(ref);
    }
  }

  return {
    batchLabel,
    stepbibleDistinctVerses: stepbibleVerses.size,
    matchedInStaging,
    pendingVersesCount: stepbibleVerses.size - matchedInStaging,
    samplePendingRefs: pending.sort(),
  };
}

async function verifyLiteralTokenSamples(
  client: PoolClient,
  batchId: number,
  tokens: readonly StepBibleWordToken[],
): Promise<StepBibleSampleVerification[]> {
  const byVerse = new Map<string, StepBibleWordToken[]>();
  for (const t of tokens) {
    const key = `${t.bookCode}:${t.chapter}:${t.verse}`;
    const arr = byVerse.get(key);
    if (arr) arr.push(t);
    else byVerse.set(key, [t]);
  }

  const chosen: Array<{ readonly group: string; readonly token: StepBibleWordToken }> = [];
  const used = new Set<string>();
  const addTokens = (group: string, list: readonly StepBibleWordToken[], max: number): void => {
    for (const t of list.slice(0, max)) {
      if (used.has(t.sourceRefRaw)) continue;
      used.add(t.sourceRefRaw);
      chosen.push({ group, token: t });
    }
  };

  // Amostras obrigatórias: Gênesis 1:1, Salmos 23:1, Isaías 53:5, João 1:1, João 3:16, João 10:22 (Chanukah) e quarentena Q(K)
  addTokens('Gênesis 1:1', byVerse.get('GEN:1:1') ?? [], 7);
  addTokens('Salmos 23:1', byVerse.get('PSA:23:1') ?? [], 6);
  addTokens('Isaías 53:5', byVerse.get('ISA:53:5') ?? [], 6);
  addTokens('João 1:1', byVerse.get('JOA:1:1') ?? [], 8);
  addTokens('João 3:16', byVerse.get('JOA:3:16') ?? [], 8);
  addTokens('João 10:22 (Chanukah)', byVerse.get('JOA:10:22') ?? [], 4);
  addTokens('Aramaico (Daniel 2:4)', (byVerse.get('DAN:2:4') ?? []).filter((t) => t.languageCode === 'aramaic'), 3);
  addTokens(
    'Quarentena Ketiv Q(K)',
    tokens.filter((t) => t.surfaceForm.length === 0),
    5,
  );

  const results: StepBibleSampleVerification[] = [];
  for (const item of chosen) {
    const res = await client.query<{
      surface_form: string;
      transliteration: string | null;
      lemma: string | null;
      strong_number: string | null;
      morphology_code: string | null;
      review_status: string;
      license_code: string;
      attribution_text: string;
    }>(
      `select surface_form, transliteration, lemma, strong_number, morphology_code,
              review_status, license_code, attribution_text
       from public.staging_word_tokens
       where batch_id = $1 and source_ref_raw = $2`,
      [batchId, item.token.sourceRefRaw],
    );
    const row = res.rows[0];
    let quarantineOk = true;
    if (item.token.surfaceForm.length === 0) {
      const qRes = await client.query<{ count: string }>(
        `select count(*)::text as count from public.staging_quarantine_records
         where batch_id = $1 and dataset_kind = 'word_token' and record_key = $2`,
        [batchId, item.token.sourceRefRaw],
      );
      quarantineOk = Number(qRes.rows[0]?.count ?? 0) >= 1;
    }

    results.push({
      group: item.group,
      sourceRefRaw: item.token.sourceRefRaw,
      canonicalRef: `${item.token.bookCode} ${item.token.chapter}:${item.token.verse}`,
      languageCode: item.token.languageCode,
      surfaceForm: item.token.surfaceForm,
      transliteration: item.token.transliteration,
      lemma: item.token.lemma,
      strongNumber: item.token.strongNumber,
      morphologyCode: item.token.morphologyCode,
      exactMatch:
        row !== undefined &&
        row.surface_form === item.token.surfaceForm &&
        row.transliteration === item.token.transliteration &&
        row.lemma === item.token.lemma &&
        row.strong_number === item.token.strongNumber &&
        row.morphology_code === item.token.morphologyCode &&
        quarantineOk,
      statusOk:
        row !== undefined &&
        row.review_status === STEPBIBLE_METADATA.reviewStatus &&
        row.license_code === STEPBIBLE_METADATA.licenseCode &&
        row.attribution_text === STEPBIBLE_METADATA.attributionText,
    });
  }

  return results;
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();

  const repoRoot = resolveRepoRoot();
  const filesDir = resolve(repoRoot, 'tmp', 'stepbible', 'files');

  const fileChecksums: FileChecksumRecord[] = [];
  const allTokens: StepBibleWordToken[] = [];
  const allLexicons: StepBibleLexiconEntry[] = [];
  const allMorphs: StepBibleMorphologyEntry[] = [];
  const allQuarantine: StepBibleQuarantineItem[] = [];
  const seenRefs = new Set<string>();

  // Registra em quarentena os conjuntos do STEPBible-Data excluídos por licença (CC BY-NC / CC BY-SA)
  for (const ex of STEPBIBLE_EXCLUDED_DATASETS) {
    allQuarantine.push({
      datasetKind: 'excluded_dataset',
      recordKey: ex.recordKey,
      reasonCode: ex.reasonCode,
      description: ex.description,
      rawPayload: { repoPath: ex.repoPath },
    });
  }

  let encodingIssues = 0;
  let duplicates = 0;
  let unmappedRefs = 0;
  let tokensWithoutLemma = 0;
  let tokensWithoutStrong = 0;
  let tokensWithoutMorph = 0;
  let ketivWithoutQere = 0;
  let lexiconHebrewEntries = 0;
  let lexiconGreekEntries = 0;
  let morphHebrewEntries = 0;
  let morphGreekEntries = 0;

  for (const spec of STEPBIBLE_VERIFIED_FILES) {
    const fullPath = resolve(filesDir, spec.localFileName);
    if (!existsSync(fullPath)) {
      throw new Error(`Arquivo oficial STEPBible não encontrado: ${fullPath}`);
    }
    const buf = readFileSync(fullPath);
    const sha256 = createHash('sha256').update(buf).digest('hex');
    const rawText = buf.toString('utf-8');

    const licCheck = verifyStepBibleCcByFileHeader(rawText, spec.localFileName);
    if (!licCheck.confirmed) {
      allQuarantine.push({
        datasetKind: 'excluded_dataset',
        recordKey: spec.localFileName,
        reasonCode: 'license_verification_failed',
        description: licCheck.reason,
        rawPayload: { repoPath: spec.repoPath },
      });
      continue;
    }

    fileChecksums.push({
      localFileName: spec.localFileName,
      datasetGroup: spec.datasetGroup,
      repoPath: spec.repoPath,
      rawUrl: spec.rawUrl,
      bytes: buf.length,
      sha256,
      licenseHeader: licCheck.licenseHeaderLine,
    });

    if (spec.datasetGroup === 'TAHOT') {
      const res = parseTahotText(rawText, spec.localFileName, seenRefs);
      for (const t of res.tokens) allTokens.push(t);
      for (const q of res.quarantine) allQuarantine.push(q);
      encodingIssues += res.stats.encodingIssues;
      duplicates += res.stats.duplicates;
      unmappedRefs += res.stats.unmappedRefs;
      tokensWithoutLemma += res.stats.tokensWithoutLemma;
      tokensWithoutStrong += res.stats.tokensWithoutStrong;
      tokensWithoutMorph += res.stats.tokensWithoutMorph;
      ketivWithoutQere += res.stats.ketivWithoutQere;
    } else if (spec.datasetGroup === 'TAGNT') {
      const res = parseTagntText(rawText, spec.localFileName, seenRefs);
      for (const t of res.tokens) allTokens.push(t);
      for (const q of res.quarantine) allQuarantine.push(q);
      encodingIssues += res.stats.encodingIssues;
      duplicates += res.stats.duplicates;
      unmappedRefs += res.stats.unmappedRefs;
      tokensWithoutLemma += res.stats.tokensWithoutLemma;
      tokensWithoutStrong += res.stats.tokensWithoutStrong;
      tokensWithoutMorph += res.stats.tokensWithoutMorph;
    } else if (spec.datasetGroup === 'TBESH' || spec.datasetGroup === 'TBESG') {
      const res = parseTbesLexicon(
        rawText,
        spec.datasetGroup === 'TBESH' ? 'hebrew' : 'greek',
        spec.localFileName,
      );
      for (const e of res.entries) allLexicons.push(e);
      encodingIssues += res.encodingIssues;
      if (spec.datasetGroup === 'TBESH') lexiconHebrewEntries += res.entries.length;
      else lexiconGreekEntries += res.entries.length;
    } else {
      const res = parseMorphologyExpansions(
        rawText,
        spec.datasetGroup === 'TEHMC' ? 'hebrew' : 'greek',
        spec.localFileName,
      );
      for (const m of res.entries) allMorphs.push(m);
      encodingIssues += res.encodingIssues;
      if (spec.datasetGroup === 'TEHMC') morphHebrewEntries += res.entries.length;
      else morphGreekEntries += res.entries.length;
    }
  }

  // Estatísticas por testamento, idioma, livro, lema único e Strong único
  const uniqueLemmas = new Set<string>();
  const uniqueStrongs = new Set<string>();
  const distinctVerses = new Set<string>();
  const bookTokenCount = new Map<string, number>();
  const bookVerses = new Map<string, Set<string>>();

  let otTokens = 0;
  let ntTokens = 0;
  let hebrewTokens = 0;
  let aramaicTokens = 0;
  let greekTokens = 0;

  for (const t of allTokens) {
    if (t.testament === 'old_testament') otTokens++;
    else ntTokens++;

    if (t.languageCode === 'hebrew') hebrewTokens++;
    else if (t.languageCode === 'aramaic') aramaicTokens++;
    else greekTokens++;

    if (t.lemma) uniqueLemmas.add(`${t.languageCode}:${t.lemma}`);
    if (t.strongNumber) uniqueStrongs.add(t.strongNumber);

    const vKey = `${t.bookCode}:${t.chapter}:${t.verse}`;
    distinctVerses.add(vKey);
    bookTokenCount.set(t.bookCode, (bookTokenCount.get(t.bookCode) ?? 0) + 1);
    let bSet = bookVerses.get(t.bookCode);
    if (!bSet) {
      bSet = new Set();
      bookVerses.set(t.bookCode, bSet);
    }
    bSet.add(vKey);
  }

  const bookSummaries: BookTokenSummary[] = Object.entries(CANONICAL_BOOK_ORDER)
    .map(([bookCode, info]) => ({
      bookOrder: info.order,
      bookCode,
      bookName: info.name,
      testament: info.testament,
      tokenCount: bookTokenCount.get(bookCode) ?? 0,
      distinctVerses: bookVerses.get(bookCode)?.size ?? 0,
    }))
    .sort((a, b) => a.bookOrder - b.bookOrder);

  const collectedAtIso = new Date().toISOString();
  const manifestHash = createHash('sha256')
    .update(fileChecksums.map((f) => `${f.localFileName}:${f.sha256}`).join('\n'))
    .digest('hex');

  const pool = createDatabasePool();
  const client = await pool.connect();

  let batchId = 0;
  let batchReused = false;

  try {
    await client.query('begin');

    const sourceRes = await client.query<{ id: string }>(
      `insert into public.content_sources (
         source_code, display_name, content_kind, license_code,
         attribution_required, attribution_text, source_url, production_eligible
       ) values ($1, $2, 'lexicon_morphology', $3, true, $4, $5, false)
       on conflict (source_code) do update set
         display_name = excluded.display_name,
         attribution_text = excluded.attribution_text,
         source_url = excluded.source_url,
         updated_at = now()
       returning id::text as id`,
      [
        STEPBIBLE_METADATA.sourceCode,
        STEPBIBLE_METADATA.displayName,
        STEPBIBLE_METADATA.licenseCode,
        STEPBIBLE_METADATA.attributionText,
        STEPBIBLE_METADATA.repoUrl,
      ],
    );
    const sourceId = Number(sourceRes.rows[0]?.id);

    batchReused =
      (
        await client.query('select 1 from public.ingestion_batches where batch_code = $1', [
          STEPBIBLE_METADATA.batchCode,
        ])
      ).rows.length > 0;

    const batchRes = await client.query<{ id: string }>(
      `insert into public.ingestion_batches (
         batch_code, base_version, source_id, status, record_count,
         review_report, created_by, source_url, source_checksum_sha256, collected_at, embedding_status
       ) values ($1, $2, $3, 'in_review', $4, $5::jsonb, 'ingestion-script-prompt-5', $6, $7, $8::timestamptz, 'embeddings_pendentes')
       on conflict (batch_code) do update set
         base_version = excluded.base_version,
         source_id = excluded.source_id,
         status = 'in_review',
         record_count = excluded.record_count,
         review_report = excluded.review_report,
         source_url = excluded.source_url,
         source_checksum_sha256 = excluded.source_checksum_sha256,
         collected_at = excluded.collected_at,
         approved_by = null,
         approved_at = null,
         published_at = null,
         updated_at = now()
       returning id::text as id`,
      [
        STEPBIBLE_METADATA.batchCode,
        STEPBIBLE_METADATA.baseVersion,
        sourceId,
        allTokens.length,
        JSON.stringify({
          commitSha: STEPBIBLE_METADATA.commitSha,
          manifestHash,
          filesCount: fileChecksums.length,
          tokensCount: allTokens.length,
          lexiconCount: allLexicons.length,
          morphCount: allMorphs.length,
          quarantineCount: allQuarantine.length,
        }),
        STEPBIBLE_METADATA.repoUrl,
        manifestHash,
        collectedAtIso,
      ],
    );
    batchId = Number(batchRes.rows[0]?.id);

    await upsertWordTokens(client, batchId, sourceId, allTokens);
    await upsertLexiconEntries(client, batchId, sourceId, allLexicons);
    await upsertMorphologyCodes(client, batchId, sourceId, allMorphs);
    await upsertQuarantine(client, batchId, sourceId, allQuarantine);

    const verifyCountsRes = await client.query<{
      staging_tokens: string;
      staging_lex: string;
      staging_morph: string;
      staging_quarantine: string;
      pub_total: string;
      lote3_xrefs: string;
      lote3_places: string;
    }>(
      `select
         (select count(*)::text from public.staging_word_tokens where batch_id = $1) as staging_tokens,
         (select count(*)::text from public.staging_lexicon_entries where batch_id = $1) as staging_lex,
         (select count(*)::text from public.staging_morphology_codes where batch_id = $1) as staging_morph,
         (select count(*)::text from public.staging_quarantine_records where batch_id = $1) as staging_quarantine,
         (
           (select count(*) from public.published_scripture_verses) +
           (select count(*) from public.published_study_entries) +
           (select count(*) from public.published_cross_references) +
           (select count(*) from public.published_biblical_places) +
           (select count(*) from public.published_place_verse_links) +
           (select count(*) from public.published_word_tokens) +
           (select count(*) from public.published_lexicon_entries) +
           (select count(*) from public.published_morphology_codes)
         )::text as pub_total,
         (select count(*)::text from public.staging_cross_references s join public.ingestion_batches b on b.id = s.batch_id where b.batch_code = $2) as lote3_xrefs,
         (select count(*)::text from public.staging_biblical_places s join public.ingestion_batches b on b.id = s.batch_id where b.batch_code = $3) as lote3_places`,
      [
        batchId,
        OPENBIBLE_METADATA.crossReferences.batchCode,
        OPENBIBLE_METADATA.geocoding.batchCode,
      ],
    );
    const vc = verifyCountsRes.rows[0]!;

    if (
      Number(vc.staging_tokens) !== allTokens.length ||
      Number(vc.staging_lex) !== allLexicons.length ||
      Number(vc.staging_morph) !== allMorphs.length
    ) {
      throw new Error(
        `Divergência de contagem no Lote 4 (tokens=${vc.staging_tokens}/${allTokens.length}, lex=${vc.staging_lex}/${allLexicons.length}, morph=${vc.staging_morph}/${allMorphs.length}).`,
      );
    }
    if (Number(vc.pub_total) !== 0) {
      throw new Error(
        `Violação de governança: tabelas publicadas possuem ${vc.pub_total} registros (esperado 0).`,
      );
    }

    await client.query('commit');

    // Cobertura somente leitura contra Lotes 1 e 2
    const fetchVerseSet = async (code: string): Promise<Set<string>> => {
      const r = await client.query<{ book_code: string; chapter: number; verse: number }>(
        `select s.book_code, s.chapter, s.verse
         from public.staging_scripture_verses s
         join public.ingestion_batches b on b.id = s.batch_id
         where b.batch_code = $1`,
        [code],
      );
      return new Set(r.rows.map((row) => `${row.book_code}:${row.chapter}:${row.verse}`));
    };

    const lote1Set = await fetchVerseSet(ALMEIDA_1911_METADATA.batchCode);
    const lote2Set = await fetchVerseSet(BLIVRE_METADATA.batchCode);

    const coverageLote1 = evaluateVerseCoverage(
      'Lote 1 — Almeida 1911',
      distinctVerses,
      lote1Set,
    );
    const coverageLote2 = evaluateVerseCoverage(
      'Lote 2 — Bíblia Livre',
      distinctVerses,
      lote2Set,
    );

    const sampleVerifications = await verifyLiteralTokenSamples(client, batchId, allTokens);

    const reportData: StepBibleReviewReportData = {
      batchCode: STEPBIBLE_METADATA.batchCode,
      batchReused,
      repoUrl: STEPBIBLE_METADATA.repoUrl,
      commitSha: STEPBIBLE_METADATA.commitSha,
      licenseCode: STEPBIBLE_METADATA.licenseCode,
      licenseDisplay: STEPBIBLE_METADATA.licenseDisplay,
      attributionText: STEPBIBLE_METADATA.attributionText,
      baseVersion: STEPBIBLE_METADATA.baseVersion,
      collectedAtIso,
      files: fileChecksums,
      totals: {
        totalTokens: allTokens.length,
        otTokens,
        ntTokens,
        hebrewTokens,
        aramaicTokens,
        greekTokens,
        distinctBooks: bookSummaries.filter((b) => b.tokenCount > 0).length,
        distinctVerses: distinctVerses.size,
        uniqueLemmas: uniqueLemmas.size,
        uniqueStrongs: uniqueStrongs.size,
        lexiconHebrewEntries,
        lexiconGreekEntries,
        morphHebrewEntries,
        morphGreekEntries,
        tokensWithoutLemma,
        tokensWithoutStrong,
        tokensWithoutMorph,
        ketivWithoutQere,
        duplicates,
        unmappedRefs,
        encodingIssues,
      },
      bookSummaries,
      coverageLote1,
      coverageLote2,
      quarantineItems: allQuarantine,
      sampleVerifications,
      dbIntegrity: {
        stagingWordTokens: Number(vc.staging_tokens),
        stagingLexiconEntries: Number(vc.staging_lex),
        stagingMorphologyCodes: Number(vc.staging_morph),
        stagingQuarantineRecords: Number(vc.staging_quarantine),
        lote1AlmeidaStaging: lote1Set.size,
        lote2BlivreStaging: lote2Set.size,
        lote3XrefsStaging: Number(vc.lote3_xrefs),
        lote3PlacesStaging: Number(vc.lote3_places),
        publishedTotalAllTables: Number(vc.pub_total),
      },
    };

    const mdPath = resolve(repoRoot, 'reports', 'revisao-stepbible-staging.md');
    const pdfPath = resolve(repoRoot, 'reports', 'revisao-stepbible-staging.pdf');
    await writeStepBibleReviewReports(reportData, mdPath, pdfPath);

    console.log(
      JSON.stringify(
        {
          status: 'OK',
          batchCode: STEPBIBLE_METADATA.batchCode,
          batchReused,
          commitSha: STEPBIBLE_METADATA.commitSha,
          filesLoaded: fileChecksums.length,
          totals: reportData.totals,
          dbIntegrity: reportData.dbIntegrity,
          coverageLote1: {
            matchedInStaging: coverageLote1.matchedInStaging,
            pendingVersesCount: coverageLote1.pendingVersesCount,
            samplePendingRefs: coverageLote1.samplePendingRefs,
          },
          coverageLote2: {
            matchedInStaging: coverageLote2.matchedInStaging,
            pendingVersesCount: coverageLote2.pendingVersesCount,
            samplePendingRefs: coverageLote2.samplePendingRefs,
          },
          sampleVerificationsPassed: sampleVerifications.filter(
            (s) => s.exactMatch && s.statusOk,
          ).length,
          sampleVerificationsTotal: sampleVerifications.length,
          reports: {
            markdown: 'reports/revisao-stepbible-staging.md',
            pdf: 'reports/revisao-stepbible-staging.pdf',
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
  console.error('Erro na carga de staging STEPBible-Data:', sanitizeDbError(err));
  process.exit(1);
});
