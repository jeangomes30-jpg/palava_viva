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
import {
  OPENBIBLE_METADATA,
  parseOpenBibleCrossReferences,
  parseOpenBibleGeocoding,
  verifyOpenBibleCcByLicense,
  type ParsedBiblicalPlace,
  type ParsedCrossReference,
  type ParsedPlaceVerseLink,
  type QuarantineItem,
} from './openbibleParser.js';
import {
  writeOpenBibleReviewReports,
  type OpenBibleReviewReportData,
  type PlaceLinkBatchCoverage,
  type PlaceSampleCheck,
  type XrefBatchCoverage,
  type XrefSampleCheck,
} from './openbibleReportGenerator.js';

const XREF_CHUNK_SIZE = 5000;
const PLACE_CHUNK_SIZE = 500;
const LINK_CHUNK_SIZE = 2000;

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

async function upsertCrossReferences(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  records: readonly ParsedCrossReference[],
): Promise<void> {
  for (let start = 0; start < records.length; start += XREF_CHUNK_SIZE) {
    const chunk = records.slice(start, start + XREF_CHUNK_SIZE);
    const sourceRefsRaw: string[] = [];
    const targetRefsRaw: string[] = [];
    const sourceBookCodes: string[] = [];
    const sourceChapters: number[] = [];
    const sourceVerses: number[] = [];
    const targetBookCodes: string[] = [];
    const targetChapters: number[] = [];
    const targetVerseStarts: number[] = [];
    const targetEndBookCodes: string[] = [];
    const targetEndChapters: number[] = [];
    const targetVerseEnds: number[] = [];
    const votesArr: number[] = [];
    const metadataArr: string[] = [];

    for (const r of chunk) {
      sourceRefsRaw.push(r.sourceRefRaw);
      targetRefsRaw.push(r.targetRefRaw);
      sourceBookCodes.push(r.sourceBookCode);
      sourceChapters.push(r.sourceChapter);
      sourceVerses.push(r.sourceVerse);
      targetBookCodes.push(r.targetBookCode);
      targetChapters.push(r.targetChapter);
      targetVerseStarts.push(r.targetVerseStart);
      targetEndBookCodes.push(r.targetEndBookCode);
      targetEndChapters.push(r.targetEndChapter);
      targetVerseEnds.push(r.targetVerseEnd);
      votesArr.push(r.votes);
      metadataArr.push(JSON.stringify({ isRange: r.isRange, sourceLine: r.sourceLine }));
    }

    await client.query(
      `insert into public.staging_cross_references (
         batch_id, source_id, base_version,
         source_ref_raw, target_ref_raw,
         source_book_code, source_chapter, source_verse,
         target_book_code, target_chapter, target_verse_start,
         target_end_book_code, target_end_chapter, target_verse_end,
         votes, source_name, license_code, attribution_text, review_status, metadata
       )
       select
         $1::bigint, $2::bigint, $3::text,
         t.source_ref_raw, t.target_ref_raw,
         t.source_book_code, t.source_chapter, t.source_verse,
         t.target_book_code, t.target_chapter, t.target_verse_start,
         t.target_end_book_code, t.target_end_chapter, t.target_verse_end,
         t.votes, $4::text, $5::text, $6::text, $7::text, t.metadata::jsonb
       from unnest(
         $8::text[], $9::text[],
         $10::text[], $11::smallint[], $12::smallint[],
         $13::text[], $14::smallint[], $15::smallint[],
         $16::text[], $17::smallint[], $18::smallint[],
         $19::integer[], $20::text[]
       ) as t(
         source_ref_raw, target_ref_raw,
         source_book_code, source_chapter, source_verse,
         target_book_code, target_chapter, target_verse_start,
         target_end_book_code, target_end_chapter, target_verse_end,
         votes, metadata
       )
       on conflict (batch_id, source_ref_raw, target_ref_raw) do update set
         source_id = excluded.source_id,
         base_version = excluded.base_version,
         source_book_code = excluded.source_book_code,
         source_chapter = excluded.source_chapter,
         source_verse = excluded.source_verse,
         target_book_code = excluded.target_book_code,
         target_chapter = excluded.target_chapter,
         target_verse_start = excluded.target_verse_start,
         target_end_book_code = excluded.target_end_book_code,
         target_end_chapter = excluded.target_end_chapter,
         target_verse_end = excluded.target_verse_end,
         votes = excluded.votes,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         metadata = excluded.metadata`,
      [
        batchId,
        sourceId,
        OPENBIBLE_METADATA.baseVersion,
        OPENBIBLE_METADATA.crossReferences.sourceName,
        OPENBIBLE_METADATA.licenseCode,
        OPENBIBLE_METADATA.crossReferences.attributionText,
        OPENBIBLE_METADATA.reviewStatus,
        sourceRefsRaw,
        targetRefsRaw,
        sourceBookCodes,
        sourceChapters,
        sourceVerses,
        targetBookCodes,
        targetChapters,
        targetVerseStarts,
        targetEndBookCodes,
        targetEndChapters,
        targetVerseEnds,
        votesArr,
        metadataArr,
      ],
    );
  }
}

