export const STEPBIBLE_METADATA = {
  baseVersion: '1.0.0-stepbible-lote-4',
  reviewStatus: 'aguardando_revisao' as const,
  licenseCode: 'CC_BY_4_0' as const,
  licenseDisplay:
    'Creative Commons Attribution 4.0 International (CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/)',
  repoUrl: 'https://github.com/STEPBible/STEPBible-Data',
  commitSha: '5de0a47f35f0fc13dfe1430d104e5db8a4285f9c',
  sourceCode: 'stepbible_data',
  batchCode: 'lote-4-stepbible-data-esdras',
  displayName: 'STEPBible-Data — Camada de Estudo do Esdras (TAHOT, TAGNT, TBESH, TBESG, TEHMC, TEGMC)',
  sourceName: 'STEPBible.org (github.com/STEPBible/STEPBible-Data)',
  attributionText:
    'Dados linguísticos, morfológicos e léxicos de STEP Bible (www.STEPBible.org), originalmente criados pela Tyndale House Cambridge e disponibilizados em github.com/STEPBible/STEPBible-Data sob licença Creative Commons Attribution 4.0 International (CC BY 4.0).',
} as const;

export interface StepBibleFileSpec {
  readonly localFileName: string;
  readonly repoPath: string;
  readonly rawUrl: string;
  readonly datasetGroup: 'TAHOT' | 'TAGNT' | 'TBESH' | 'TBESG' | 'TEHMC' | 'TEGMC';
}

const RAW_BASE = `https://raw.githubusercontent.com/STEPBible/STEPBible-Data/${STEPBIBLE_METADATA.commitSha}`;

export const STEPBIBLE_VERIFIED_FILES: readonly StepBibleFileSpec[] = [
  {
    localFileName: 'TAHOT_Gen-Deu.txt',
    repoPath: 'Translators Amalgamated OT+NT/TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Translators%20Amalgamated%20OT%2BNT/TAHOT%20Gen-Deu%20-%20Translators%20Amalgamated%20Hebrew%20OT%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TAHOT',
  },
  {
    localFileName: 'TAHOT_Jos-Est.txt',
    repoPath: 'Translators Amalgamated OT+NT/TAHOT Jos-Est - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Translators%20Amalgamated%20OT%2BNT/TAHOT%20Jos-Est%20-%20Translators%20Amalgamated%20Hebrew%20OT%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TAHOT',
  },
  {
    localFileName: 'TAHOT_Job-Sng.txt',
    repoPath: 'Translators Amalgamated OT+NT/TAHOT Job-Sng - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Translators%20Amalgamated%20OT%2BNT/TAHOT%20Job-Sng%20-%20Translators%20Amalgamated%20Hebrew%20OT%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TAHOT',
  },
  {
    localFileName: 'TAHOT_Isa-Mal.txt',
    repoPath: 'Translators Amalgamated OT+NT/TAHOT Isa-Mal - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Translators%20Amalgamated%20OT%2BNT/TAHOT%20Isa-Mal%20-%20Translators%20Amalgamated%20Hebrew%20OT%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TAHOT',
  },
  {
    localFileName: 'TAGNT_Mat-Jhn.txt',
    repoPath: 'Translators Amalgamated OT+NT/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
    rawUrl: `${RAW_BASE}/Translators%20Amalgamated%20OT%2BNT/TAGNT%20Mat-Jhn%20-%20Translators%20Amalgamated%20Greek%20NT%20-%20STEPBible.org%20CC-BY.txt`,
    datasetGroup: 'TAGNT',
  },
  {
    localFileName: 'TAGNT_Act-Rev.txt',
    repoPath: 'Translators Amalgamated OT+NT/TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
    rawUrl: `${RAW_BASE}/Translators%20Amalgamated%20OT%2BNT/TAGNT%20Act-Rev%20-%20Translators%20Amalgamated%20Greek%20NT%20-%20STEPBible.org%20CC-BY.txt`,
    datasetGroup: 'TAGNT',
  },
  {
    localFileName: 'TBESH.txt',
    repoPath: 'Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Lexicons/TBESH%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Hebrew%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TBESH',
  },
  {
    localFileName: 'TBESG.txt',
    repoPath: 'Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Lexicons/TBESG%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Greek%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TBESG',
  },
  {
    localFileName: 'TEHMC.txt',
    repoPath: 'Morphology codes/TEHMC - Translators Expansion of Hebrew Morphology Codes - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Morphology%20codes/TEHMC%20-%20Translators%20Expansion%20of%20Hebrew%20Morphology%20Codes%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TEHMC',
  },
  {
    localFileName: 'TEGMC.txt',
    repoPath: 'Morphology codes/TEGMC - Translators Expansion of Greek Morphhology Codes - STEPBible.org CC BY.txt',
    rawUrl: `${RAW_BASE}/Morphology%20codes/TEGMC%20-%20Translators%20Expansion%20of%20Greek%20Morphhology%20Codes%20-%20STEPBible.org%20CC%20BY.txt`,
    datasetGroup: 'TEGMC',
  },
] as const;

