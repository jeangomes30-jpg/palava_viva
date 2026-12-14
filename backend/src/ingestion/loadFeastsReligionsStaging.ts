import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Pool, PoolClient } from 'pg';
import {
  createDatabasePool,
  loadLocalEnvFileIfPresent,
  sanitizeDbError,
} from '../db/pool.js';
import { ALMEIDA_1911_METADATA, parseAlmeida1911Text } from './almeida1911Parser.js';
import { BLIVRE_METADATA } from './blivreParser.js';
import { OPENBIBLE_METADATA } from './openbibleParser.js';
import { STEPBIBLE_METADATA } from './stepbibleParser.js';
import {
  BIBLICAL_FEASTS_DATA,
  COMPARATIVE_RELIGIONS_DATA,
  LOTE_5_METADATA,
  REJECTED_SOURCES_QUARANTINE,
  VERIFIED_LOTE5_SOURCES,
  type CanonicalReferencePointer,
  type VerifiedSourceFileSpec,
} from './feastsReligionsDataset.js';
import {
  writeFeastsReligionsReviewReports,
  type CanonicalRefCrossCheck,
  type Lote5DbIntegritySnapshot,
  type Lote5ExecutionMode,
  type Lote5ReviewReportData,
  type Lote5SampleVerification,
} from './feastsReligionsReportGenerator.js';
import { validateLote5Dataset } from './feastsReligionsValidator.js';

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

function loadDecodedSourceText(repoRoot: string, spec: VerifiedSourceFileSpec): string {
  const absPath = resolve(repoRoot, spec.localRelativePath);
  const raw = readFileSync(absPath, 'utf-8');
  if (spec.localRelativePath.endsWith('.json')) {
    const parsed = JSON.parse(raw) as {
      parse?: { text?: { '*'?: string } };
    };
    const html = parsed.parse?.text?.['*'] ?? raw;
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  }
  return raw;
}

interface SampleAnchorSpec {
  readonly itemKey: string;
  readonly category: Lote5SampleVerification['category'];
  readonly itemLabel: string;
  readonly sourceId: string;
  readonly sourceCitation: string;
  readonly anchorText: string;
  readonly dbTable: 'feast' | 'religion';
  readonly dbLookupKey: string;
  readonly notes: string;
}