async function upsertPlacesAndLinks(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  places: readonly ParsedBiblicalPlace[],
  links: readonly ParsedPlaceVerseLink[],
): Promise<void> {
  const placeIdByExternal = new Map<string, number>();

  for (let start = 0; start < places.length; start += PLACE_CHUNK_SIZE) {
    const chunk = places.slice(start, start + PLACE_CHUNK_SIZE);
    const extIds: string[] = [];
    const names: string[] = [];
    const variants: string[] = [];
    const types: string[] = [];
    const modIds: (string | null)[] = [];
    const modNames: (string | null)[] = [];
    const rawLonLats: (string | null)[] = [];
    const lons: (number | null)[] = [];
    const lats: (number | null)[] = [];
    const statuses: string[] = [];
    const scores: (number | null)[] = [];
    const counts: number[] = [];
    const metas: string[] = [];

    for (const p of chunk) {
      extIds.push(p.externalPlaceId);
      names.push(p.friendlyName);
      variants.push(JSON.stringify(p.nameVariants));
      types.push(JSON.stringify(p.placeTypes));
      modIds.push(p.modernLocationId);
      modNames.push(p.modernLocationName);
      rawLonLats.push(p.rawLonLat);
      lons.push(p.longitude);
      lats.push(p.latitude);
      statuses.push(p.coordStatus);
      scores.push(p.confidenceScore);
      counts.push(p.verseReferencesCount);
      metas.push(JSON.stringify(p.metadata));
    }

    const res = await client.query<{ id: string; external_place_id: string }>(
      `insert into public.staging_biblical_places (
         batch_id, source_id, base_version,
         external_place_id, friendly_name, name_variants, place_types,
         modern_location_id, modern_location_name,
         raw_lonlat, longitude, latitude, coord_status,
         confidence_score, verse_references_count,
         source_name, license_code, attribution_text, review_status, metadata
       )
       select
         $1::bigint, $2::bigint, $3::text,
         t.external_place_id, t.friendly_name, t.name_variants::jsonb, t.place_types::jsonb,
         t.modern_location_id, t.modern_location_name,
         t.raw_lonlat, t.longitude, t.latitude, t.coord_status,
         t.confidence_score, t.verse_references_count,
         $4::text, $5::text, $6::text, $7::text, t.metadata::jsonb
       from unnest(
         $8::text[], $9::text[], $10::text[], $11::text[],
         $12::text[], $13::text[],
         $14::text[], $15::double precision[], $16::double precision[], $17::text[],
         $18::integer[], $19::integer[], $20::text[]
       ) as t(
         external_place_id, friendly_name, name_variants, place_types,
         modern_location_id, modern_location_name,
         raw_lonlat, longitude, latitude, coord_status,
         confidence_score, verse_references_count, metadata
       )
       on conflict (batch_id, external_place_id) do update set
         source_id = excluded.source_id,
         base_version = excluded.base_version,
         friendly_name = excluded.friendly_name,
         name_variants = excluded.name_variants,
         place_types = excluded.place_types,
         modern_location_id = excluded.modern_location_id,
         modern_location_name = excluded.modern_location_name,
         raw_lonlat = excluded.raw_lonlat,
         longitude = excluded.longitude,
         latitude = excluded.latitude,
         coord_status = excluded.coord_status,
         confidence_score = excluded.confidence_score,
         verse_references_count = excluded.verse_references_count,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         metadata = excluded.metadata
       returning id::text as id, external_place_id`,
      [
        batchId,
        sourceId,
        OPENBIBLE_METADATA.baseVersion,
        OPENBIBLE_METADATA.geocoding.sourceName,
        OPENBIBLE_METADATA.licenseCode,
        OPENBIBLE_METADATA.geocoding.attributionText,
        OPENBIBLE_METADATA.reviewStatus,
        extIds,
        names,
        variants,
        types,
        modIds,
        modNames,
        rawLonLats,
        lons,
        lats,
        statuses,
        scores,
        counts,
        metas,
      ],
    );

    for (const row of res.rows) {
      placeIdByExternal.set(row.external_place_id, Number(row.id));
    }
  }

  for (let start = 0; start < links.length; start += LINK_CHUNK_SIZE) {
    const chunk = links.slice(start, start + LINK_CHUNK_SIZE);
    const placeIds: number[] = [];
    const extIds: string[] = [];
    const osisRefs: string[] = [];
    const bookCodes: string[] = [];
    const chapters: number[] = [];
    const verses: number[] = [];
    const metas: string[] = [];

    for (const l of chunk) {
      const pid = placeIdByExternal.get(l.externalPlaceId);
      if (!pid) continue;
      placeIds.push(pid);
      extIds.push(l.externalPlaceId);
      osisRefs.push(l.osisRefRaw);
      bookCodes.push(l.bookCode);
      chapters.push(l.chapter);
      verses.push(l.verse);
      metas.push(JSON.stringify({ readable: l.readable }));
    }

    await client.query(
      `insert into public.staging_place_verse_links (
         batch_id, place_id, source_id, base_version,
         external_place_id, osis_ref_raw, book_code, chapter, verse,
         source_name, license_code, attribution_text, review_status, metadata
       )
       select
         $1::bigint, t.place_id, $2::bigint, $3::text,
         t.external_place_id, t.osis_ref_raw, t.book_code, t.chapter, t.verse,
         $4::text, $5::text, $6::text, $7::text, t.metadata::jsonb
       from unnest(
         $8::bigint[], $9::text[], $10::text[], $11::text[],
         $12::smallint[], $13::smallint[], $14::text[]
       ) as t(
         place_id, external_place_id, osis_ref_raw, book_code, chapter, verse, metadata
       )
       on conflict (batch_id, external_place_id, osis_ref_raw) do update set
         place_id = excluded.place_id,
         source_id = excluded.source_id,
         base_version = excluded.base_version,
         book_code = excluded.book_code,
         chapter = excluded.chapter,
         verse = excluded.verse,
         source_name = excluded.source_name,
         license_code = excluded.license_code,
         attribution_text = excluded.attribution_text,
         review_status = excluded.review_status,
         metadata = excluded.metadata`,
      [
        batchId,
        sourceId,
        OPENBIBLE_METADATA.baseVersion,
        OPENBIBLE_METADATA.geocoding.sourceName,
        OPENBIBLE_METADATA.licenseCode,
        OPENBIBLE_METADATA.geocoding.attributionText,
        OPENBIBLE_METADATA.reviewStatus,
        placeIds,
        extIds,
        osisRefs,
        bookCodes,
        chapters,
        verses,
        metas,
      ],
    );
  }
}