export const STEPBIBLE_EXCLUDED_DATASETS = [
  {
    recordKey: 'Tagged-Bibles/TTESV',
    reasonCode: 'forbidden_license_cc_by_nc',
    description:
      'Conjunto "TTESV - Tyndale Translation tags for ESV" licenciado sob CC BY-NC (não comercial). Proibido pelas regras do Palavra Viva; NÃO baixado nem carregado.',
    repoPath:
      'Tagged-Bibles/TTESV - Tyndale Translation tags for ESV - TyndaleHouse.com STEPBible.org CC BY-NC.txt',
  },
  {
    recordKey: 'Tagged-Bibles/Arabic Bibles',
    reasonCode: 'incompatible_license_or_out_of_scope_cc_by_sa',
    description:
      'Conjunto "Arabic Bibles (AraSVD / TTAraSVD)" licenciado sob CC BY-SA (share-alike) e fora do escopo hebraico/aramaico/grego do Esdras; NÃO baixado nem carregado.',
    repoPath: 'Tagged-Bibles/Arabic Bibles/',
  },
] as const;

/**
 * Mapeamento oficial STEPBible (TAHOT/TAGNT 3 letras) -> código canônico dos 66 livros do Palavra Viva.
 */
export const STEPBIBLE_BOOK_TO_CANONICAL: Readonly<Record<string, string>> = {
  Gen: 'GEN',
  Exo: 'EXO',
  Lev: 'LEV',
  Num: 'NUM',
  Deu: 'DEU',
  Jos: 'JOS',
  Jdg: 'JUI',
  Rut: 'RUT',
  '1Sa': '1SA',
  '2Sa': '2SA',
  '1Ki': '1RE',
  '2Ki': '2RE',
  '1Ch': '1CR',
  '2Ch': '2CR',
  Ezr: 'ESD',
  Neh: 'NEH',
  Est: 'EST',
  Job: 'JOB',
  Psa: 'PSA',
  Pro: 'PRO',
  Ecc: 'ECC',
  Sng: 'CAN',
  Isa: 'ISA',
  Jer: 'JER',
  Lam: 'LAM',
  Ezk: 'EZE',
  Dan: 'DAN',
  Hos: 'OSE',
  Jol: 'JOE',
  Amo: 'AMO',
  Oba: 'OBA',
  Jon: 'JON',
  Mic: 'MIQ',
  Nam: 'NAH',
  Hab: 'HAB',
  Zep: 'SOF',
  Hag: 'AGG',
  Zec: 'ZAC',
  Mal: 'MAL',
  Mat: 'MAT',
  Mrk: 'MAR',
  Luk: 'LUC',
  Jhn: 'JOA',
  Act: 'ACT',
  Rom: 'ROM',
  '1Co': '1CO',
  '2Co': '2CO',
  Gal: 'GAL',
  Eph: 'EPH',
  Php: 'PHI',
  Col: 'COL',
  '1Th': '1TH',
  '2Th': '2TH',
  '1Ti': '1TI',
  '2Ti': '2TI',
  Tit: 'TIT',
  Phm: 'PHM',
  Heb: 'HEB',
  Jas: 'THI',
  '1Pe': '1PE',
  '2Pe': '2PE',
  '1Jn': '1JO',
  '2Jn': '2JO',
  '3Jn': '3JO',
  Jud: 'JUD',
  Rev: 'APO',
};