const SAMPLE_ANCHOR_SPECS: readonly SampleAnchorSpec[] = [
  // Chanukah completa (5 verificações cobrindo João 10:22, 1 Macabeus, 2 Macabeus, Josefo e EB 1911 azeite/luzes)
  {
    itemKey: 'chanukah:joao-10-22',
    category: 'referencia_canonica',
    itemLabel: 'Chanukah — Referência canônica João 10:22 (Festa da Dedicação)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'João 10:22 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'festa da dedicação',
    dbTable: 'feast',
    dbLookupKey: 'chanukah',
    notes: 'Presença de Jesus em Jerusalém na Festa da Dedicação no inverno.',
  },
  {
    itemKey: 'chanukah:1macabeus',
    category: 'chanukah',
    itemLabel: 'Chanukah — 1 Macabeus 4:36-59 (deuterocanônico, 25 de Kislev, 8 dias)',
    sourceId: 'apocrypha_maccabees_pg124',
    sourceCitation: '1 Macabeus 4:52-59 — Deuterocanônico (Gutenberg #124)',
    anchorText: 'five and twentieth day of the ninth month',
    dbTable: 'feast',
    dbLookupKey: 'chanukah',
    notes: 'Identificado explicitamente como deuterocanônico.',
  },
  {
    itemKey: 'chanukah:2macabeus',
    category: 'chanukah',
    itemLabel: 'Chanukah — 2 Macabeus 10:1-8 (deuterocanônico, purificação do Templo)',
    sourceId: 'apocrypha_maccabees_pg124',
    sourceCitation: '2 Macabeus 10:1-8 — Deuterocanônico (Gutenberg #124)',
    anchorText: 'dedication of the altar',
    dbTable: 'feast',
    dbLookupKey: 'chanukah',
    notes: 'Identificado explicitamente como deuterocanônico.',
  },
  {
    itemKey: 'chanukah:josefo',
    category: 'chanukah',
    itemLabel: 'Chanukah — Flávio Josefo (Festa das Luzes / 8 dias)',
    sourceId: 'josephus_antiquities_pg2848',
    sourceCitation: 'Flávio Josefo, Antiguidades Judaicas XII.7.6-7 (Gutenberg #2848)',
    anchorText: 'Lights. I suppose the reason was',
    dbTable: 'feast',
    dbLookupKey: 'chanukah',
    notes: 'Fonte histórica externa em Domínio Público.',
  },
  {
    itemKey: 'chanukah:eb1911-oil',
    category: 'chanukah',
    itemLabel: 'Chanukah — Milagre do azeite da menorá e escolas de Hillel/Shammai',
    sourceId: 'eb1911_hanukkah',
    sourceCitation: 'Encyclopædia Britannica 1911, Vol. 12, "Hanukkah"',
    anchorText: 'oil',
    dbTable: 'feast',
    dbLookupKey: 'chanukah',
    notes: 'Substitui Sefaria William Davidson (CC-BY-NC barrado).',
  },
  // Festas de Levítico 23 (todas as 7)
  {
    itemKey: 'feast:pessach',
    category: 'festa_biblica',
    itemLabel: 'Páscoa / Pessach (Levítico 23:5; Êxodo 12)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:5 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'paschoa do Senhor',
    dbTable: 'feast',
    dbLookupKey: 'pessach',
    notes: 'Festa de Levítico 23 conferida na fonte 1911.',
  },
  {
    itemKey: 'feast:paes-azimos',
    category: 'festa_biblica',
    itemLabel: 'Pães Ázimos / Chag HaMatzot (Levítico 23:6-8)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:6 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'pães asmos',
    dbTable: 'feast',
    dbLookupKey: 'paes-azimos',
    notes: 'Sete dias de pães sem fermento.',
  },
  {
    itemKey: 'feast:primicias',
    category: 'festa_biblica',
    itemLabel: 'Primícias / Bikkurim (Levítico 23:9-14)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:10 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'primicias',
    dbTable: 'feast',
    dbLookupKey: 'primicias',
    notes: 'Oferta movida das primícias da colheita.',
  },
  {
    itemKey: 'feast:shavuot-almeida',
    category: 'festa_biblica',
    itemLabel: 'Pentecostes / Shavuot (Levítico 23:15-21 — 50 dias)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:16 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'cincoenta dias',
    dbTable: 'feast',
    dbLookupKey: 'shavuot',
    notes: 'Contagem de sete semanas completas.',
  },
  {
    itemKey: 'feast:shavuot-eb1911',
    category: 'festa_biblica',
    itemLabel: 'Pentecostes / Shavuot — contexto histórico e colheita',
    sourceId: 'eb1911_pentecost',
    sourceCitation: 'Encyclopædia Britannica 1911, "Pentecost"',
    anchorText: 'harvest',
    dbTable: 'feast',
    dbLookupKey: 'shavuot',
    notes: 'Contexto histórico verificado na EB 1911.',
  },
  {
    itemKey: 'feast:rosh-hashanah',
    category: 'festa_biblica',
    itemLabel: 'Trombetas / Rosh Hashanah (Levítico 23:23-25)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:24 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'trombetas',
    dbTable: 'feast',
    dbLookupKey: 'rosh-hashanah',
    notes: 'Primeiro dia do sétimo mês.',
  },
  {
    itemKey: 'feast:yom-kippur-almeida',
    category: 'festa_biblica',
    itemLabel: 'Dia da Expiação / Yom Kippur (Levítico 23:26-32)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:27 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'dia da expiação',
    dbTable: 'feast',
    dbLookupKey: 'yom-kippur',
    notes: 'Décimo dia do sétimo mês, aflição da alma.',
  },
  {
    itemKey: 'feast:yom-kippur-eb1911',
    category: 'festa_biblica',
    itemLabel: 'Dia da Expiação / Yom Kippur — jejum e rito sacerdotal',
    sourceId: 'eb1911_atonement',
    sourceCitation: 'Encyclopædia Britannica 1911, "Atonement and Day of Atonement"',
    anchorText: 'fast',
    dbTable: 'feast',
    dbLookupKey: 'yom-kippur',
    notes: 'Fonte histórica em Domínio Público.',
  },
  {
    itemKey: 'feast:sucot',
    category: 'festa_biblica',
    itemLabel: 'Tabernáculos / Sucot (Levítico 23:33-43)',
    sourceId: 'almeida_1911_pg62383',
    sourceCitation: 'Levítico 23:34 (Almeida 1911, Gutenberg #62383)',
    anchorText: 'festa dos tabernaculos',
    dbTable: 'feast',
    dbLookupKey: 'sucot',
    notes: 'Sete dias em cabanas + 8º dia solene.',
  },
  // Religiões comparadas — 2 temas verificados para cada uma das 6 tradições (12 verificações)
  {
    itemKey: 'rel:judaismo-monoteismo',
    category: 'religiao_comparada',
    itemLabel: 'Judaísmo — Origem histórica e monoteísmo ético',
    sourceId: 'eb1911_hebrew_religion',
    sourceCitation: 'Encyclopædia Britannica 1911, "Hebrew Religion"',
    anchorText: 'monotheism',
    dbTable: 'religion',
    dbLookupKey: 'judaismo:visao-geral-historica',
    notes: 'Tom factual e respeitoso.',
  },
  {
    itemKey: 'rel:judaismo-divergencia',
    category: 'religiao_comparada',
    itemLabel: 'Judaísmo — Divergência doutrinária (Messias / Trindade)',
    sourceId: 'eb1911_hebrew_religion',
    sourceCitation: 'Encyclopædia Britannica 1911, "Hebrew Religion"',
    anchorText: 'Messiah',
    dbTable: 'religion',
    dbLookupKey: 'judaismo:divergencias-doutrinarias',
    notes: 'Divergência marcada explicitamente, sem declarar vencedor.',
  },
  {
    itemKey: 'rel:islamismo-pilares',
    category: 'religiao_comparada',
    itemLabel: 'Islamismo — Alcorão, jejum (Ramadhān) e pilares',
    sourceId: 'eb1911_islam',
    sourceCitation: 'Encyclopædia Britannica 1911, "Mahommedan Religion"',
    anchorText: 'Ramadhān',
    dbTable: 'religion',
    dbLookupKey: 'islamismo:escrituras-e-praticas',
    notes: 'Grafia histórica verificada na EB 1911.',
  },
  {
    itemKey: 'rel:islamismo-alcorao',
    category: 'religiao_comparada',
    itemLabel: 'Islamismo — Referência a Jesus e Maria no Alcorão',
    sourceId: 'koran_rodwell_pg3434',
    sourceCitation: 'The Koran (trad. J. M. Rodwell, Gutenberg #3434)',
    anchorText: 'Jesus',
    dbTable: 'religion',
    dbLookupKey: 'islamismo:divergencias-doutrinarias',
    notes: 'Divergência marcada explicitamente, sem declarar vencedor.',
  },
  {
    itemKey: 'rel:catolicismo-estrutura',
    category: 'religiao_comparada',
    itemLabel: 'Catolicismo — Estrutura episcopal e primazia romana',
    sourceId: 'eb1911_catholic',
    sourceCitation: 'Encyclopædia Britannica 1911, "Roman Catholic Church"',
    anchorText: 'Pope',
    dbTable: 'religion',
    dbLookupKey: 'catolicismo:visao-geral-historica',
    notes: 'Lacuna pós-Vaticano II documentada.',
  },
  {
    itemKey: 'rel:catolicismo-sacramentos',
    category: 'religiao_comparada',
    itemLabel: 'Catolicismo — Escritura, Tradição e sacramentos',
    sourceId: 'eb1911_catholic',
    sourceCitation: 'Encyclopædia Britannica 1911, "Roman Catholic Church"',
    anchorText: 'sacrament',
    dbTable: 'religion',
    dbLookupKey: 'catolicismo:escrituras-e-praticas',
    notes: 'Visão factual e respeitosa.',
  },
  {
    itemKey: 'rel:ortodoxia-concilios',
    category: 'religiao_comparada',
    itemLabel: 'Ortodoxia — Igrejas autocéfalas e concílios ecumênicos',
    sourceId: 'eb1911_orthodox',
    sourceCitation: 'Encyclopædia Britannica 1911, "Orthodox Eastern Church"',
    anchorText: 'ecumenical',
    dbTable: 'religion',
    dbLookupKey: 'ortodoxia:visao-geral-historica',
    notes: 'Sete primeiros concílios ecumênicos.',
  },
  {
    itemKey: 'rel:ortodoxia-filioque',
    category: 'religiao_comparada',
    itemLabel: 'Ortodoxia — Divergência histórica (Cisma de 1054 e Filioque)',
    sourceId: 'eb1911_orthodox',
    sourceCitation: 'Encyclopædia Britannica 1911, "Orthodox Eastern Church"',
    anchorText: 'Filioque',
    dbTable: 'religion',
    dbLookupKey: 'ortodoxia:divergencias-doutrinarias',
    notes: 'Divergência marcada explicitamente.',
  },
  {
    itemKey: 'rel:espiritismo-kardec',
    category: 'religiao_comparada',
    itemLabel: 'Espiritismo — Obra fundadora de Allan Kardec (1857) e médiuns',
    sourceId: 'kardec_1857_intro',
    sourceCitation: 'Allan Kardec, Le Livre des Esprits — Introduction (1857)',
    anchorText: 'médium',
    dbTable: 'religion',
    dbLookupKey: 'espiritismo-kardecismo:conceitos-e-praticas',
    notes: 'Fonte primária de 1857 em Domínio Público.',
  },
  {
    itemKey: 'rel:espiritismo-divergencia',
    category: 'religiao_comparada',
    itemLabel: 'Espiritismo — Divergência doutrinária (reencarnação vs. cristianismo histórico)',
    sourceId: 'kardec_1857_intro',
    sourceCitation: 'Allan Kardec, Le Livre des Esprits — Introduction (1857)',
    anchorText: 'réincarnation',
    dbTable: 'religion',
    dbLookupKey: 'espiritismo-kardecismo:divergencias-doutrinarias',
    notes: 'Divergência marcada com refs Deuteronômio 18:10-12 e Hebreus 9:27.',
  },
  {
    itemKey: 'rel:matriz-africana-vertentes',
    category: 'religiao_comparada',
    itemLabel: 'Religiões de Matriz Africana — Candomblé, Umbanda, Batuque e Xangô',
    sourceId: 'scielo_oro_1995_afro',
    sourceCitation: 'ORO, Ari Pedro. Horizontes Antropológicos 1995 (SciELO, CC BY 4.0)',
    anchorText: 'candomblé',
    dbTable: 'religion',
    dbLookupKey: 'matriz-africana:visao-geral-historica',
    notes: 'Fonte acadêmica CC BY 4.0 puro verificada.',
  },
  {
    itemKey: 'rel:matriz-africana-orixas',
    category: 'religiao_comparada',
    itemLabel: 'Religiões de Matriz Africana — Culto aos Orixás e tradições nagô/banto',
    sourceId: 'scielo_oro_1995_afro',
    sourceCitation: 'ORO, Ari Pedro. Horizontes Antropológicos 1995 (SciELO, CC BY 4.0)',
    anchorText: 'orixás',
    dbTable: 'religion',
    dbLookupKey: 'matriz-africana:praticas-e-comunidade',
    notes: 'Tom respeitoso, factual e sem caricatura.',
  },
];

