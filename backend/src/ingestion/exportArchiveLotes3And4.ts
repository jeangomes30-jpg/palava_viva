import { createHash } from 'node:crypto';
import {
  copyFileSync,
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { createGunzip, createGzip } from 'node:zlib';
import type { Pool } from 'pg';
import {
  createDatabasePool,
  loadLocalEnvFileIfPresent,
  sanitizeDbError,
} from '../db/pool.js';
import { OPENBIBLE_METADATA } from './openbibleParser.js';
import { STEPBIBLE_METADATA } from './stepbibleParser.js';

export interface ArchivedTableEntry {
  readonly lot: 'lote-3-openbible' | 'lote-4-stepbible' | 'lotes-3-4-quarantine';
  readonly tableName: string;
  readonly relativeFile: string;
  readonly format: 'postgresql_csv_gzip';
  readonly columns: readonly string[];
  readonly rowCount: number;
  readonly expectedRowCount: number;
  readonly compressedBytes: number;
  readonly uncompressedBytes: number;
  readonly sha256Compressed: string;
  readonly sha256Uncompressed: string;
  readonly baseVersion: string;
  readonly licenseCode: string;
  readonly attributionText: string;
}

export interface ArchiveManifest {
  readonly manifestVersion: '1.0.0';
  readonly exportedAtIso: string;
  readonly archiveStatus: 'exported_pending_restore_test' | 'restore_verified' | 'archived_outside_db';
  readonly lotsArchived: readonly string[];
  readonly tables: readonly ArchivedTableEntry[];
  readonly metadataSqlFile: {
    readonly relativeFile: string;
    readonly bytes: number;
    readonly sha256: string;
  };
  readonly copiedMigrations: readonly string[];
  readonly copiedReports: readonly string[];
  readonly restoreTest: {
    readonly executed: boolean;
    readonly engine: string | null;
    readonly executedAtIso: string | null;
    readonly allCountsMatched: boolean;
    readonly samplesVerified: Record<string, boolean>;
  };
}

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

function csvEscapeValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  let str: string;
  if (value instanceof Date) {
    str = value.toISOString();
  } else if (typeof value === 'object') {
    str = JSON.stringify(value);
  } else {
    str = String(value);
  }
  if (str === '') {
    return '""';
  }
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  if (value instanceof Date) return `'${value.toISOString().replace(/'/g, "''")}'`;
  if (typeof value === 'object') {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

interface TableExportSpec {
  readonly lot: ArchivedTableEntry['lot'];
  readonly tableName: string;
  readonly expectedRowCount: number;
  readonly whereClause?: string;
  readonly whereParams?: readonly unknown[];
  readonly candidateConstantCols?: readonly string[];
  readonly baseVersion: string;
  readonly licenseCode: string;
  readonly attributionText: string;
}

async function getTableColumns(pool: Pool, tableName: string): Promise<string[]> {
  const res = await pool.query<{ column_name: string }>(
    `select column_name
       from information_schema.columns
      where table_schema = 'public'
        and table_name = $1
      order by ordinal_position asc`,
    [tableName],
  );
  return res.rows.map((r) => r.column_name);
}

/**
 * Lossless constant-column detection: verifies via SQL that a metadata column
 * (e.g. attribution_text, source_name, base_version, license_code, review_status)
 * has 0 NULLs and exactly 1 distinct value across the entire table. If verified,
 * avoids transferring hundreds of MB of identical text over the wire while still
 * writing the exact full verbatim column into every row of the exported CSV.
 */
async function detectVerifiedConstantColumns(
  pool: Pool,
  tableName: string,
  candidates: readonly string[],
): Promise<Map<string, string>> {
  const constants = new Map<string, string>();
  if (candidates.length === 0) return constants;

  for (const col of candidates) {
    const check = await pool.query<{
      v_min: unknown;
      v_max: unknown;
      null_cnt: string;
    }>(
      `select
         min("${col}") as v_min,
         max("${col}") as v_max,
         count(*) filter (where "${col}" is null)::text as null_cnt
       from public.${tableName}`,
    );
    const row = check.rows[0];
    if (
      row &&
      Number(row.null_cnt) === 0 &&
      row.v_min !== null &&
      row.v_min !== undefined &&
      String(row.v_min) === String(row.v_max)
    ) {
      constants.set(col, csvEscapeValue(row.v_min));
    }
  }
  return constants;
}

async function inspectExistingCsvGzip(
  absFilePath: string,
  spec: TableExportSpec,
  relativeFile: string,
  expectedColumns: readonly string[],
): Promise<ArchivedTableEntry | null> {
  if (!existsSync(absFilePath)) return null;
  const st = statSync(absFilePath);
  if (st.size === 0) return null;

  const shaCompressed = createHash('sha256');
  const shaUncompressed = createHash('sha256');
  let compressedBytes = 0;
  let uncompressedBytes = 0;
  let headerLine = '';
  let gotHeader = false;
  let inQuotes = false;
  let rowCount = 0;

  await new Promise<void>((res, rej) => {
    const rs = createReadStream(absFilePath);
    const gunzip = createGunzip();
    rs.on('error', rej);
    gunzip.on('error', rej);
    rs.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      compressedBytes += buf.length;
      shaCompressed.update(buf);
    });
    gunzip.on('data', (chunk: Buffer) => {
      uncompressedBytes += chunk.length;
      shaUncompressed.update(chunk);
      const s = chunk.toString('utf-8');
      for (let i = 0; i < s.length; i++) {
        const ch = s[i]!;
        if (!gotHeader) {
          if (ch === '\n') {
            gotHeader = true;
          } else {
            headerLine += ch;
          }
          continue;
        }
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === '\n' && !inQuotes) {
          rowCount++;
        }
      }
    });
    gunzip.on('end', () => res());
    rs.pipe(gunzip);
  });

  if (headerLine.trim() !== expectedColumns.join(',') || rowCount !== spec.expectedRowCount) {
    return null;
  }

  return {
    lot: spec.lot,
    tableName: spec.tableName,
    relativeFile,
    format: 'postgresql_csv_gzip',
    columns: expectedColumns,
    rowCount,
    expectedRowCount: spec.expectedRowCount,
    compressedBytes,
    uncompressedBytes,
    sha256Compressed: shaCompressed.digest('hex'),
    sha256Uncompressed: shaUncompressed.digest('hex'),
    baseVersion: spec.baseVersion,
    licenseCode: spec.licenseCode,
    attributionText: spec.attributionText,
  };
}