export const CANONICAL_BOOK_ORDER: Readonly<Record<string, { readonly order: number; readonly name: string; readonly testament: 'old_testament' | 'new_testament' }>> = {
  GEN: { order: 1, name: 'Gênesis', testament: 'old_testament' },
  EXO: { order: 2, name: 'Êxodo', testament: 'old_testament' },
  LEV: { order: 3, name: 'Levítico', testament: 'old_testament' },
  NUM: { order: 4, name: 'Números', testament: 'old_testament' },
  DEU: { order: 5, name: 'Deuteronômio', testament: 'old_testament' },
  JOS: { order: 6, name: 'Josué', testament: 'old_testament' },
  JUI: { order: 7, name: 'Juízes', testament: 'old_testament' },
  RUT: { order: 8, name: 'Rute', testament: 'old_testament' },
  '1SA': { order: 9, name: '1 Samuel', testament: 'old_testament' },
  '2SA': { order: 10, name: '2 Samuel', testament: 'old_testament' },
  '1RE': { order: 11, name: '1 Reis', testament: 'old_testament' },
  '2RE': { order: 12, name: '2 Reis', testament: 'old_testament' },
  '1CR': { order: 13, name: '1 Crônicas', testament: 'old_testament' },
  '2CR': { order: 14, name: '2 Crônicas', testament: 'old_testament' },
  ESD: { order: 15, name: 'Esdras', testament: 'old_testament' },
  NEH: { order: 16, name: 'Neemias', testament: 'old_testament' },
  EST: { order: 17, name: 'Ester', testament: 'old_testament' },
  JOB: { order: 18, name: 'Jó', testament: 'old_testament' },
  PSA: { order: 19, name: 'Salmos', testament: 'old_testament' },
  PRO: { order: 20, name: 'Provérbios', testament: 'old_testament' },
  ECC: { order: 21, name: 'Eclesiastes', testament: 'old_testament' },
  CAN: { order: 22, name: 'Cantares', testament: 'old_testament' },
  ISA: { order: 23, name: 'Isaías', testament: 'old_testament' },
  JER: { order: 24, name: 'Jeremias', testament: 'old_testament' },
  LAM: { order: 25, name: 'Lamentações', testament: 'old_testament' },
  EZE: { order: 26, name: 'Ezequiel', testament: 'old_testament' },
  DAN: { order: 27, name: 'Daniel', testament: 'old_testament' },
  OSE: { order: 28, name: 'Oséias', testament: 'old_testament' },
  JOE: { order: 29, name: 'Joel', testament: 'old_testament' },
  AMO: { order: 30, name: 'Amós', testament: 'old_testament' },
  OBA: { order: 31, name: 'Obadias', testament: 'old_testament' },
  JON: { order: 32, name: 'Jonas', testament: 'old_testament' },
  MIQ: { order: 33, name: 'Miquéias', testament: 'old_testament' },
  NAH: { order: 34, name: 'Naum', testament: 'old_testament' },
  HAB: { order: 35, name: 'Habacuque', testament: 'old_testament' },
  SOF: { order: 36, name: 'Sofonias', testament: 'old_testament' },
  AGG: { order: 37, name: 'Ageu', testament: 'old_testament' },
  ZAC: { order: 38, name: 'Zacarias', testament: 'old_testament' },
  MAL: { order: 39, name: 'Malaquias', testament: 'old_testament' },
  MAT: { order: 40, name: 'Mateus', testament: 'new_testament' },
  MAR: { order: 41, name: 'Marcos', testament: 'new_testament' },
  LUC: { order: 42, name: 'Lucas', testament: 'new_testament' },
  JOA: { order: 43, name: 'João', testament: 'new_testament' },
  ACT: { order: 44, name: 'Atos', testament: 'new_testament' },
  ROM: { order: 45, name: 'Romanos', testament: 'new_testament' },
  '1CO': { order: 46, name: '1 Coríntios', testament: 'new_testament' },
  '2CO': { order: 47, name: '2 Coríntios', testament: 'new_testament' },
  GAL: { order: 48, name: 'Gálatas', testament: 'new_testament' },
  EPH: { order: 49, name: 'Efésios', testament: 'new_testament' },
  PHI: { order: 50, name: 'Filipenses', testament: 'new_testament' },
  COL: { order: 51, name: 'Colossenses', testament: 'new_testament' },
  '1TH': { order: 52, name: '1 Tessalonicenses', testament: 'new_testament' },
  '2TH': { order: 53, name: '2 Tessalonicenses', testament: 'new_testament' },
  '1TI': { order: 54, name: '1 Timóteo', testament: 'new_testament' },
  '2TI': { order: 55, name: '2 Timóteo', testament: 'new_testament' },
  TIT: { order: 56, name: 'Tito', testament: 'new_testament' },
  PHM: { order: 57, name: 'Filemom', testament: 'new_testament' },
  HEB: { order: 58, name: 'Hebreus', testament: 'new_testament' },
  THI: { order: 59, name: 'Tiago', testament: 'new_testament' },
  '1PE': { order: 60, name: '1 Pedro', testament: 'new_testament' },
  '2PE': { order: 61, name: '2 Pedro', testament: 'new_testament' },
  '1JO': { order: 62, name: '1 João', testament: 'new_testament' },
  '2JO': { order: 63, name: '2 João', testament: 'new_testament' },
  '3JO': { order: 64, name: '3 João', testament: 'new_testament' },
  JUD: { order: 65, name: 'Judas', testament: 'new_testament' },
  APO: { order: 66, name: 'Apocalipse', testament: 'new_testament' },
};