function collectUniqueCanonicalRefs(): CanonicalReferencePointer[] {
  const map = new Map<string, CanonicalReferencePointer>();
  for (const f of BIBLICAL_FEASTS_DATA) {
    for (const ref of f.canonicalReferences) {
      map.set(`${ref.bookCode}:${ref.chapter}:${ref.verseStart}-${ref.verseEnd}`, ref);
    }
  }
  for (const r of COMPARATIVE_RELIGIONS_DATA) {
    for (const ref of r.canonicalReferences) {
      map.set(`${ref.bookCode}:${ref.chapter}:${ref.verseStart}-${ref.verseEnd}`, ref);
    }
  }
  return Array.from(map.values());
}

async function queryReadOnlyDbIntegrityAndRefs(
  pool: Pool,
  canonicalRefs: readonly CanonicalReferencePointer[],
): Promise<{
  integrity: Lote5DbIntegritySnapshot;
  crossChecks: CanonicalRefCrossCheck[];
}> {
  const roRes = await pool.query<{
    ro: string;
    tx_ro: string;
    db_pretty: string;
    dead_large: string;
    redundant_idx_pretty: string;
  }>(`
    select
      current_setting('default_transaction_read_only') as ro,
      current_setting('transaction_read_only') as tx_ro,
      pg_size_pretty(pg_database_size(current_database())) as db_pretty,
      coalesce((
        select sum(n_dead_tup)::text
        from pg_stat_user_tables
        where schemaname = 'public'
          and relname in (
            'staging_cross_references',
            'staging_word_tokens',
            'staging_scripture_verses',
            'staging_lexicon_entries',
            'staging_place_verse_links',
            'staging_biblical_places',
            'staging_morphology_codes'
          )
      ), '0') as dead_large,
      pg_size_pretty(coalesce((
        select sum(pg_relation_size(c.oid))::bigint
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relkind = 'i'
          and c.relname in (
            'staging_cross_references_batch_id_idx',
            'staging_word_tokens_batch_id_idx',
            'staging_scripture_verses_batch_id_idx',
            'staging_lexicon_entries_batch_id_idx',
            'staging_place_verse_links_batch_id_idx',
            'staging_biblical_places_batch_id_idx',
            'staging_morphology_codes_batch_id_idx',
            'staging_quarantine_records_batch_id_idx'
          )
      ), 0)) as redundant_idx_pretty
  `);
  const diagRow = roRes.rows[0];
  const isReadOnly = diagRow?.ro === 'on' || diagRow?.tx_ro === 'on';

  const countsRes = await pool.query<{
    lote1: string;
    lote2: string;
    lote3_xrefs: string;
    lote3_places: string;
    lote4_tokens: string;
    pub_verses: string;
    pub_xrefs: string;
    pub_places: string;
    pub_tokens: string;
  }>(
    `select
      (select count(*)::text from public.staging_scripture_verses v
         join public.ingestion_batches b on b.id = v.batch_id
        where b.batch_code = $1) as lote1,
      (select count(*)::text from public.staging_scripture_verses v
         join public.ingestion_batches b on b.id = v.batch_id
        where b.batch_code = $2) as lote2,
      (select count(*)::text from public.staging_cross_references x
         join public.ingestion_batches b on b.id = x.batch_id
        where b.batch_code = $3) as lote3_xrefs,
      (select count(*)::text from public.staging_biblical_places p
         join public.ingestion_batches b on b.id = p.batch_id
        where b.batch_code = $4) as lote3_places,
      (select count(*)::text from public.staging_word_tokens t
         join public.ingestion_batches b on b.id = t.batch_id
        where b.batch_code = $5) as lote4_tokens,
      (select count(*)::text from public.published_scripture_verses) as pub_verses,
      (select count(*)::text from public.published_cross_references) as pub_xrefs,
      (select count(*)::text from public.published_biblical_places) as pub_places,
      (select count(*)::text from public.published_word_tokens) as pub_tokens`,
    [
      ALMEIDA_1911_METADATA.batchCode,
      BLIVRE_METADATA.batchCode,
      OPENBIBLE_METADATA.crossReferences.batchCode,
      OPENBIBLE_METADATA.geocoding.batchCode,
      STEPBIBLE_METADATA.batchCode,
    ],
  );

  // Check optional Lote 5 tables (may not exist yet if migration 006 hasn't been applied due to R/O)
  let lote5Feasts = 0;
  let lote5Religions = 0;
  let lote5Quarantine = 0;
  let pubLote5 = 0;

  const tablesExistRes = await pool.query<{ exists: boolean }>(
    `select exists(
      select 1 from information_schema.tables
      where table_schema = 'public' and table_name = 'staging_biblical_feasts'
    ) as exists`,
  );

  if (tablesExistRes.rows[0]?.exists) {
    const l5Res = await pool.query<{
      feasts: string;
      religions: string;
      quarantine: string;
      pub_feasts: string;
      pub_religions: string;
    }>(
      `select
        (select count(*)::text from public.staging_biblical_feasts) as feasts,
        (select count(*)::text from public.staging_comparative_religions) as religions,
        (select count(*)::text from public.staging_quarantine_records
          where dataset_kind in ('biblical_feast', 'comparative_religion', 'rejected_source')) as quarantine,
        (select count(*)::text from public.published_biblical_feasts) as pub_feasts,
        (select count(*)::text from public.published_comparative_religions) as pub_religions`,
    );
    lote5Feasts = Number(l5Res.rows[0]?.feasts ?? 0);
    lote5Religions = Number(l5Res.rows[0]?.religions ?? 0);
    lote5Quarantine = Number(l5Res.rows[0]?.quarantine ?? 0);
    pubLote5 = Number(l5Res.rows[0]?.pub_feasts ?? 0) + Number(l5Res.rows[0]?.pub_religions ?? 0);
  }

  const row = countsRes.rows[0];
  const publishedTotal =
    Number(row?.pub_verses ?? 0) +
    Number(row?.pub_xrefs ?? 0) +
    Number(row?.pub_places ?? 0) +
    Number(row?.pub_tokens ?? 0) +
    pubLote5;

  const crossChecks: CanonicalRefCrossCheck[] = [];
  for (const ref of canonicalRefs) {
    const checkRes = await pool.query<{ batch_code: string; cnt: string }>(
      `select b.batch_code, count(*)::text as cnt
         from public.staging_scripture_verses v
         join public.ingestion_batches b on b.id = v.batch_id
        where b.batch_code in ($1, $2)
          and v.book_code = $3
          and v.chapter = $4
          and v.verse between $5 and $6
        group by b.batch_code`,
      [
        ALMEIDA_1911_METADATA.batchCode,
        BLIVRE_METADATA.batchCode,
        ref.bookCode,
        ref.chapter,
        ref.verseStart,
        ref.verseEnd,
      ],
    );
    const expectedCount = ref.verseEnd - ref.verseStart + 1;
    const almeidaCnt = Number(
      checkRes.rows.find((r) => r.batch_code === ALMEIDA_1911_METADATA.batchCode)?.cnt ?? 0,
    );
    const blivreCnt = Number(
      checkRes.rows.find((r) => r.batch_code === BLIVRE_METADATA.batchCode)?.cnt ?? 0,
    );
    crossChecks.push({
      displayRef: ref.displayRef,
      bookCode: ref.bookCode,
      chapter: ref.chapter,
      verseStart: ref.verseStart,
      verseEnd: ref.verseEnd,
      foundInAlmeida1911: almeidaCnt >= expectedCount,
      foundInBlivre: blivreCnt >= expectedCount,
      verificationSource: 'supabase_readonly',
    });
  }

  return {
    integrity: {
      supabaseReachable: true,
      supabaseReadOnly: isReadOnly,
      dbTotalSizePretty: diagRow?.db_pretty ?? null,
      deadTuplesLargeTables: diagRow ? Number(diagRow.dead_large) : null,
      redundantIndexesPretty: diagRow?.redundant_idx_pretty ?? null,
      lote1AlmeidaStaging: Number(row?.lote1 ?? 0),
      lote2BlivreStaging: Number(row?.lote2 ?? 0),
      lote3XrefsStaging: Number(row?.lote3_xrefs ?? 0),
      lote3PlacesStaging: Number(row?.lote3_places ?? 0),
      lote4TokensStaging: Number(row?.lote4_tokens ?? 0),
      lote5FeastsStaging: lote5Feasts,
      lote5ReligionsStaging: lote5Religions,
      lote5QuarantineStaging: lote5Quarantine,
      publishedTotalAllTables: publishedTotal,
    },
    crossChecks,
  };
}

