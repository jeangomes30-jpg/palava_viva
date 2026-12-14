import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CANONICAL_BOOK_ORDER } from './stepbibleParser.js';
import {
  BIBLICAL_FEASTS_DATA,
  COMPARATIVE_RELIGIONS_DATA,
  REJECTED_SOURCES_QUARANTINE,
  VERIFIED_LOTE5_SOURCES,
  type BiblicalFeastRecord,
  type ComparativeReligionRecord,
  type VerifiedSourceFileSpec,
} from './feastsReligionsDataset.js';

export interface VerifiedFileAudit {
  readonly sourceId: string;
  readonly title: string;
  readonly edition: string;
  readonly url: string;
  readonly licenseCode: string;
  readonly licenseDisplay: string;
  readonly attributionText: string;
  readonly bytes: number;
  readonly sha256: string;
  readonly encodingIssues: number;
  readonly filePresent: boolean;
}

export interface Lote5ValidationAnomaly {
  readonly category:
    | 'unsourced_claim'
    | 'unmapped_canonical_ref'
    | 'unlabeled_deuterocanonical'
    | 'missing_divergence_note'
    | 'duplicate_record'
    | 'forbidden_license'
    | 'missing_source_file'
    | 'encoding_issue';
  readonly recordKey: string;
  readonly description: string;
}

export interface Lote5ValidationReport {
  readonly valid: boolean;
  readonly totals: {
    readonly feastsCount: number;
    readonly religionsCount: number;
    readonly religionTopicsCount: number;
    readonly totalSourcedClaims: number;
    readonly unsourcedClaims: number;
    readonly canonicalRefsCount: number;
    readonly unmappedCanonicalRefs: number;
    readonly deuterocanonicalRefsCount: number;
    readonly duplicates: number;
    readonly encodingIssues: number;
    readonly quarantinedSourcesCount: number;
    readonly documentedGapsCount: number;
  };
  readonly fileAudits: readonly VerifiedFileAudit[];
  readonly anomalies: readonly Lote5ValidationAnomaly[];
}

const ALLOWED_LOTE5_LICENSES = new Set<string>([
  'PUBLIC_DOMAIN',
  'CC_BY_4_0',
  'CC0_1_0',
]);

function countUnicodeIssues(text: string): number {
  let issues = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 0xfffd || (c < 32 && c !== 10 && c !== 13 && c !== 9)) {
      issues++;
    }
  }
  return issues;
}

export interface Lote5ValidationOptions {
  readonly checkSourceFilesOnDisk?: boolean;
}