export interface StepBibleWordToken {
  readonly sourceRefRaw: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly languageCode: 'hebrew' | 'aramaic' | 'greek';
  readonly bookCode: string;
  readonly chapter: number;
  readonly verse: number;
  readonly tokenPosition: number;
  readonly tokenType: string;
  readonly surfaceForm: string;
  readonly transliteration: string | null;
  readonly lemma: string | null;
  readonly gloss: string | null;
  readonly strongNumber: string | null;
  readonly strongRaw: string | null;
  readonly morphologyCode: string | null;
  readonly metadata: Record<string, unknown>;
}

export interface StepBibleLexiconEntry {
  readonly entryKey: string;
  readonly languageCode: 'hebrew' | 'aramaic' | 'greek';
  readonly extendedStrong: string;
  readonly disambiguatedStrong: string;
  readonly unifiedStrong: string | null;
  readonly lemma: string;
  readonly transliteration: string | null;
  readonly morphologyCode: string | null;
  readonly gloss: string | null;
  readonly definition: string | null;
  readonly metadata: Record<string, unknown>;
}

export interface StepBibleMorphologyEntry {
  readonly languageCode: 'hebrew' | 'aramaic' | 'greek';
  readonly morphCode: string;
  readonly expansion: string;
  readonly summary: string | null;
  readonly explanation: string | null;
  readonly example: string | null;
  readonly metadata: Record<string, unknown>;
}

export interface StepBibleQuarantineItem {
  readonly datasetKind:
    | 'word_token'
    | 'lexicon_entry'
    | 'morphology_code'
    | 'excluded_dataset';
  readonly recordKey: string;
  readonly reasonCode: string;
  readonly description: string;
  readonly rawPayload: Record<string, unknown>;
}

export interface StepBibleTokenParseResult {
  readonly tokens: readonly StepBibleWordToken[];
  readonly quarantine: readonly StepBibleQuarantineItem[];
  readonly stats: {
    readonly encodingIssues: number;
    readonly duplicates: number;
    readonly unmappedRefs: number;
    readonly tokensWithoutLemma: number;
    readonly tokensWithoutStrong: number;
    readonly tokensWithoutMorph: number;
    readonly ketivWithoutQere: number;
  };
}

const REF_REGEX =
  /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)(?:[({[]([^)}\]]+)[)}\]])?#(\d+)=([^\s]+)$/;