async function upsertQuarantine(
  client: PoolClient,
  batchId: number,
  sourceId: number,
  items: readonly QuarantineItem[],
): Promise<void> {
  if (items.length === 0) return;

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
        OPENBIBLE_METADATA.reviewStatus,
      ],
    );
  }
}

function evaluateXrefCoverage(
  batchLabel: string,
  records: readonly ParsedCrossReference[],
  validVerseSet: ReadonlySet<string>,
): XrefBatchCoverage {
  let bothEndpointsExist = 0;
  let sourceMissingCount = 0;
  let targetStartMissingCount = 0;
  let targetEndMissingCount = 0;
  const missingRefSet = new Set<string>();

  for (const r of records) {
    const srcKey = `${r.sourceBookCode}:${r.sourceChapter}:${r.sourceVerse}`;
    const tgtStartKey = `${r.targetBookCode}:${r.targetChapter}:${r.targetVerseStart}`;
    const tgtEndKey = `${r.targetEndBookCode}:${r.targetEndChapter}:${r.targetVerseEnd}`;

    const srcOk = validVerseSet.has(srcKey);
    const startOk = validVerseSet.has(tgtStartKey);
    const endOk = validVerseSet.has(tgtEndKey);

    if (!srcOk) {
      sourceMissingCount++;
      if (missingRefSet.size < 12) missingRefSet.add(srcKey);
    }
    if (!startOk) {
      targetStartMissingCount++;
      if (missingRefSet.size < 12) missingRefSet.add(tgtStartKey);
    }
    if (!endOk) {
      targetEndMissingCount++;
      if (missingRefSet.size < 12) missingRefSet.add(tgtEndKey);
    }
    if (srcOk && startOk && endOk) {
      bothEndpointsExist++;
    }
  }

  return {
    batchLabel,
    totalCrossReferences: records.length,
    bothEndpointsExist,
    sourceMissingCount,
    targetStartMissingCount,
    targetEndMissingCount,
    pendingOrAnomalousCount: records.length - bothEndpointsExist,
    sampleMissingRefs: [...missingRefSet].sort(),
  };
}