export function validateLote5Dataset(
  repoRoot: string,
  feasts: readonly BiblicalFeastRecord[] = BIBLICAL_FEASTS_DATA,
  religions: readonly ComparativeReligionRecord[] = COMPARATIVE_RELIGIONS_DATA,
  sources: readonly VerifiedSourceFileSpec[] = VERIFIED_LOTE5_SOURCES,
  options: Lote5ValidationOptions = {},
): Lote5ValidationReport {
  const checkSourceFilesOnDisk = options.checkSourceFilesOnDisk ?? true;
  const anomalies: Lote5ValidationAnomaly[] = [];
  const sourceMap = new Map<string, VerifiedSourceFileSpec>();
  const fileAudits: VerifiedFileAudit[] = [];

  let encodingIssues = 0;

  for (const src of sources) {
    sourceMap.set(src.sourceId, src);

    if (!ALLOWED_LOTE5_LICENSES.has(src.licenseCode)) {
      anomalies.push({
        category: 'forbidden_license',
        recordKey: src.sourceId,
        description: `Fonte '${src.sourceId}' possui licença não permitida '${src.licenseCode}'.`,
      });
    }

    const absPath = resolve(repoRoot, src.localRelativePath);
    if (!checkSourceFilesOnDisk) {
      fileAudits.push({
        sourceId: src.sourceId,
        title: src.title,
        edition: src.edition,
        url: src.url,
        licenseCode: src.licenseCode,
        licenseDisplay: src.licenseDisplay,
        attributionText: src.attributionText,
        bytes: 0,
        sha256: 'SKIPPED_DISK_CHECK',
        encodingIssues: 0,
        filePresent: existsSync(absPath),
      });
      continue;
    }

    if (!existsSync(absPath)) {
      fileAudits.push({
        sourceId: src.sourceId,
        title: src.title,
        edition: src.edition,
        url: src.url,
        licenseCode: src.licenseCode,
        licenseDisplay: src.licenseDisplay,
        attributionText: src.attributionText,
        bytes: 0,
        sha256: 'FILE_NOT_FOUND',
        encodingIssues: 0,
        filePresent: false,
      });
      anomalies.push({
        category: 'missing_source_file',
        recordKey: src.sourceId,
        description: `Arquivo original '${src.localRelativePath}' não encontrado para checksum.`,
      });
      continue;
    }

    const buf = readFileSync(absPath);
    const sha256 = createHash('sha256').update(buf).digest('hex');
    const fileEncIssues = countUnicodeIssues(buf.toString('utf-8'));
    encodingIssues += fileEncIssues;

    fileAudits.push({
      sourceId: src.sourceId,
      title: src.title,
      edition: src.edition,
      url: src.url,
      licenseCode: src.licenseCode,
      licenseDisplay: src.licenseDisplay,
      attributionText: src.attributionText,
      bytes: buf.length,
      sha256,
      encodingIssues: fileEncIssues,
      filePresent: true,
    });
  }

  let totalSourcedClaims = 0;
  let unsourcedClaims = 0;
  let canonicalRefsCount = 0;
  let unmappedCanonicalRefs = 0;
  let deuterocanonicalRefsCount = 0;
  let duplicates = 0;
  let documentedGapsCount = 0;

  const seenFeasts = new Set<string>();
  for (const f of feasts) {
    if (seenFeasts.has(f.feastSlug)) {
      duplicates++;
      anomalies.push({
        category: 'duplicate_record',
        recordKey: f.feastSlug,
        description: `Festa duplicada '${f.feastSlug}'.`,
      });
    }
    seenFeasts.add(f.feastSlug);

    documentedGapsCount += f.documentedGaps.length;

    if (f.sourcedClaims.length === 0) {
      unsourcedClaims++;
      anomalies.push({
        category: 'unsourced_claim',
        recordKey: f.feastSlug,
        description: `Festa '${f.namePt}' não possui afirmações com fonte registrada.`,
      });
    }

    for (const c of f.sourcedClaims) {
      totalSourcedClaims++;
      if (!c.sourceId || !sourceMap.has(c.sourceId) || !c.sourceCitation.trim()) {
        unsourcedClaims++;
        anomalies.push({
          category: 'unsourced_claim',
          recordKey: f.feastSlug,
          description: `Afirmação sem fonte verificada em '${f.namePt}': "${c.claim.slice(0, 80)}".`,
        });
      }
      if (!ALLOWED_LOTE5_LICENSES.has(c.licenseCode)) {
        anomalies.push({
          category: 'forbidden_license',
          recordKey: f.feastSlug,
          description: `Licença não permitida '${c.licenseCode}' na afirmação de '${f.namePt}'.`,
        });
      }
    }

    for (const ref of f.canonicalReferences) {
      canonicalRefsCount++;
      if (!CANONICAL_BOOK_ORDER[ref.bookCode] || ref.chapter <= 0 || ref.verseStart <= 0 || ref.verseEnd < ref.verseStart) {
        unmappedCanonicalRefs++;
        anomalies.push({
          category: 'unmapped_canonical_ref',
          recordKey: `${f.feastSlug}:${ref.displayRef}`,
          description: `Referência canônica não mapeada ou inválida: '${ref.displayRef}' (${ref.bookCode}).`,
        });
      }
    }

    for (const dRef of f.deuterocanonicalReferences) {
      deuterocanonicalRefsCount++;
      if (dRef.isDeuterocanonical !== true) {
        anomalies.push({
          category: 'unlabeled_deuterocanonical',
          recordKey: `${f.feastSlug}:${dRef.bookName}`,
          description: `Referência deuterocanônica '${dRef.bookName}' sem flag explícita isDeuterocanonical=true.`,
        });
      }
    }
  }

  const seenReligionTopics = new Set<string>();
  const distinctTraditions = new Set<string>();
  for (const r of religions) {
    distinctTraditions.add(r.traditionSlug);
    const key = `${r.traditionSlug}:${r.topicSlug}`;
    if (seenReligionTopics.has(key)) {
      duplicates++;
      anomalies.push({
        category: 'duplicate_record',
        recordKey: key,
        description: `Tema duplicado em religiões comparadas: '${key}'.`,
      });
    }
    seenReligionTopics.add(key);

    documentedGapsCount += r.documentedGaps.length;

    if (r.isDoctrinalDivergence && (!r.divergenceNote || r.divergenceNote.trim().length === 0)) {
      anomalies.push({
        category: 'missing_divergence_note',
        recordKey: key,
        description: `Registro marcado como divergência doutrinária sem divergenceNote em '${key}'.`,
      });
    }

    if (r.sourcedClaims.length === 0) {
      unsourcedClaims++;
      anomalies.push({
        category: 'unsourced_claim',
        recordKey: key,
        description: `Registro '${key}' não possui afirmações com fonte registrada.`,
      });
    }

    for (const c of r.sourcedClaims) {
      totalSourcedClaims++;
      if (!c.sourceId || !sourceMap.has(c.sourceId) || !c.sourceCitation.trim()) {
        unsourcedClaims++;
        anomalies.push({
          category: 'unsourced_claim',
          recordKey: key,
          description: `Afirmação sem fonte verificada em '${key}': "${c.claim.slice(0, 80)}".`,
        });
      }
    }

    for (const ref of r.canonicalReferences) {
      canonicalRefsCount++;
      if (!CANONICAL_BOOK_ORDER[ref.bookCode] || ref.chapter <= 0 || ref.verseStart <= 0 || ref.verseEnd < ref.verseStart) {
        unmappedCanonicalRefs++;
        anomalies.push({
          category: 'unmapped_canonical_ref',
          recordKey: `${key}:${ref.displayRef}`,
          description: `Referência canônica não mapeada ou inválida: '${ref.displayRef}'.`,
        });
      }
    }
  }

  return {
    valid: anomalies.length === 0,
    totals: {
      feastsCount: feasts.length,
      religionsCount: distinctTraditions.size,
      religionTopicsCount: religions.length,
      totalSourcedClaims,
      unsourcedClaims,
      canonicalRefsCount,
      unmappedCanonicalRefs,
      deuterocanonicalRefsCount,
      duplicates,
      encodingIssues,
      quarantinedSourcesCount: REJECTED_SOURCES_QUARANTINE.length,
      documentedGapsCount,
    },
    fileAudits,
    anomalies,
  };
}