export function verifyStepBibleCcByFileHeader(
  rawText: string,
  fileName: string,
): { readonly confirmed: boolean; readonly licenseHeaderLine: string; readonly reason: string } {
  const headLines = rawText.split(/\r?\n/).slice(0, 80);
  const headBlock = headLines.join('\n');
  const hasNc = /BY-NC|NonCommercial/i.test(headBlock);
  const hasSa = /BY-SA|ShareAlike/i.test(headBlock);
  const ccByLine = headLines.find((l) => /CC[- ]BY/i.test(l) || /Creative Commons Attribution/i.test(l));

  if (hasNc) {
    return {
      confirmed: false,
      licenseHeaderLine: ccByLine?.trim() ?? '',
      reason: `Arquivo '${fileName}' declara licença não comercial (CC BY-NC), proibida pelas regras do projeto.`,
    };
  }
  if (hasSa) {
    return {
      confirmed: false,
      licenseHeaderLine: ccByLine?.trim() ?? '',
      reason: `Arquivo '${fileName}' declara licença CC BY-SA (fora da política CC BY pura).`,
    };
  }
  if (!ccByLine) {
    return {
      confirmed: false,
      licenseHeaderLine: '',
      reason: `Arquivo '${fileName}' não declara licença CC BY no cabeçalho.`,
    };
  }

  return {
    confirmed: true,
    licenseHeaderLine: ccByLine.trim(),
    reason: `Licença CC BY confirmada no cabeçalho de '${fileName}'.`,
  };
}

function countUnicodeIssues(rawText: string): number {
  let issues = 0;
  for (let i = 0; i < rawText.length; i++) {
    const code = rawText.charCodeAt(i);
    if (code === 0xfffd || (code < 32 && code !== 10 && code !== 13 && code !== 9)) {
      issues++;
    }
  }
  return issues;
}

function extractTahotPrimaryStrong(
  dStrongsCol: string,
  rootStrongCol: string,
): string | null {
  const braced = dStrongsCol.match(/\{([HG]\d{4}[A-Za-z]?)\}/);
  if (braced?.[1]) return braced[1];

  const rootClean = rootStrongCol.trim().split(/[,\s_]/)[0] ?? '';
  if (/^[HG]\d{4}[A-Za-z]?$/.test(rootClean)) return rootClean;

  const anyStrong = dStrongsCol.match(/([HG]\d{4}[A-Za-z]?)/);
  return anyStrong?.[1] ?? null;
}