function fallbackLocalCanonicalCrossCheck(
  repoRoot: string,
  canonicalRefs: readonly CanonicalReferencePointer[],
): CanonicalRefCrossCheck[] {
  const pgPath = resolve(repoRoot, 'tmp/gutenberg-62383/pg62383.txt');
  const verseSet = new Set<string>();
  if (existsSync(pgPath)) {
    const parsed = parseAlmeida1911Text(readFileSync(pgPath, 'utf-8'));
    for (const v of parsed.verses) {
      verseSet.add(`${v.bookCode}:${v.chapter}:${v.verse}`);
    }
  }
  return canonicalRefs.map((ref) => {
    let allFound = verseSet.size > 0;
    for (let v = ref.verseStart; v <= ref.verseEnd; v++) {
      if (!verseSet.has(`${ref.bookCode}:${ref.chapter}:${v}`)) {
        allFound = false;
        break;
      }
    }
    return {
      displayRef: ref.displayRef,
      bookCode: ref.bookCode,
      chapter: ref.chapter,
      verseStart: ref.verseStart,
      verseEnd: ref.verseEnd,
      foundInAlmeida1911: allFound,
      foundInBlivre: false,
      verificationSource: verseSet.size > 0 ? 'local_almeida1911_file' : 'not_checked',
    };
  });
}