function evaluatePlaceCoverage(
  batchLabel: string,
  links: readonly ParsedPlaceVerseLink[],
  validVerseSet: ReadonlySet<string>,
): PlaceLinkBatchCoverage {
  let matchedInStaging = 0;
  const missingSet = new Set<string>();

  for (const l of links) {
    const key = `${l.bookCode}:${l.chapter}:${l.verse}`;
    if (validVerseSet.has(key)) {
      matchedInStaging++;
    } else if (missingSet.size < 12) {
      missingSet.add(key);
    }
  }

  return {
    batchLabel,
    totalPlaceVerseLinks: links.length,
    matchedInStaging,
    pendingOrAnomalousCount: links.length - matchedInStaging,
    sampleMissingRefs: [...missingSet].sort(),
  };
}

async function verifyXrefSamples(
  client: PoolClient,
  batchId: number,
  records: readonly ParsedCrossReference[],
): Promise<XrefSampleCheck[]> {
  const byPair = new Map<string, ParsedCrossReference>();
  for (const r of records) {
    byPair.set(`${r.sourceRefRaw}|${r.targetRefRaw}`, r);
  }

  const chosen: Array<{ readonly category: string; readonly rec: ParsedCrossReference }> = [];
  const used = new Set<string>();
  const add = (category: string, rec: ParsedCrossReference | undefined): void => {
    if (!rec) return;
    const k = `${rec.sourceRefRaw}|${rec.targetRefRaw}`;
    if (used.has(k)) return;
    used.add(k);
    chosen.push({ category, rec });
  };

  // Casos conhecidos (início, evangelhos, Chanukah João 10:22, faixas, votos negativos, fim)
  add('inicio', records[0]);
  add('conhecido', byPair.get('Gen.1.1|John.1.1-John.1.3'));
  add('conhecido', byPair.get('Gen.1.1|Isa.42.5'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Ps.23.1'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Isa.53.5'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Matt.6.33'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'John.3.16'));
  add('chanukah_ref', records.find((r) => r.sourceRefRaw === 'John.10.22'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Rom.8.28'));
  add('conhecido', records.find((r) => r.sourceRefRaw === '1Cor.13.4'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Eph.2.8'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Phil.4.13'));
  add('conhecido', records.find((r) => r.sourceRefRaw === 'Heb.11.1'));
  add('conhecido', records.find((r) => r.sourceRefRaw === '1Pet.5.7'));
  add('faixa_inter_cap', records.find((r) => r.isRange && r.targetChapter !== r.targetEndChapter));
  add('faixa_inter_livro', records.find((r) => r.isRange && r.targetBookCode !== r.targetEndBookCode));
  add('voto_negativo', records.find((r) => r.votes < 0));
  add('voto_zero', records.find((r) => r.votes === 0));
  add('voto_alto', records.reduce((best, r) => (r.votes > best.votes ? r : best), records[0]!));
  add('fim', records[records.length - 1]);
  add('fim', records[records.length - 2]);

  const results: XrefSampleCheck[] = [];
  for (const item of chosen) {
    const res = await client.query<{
      votes: number;
      source_book_code: string;
      target_book_code: string;
      review_status: string;
      license_code: string;
      attribution_text: string;
    }>(
      `select votes, source_book_code, target_book_code, review_status, license_code, attribution_text
       from public.staging_cross_references
       where batch_id = $1 and source_ref_raw = $2 and target_ref_raw = $3`,
      [batchId, item.rec.sourceRefRaw, item.rec.targetRefRaw],
    );
    const row = res.rows[0];
    results.push({
      category: item.category,
      sourceRefRaw: item.rec.sourceRefRaw,
      targetRefRaw: item.rec.targetRefRaw,
      expectedVotes: item.rec.votes,
      dbVotes: row?.votes ?? null,
      exactMatch:
        row !== undefined &&
        row.votes === item.rec.votes &&
        row.source_book_code === item.rec.sourceBookCode &&
        row.target_book_code === item.rec.targetBookCode,
      statusOk:
        row !== undefined &&
        row.review_status === OPENBIBLE_METADATA.reviewStatus &&
        row.license_code === OPENBIBLE_METADATA.licenseCode &&
        row.attribution_text === OPENBIBLE_METADATA.crossReferences.attributionText,
    });
  }

  return results;
}

async function verifyPlaceSamples(
  client: PoolClient,
  batchId: number,
  places: readonly ParsedBiblicalPlace[],
): Promise<PlaceSampleCheck[]> {
  const byName = new Map<string, ParsedBiblicalPlace>();
  for (const p of places) {
    if (!byName.has(p.friendlyName)) byName.set(p.friendlyName, p);
  }

  const chosen: Array<{ readonly category: 'conhecido' | 'quarentena'; readonly place: ParsedBiblicalPlace }> = [];
  const used = new Set<string>();
  const add = (category: 'conhecido' | 'quarentena', p: ParsedBiblicalPlace | undefined): void => {
    if (!p || used.has(p.externalPlaceId)) return;
    used.add(p.externalPlaceId);
    chosen.push({ category, place: p });
  };

  const knownNames = [
    'Jerusalem',
    'Bethlehem',
    'Nazareth',
    'Capernaum',
    'Jericho',
    'Babylon',
    'Damascus',
    'Rome',
    'Ephesus',
    'Corinth',
    'Jordan',
    'Galilee',
    'Sinai',
    'Bethany',
    'Hebron',
    'Beersheba',
  ];
  for (const name of knownNames) {
    add('conhecido', byName.get(name));
  }
  // Complementa até >= 15 conhecidos caso algum nome difira na grafia
  for (const p of places) {
    if (chosen.length >= 16) break;
    if (p.coordStatus === 'valid') add('conhecido', p);
  }
  // Inclui todos os casos de quarentena (7 lugares sem coordenada)
  for (const p of places) {
    if (p.coordStatus !== 'valid') add('quarentena', p);
  }

  const results: PlaceSampleCheck[] = [];
  for (const item of chosen) {
    const res = await client.query<{
      friendly_name: string;
      raw_lonlat: string | null;
      coord_status: string;
      review_status: string;
      license_code: string;
      attribution_text: string;
    }>(
      `select friendly_name, raw_lonlat, coord_status, review_status, license_code, attribution_text
       from public.staging_biblical_places
       where batch_id = $1 and external_place_id = $2`,
      [batchId, item.place.externalPlaceId],
    );
    const row = res.rows[0];
    let quarantineOk = true;
    if (item.category === 'quarentena') {
      const qRes = await client.query<{ count: string }>(
        `select count(*)::text as count from public.staging_quarantine_records
         where batch_id = $1 and dataset_kind = 'biblical_place' and record_key = $2`,
        [batchId, item.place.externalPlaceId],
      );
      quarantineOk = Number(qRes.rows[0]?.count ?? 0) >= 1;
    }

    results.push({
      category: item.category,
      externalPlaceId: item.place.externalPlaceId,
      friendlyName: item.place.friendlyName,
      coordStatus: item.place.coordStatus,
      rawLonLat: item.place.rawLonLat,
      exactMatch:
        row !== undefined &&
        row.friendly_name === item.place.friendlyName &&
        row.raw_lonlat === item.place.rawLonLat &&
        row.coord_status === item.place.coordStatus &&
        quarantineOk,
      statusOk:
        row !== undefined &&
        row.review_status === OPENBIBLE_METADATA.reviewStatus &&
        row.license_code === OPENBIBLE_METADATA.licenseCode &&
        row.attribution_text === OPENBIBLE_METADATA.geocoding.attributionText,
    });
  }

  return results;
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();

  const repoRoot = resolveRepoRoot();
  const xrefZipPath = resolve(repoRoot, 'tmp', 'openbible', 'cross-references.zip');
  const xrefTxtPath = resolve(
    repoRoot,
    'tmp',
    'openbible',
    'cross-references',
    'cross_references.txt',
  );
  const ancientPath = resolve(repoRoot, 'tmp', 'openbible', 'geo', 'data_ancient.jsonl');
  const modernPath = resolve(repoRoot, 'tmp', 'openbible', 'geo', 'data_modern.jsonl');
  const geoReadmePath = resolve(repoRoot, 'tmp', 'openbible', 'geo', 'readme.md');

  for (const p of [xrefZipPath, xrefTxtPath, ancientPath, modernPath, geoReadmePath]) {
    if (!existsSync(p)) {
      throw new Error(`Arquivo oficial não encontrado: ${p}`);
    }
  }

  const xrefZipBuf = readFileSync(xrefZipPath);
  const xrefTxtBuf = readFileSync(xrefTxtPath);
  const ancientBuf = readFileSync(ancientPath);
  const modernBuf = readFileSync(modernPath);
  const geoReadme = readFileSync(geoReadmePath, 'utf-8');

  const xrefZipSha256 = createHash('sha256').update(xrefZipBuf).digest('hex');
  const xrefTxtSha256 = createHash('sha256').update(xrefTxtBuf).digest('hex');
  const ancientSha256 = createHash('sha256').update(ancientBuf).digest('hex');
  const modernSha256 = createHash('sha256').update(modernBuf).digest('hex');

  const xrefTxt = xrefTxtBuf.toString('utf-8');
  const firstLine = xrefTxt.split(/\r?\n/, 1)[0] ?? '';

  const licenseCheck = verifyOpenBibleCcByLicense(firstLine, geoReadme);
  if (!licenseCheck.confirmed) {
    throw new Error(`Carga interrompida: ${licenseCheck.reason}`);
  }

  const collectedAtIso = new Date().toISOString();
  const xrefParse = parseOpenBibleCrossReferences(xrefTxt);
  const geoParse = parseOpenBibleGeocoding(
    ancientBuf.toString('utf-8'),
    modernBuf.toString('utf-8'),
  );

  const pool = createDatabasePool();
  const client = await pool.connect();

  let xrefBatchId = 0;
  let geoBatchId = 0;
  let xrefBatchReused = false;
  let geoBatchReused = false;

  try {
    await client.query('begin');

    // 1. Fontes (production_eligible = false até revisão humana)
    const xrefSourceRes = await client.query<{ id: string }>(
      `insert into public.content_sources (
         source_code, display_name, content_kind, license_code,
         attribution_required, attribution_text, source_url, production_eligible
       ) values ($1, $2, 'cross_reference', $3, true, $4, $5, false)
       on conflict (source_code) do update set
         display_name = excluded.display_name,
         attribution_text = excluded.attribution_text,
         source_url = excluded.source_url,
         updated_at = now()
       returning id::text as id`,
      [
        OPENBIBLE_METADATA.crossReferences.sourceCode,
        OPENBIBLE_METADATA.crossReferences.displayName,
        OPENBIBLE_METADATA.licenseCode,
        OPENBIBLE_METADATA.crossReferences.attributionText,
        OPENBIBLE_METADATA.crossReferences.sourceUrl,
      ],
    );
    const xrefSourceId = Number(xrefSourceRes.rows[0]?.id);

    const geoSourceRes = await client.query<{ id: string }>(
      `insert into public.content_sources (
         source_code, display_name, content_kind, license_code,
         attribution_required, attribution_text, source_url, production_eligible
       ) values ($1, $2, 'geography', $3, true, $4, $5, false)
       on conflict (source_code) do update set
         display_name = excluded.display_name,
         attribution_text = excluded.attribution_text,
         source_url = excluded.source_url,
         updated_at = now()
       returning id::text as id`,
      [
        OPENBIBLE_METADATA.geocoding.sourceCode,
        OPENBIBLE_METADATA.geocoding.displayName,
        OPENBIBLE_METADATA.licenseCode,
        OPENBIBLE_METADATA.geocoding.attributionText,
        OPENBIBLE_METADATA.geocoding.repoUrl,
      ],
    );
    const geoSourceId = Number(geoSourceRes.rows[0]?.id);

    // 2. Lotes (idempotentes)
    xrefBatchReused =
      (
        await client.query('select 1 from public.ingestion_batches where batch_code = $1', [
          OPENBIBLE_METADATA.crossReferences.batchCode,
        ])
      ).rows.length > 0;

    geoBatchReused =
      (
        await client.query('select 1 from public.ingestion_batches where batch_code = $1', [
          OPENBIBLE_METADATA.geocoding.batchCode,
        ])
      ).rows.length > 0;

    const xrefBatchRes = await client.query<{ id: string }>(
      `insert into public.ingestion_batches (
         batch_code, base_version, source_id, status, record_count,
         review_report, created_by, source_url, source_checksum_sha256, collected_at, embedding_status
       ) values ($1, $2, $3, 'in_review', $4, $5::jsonb, 'ingestion-script-prompt-4', $6, $7, $8::timestamptz, 'embeddings_pendentes')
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
        OPENBIBLE_METADATA.crossReferences.batchCode,
        OPENBIBLE_METADATA.baseVersion,
        xrefSourceId,
        xrefParse.records.length,
        JSON.stringify({
          headerLine: xrefParse.headerLine,
          xrefZipSha256,
          xrefTxtSha256,
          totals: xrefParse.totals,
          quarantineCount: xrefParse.quarantine.length,
        }),
        OPENBIBLE_METADATA.crossReferences.sourceUrl,
        xrefZipSha256,
        collectedAtIso,
      ],
    );
    xrefBatchId = Number(xrefBatchRes.rows[0]?.id);

    const geoBatchRes = await client.query<{ id: string }>(
      `insert into public.ingestion_batches (
         batch_code, base_version, source_id, status, record_count,
         review_report, created_by, source_url, source_checksum_sha256, collected_at, embedding_status
       ) values ($1, $2, $3, 'in_review', $4, $5::jsonb, 'ingestion-script-prompt-4', $6, $7, $8::timestamptz, 'embeddings_pendentes')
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
        OPENBIBLE_METADATA.geocoding.batchCode,
        OPENBIBLE_METADATA.baseVersion,
        geoSourceId,
        geoParse.places.length,
        JSON.stringify({
          commitSha: OPENBIBLE_METADATA.geocoding.commitSha,
          ancientSha256,
          modernSha256,
          totals: geoParse.totals,
          quarantineCount: geoParse.quarantine.length,
        }),
        OPENBIBLE_METADATA.geocoding.ancientUrl,
        ancientSha256,
        collectedAtIso,
      ],
    );
    geoBatchId = Number(geoBatchRes.rows[0]?.id);

    // 3. Carga transacional e idempotente em staging
    await upsertCrossReferences(client, xrefBatchId, xrefSourceId, xrefParse.records);
    await upsertQuarantine(client, xrefBatchId, xrefSourceId, xrefParse.quarantine);

    await upsertPlacesAndLinks(
      client,
      geoBatchId,
      geoSourceId,
      geoParse.places,
      geoParse.verseLinks,
    );
    await upsertQuarantine(client, geoBatchId, geoSourceId, geoParse.quarantine);

    // 4. Garantias transacionais
    const countsRes = await client.query<{
      staging_xref: string;
      staging_places: string;
      staging_links: string;
      staging_quarantine: string;
      pub_verses: string;
      pub_xref: string;
      pub_places: string;
      pub_links: string;
    }>(
      `select
         (select count(*)::text from public.staging_cross_references where batch_id = $1) as staging_xref,
         (select count(*)::text from public.staging_biblical_places where batch_id = $2) as staging_places,
         (select count(*)::text from public.staging_place_verse_links where batch_id = $2) as staging_links,
         (select count(*)::text from public.staging_quarantine_records where batch_id in ($1, $2)) as staging_quarantine,
         (select count(*)::text from public.published_scripture_verses) as pub_verses,
         (select count(*)::text from public.published_cross_references) as pub_xref,
         (select count(*)::text from public.published_biblical_places) as pub_places,
         (select count(*)::text from public.published_place_verse_links) as pub_links`,
      [xrefBatchId, geoBatchId],
    );
    const c = countsRes.rows[0]!;
    if (
      Number(c.staging_xref) !== xrefParse.records.length ||
      Number(c.staging_places) !== geoParse.places.length ||
      Number(c.staging_links) !== geoParse.verseLinks.length
    ) {
      throw new Error(
        `Divergência de contagem no Lote 3 (xref=${c.staging_xref}/${xrefParse.records.length}, places=${c.staging_places}/${geoParse.places.length}, links=${c.staging_links}/${geoParse.verseLinks.length}).`,
      );
    }
    if (
      Number(c.pub_verses) !== 0 ||
      Number(c.pub_xref) !== 0 ||
      Number(c.pub_places) !== 0 ||
      Number(c.pub_links) !== 0
    ) {
      throw new Error('Violação de governança: tabelas publicadas devem permanecer com 0 registros.');
    }

    await client.query('commit');

    // 5. Comparação somente leitura com os Lotes 1 e 2 em staging
    const fetchStagingVerseKeys = async (batchCode: string): Promise<Set<string>> => {
      const res = await client.query<{
        book_code: string;
        chapter: number;
        verse: number;
      }>(
        `select s.book_code, s.chapter, s.verse
         from public.staging_scripture_verses s
         join public.ingestion_batches b on b.id = s.batch_id
         where b.batch_code = $1`,
        [batchCode],
      );
      return new Set(res.rows.map((r) => `${r.book_code}:${r.chapter}:${r.verse}`));
    };

    const lote1Keys = await fetchStagingVerseKeys(ALMEIDA_1911_METADATA.batchCode);
    const lote2Keys = await fetchStagingVerseKeys(BLIVRE_METADATA.batchCode);

    const xrefCoverageLote1 = evaluateXrefCoverage(
      'Lote 1 — Almeida 1911',
      xrefParse.records,
      lote1Keys,
    );
    const xrefCoverageLote2 = evaluateXrefCoverage(
      'Lote 2 — Bíblia Livre',
      xrefParse.records,
      lote2Keys,
    );
    const placeCoverageLote1 = evaluatePlaceCoverage(
      'Lote 1 — Almeida 1911',
      geoParse.verseLinks,
      lote1Keys,
    );
    const placeCoverageLote2 = evaluatePlaceCoverage(
      'Lote 2 — Bíblia Livre',
      geoParse.verseLinks,
      lote2Keys,
    );

    // 6. Conferência literal pós-commit (>= 20 xrefs + >= 20 lugares incluindo quarentena)
    const xrefSamples = await verifyXrefSamples(client, xrefBatchId, xrefParse.records);
    const placeSamples = await verifyPlaceSamples(client, geoBatchId, geoParse.places);

    const reportData: OpenBibleReviewReportData = {
      collectedAtIso,
      baseVersion: OPENBIBLE_METADATA.baseVersion,
      licenseCode: OPENBIBLE_METADATA.licenseCode,
      licenseDisplay: OPENBIBLE_METADATA.licenseDisplay,
      xrefBatchCode: OPENBIBLE_METADATA.crossReferences.batchCode,
      xrefBatchReused,
      xrefSourceUrl: OPENBIBLE_METADATA.crossReferences.sourceUrl,
      xrefDetailsUrl: OPENBIBLE_METADATA.crossReferences.detailsUrl,
      xrefAttribution: OPENBIBLE_METADATA.crossReferences.attributionText,
      xrefZipBytes: xrefZipBuf.length,
      xrefZipSha256,
      xrefTxtBytes: xrefTxtBuf.length,
      xrefTxtSha256,
      geoBatchCode: OPENBIBLE_METADATA.geocoding.batchCode,
      geoBatchReused,
      geoRepoUrl: OPENBIBLE_METADATA.geocoding.repoUrl,
      geoCommitSha: OPENBIBLE_METADATA.geocoding.commitSha,
      geoDetailsUrl: OPENBIBLE_METADATA.geocoding.detailsUrl,
      geoAncientUrl: OPENBIBLE_METADATA.geocoding.ancientUrl,
      geoModernUrl: OPENBIBLE_METADATA.geocoding.modernUrl,
      geoAttribution: OPENBIBLE_METADATA.geocoding.attributionText,
      ancientBytes: ancientBuf.length,
      ancientSha256,
      modernBytes: modernBuf.length,
      modernSha256,
      xrefParse,
      geoParse,
      dbCounts: {
        stagingCrossReferences: Number(c.staging_xref),
        stagingBiblicalPlaces: Number(c.staging_places),
        stagingPlaceVerseLinks: Number(c.staging_links),
        stagingQuarantineRecords: Number(c.staging_quarantine),
        lote1AlmeidaStaging: lote1Keys.size,
        lote2BlivreStaging: lote2Keys.size,
        publishedScriptureVerses: Number(c.pub_verses),
        publishedCrossReferences: Number(c.pub_xref),
        publishedBiblicalPlaces: Number(c.pub_places),
        publishedPlaceVerseLinks: Number(c.pub_links),
      },
      xrefCoverageLote1,
      xrefCoverageLote2,
      placeCoverageLote1,
      placeCoverageLote2,
      xrefSamples,
      placeSamples,
    };

    const mdPath = resolve(repoRoot, 'reports', 'revisao-openbible-staging.md');
    const pdfPath = resolve(repoRoot, 'reports', 'revisao-openbible-staging.pdf');
    await writeOpenBibleReviewReports(reportData, mdPath, pdfPath);

    console.log(
      JSON.stringify(
        {
          status: 'OK',
          xrefBatchCode: OPENBIBLE_METADATA.crossReferences.batchCode,
          xrefBatchReused,
          geoBatchCode: OPENBIBLE_METADATA.geocoding.batchCode,
          geoBatchReused,
          dbCounts: reportData.dbCounts,
          xrefCoverageLote1: {
            bothEndpointsExist: xrefCoverageLote1.bothEndpointsExist,
            pendingOrAnomalousCount: xrefCoverageLote1.pendingOrAnomalousCount,
            sampleMissingRefs: xrefCoverageLote1.sampleMissingRefs,
          },
          xrefCoverageLote2: {
            bothEndpointsExist: xrefCoverageLote2.bothEndpointsExist,
            pendingOrAnomalousCount: xrefCoverageLote2.pendingOrAnomalousCount,
            sampleMissingRefs: xrefCoverageLote2.sampleMissingRefs,
          },
          placeCoverageLote1: {
            matchedInStaging: placeCoverageLote1.matchedInStaging,
            pendingOrAnomalousCount: placeCoverageLote1.pendingOrAnomalousCount,
          },
          placeCoverageLote2: {
            matchedInStaging: placeCoverageLote2.matchedInStaging,
            pendingOrAnomalousCount: placeCoverageLote2.pendingOrAnomalousCount,
          },
          xrefSamplesPassed: xrefSamples.filter((s) => s.exactMatch && s.statusOk).length,
          xrefSamplesTotal: xrefSamples.length,
          placeSamplesPassed: placeSamples.filter((s) => s.exactMatch && s.statusOk).length,
          placeSamplesTotal: placeSamples.length,
          reports: {
            markdown: 'reports/revisao-openbible-staging.md',
            pdf: 'reports/revisao-openbible-staging.pdf',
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
  console.error('Erro na carga de staging OpenBible.info:', sanitizeDbError(err));
  process.exit(1);
});