function extractTahotLemma(expandedTagsCol: string): string | null {
  // Prioriza o termo raiz entre chaves {H1254A=בָּרָא=to create}
  const bracedMatch = expandedTagsCol.match(/\{[HG]\d{4}[A-Za-z]?=([^={}]+?)=/);
  if (bracedMatch?.[1] && bracedMatch[1].trim().length > 0) {
    return bracedMatch[1].trim();
  }
  // Fallback para primeiro termo no formato Hxxxx=LEMMA=gloss
  const simpleMatch = expandedTagsCol.match(/[HG]\d{4}[A-Za-z]?=([^=/\\]+?)=/);
  if (simpleMatch?.[1] && simpleMatch[1].trim().length > 0) {
    return simpleMatch[1].trim();
  }
  return null;
}

export function parseTahotText(
  rawText: string,
  fileName: string,
  seenGlobalRefs: Set<string> = new Set(),
): StepBibleTokenParseResult {
  const encodingIssues = countUnicodeIssues(rawText);
  const lines = rawText.split(/\r?\n/);

  const tokens: StepBibleWordToken[] = [];
  const quarantine: StepBibleQuarantineItem[] = [];

  let started = false;
  let duplicates = 0;
  let unmappedRefs = 0;
  let tokensWithoutLemma = 0;
  let tokensWithoutStrong = 0;
  let tokensWithoutMorph = 0;
  let ketivWithoutQere = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (line.trim().length === 0 || line.startsWith('#')) continue;
    if (line.startsWith('Eng (Heb) Ref')) {
      started = true;
      continue;
    }
    if (!started) continue;

    const cols = line.split('\t');
    const refRaw = (cols[0] ?? '').trim();
    if (!refRaw) continue;

    const match = refRaw.match(REF_REGEX);
    if (!match || !match[1] || !match[2] || !match[3] || !match[5] || !match[6]) {
      unmappedRefs++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: `${fileName}:${i + 1}`,
        reasonCode: 'invalid_token_reference',
        description: `Referência fora do padrão TAHOT em ${fileName} linha ${i + 1}: '${refRaw}'.`,
        rawPayload: { fileName, lineNo: i + 1, refRaw },
      });
      continue;
    }

    const stepBook = match[1];
    const bookCode = STEPBIBLE_BOOK_TO_CANONICAL[stepBook];
    if (!bookCode) {
      unmappedRefs++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: refRaw,
        reasonCode: 'unmapped_book_or_deuterocanonical',
        description: `Livro '${stepBook}' em '${refRaw}' (${fileName}:${i + 1}) fora dos 66 livros canônicos.`,
        rawPayload: { fileName, lineNo: i + 1, refRaw, stepBook },
      });
      continue;
    }

    if (seenGlobalRefs.has(refRaw)) {
      duplicates++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: refRaw,
        reasonCode: 'duplicate_token_ref',
        description: `Referência de token duplicada '${refRaw}' em ${fileName}:${i + 1}.`,
        rawPayload: { fileName, lineNo: i + 1, refRaw },
      });
      continue;
    }
    seenGlobalRefs.add(refRaw);

    const chapter = Number.parseInt(match[2], 10);
    const verse = Number.parseInt(match[3], 10);
    const altVersification = match[4] ?? null;
    const tokenPosition = Number.parseInt(match[5], 10);
    const tokenType = match[6];

    const surfaceForm = (cols[1] ?? '').trim();
    const translitRaw = (cols[2] ?? '').trim();
    const glossRaw = (cols[3] ?? '').trim();
    const strongRawCol = (cols[4] ?? '').trim();
    const morphRawCol = (cols[5] ?? '').trim();
    const meaningVariants = (cols[6] ?? '').trim();
    const spellingVariants = (cols[7] ?? '').trim();
    const rootStrongCol = (cols[8] ?? '').trim();
    const altStrongsCol = (cols[9] ?? '').trim();
    const expandedTagsCol = (cols[11] ?? '').trim();

    const languageCode: 'hebrew' | 'aramaic' = morphRawCol.startsWith('A')
      ? 'aramaic'
      : 'hebrew';

    const strongNumber = extractTahotPrimaryStrong(strongRawCol, rootStrongCol);
    const lemma = extractTahotLemma(expandedTagsCol);

    if (!lemma) tokensWithoutLemma++;
    if (!strongNumber) tokensWithoutStrong++;
    if (!morphRawCol) tokensWithoutMorph++;

    if (surfaceForm.length === 0) {
      ketivWithoutQere++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: refRaw,
        reasonCode: 'ketiv_without_qere',
        description:
          `Ocorrência massorética '${refRaw}' (${fileName}:${i + 1}) sem forma Qere (Ketiv velo Qere). ` +
          `Variante preservada nos metadados sem invenção de texto: ${meaningVariants || spellingVariants || 'sem nota'}.`,
        rawPayload: {
          fileName,
          lineNo: i + 1,
          refRaw,
          tokenType,
          meaningVariants,
          spellingVariants,
          altStrongsCol,
        },
      });
    }

    tokens.push({
      sourceRefRaw: refRaw,
      testament: 'old_testament',
      languageCode,
      bookCode,
      chapter,
      verse,
      tokenPosition,
      tokenType,
      surfaceForm,
      transliteration: translitRaw.length > 0 ? translitRaw : null,
      lemma,
      gloss: glossRaw.length > 0 ? glossRaw : null,
      strongNumber,
      strongRaw: strongRawCol.length > 0 ? strongRawCol : null,
      morphologyCode: morphRawCol.length > 0 ? morphRawCol : null,
      metadata: {
        fileName,
        sourceLine: i + 1,
        ...(altVersification ? { altVersification } : {}),
        ...(meaningVariants ? { meaningVariants } : {}),
        ...(spellingVariants ? { spellingVariants } : {}),
        ...(altStrongsCol ? { altStrongs: altStrongsCol } : {}),
      },
    });
  }

  return {
    tokens,
    quarantine,
    stats: {
      encodingIssues,
      duplicates,
      unmappedRefs,
      tokensWithoutLemma,
      tokensWithoutStrong,
      tokensWithoutMorph,
      ketivWithoutQere,
    },
  };
}