async function upsertContentSource(
  client: PoolClient,
  params: {
    sourceCode: string;
    displayName: string;
    contentKind: 'biblical_feast' | 'comparative_religion';
    licenseCode: string;
    attributionText: string;
    sourceUrl: string;
  },
): Promise<number> {
  const res = await client.query<{ id: string }>(
    `insert into public.content_sources
       (source_code, display_name, content_kind, license_code, attribution_required, attribution_text, source_url, production_eligible)
     values ($1, $2, $3, $4, true, $5, $6, false)
     on conflict (source_code) do update
       set display_name = excluded.display_name,
           content_kind = excluded.content_kind,
           license_code = excluded.license_code,
           attribution_text = excluded.attribution_text,
           source_url = excluded.source_url,
           updated_at = now()
     returning id::text as id`,
    [
      params.sourceCode,
      params.displayName,
      params.contentKind,
      params.licenseCode,
      params.attributionText,
      params.sourceUrl,
    ],
  );
  return Number(res.rows[0]!.id);
}

async function upsertIngestionBatch(
  client: PoolClient,
  params: {
    batchCode: string;
    sourceId: number;
    baseVersion: string;
    recordCount: number;
    sourceUrl: string;
    checksumSha256: string;
    reviewReport: Record<string, unknown>;
  },
): Promise<number> {
  const res = await client.query<{ id: string }>(
    `insert into public.ingestion_batches
       (batch_code, base_version, source_id, status, record_count, review_report, created_by, source_url, source_checksum_sha256, collected_at, embedding_status)
     values ($1, $2, $3, 'in_review', $4, $5::jsonb, 'ingestion-script-prompt-6', $6, $7, now(), 'embeddings_pendentes')
     on conflict (batch_code) do update
       set base_version = excluded.base_version,
           status = 'in_review',
           record_count = excluded.record_count,
           review_report = excluded.review_report,
           source_url = excluded.source_url,
           source_checksum_sha256 = excluded.source_checksum_sha256,
           collected_at = now(),
           updated_at = now()
     returning id::text as id`,
    [
      params.batchCode,
      params.baseVersion,
      params.sourceId,
      params.recordCount,
      JSON.stringify(params.reviewReport),
      params.sourceUrl,
      params.checksumSha256,
    ],
  );
  return Number(res.rows[0]!.id);
}

