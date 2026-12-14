import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BIBLICAL_FEASTS_DATA,
  COMPARATIVE_RELIGIONS_DATA,
  REJECTED_SOURCES_QUARANTINE,
  VERIFIED_LOTE5_SOURCES,
  type BiblicalFeastRecord,
  type ComparativeReligionRecord,
  type VerifiedSourceFileSpec,
} from '../src/ingestion/feastsReligionsDataset.js';
import { validateLote5Dataset } from '../src/ingestion/feastsReligionsValidator.js';

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

describe('Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas', () => {
  const repoRoot = resolveRepoRoot();

  it('valida o dataset completo sem anomalias (8 festas, 6 tradições / 18 temas, 0 afirmações sem fonte)', () => {
    const hasLocalRawFiles = existsSync(resolve(repoRoot, 'tmp/lote5-sources/eb1911_hanukkah.json'));
    const report = validateLote5Dataset(
      repoRoot,
      BIBLICAL_FEASTS_DATA,
      COMPARATIVE_RELIGIONS_DATA,
      VERIFIED_LOTE5_SOURCES,
      { checkSourceFilesOnDisk: hasLocalRawFiles },
    );

    expect(report.valid).toBe(true);
    expect(report.anomalies).toHaveLength(0);
    expect(report.totals.feastsCount).toBe(8);
    expect(report.totals.religionsCount).toBe(6);
    expect(report.totals.religionTopicsCount).toBe(18);
    expect(report.totals.unsourcedClaims).toBe(0);
    expect(report.totals.unmappedCanonicalRefs).toBe(0);
    expect(report.totals.duplicates).toBe(0);
    expect(report.totals.encodingIssues).toBe(0);
    expect(report.totals.quarantinedSourcesCount).toBeGreaterThanOrEqual(4);
  });

  it('inclui Chanukah completa (8 dias, João 10:22, 1–2 Macabeus marcados como deuterocanônicos, Josefo e milagre do azeite)', () => {
    const chanukah = BIBLICAL_FEASTS_DATA.find((f) => f.feastSlug === 'chanukah');
    expect(chanukah).toBeDefined();
    expect(chanukah!.durationDays).toBe(8);
    expect(chanukah!.canonicalReferences.some((r) => r.bookCode === 'JOA' && r.chapter === 10 && r.verseStart === 22)).toBe(true);

    expect(chanukah!.deuterocanonicalReferences).toHaveLength(2);
    expect(chanukah!.deuterocanonicalReferences.every((d) => d.isDeuterocanonical === true)).toBe(true);
    expect(chanukah!.deuterocanonicalReferences.map((d) => d.bookName)).toEqual([
      '1 Macabeus',
      '2 Macabeus',
    ]);

    expect(chanukah!.meaningSummary.toLowerCase()).toContain('azeite');
    expect(chanukah!.meaningSummary.toLowerCase()).toContain('menorá');
    expect(chanukah!.historicalReferences.some((h) => h.includes('Josefo'))).toBe(true);
  });

  it('cobre todas as 6 tradições de religiões comparadas com divergência doutrinária explicitamente marcada', () => {
    const expectedTraditions = [
      'judaismo',
      'islamismo',
      'catolicismo',
      'ortodoxia',
      'espiritismo-kardecismo',
      'matriz-africana',
    ];
    for (const slug of expectedTraditions) {
      const entries = COMPARATIVE_RELIGIONS_DATA.filter((r) => r.traditionSlug === slug);
      expect(entries.length).toBeGreaterThanOrEqual(3);
      const divergenceEntry = entries.find((r) => r.isDoctrinalDivergence);
      expect(divergenceEntry).toBeDefined();
      expect(divergenceEntry!.divergenceNote).toBeTruthy();
      expect(divergenceEntry!.divergenceNote!.toLowerCase()).toContain('declarar vencedor');
      expect(divergenceEntry!.divergenceNote!.toLowerCase()).toContain('respeit');
    }
  });

  it('garante que nenhuma fonte verificada usa CC BY-NC e que fontes barradas estão em quarentena', () => {
    for (const src of VERIFIED_LOTE5_SOURCES) {
      expect(['PUBLIC_DOMAIN', 'CC_BY_4_0', 'CC0_1_0']).toContain(src.licenseCode);
      expect(src.licenseDisplay.toUpperCase()).not.toContain('BY-NC');
    }
    expect(REJECTED_SOURCES_QUARANTINE.some((q) => q.reasonCode.includes('cc_by_nc'))).toBe(true);
  });

  it('rejeita afirmações sem fonte, licenças proibidas (CC_BY_NC), livros não mapeados e divergência sem nota', () => {
    const badSource: VerifiedSourceFileSpec = {
      ...VERIFIED_LOTE5_SOURCES[0]!,
      sourceId: 'bad_cc_by_nc',
      licenseCode: 'CC_BY_NC' as unknown as VerifiedSourceFileSpec['licenseCode'],
    };
    const badFeast: BiblicalFeastRecord = {
      ...BIBLICAL_FEASTS_DATA[0]!,
      feastSlug: 'festa-invalida',
      canonicalReferences: [
        { bookCode: 'TOB', chapter: 1, verseStart: 1, verseEnd: 1, displayRef: 'Tobias 1:1' },
      ],
      sourcedClaims: [
        {
          claim: 'Afirmação inventada sem fonte.',
          sourceId: 'fonte_inexistente',
          sourceCitation: '',
          licenseCode: 'PUBLIC_DOMAIN',
        },
      ],
    };
    const badReligion: ComparativeReligionRecord = {
      ...COMPARATIVE_RELIGIONS_DATA[0]!,
      traditionSlug: 'teste',
      topicSlug: 'divergencia-sem-nota',
      isDoctrinalDivergence: true,
      divergenceNote: null,
    };

    const report = validateLote5Dataset(
      repoRoot,
      [badFeast],
      [badReligion],
      [...VERIFIED_LOTE5_SOURCES, badSource],
      { checkSourceFilesOnDisk: false },
    );

    expect(report.valid).toBe(false);
    const categories = new Set(report.anomalies.map((a) => a.category));
    expect(categories.has('forbidden_license')).toBe(true);
    expect(categories.has('unsourced_claim')).toBe(true);
    expect(categories.has('unmapped_canonical_ref')).toBe(true);
    expect(categories.has('missing_divergence_note')).toBe(true);
  });

  it('garante que migration 006 é idempotente, ativa RLS nas 4 tabelas e não contém INSERT de conteúdo', () => {
    const sqlPath = resolve(repoRoot, 'database/migrations/006_feasts_and_comparative_religions.sql');
    expect(existsSync(sqlPath)).toBe(true);
    const sql = readFileSync(sqlPath, 'utf-8').toLowerCase();

    expect(sql).toContain('create table if not exists public.staging_biblical_feasts');
    expect(sql).toContain('create table if not exists public.published_biblical_feasts');
    expect(sql).toContain('create table if not exists public.staging_comparative_religions');
    expect(sql).toContain('create table if not exists public.published_comparative_religions');
    expect(sql).toContain('alter table public.staging_biblical_feasts enable row level security');
    expect(sql).toContain('alter table public.published_biblical_feasts enable row level security');
    expect(sql).toContain('alter table public.staging_comparative_religions enable row level security');
    expect(sql).toContain('alter table public.published_comparative_religions enable row level security');
    expect(sql).not.toContain('insert into');
  });
});