export function parseTagntText(
  rawText: string,
  fileName: string,
  seenGlobalRefs: Set<string> = new Set(),
): StepBibleTokenParseResult {
  const encodingIssues = countUnicodeIssues(rawText);
  const lines = rawText.split(/\r?\n/);

  const tokens: StepBibleWordToken[] = [];
  const quarantine: StepBibleQuarantineItem[] = [];

  let started = false;
  let duplicates = 0;
  let unmappedRefs = 0;
  let tokensWithoutLemma = 0;
  let tokensWithoutStrong = 0;
  let tokensWithoutMorph = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (line.trim().length === 0 || line.startsWith('#')) continue;
    if (line.startsWith('Word & Type')) {
      started = true;
      continue;
    }
    if (!started) continue;

    const cols = line.split('\t');
    const refRaw = (cols[0] ?? '').trim();
    if (!refRaw) continue;

    const match = refRaw.match(REF_REGEX);
    if (!match || !match[1] || !match[2] || !match[3] || !match[5] || !match[6]) {
      unmappedRefs++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: `${fileName}:${i + 1}`,
        reasonCode: 'invalid_token_reference',
        description: `Referência fora do padrão TAGNT em ${fileName} linha ${i + 1}: '${refRaw}'.`,
        rawPayload: { fileName, lineNo: i + 1, refRaw },
      });
      continue;
    }

    const stepBook = match[1];
    const bookCode = STEPBIBLE_BOOK_TO_CANONICAL[stepBook];
    if (!bookCode) {
      unmappedRefs++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: refRaw,
        reasonCode: 'unmapped_book_or_deuterocanonical',
        description: `Livro '${stepBook}' em '${refRaw}' (${fileName}:${i + 1}) fora dos 66 livros canônicos.`,
        rawPayload: { fileName, lineNo: i + 1, refRaw, stepBook },
      });
      continue;
    }

    if (seenGlobalRefs.has(refRaw)) {
      duplicates++;
      quarantine.push({
        datasetKind: 'word_token',
        recordKey: refRaw,
        reasonCode: 'duplicate_token_ref',
        description: `Referência de token duplicada '${refRaw}' em ${fileName}:${i + 1}.`,
        rawPayload: { fileName, lineNo: i + 1, refRaw },
      });
      continue;
    }
    seenGlobalRefs.add(refRaw);

    const chapter = Number.parseInt(match[2], 10);
    const verse = Number.parseInt(match[3], 10);
    const altVersification = match[4] ?? null;
    const tokenPosition = Number.parseInt(match[5], 10);
    const tokenType = match[6];

    // Coluna 1: "Βίβλος (Biblos)" -> surfaceForm="Βίβλος", transliteration="Biblos"
    const greekCol = (cols[1] ?? '').trim();
    let surfaceForm = greekCol;
    let transliteration: string | null = null;
    const greekMatch = greekCol.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
    if (greekMatch && greekMatch[1] !== undefined && greekMatch[2] !== undefined) {
      surfaceForm = greekMatch[1].trim();
      transliteration = greekMatch[2].trim();
    }

    const glossRaw = (cols[2] ?? '').trim();
    const strongGrammarCol = (cols[3] ?? '').trim();
    const eqIdx = strongGrammarCol.indexOf('=');
    const strongRaw = eqIdx >= 0 ? strongGrammarCol.slice(0, eqIdx).trim() : strongGrammarCol;
    const morphologyCode = eqIdx >= 0 ? strongGrammarCol.slice(eqIdx + 1).trim() : '';

    const strongNumMatch = strongRaw.match(/(G\d{4}[A-Za-z]?)/);
    const strongNumber = strongNumMatch?.[1] ?? (strongRaw.length > 0 ? strongRaw : null);

    // Coluna 4: "βίβλος=book"
    const dictCol = (cols[4] ?? '').trim();
    const dictEqIdx = dictCol.indexOf('=');
    const lemma =
      dictEqIdx >= 0
        ? dictCol.slice(0, dictEqIdx).trim() || null
        : dictCol.length > 0
          ? dictCol
          : null;

    const editions = (cols[5] ?? '').trim();
    const meaningVariants = (cols[6] ?? '').trim();
    const spellingVariants = (cols[7] ?? '').trim();

    if (!lemma) tokensWithoutLemma++;
    if (!strongNumber) tokensWithoutStrong++;
    if (!morphologyCode) tokensWithoutMorph++;

    tokens.push({
      sourceRefRaw: refRaw,
      testament: 'new_testament',
      languageCode: 'greek',
      bookCode,
      chapter,
      verse,
      tokenPosition,
      tokenType,
      surfaceForm,
      transliteration,
      lemma,
      gloss: glossRaw.length > 0 ? glossRaw : null,
      strongNumber,
      strongRaw: strongRaw.length > 0 ? strongRaw : null,
      morphologyCode: morphologyCode.length > 0 ? morphologyCode : null,
      metadata: {
        fileName,
        sourceLine: i + 1,
        ...(altVersification ? { altVersification } : {}),
        ...(editions ? { editions } : {}),
        ...(meaningVariants ? { meaningVariants } : {}),
        ...(spellingVariants ? { spellingVariants } : {}),
      },
    });
  }

  return {
    tokens,
    quarantine,
    stats: {
      encodingIssues,
      duplicates,
      unmappedRefs,
      tokensWithoutLemma,
      tokensWithoutStrong,
      tokensWithoutMorph,
      ketivWithoutQere: 0,
    },
  };
}