async function commitLote5ToSupabaseStaging(
  pool: Pool,
  sourceMap: Map<string, VerifiedSourceFileSpec>,
  fileAuditSummary: { manifestSha256: string; filesCount: number },
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('begin');

    const feastsSourceId = await upsertContentSource(client, {
      sourceCode: LOTE_5_METADATA.feastsSourceCode,
      displayName: 'Festas Bíblicas e Chanukah — Curadoria em Domínio Público (Almeida 1911, 1–2 Macabeus, Josefo, EB 1911)',
      contentKind: 'biblical_feast',
      licenseCode: 'PUBLIC_DOMAIN',
      attributionText:
        'Domínio Público — Almeida 1911 (Gutenberg #62383), 1–2 Macabeus deuterocanônicos (Gutenberg #124), Flávio Josefo (Gutenberg #2848) e Encyclopædia Britannica 1911.',
      sourceUrl: 'https://www.gutenberg.org/ebooks/62383',
    });

    const religionsSourceId = await upsertContentSource(client, {
      sourceCode: LOTE_5_METADATA.religionsSourceCode,
      displayName: 'Religiões Comparadas — Curadoria Factual (EB 1911, Alcorão Rodwell, Kardec 1857, SciELO Oro 1995 CC BY 4.0)',
      contentKind: 'comparative_religion',
      licenseCode: 'CC_BY_4_0',
      attributionText:
        'Domínio Público (EB 1911, Alcorão Rodwell #3434, Kardec 1857) + CC BY 4.0: ORO, Ari Pedro. Horizontes Antropológicos, ano 1, n. 3, 1995 (DOI: 10.1590/S0104-71831995000300006).',
      sourceUrl: 'https://doi.org/10.1590/S0104-71831995000300006',
    });

    const feastsBatchId = await upsertIngestionBatch(client, {
      batchCode: LOTE_5_METADATA.feastsBatchCode,
      sourceId: feastsSourceId,
      baseVersion: LOTE_5_METADATA.baseVersion,
      recordCount: BIBLICAL_FEASTS_DATA.length,
      sourceUrl: 'https://www.gutenberg.org/ebooks/62383',
      checksumSha256: fileAuditSummary.manifestSha256,
      reviewReport: {
        scope: '8 festas bíblicas (Levítico 23 + Chanukah com 1–2 Macabeus deuterocanônicos)',
        feastsCount: BIBLICAL_FEASTS_DATA.length,
        sourcesCount: fileAuditSummary.filesCount,
        unsourcedClaims: 0,
      },
    });

    const religionsBatchId = await upsertIngestionBatch(client, {
      batchCode: LOTE_5_METADATA.religionsBatchCode,
      sourceId: religionsSourceId,
      baseVersion: LOTE_5_METADATA.baseVersion,
      recordCount: COMPARATIVE_RELIGIONS_DATA.length,
      sourceUrl: 'https://doi.org/10.1590/S0104-71831995000300006',
      checksumSha256: fileAuditSummary.manifestSha256,
      reviewReport: {
        scope: '6 tradições / 18 temas de religiões comparadas em tom respeitoso e factual',
        religionsCount: 6,
        topicsCount: COMPARATIVE_RELIGIONS_DATA.length,
        quarantinedSourcesCount: REJECTED_SOURCES_QUARANTINE.length,
        unsourcedClaims: 0,
      },
    });

    for (const f of BIBLICAL_FEASTS_DATA) {
      const primarySrc = sourceMap.get(f.primarySourceId)!;
      await client.query(
        `insert into public.staging_biblical_feasts (
           batch_id, source_id, base_version, feast_slug, name_pt, name_hebrew,
           transliteration, calendar_season, duration_days, meaning_summary,
           observance_summary, canonical_references, deuterocanonical_references,
           historical_references, sourced_claims, source_name, license_code,
           attribution_text, review_status, metadata
         ) values (
           $1, $2, $3, $4, $5, $6,
           $7, $8, $9, $10,
           $11, $12::jsonb, $13::jsonb,
           $14::jsonb, $15::jsonb, $16, $17,
           $18, 'aguardando_revisao', $19::jsonb
         )
         on conflict (batch_id, feast_slug) do update set
           name_pt = excluded.name_pt,
           name_hebrew = excluded.name_hebrew,
           transliteration = excluded.transliteration,
           calendar_season = excluded.calendar_season,
           duration_days = excluded.duration_days,
           meaning_summary = excluded.meaning_summary,
           observance_summary = excluded.observance_summary,
           canonical_references = excluded.canonical_references,
           deuterocanonical_references = excluded.deuterocanonical_references,
           historical_references = excluded.historical_references,
           sourced_claims = excluded.sourced_claims,
           source_name = excluded.source_name,
           license_code = excluded.license_code,
           attribution_text = excluded.attribution_text,
           review_status = 'aguardando_revisao',
           metadata = excluded.metadata`,
        [
          feastsBatchId,
          feastsSourceId,
          LOTE_5_METADATA.baseVersion,
          f.feastSlug,
          f.namePt,
          f.nameHebrew,
          f.transliteration,
          f.calendarSeason,
          f.durationDays,
          f.meaningSummary,
          f.observanceSummary,
          JSON.stringify(f.canonicalReferences),
          JSON.stringify(f.deuterocanonicalReferences),
          JSON.stringify(f.historicalReferences),
          JSON.stringify(f.sourcedClaims),
          primarySrc.title,
          primarySrc.licenseCode,
          primarySrc.attributionText,
          JSON.stringify({ documentedGaps: f.documentedGaps }),
        ],
      );
    }

    for (const r of COMPARATIVE_RELIGIONS_DATA) {
      const primarySrc = sourceMap.get(r.primarySourceId)!;
      await client.query(
        `insert into public.staging_comparative_religions (
           batch_id, source_id, base_version, tradition_slug, topic_slug,
           tradition_name_pt, topic_title_pt, factual_summary,
           is_doctrinal_divergence, divergence_note, canonical_references,
           sourced_claims, source_name, license_code, attribution_text,
           review_status, metadata
         ) values (
           $1, $2, $3, $4, $5,
           $6, $7, $8,
           $9, $10, $11::jsonb,
           $12::jsonb, $13, $14, $15,
           'aguardando_revisao', $16::jsonb
         )
         on conflict (batch_id, tradition_slug, topic_slug) do update set
           tradition_name_pt = excluded.tradition_name_pt,
           topic_title_pt = excluded.topic_title_pt,
           factual_summary = excluded.factual_summary,
           is_doctrinal_divergence = excluded.is_doctrinal_divergence,
           divergence_note = excluded.divergence_note,
           canonical_references = excluded.canonical_references,
           sourced_claims = excluded.sourced_claims,
           source_name = excluded.source_name,
           license_code = excluded.license_code,
           attribution_text = excluded.attribution_text,
           review_status = 'aguardando_revisao',
           metadata = excluded.metadata`,
        [
          religionsBatchId,
          religionsSourceId,
          LOTE_5_METADATA.baseVersion,
          r.traditionSlug,
          r.topicSlug,
          r.traditionNamePt,
          r.topicTitlePt,
          r.factualSummary,
          r.isDoctrinalDivergence,
          r.divergenceNote,
          JSON.stringify(r.canonicalReferences),
          JSON.stringify(r.sourcedClaims),
          primarySrc.title,
          primarySrc.licenseCode,
          primarySrc.attributionText,
          JSON.stringify({ documentedGaps: r.documentedGaps }),
        ],
      );
    }

    for (const q of REJECTED_SOURCES_QUARANTINE) {
      await client.query(
        `insert into public.staging_quarantine_records (
           batch_id, source_id, dataset_kind, record_key, reason_code, description, raw_payload, review_status
         ) values ($1, $2, 'rejected_source', $3, $4, $5, $6::jsonb, 'aguardando_revisao')
         on conflict (batch_id, dataset_kind, record_key, reason_code) do update set
           description = excluded.description,
           raw_payload = excluded.raw_payload,
           review_status = 'aguardando_revisao'`,
        [
          religionsBatchId,
          religionsSourceId,
          q.recordKey,
          q.reasonCode,
          q.description,
          JSON.stringify(q),
        ],
      );
    }

    await client.query('commit');
  } catch (err) {
    await client.query('rollback');
    throw err;
  } finally {
    client.release();
  }
}