async function exportTableToCsvGzip(
  pool: Pool,
  spec: TableExportSpec,
  absFilePath: string,
  relativeFile: string,
  allowResume: boolean,
): Promise<ArchivedTableEntry> {
  const columns = await getTableColumns(pool, spec.tableName);
  if (allowResume) {
    try {
      const existing = await inspectExistingCsvGzip(absFilePath, spec, relativeFile, columns);
      if (existing) {
        console.error(
          `  [RESUME OK] ${spec.tableName}: ${existing.rowCount} linhas verificadas em disco | ${(existing.compressedBytes / (1024 * 1024)).toFixed(2)} MB gz | SHA-256=${existing.sha256Compressed}`,
        );
        return existing;
      }
    } catch {
      console.error(`  [RESUME] Arquivo parcial/incompleto detectado em ${spec.tableName}; reexportando...`);
    }
  }
  const constantCols = spec.whereClause
    ? new Map<string, string>()
    : await detectVerifiedConstantColumns(
        pool,
        spec.tableName,
        spec.candidateConstantCols ?? [],
      );

  const selectCols = columns.filter((c) => !constantCols.has(c));
  const colList = selectCols.map((c) => `"${c}"`).join(', ');

  if (constantCols.size > 0) {
    console.error(
      `  [${spec.tableName}] ${constantCols.size} colunas constantes verificadas em SQL (${[...constantCols.keys()].join(', ')}) — reinseridas literalmente em cada linha do CSV.`,
    );
  }

  const gz = createGzip({ level: 6 });
  const fileStream = createWriteStream(absFilePath);
  const shaUncompressed = createHash('sha256');
  const shaCompressed = createHash('sha256');
  let uncompressedBytes = 0;
  let compressedBytes = 0;

  const pipeFinished = new Promise<void>((res, rej) => {
    fileStream.on('finish', () => res());
    fileStream.on('error', rej);
    gz.on('error', rej);
  });

  gz.on('data', (chunk: Buffer) => {
    compressedBytes += chunk.length;
    shaCompressed.update(chunk);
    fileStream.write(chunk);
  });
  gz.on('end', () => {
    fileStream.end();
  });

  const writeChunk = async (text: string): Promise<void> => {
    const buf = Buffer.from(text, 'utf-8');
    uncompressedBytes += buf.length;
    shaUncompressed.update(buf);
    if (!gz.write(buf)) {
      await new Promise<void>((res) => gz.once('drain', res));
    }
  };

  await writeChunk(`${columns.join(',')}\n`);

  const formatRows = (rows: Record<string, unknown>[]): string => {
    let out = '';
    for (const row of rows) {
      const vals = columns.map((c) =>
        constantCols.has(c) ? constantCols.get(c)! : csvEscapeValue(row[c]),
      );
      out += `${vals.join(',')}\n`;
    }
    return out;
  };

  let totalRows = 0;

  // For large tables (> 50k rows), prefetch 3 contiguous ID ranges concurrently while writing in strict ID order
  const boundsWhere = spec.whereClause ? spec.whereClause.replace(/\$2\b/g, '$1') : null;
  const boundsRes = await pool.query<{ min_id: string | null; max_id: string | null }>(
    boundsWhere
      ? `select min(id)::text as min_id, max(id)::text as max_id from public.${spec.tableName} where ${boundsWhere}`
      : `select min(id)::text as min_id, max(id)::text as max_id from public.${spec.tableName}`,
    spec.whereParams ? [...spec.whereParams] : [],
  );
  const minId = boundsRes.rows[0]?.min_id ? Number(boundsRes.rows[0].min_id) : 0;
  const maxId = boundsRes.rows[0]?.max_id ? Number(boundsRes.rows[0].max_id) : 0;

  if (maxId > 0 && spec.expectedRowCount > 50000 && !spec.whereClause) {
    const RANGE_STEP = 10000;
    const CONCURRENCY = 4;
    const ranges: Array<[number, number]> = [];
    for (let start = minId; start <= maxId; start += RANGE_STEP) {
      ranges.push([start, Math.min(start + RANGE_STEP - 1, maxId)]);
    }

    for (let i = 0; i < ranges.length; i += CONCURRENCY) {
      const batchRanges = ranges.slice(i, i + CONCURRENCY);
      const pages = await Promise.all(
        batchRanges.map(([lo, hi]) =>
          pool.query<Record<string, unknown>>(
            `select ${colList} from public.${spec.tableName} where id between $1 and $2 order by id asc`,
            [lo, hi],
          ),
        ),
      );
      for (const page of pages) {
        if (page.rows.length === 0) continue;
        await writeChunk(formatRows(page.rows));
        totalRows += page.rows.length;
      }
      if (totalRows % 40000 < RANGE_STEP * CONCURRENCY) {
        console.error(`  ... ${spec.tableName}: ${totalRows}/${spec.expectedRowCount} linhas`);
      }
    }
  } else if (maxId > 0) {
    const PAGE_SIZE = 10000;
    let lastId = 0;
    while (true) {
      const baseWhere = spec.whereClause ? `(${spec.whereClause}) and id > $1` : 'id > $1';
      const params: unknown[] = [lastId, ...(spec.whereParams ?? [])];
      const page = await pool.query<Record<string, unknown>>(
        `select ${colList} from public.${spec.tableName} where ${baseWhere} order by id asc limit ${PAGE_SIZE}`,
        params,
      );
      if (page.rows.length === 0) break;
      await writeChunk(formatRows(page.rows));
      lastId = Number(page.rows[page.rows.length - 1]!.id);
      totalRows += page.rows.length;
      if (page.rows.length < PAGE_SIZE) break;
    }
  }

  gz.end();
  await pipeFinished;

  if (totalRows !== spec.expectedRowCount) {
    throw new Error(
      `Divergência de contagem em ${spec.tableName}: exportadas=${totalRows}, esperado=${spec.expectedRowCount}.`,
    );
  }

  return {
    lot: spec.lot,
    tableName: spec.tableName,
    relativeFile,
    format: 'postgresql_csv_gzip',
    columns,
    rowCount: totalRows,
    expectedRowCount: spec.expectedRowCount,
    compressedBytes,
    uncompressedBytes,
    sha256Compressed: shaCompressed.digest('hex'),
    sha256Uncompressed: shaUncompressed.digest('hex'),
    baseVersion: spec.baseVersion,
    licenseCode: spec.licenseCode,
    attributionText: spec.attributionText,
  };
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();
  const repoRoot = resolveRepoRoot();
  const archiveRoot = resolve(repoRoot, 'arquivo-lotes');
  const dataDir = resolve(archiveRoot, 'data');
  const migrationsCopyDir = resolve(archiveRoot, 'migrations');
  const reportsCopyDir = resolve(archiveRoot, 'reports');
  mkdirSync(dataDir, { recursive: true });
  mkdirSync(migrationsCopyDir, { recursive: true });
  mkdirSync(reportsCopyDir, { recursive: true });

  const pool = createDatabasePool();

  try {
    const targetBatchCodes = [
      OPENBIBLE_METADATA.crossReferences.batchCode,
      OPENBIBLE_METADATA.geocoding.batchCode,
      STEPBIBLE_METADATA.batchCode,
    ];

    const batchesRes = await pool.query<Record<string, unknown>>(
      `select * from public.ingestion_batches where batch_code = any($1::text[]) order by id asc`,
      [targetBatchCodes],
    );
    const sourceIds = [...new Set(batchesRes.rows.map((b) => Number(b.source_id)))];
    const sourcesRes = await pool.query<Record<string, unknown>>(
      `select * from public.content_sources where id = any($1::bigint[]) order by id asc`,
      [sourceIds],
    );
    const batchIds = batchesRes.rows.map((b) => Number(b.id));

    if (batchesRes.rows.length !== 3) {
      throw new Error(`Esperados 3 ingestion_batches dos Lotes 3 e 4; encontrados ${batchesRes.rows.length}.`);
    }

    const metaLines: string[] = [
      '-- Metadados exatos de content_sources e ingestion_batches para restauração dos Lotes 3 e 4',
      'begin;',
    ];
    for (const s of sourcesRes.rows) {
      const cols = Object.keys(s);
      metaLines.push(
        `insert into public.content_sources (${cols.join(', ')}) overriding system value values (${cols.map((c) => sqlLiteral(s[c])).join(', ')}) on conflict (id) do nothing;`,
      );
    }
    for (const b of batchesRes.rows) {
      const cols = Object.keys(b);
      metaLines.push(
        `insert into public.ingestion_batches (${cols.join(', ')}) overriding system value values (${cols.map((c) => sqlLiteral(b[c])).join(', ')}) on conflict (id) do nothing;`,
      );
    }
    metaLines.push('commit;', '');
    const metadataSqlPath = resolve(dataDir, 'lotes_3_4_metadata.sql');
    const metaSqlContent = metaLines.join('\n');
    writeFileSync(metadataSqlPath, metaSqlContent, 'utf-8');
    const metaSha = createHash('sha256').update(Buffer.from(metaSqlContent, 'utf-8')).digest('hex');

    const COMMON_CONSTANTS = [
      'batch_id',
      'source_id',
      'base_version',
      'source_name',
      'license_code',
      'attribution_text',
      'review_status',
    ];

    const specs: TableExportSpec[] = [
      {
        lot: 'lote-3-openbible',
        tableName: 'staging_cross_references',
        expectedRowCount: 344799,
        candidateConstantCols: COMMON_CONSTANTS,
        baseVersion: OPENBIBLE_METADATA.baseVersion,
        licenseCode: OPENBIBLE_METADATA.licenseCode,
        attributionText: OPENBIBLE_METADATA.crossReferences.attributionText,
      },
      {
        lot: 'lote-3-openbible',
        tableName: 'staging_biblical_places',
        expectedRowCount: 1342,
        candidateConstantCols: COMMON_CONSTANTS,
        baseVersion: OPENBIBLE_METADATA.baseVersion,
        licenseCode: OPENBIBLE_METADATA.licenseCode,
        attributionText: OPENBIBLE_METADATA.geocoding.attributionText,
      },
      {
        lot: 'lote-3-openbible',
        tableName: 'staging_place_verse_links',
        expectedRowCount: 8742,
        candidateConstantCols: COMMON_CONSTANTS,
        baseVersion: OPENBIBLE_METADATA.baseVersion,
        licenseCode: OPENBIBLE_METADATA.licenseCode,
        attributionText: OPENBIBLE_METADATA.geocoding.attributionText,
      },
      {
        lot: 'lote-4-stepbible',
        tableName: 'staging_word_tokens',
        expectedRowCount: 447743,
        candidateConstantCols: COMMON_CONSTANTS,
        baseVersion: STEPBIBLE_METADATA.baseVersion,
        licenseCode: STEPBIBLE_METADATA.licenseCode,
        attributionText: STEPBIBLE_METADATA.attributionText,
      },
      {
        lot: 'lote-4-stepbible',
        tableName: 'staging_lexicon_entries',
        expectedRowCount: 22717,
        candidateConstantCols: COMMON_CONSTANTS,
        baseVersion: STEPBIBLE_METADATA.baseVersion,
        licenseCode: STEPBIBLE_METADATA.licenseCode,
        attributionText: STEPBIBLE_METADATA.attributionText,
      },
      {
        lot: 'lote-4-stepbible',
        tableName: 'staging_morphology_codes',
        expectedRowCount: 2565,
        candidateConstantCols: COMMON_CONSTANTS,
        baseVersion: STEPBIBLE_METADATA.baseVersion,
        licenseCode: STEPBIBLE_METADATA.licenseCode,
        attributionText: STEPBIBLE_METADATA.attributionText,
      },
      {
        lot: 'lotes-3-4-quarantine',
        tableName: 'staging_quarantine_records',
        expectedRowCount: 23,
        whereClause: 'batch_id = any($2::bigint[])',
        whereParams: [batchIds],
        baseVersion: `${OPENBIBLE_METADATA.baseVersion} / ${STEPBIBLE_METADATA.baseVersion}`,
        licenseCode: 'CC_BY_4_0',
        attributionText:
          'OpenBible.info (CC BY 4.0) e STEPBible-Data (CC BY 4.0) — registros em quarentena preservados sem descarte silencioso.',
      },
    ];

    const allowResume = process.argv.includes('--resume');
    const exportedTables: ArchivedTableEntry[] = [];
    for (const spec of specs) {
      const rel = `data/${spec.tableName}.csv.gz`;
      const abs = resolve(archiveRoot, rel);
      console.error(`Exportando ${spec.tableName} (esperado: ${spec.expectedRowCount})...`);
      const entry = await exportTableToCsvGzip(pool, spec, abs, rel, allowResume);
      exportedTables.push(entry);
      console.error(
        `  OK: ${entry.rowCount} linhas | ${(entry.compressedBytes / (1024 * 1024)).toFixed(2)} MB gz | SHA-256=${entry.sha256Compressed}`,
      );
    }

    const migrationFiles = [
      '001_initial_schema.sql',
      '002_staging_review_columns.sql',
      '003_staging_attribution_and_cc_by_3_0_br.sql',
      '004_openbible_staging_and_published.sql',
      '005_stepbible_staging_and_published.sql',
    ];
    for (const f of migrationFiles) {
      copyFileSync(resolve(repoRoot, 'database/migrations', f), resolve(migrationsCopyDir, f));
    }

    const reportFiles = [
      'revisao-openbible-staging.md',
      'revisao-openbible-staging.pdf',
      'revisao-stepbible-staging.md',
      'revisao-stepbible-staging.pdf',
    ];
    for (const f of reportFiles) {
      copyFileSync(resolve(repoRoot, 'reports', f), resolve(reportsCopyDir, f));
    }

    const manifest: ArchiveManifest = {
      manifestVersion: '1.0.0',
      exportedAtIso: new Date().toISOString(),
      archiveStatus: 'exported_pending_restore_test',
      lotsArchived: targetBatchCodes,
      tables: exportedTables,
      metadataSqlFile: {
        relativeFile: 'data/lotes_3_4_metadata.sql',
        bytes: statSync(metadataSqlPath).size,
        sha256: metaSha,
      },
      copiedMigrations: migrationFiles.map((f) => `migrations/${f}`),
      copiedReports: reportFiles.map((f) => `reports/${f}`),
      restoreTest: {
        executed: false,
        engine: null,
        executedAtIso: null,
        allCountsMatched: false,
        samplesVerified: {},
      },
    };

    writeFileSync(
      resolve(archiveRoot, 'manifest.json'),
      `${JSON.stringify(manifest, null, 2)}\n`,
      'utf-8',
    );

    console.log(
      JSON.stringify(
        {
          status: 'EXPORT_OK',
          totalTables: exportedTables.length,
          totalRows: exportedTables.reduce((a, b) => a + b.rowCount, 0),
          totalCompressedMB: Number(
            (exportedTables.reduce((a, b) => a + b.compressedBytes, 0) / (1024 * 1024)).toFixed(2),
          ),
          manifestPath: 'arquivo-lotes/manifest.json',
        },
        null,
        2,
      ),
    );
  } catch (err) {
    console.error('Erro no export dos Lotes 3 e 4:', sanitizeDbError(err));
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