export function parseTbesLexicon(
  rawText: string,
  defaultLanguage: 'hebrew' | 'greek',
  fileName: string,
): {
  readonly entries: readonly StepBibleLexiconEntry[];
  readonly encodingIssues: number;
} {
  const encodingIssues = countUnicodeIssues(rawText);
  const lines = rawText.split(/\r?\n/);
  const entries: StepBibleLexiconEntry[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (!/^[HG]\d{4}/.test(line)) continue;
    const cols = line.split('\t');
    const extendedStrong = (cols[0] ?? '').trim();
    const disambiguatedStrong = (cols[1] ?? '').trim();
    const unifiedStrong = (cols[2] ?? '').trim() || null;
    const lemma = (cols[3] ?? '').trim();
    const transliteration = (cols[4] ?? '').trim() || null;
    const morphologyCode = (cols[5] ?? '').trim() || null;
    const gloss = (cols[6] ?? '').trim() || null;
    const definition = (cols[7] ?? '').trim() || null;

    if (!extendedStrong) continue;

    const languageCode: 'hebrew' | 'aramaic' | 'greek' =
      defaultLanguage === 'greek'
        ? 'greek'
        : morphologyCode?.startsWith('A:')
          ? 'aramaic'
          : 'hebrew';

    entries.push({
      entryKey: `${fileName}:${i + 1}:${extendedStrong}`,
      languageCode,
      extendedStrong,
      disambiguatedStrong: disambiguatedStrong || extendedStrong,
      unifiedStrong,
      lemma: lemma || extendedStrong,
      transliteration,
      morphologyCode,
      gloss,
      definition,
      metadata: { fileName, sourceLine: i + 1 },
    });
  }

  return { entries, encodingIssues };
}

export function parseMorphologyExpansions(
  rawText: string,
  defaultLanguage: 'hebrew' | 'greek',
  fileName: string,
): {
  readonly entries: readonly StepBibleMorphologyEntry[];
  readonly encodingIssues: number;
} {
  const encodingIssues = countUnicodeIssues(rawText);
  const lines = rawText.split(/\r?\n/);
  const entries: StepBibleMorphologyEntry[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    if ((lines[i] ?? '').trim() !== '$') continue;
    const line1 = lines[i + 1] ?? '';
    if (!line1.includes('\t')) continue;

    const tabIdx = line1.indexOf('\t');
    const morphCode = line1.slice(0, tabIdx).trim();
    const expansion = line1.slice(tabIdx + 1).trim();
    if (!morphCode || !expansion) continue;

    const languageCode: 'hebrew' | 'aramaic' | 'greek' =
      defaultLanguage === 'greek'
        ? 'greek'
        : morphCode.startsWith('A')
          ? 'aramaic'
          : 'hebrew';

    const dedupeKey = `${languageCode}:${morphCode}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const summary = (lines[i + 2] ?? '').trim() || null;
    const explanation = (lines[i + 3] ?? '').trim() || null;
    const example = (lines[i + 4] ?? '').trim() || null;

    entries.push({
      languageCode,
      morphCode,
      expansion,
      summary,
      explanation,
      example,
      metadata: { fileName, sourceLine: i + 2 },
    });
  }

  return { entries, encodingIssues };
}