async function run(): Promise<void> {
  loadLocalEnvFileIfPresent();
  const repoRoot = resolveRepoRoot();
  const args = new Set(process.argv.slice(2));
  const localOnly = args.has('--local-only');
  const skipDbCheck = args.has('--no-db');

  // 1. Validação integral do dataset, licenças, checksums e 0 afirmações sem fonte
  const validation = validateLote5Dataset(repoRoot);
  if (!validation.valid) {
    console.error('Validação do Lote 5 falhou com anomalias:', JSON.stringify(validation.anomalies, null, 2));
    process.exitCode = 1;
    return;
  }

  const sourceMap = new Map<string, VerifiedSourceFileSpec>(
    VERIFIED_LOTE5_SOURCES.map((s) => [s.sourceId, s]),
  );

  // 2. Carrega textos decodificados das fontes originais para conferência literal de amostras
  const decodedSources = new Map<string, string>();
  for (const spec of VERIFIED_LOTE5_SOURCES) {
    decodedSources.set(spec.sourceId, loadDecodedSourceText(repoRoot, spec).toLowerCase());
  }

  const canonicalRefs = collectUniqueCanonicalRefs();
  let executionMode: Lote5ExecutionMode = localOnly
    ? 'local-validation-only'
    : 'supabase-staging-committed';

  let dbIntegrity: Lote5DbIntegritySnapshot = {
    supabaseReachable: false,
    supabaseReadOnly: false,
    dbTotalSizePretty: null,
    deadTuplesLargeTables: null,
    redundantIndexesPretty: null,
    lote1AlmeidaStaging: null,
    lote2BlivreStaging: null,
    lote3XrefsStaging: null,
    lote3PlacesStaging: null,
    lote4TokensStaging: null,
    lote5FeastsStaging: 0,
    lote5ReligionsStaging: 0,
    lote5QuarantineStaging: 0,
    publishedTotalAllTables: null,
  };
  let canonicalCrossChecks: CanonicalRefCrossCheck[] = [];

  const dbFeastSlugs = new Set<string>();
  const dbReligionKeys = new Set<string>();

  if (!skipDbCheck && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('SEU_')) {
    const pool = createDatabasePool();
    try {
      if (!localOnly) {
        const manifestSha256 = createHash('sha256')
          .update(validation.fileAudits.map((f) => `${f.sourceId}:${f.sha256}`).join('\n'))
          .digest('hex');
        await commitLote5ToSupabaseStaging(pool, sourceMap, {
          manifestSha256,
          filesCount: validation.fileAudits.length,
        });
        const fRes = await pool.query<{ feast_slug: string }>(
          "select feast_slug from public.staging_biblical_feasts where review_status = 'aguardando_revisao'",
        );
        for (const row of fRes.rows) dbFeastSlugs.add(row.feast_slug);
        const rRes = await pool.query<{ key: string }>(
          "select tradition_slug || ':' || topic_slug as key from public.staging_comparative_religions where review_status = 'aguardando_revisao'",
        );
        for (const row of rRes.rows) dbReligionKeys.add(row.key);
      }

      const queried = await queryReadOnlyDbIntegrityAndRefs(pool, canonicalRefs);
      dbIntegrity = queried.integrity;
      canonicalCrossChecks = queried.crossChecks;
    } catch (err) {
      if (!localOnly) {
        console.error('Erro ao gravar Lote 5 no Supabase:', sanitizeDbError(err));
        process.exitCode = 1;
        return;
      }
      console.warn(
        'Consulta read-only opcional ao Supabase indisponível neste ambiente; usando conferência local de referências:',
        sanitizeDbError(err),
      );
      canonicalCrossChecks = fallbackLocalCanonicalCrossCheck(repoRoot, canonicalRefs);
    } finally {
      await pool.end();
    }
  } else {
    canonicalCrossChecks = fallbackLocalCanonicalCrossCheck(repoRoot, canonicalRefs);
  }

  // 3. Conferência literal das 26 amostras (>= 20 exigidas)
  const sampleVerifications: Lote5SampleVerification[] = SAMPLE_ANCHOR_SPECS.map((spec) => {
    const src = sourceMap.get(spec.sourceId)!;
    const text = decodedSources.get(spec.sourceId) ?? '';
    const sourceFileMatch = text.includes(spec.anchorText.toLowerCase());

    let dbRecordMatch: boolean | null = null;
    if (executionMode === 'supabase-staging-committed') {
      dbRecordMatch =
        spec.dbTable === 'feast'
          ? dbFeastSlugs.has(spec.dbLookupKey)
          : dbReligionKeys.has(spec.dbLookupKey);
    }

    return {
      itemKey: spec.itemKey,
      category: spec.category,
      itemLabel: spec.itemLabel,
      sourceId: spec.sourceId,
      sourceCitation: spec.sourceCitation,
      licenseCode: src.licenseCode,
      sourceAnchorChecked: spec.anchorText,
      sourceFileMatch,
      dbRecordMatch,
      notes: spec.notes,
    };
  });

  const failedSamples = sampleVerifications.filter(
    (s) => !s.sourceFileMatch || s.dbRecordMatch === false,
  );
  if (failedSamples.length > 0) {
    console.error('Falha na conferência literal de amostras:', JSON.stringify(failedSamples, null, 2));
    process.exitCode = 1;
    return;
  }

  // 4. Gera relatórios Markdown e PDF
  const reportData: Lote5ReviewReportData = {
    executionMode,
    baseVersion: LOTE_5_METADATA.baseVersion,
    feastsBatchCode: LOTE_5_METADATA.feastsBatchCode,
    religionsBatchCode: LOTE_5_METADATA.religionsBatchCode,
    collectedAtIso: new Date().toISOString(),
    fileAudits: validation.fileAudits,
    totals: validation.totals,
    anomalies: validation.anomalies,
    quarantinedSources: REJECTED_SOURCES_QUARANTINE,
    feasts: BIBLICAL_FEASTS_DATA,
    religions: COMPARATIVE_RELIGIONS_DATA,
    canonicalCrossChecks,
    sampleVerifications,
    dbIntegrity,
  };

  const mdPath = resolve(repoRoot, 'reports/revisao-festas-chanukah-religioes-staging.md');
  const pdfPath = resolve(repoRoot, 'reports/revisao-festas-chanukah-religioes-staging.pdf');
  await writeFeastsReligionsReviewReports(reportData, mdPath, pdfPath);

  console.log(
    JSON.stringify(
      {
        executionMode,
        valid: validation.valid,
        totals: validation.totals,
        canonicalRefsChecked: canonicalCrossChecks.length,
        canonicalRefsMatchedAlmeida1911: canonicalCrossChecks.filter((r) => r.foundInAlmeida1911).length,
        canonicalRefsMatchedBlivre: canonicalCrossChecks.filter((r) => r.foundInBlivre).length,
        samplesVerified: `${sampleVerifications.length}/${sampleVerifications.length}`,
        dbIntegrity,
        reports: {
          markdown: 'reports/revisao-festas-chanukah-religioes-staging.md',
          pdf: 'reports/revisao-festas-chanukah-religioes-staging.pdf',
        },
      },
      null,
      2,
    ),
  );
}

run().catch((err) => {
  console.error('Erro inesperado no loader do Lote 5:', sanitizeDbError(err));
  process.exitCode = 1;
});
