export const BLIVRE_METADATA = {
  sourceCode: 'blivre_2018',
  batchCode: 'lote-2-blivre-2018-ebible-porbr2018',
  displayName: 'Bíblia Livre (BLIVRE 2018 — Textus Receptus / eBible porbr2018)',
  translationEdition:
    'Bíblia Livre (BLIVRE) — edição fevereiro de 2018 (Textus Receptus / porbr2018)',
  sourceName: 'eBible.org (porbr2018_vpl.zip) / Projeto Bíblia Livre (github.com/blivre/BibliaLivre)',
  sourceUrl: 'https://ebible.org/Scriptures/porbr2018_vpl.zip',
  sourceDetailsUrl: 'https://ebible.org/Scriptures/details.php?id=porbr2018',
  upstreamRepoUrl: 'https://github.com/blivre/BibliaLivre',
  licenseCode: 'CC_BY_3_0_BR' as const,
  licenseDisplay:
    'Creative Commons Atribuição 3.0 Brasil (CC BY 3.0 BR — http://creativecommons.org/licenses/by/3.0/br/)',
  attributionText:
    'Todas as Escrituras em português citadas são da Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio, e Marco Teles, http://sites.google.com/site/biblialivre/ - fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil (http://creativecommons.org/licenses/by/3.0/br/). Reprodução permitida desde que devidamente mencionados fonte e autores.',
  baseVersion: '1.0.0-blivre-2018-lote-2',
  reviewStatus: 'aguardando_revisao' as const,
} as const;

export interface BlivreBookSpec {
  readonly bookOrder: number;
  readonly sourceBookCode: string;
  readonly canonicalBookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
}

export const BLIVRE_BOOKS: readonly BlivreBookSpec[] = [
  { bookOrder: 1, sourceBookCode: 'GEN', canonicalBookCode: 'GEN', bookName: 'Gênesis', testament: 'old_testament' },
  { bookOrder: 2, sourceBookCode: 'EXO', canonicalBookCode: 'EXO', bookName: 'Êxodo', testament: 'old_testament' },
  { bookOrder: 3, sourceBookCode: 'LEV', canonicalBookCode: 'LEV', bookName: 'Levítico', testament: 'old_testament' },
  { bookOrder: 4, sourceBookCode: 'NUM', canonicalBookCode: 'NUM', bookName: 'Números', testament: 'old_testament' },
  { bookOrder: 5, sourceBookCode: 'DEU', canonicalBookCode: 'DEU', bookName: 'Deuteronômio', testament: 'old_testament' },
  { bookOrder: 6, sourceBookCode: 'JOS', canonicalBookCode: 'JOS', bookName: 'Josué', testament: 'old_testament' },
  { bookOrder: 7, sourceBookCode: 'JDG', canonicalBookCode: 'JUI', bookName: 'Juízes', testament: 'old_testament' },
  { bookOrder: 8, sourceBookCode: 'RUT', canonicalBookCode: 'RUT', bookName: 'Rute', testament: 'old_testament' },
  { bookOrder: 9, sourceBookCode: '1SA', canonicalBookCode: '1SA', bookName: '1 Samuel', testament: 'old_testament' },
  { bookOrder: 10, sourceBookCode: '2SA', canonicalBookCode: '2SA', bookName: '2 Samuel', testament: 'old_testament' },
  { bookOrder: 11, sourceBookCode: '1KI', canonicalBookCode: '1RE', bookName: '1 Reis', testament: 'old_testament' },
  { bookOrder: 12, sourceBookCode: '2KI', canonicalBookCode: '2RE', bookName: '2 Reis', testament: 'old_testament' },
  { bookOrder: 13, sourceBookCode: '1CH', canonicalBookCode: '1CR', bookName: '1 Crônicas', testament: 'old_testament' },
  { bookOrder: 14, sourceBookCode: '2CH', canonicalBookCode: '2CR', bookName: '2 Crônicas', testament: 'old_testament' },
  { bookOrder: 15, sourceBookCode: 'EZR', canonicalBookCode: 'ESD', bookName: 'Esdras', testament: 'old_testament' },
  { bookOrder: 16, sourceBookCode: 'NEH', canonicalBookCode: 'NEH', bookName: 'Neemias', testament: 'old_testament' },
  { bookOrder: 17, sourceBookCode: 'EST', canonicalBookCode: 'EST', bookName: 'Ester', testament: 'old_testament' },
  { bookOrder: 18, sourceBookCode: 'JOB', canonicalBookCode: 'JOB', bookName: 'Jó', testament: 'old_testament' },
  { bookOrder: 19, sourceBookCode: 'PSA', canonicalBookCode: 'PSA', bookName: 'Salmos', testament: 'old_testament' },
  { bookOrder: 20, sourceBookCode: 'PRO', canonicalBookCode: 'PRO', bookName: 'Provérbios', testament: 'old_testament' },
  { bookOrder: 21, sourceBookCode: 'ECC', canonicalBookCode: 'ECC', bookName: 'Eclesiastes', testament: 'old_testament' },
  { bookOrder: 22, sourceBookCode: 'SOL', canonicalBookCode: 'CAN', bookName: 'Cantares', testament: 'old_testament' },
  { bookOrder: 23, sourceBookCode: 'ISA', canonicalBookCode: 'ISA', bookName: 'Isaías', testament: 'old_testament' },
  { bookOrder: 24, sourceBookCode: 'JER', canonicalBookCode: 'JER', bookName: 'Jeremias', testament: 'old_testament' },
  { bookOrder: 25, sourceBookCode: 'LAM', canonicalBookCode: 'LAM', bookName: 'Lamentações', testament: 'old_testament' },
  { bookOrder: 26, sourceBookCode: 'EZE', canonicalBookCode: 'EZE', bookName: 'Ezequiel', testament: 'old_testament' },
  { bookOrder: 27, sourceBookCode: 'DAN', canonicalBookCode: 'DAN', bookName: 'Daniel', testament: 'old_testament' },
  { bookOrder: 28, sourceBookCode: 'HOS', canonicalBookCode: 'OSE', bookName: 'Oséias', testament: 'old_testament' },
  { bookOrder: 29, sourceBookCode: 'JOE', canonicalBookCode: 'JOE', bookName: 'Joel', testament: 'old_testament' },
  { bookOrder: 30, sourceBookCode: 'AMO', canonicalBookCode: 'AMO', bookName: 'Amós', testament: 'old_testament' },
  { bookOrder: 31, sourceBookCode: 'OBA', canonicalBookCode: 'OBA', bookName: 'Obadias', testament: 'old_testament' },
  { bookOrder: 32, sourceBookCode: 'JON', canonicalBookCode: 'JON', bookName: 'Jonas', testament: 'old_testament' },
  { bookOrder: 33, sourceBookCode: 'MIC', canonicalBookCode: 'MIQ', bookName: 'Miquéias', testament: 'old_testament' },
  { bookOrder: 34, sourceBookCode: 'NAH', canonicalBookCode: 'NAH', bookName: 'Naum', testament: 'old_testament' },
  { bookOrder: 35, sourceBookCode: 'HAB', canonicalBookCode: 'HAB', bookName: 'Habacuque', testament: 'old_testament' },
  { bookOrder: 36, sourceBookCode: 'ZEP', canonicalBookCode: 'SOF', bookName: 'Sofonias', testament: 'old_testament' },
  { bookOrder: 37, sourceBookCode: 'HAG', canonicalBookCode: 'AGG', bookName: 'Ageu', testament: 'old_testament' },
  { bookOrder: 38, sourceBookCode: 'ZEC', canonicalBookCode: 'ZAC', bookName: 'Zacarias', testament: 'old_testament' },
  { bookOrder: 39, sourceBookCode: 'MAL', canonicalBookCode: 'MAL', bookName: 'Malaquias', testament: 'old_testament' },
  { bookOrder: 40, sourceBookCode: 'MAT', canonicalBookCode: 'MAT', bookName: 'Mateus', testament: 'new_testament' },
  { bookOrder: 41, sourceBookCode: 'MAR', canonicalBookCode: 'MAR', bookName: 'Marcos', testament: 'new_testament' },
  { bookOrder: 42, sourceBookCode: 'LUK', canonicalBookCode: 'LUC', bookName: 'Lucas', testament: 'new_testament' },
  { bookOrder: 43, sourceBookCode: 'JOH', canonicalBookCode: 'JOA', bookName: 'João', testament: 'new_testament' },
  { bookOrder: 44, sourceBookCode: 'ACT', canonicalBookCode: 'ACT', bookName: 'Atos', testament: 'new_testament' },
  { bookOrder: 45, sourceBookCode: 'ROM', canonicalBookCode: 'ROM', bookName: 'Romanos', testament: 'new_testament' },
  { bookOrder: 46, sourceBookCode: '1CO', canonicalBookCode: '1CO', bookName: '1 Coríntios', testament: 'new_testament' },
  { bookOrder: 47, sourceBookCode: '2CO', canonicalBookCode: '2CO', bookName: '2 Coríntios', testament: 'new_testament' },
  { bookOrder: 48, sourceBookCode: 'GAL', canonicalBookCode: 'GAL', bookName: 'Gálatas', testament: 'new_testament' },
  { bookOrder: 49, sourceBookCode: 'EPH', canonicalBookCode: 'EPH', bookName: 'Efésios', testament: 'new_testament' },
  { bookOrder: 50, sourceBookCode: 'PHI', canonicalBookCode: 'PHI', bookName: 'Filipenses', testament: 'new_testament' },
  { bookOrder: 51, sourceBookCode: 'COL', canonicalBookCode: 'COL', bookName: 'Colossenses', testament: 'new_testament' },
  { bookOrder: 52, sourceBookCode: '1TH', canonicalBookCode: '1TH', bookName: '1 Tessalonicenses', testament: 'new_testament' },
  { bookOrder: 53, sourceBookCode: '2TH', canonicalBookCode: '2TH', bookName: '2 Tessalonicenses', testament: 'new_testament' },
  { bookOrder: 54, sourceBookCode: '1TI', canonicalBookCode: '1TI', bookName: '1 Timóteo', testament: 'new_testament' },
  { bookOrder: 55, sourceBookCode: '2TI', canonicalBookCode: '2TI', bookName: '2 Timóteo', testament: 'new_testament' },
  { bookOrder: 56, sourceBookCode: 'TIT', canonicalBookCode: 'TIT', bookName: 'Tito', testament: 'new_testament' },
  { bookOrder: 57, sourceBookCode: 'PHM', canonicalBookCode: 'PHM', bookName: 'Filemom', testament: 'new_testament' },
  { bookOrder: 58, sourceBookCode: 'HEB', canonicalBookCode: 'HEB', bookName: 'Hebreus', testament: 'new_testament' },
  { bookOrder: 59, sourceBookCode: 'JAM', canonicalBookCode: 'THI', bookName: 'Tiago', testament: 'new_testament' },
  { bookOrder: 60, sourceBookCode: '1PE', canonicalBookCode: '1PE', bookName: '1 Pedro', testament: 'new_testament' },
  { bookOrder: 61, sourceBookCode: '2PE', canonicalBookCode: '2PE', bookName: '2 Pedro', testament: 'new_testament' },
  { bookOrder: 62, sourceBookCode: '1JO', canonicalBookCode: '1JO', bookName: '1 João', testament: 'new_testament' },
  { bookOrder: 63, sourceBookCode: '2JO', canonicalBookCode: '2JO', bookName: '2 João', testament: 'new_testament' },
  { bookOrder: 64, sourceBookCode: '3JO', canonicalBookCode: '3JO', bookName: '3 João', testament: 'new_testament' },
  { bookOrder: 65, sourceBookCode: 'JUD', canonicalBookCode: 'JUD', bookName: 'Judas', testament: 'new_testament' },
  { bookOrder: 66, sourceBookCode: 'REV', canonicalBookCode: 'APO', bookName: 'Apocalipse', testament: 'new_testament' },
] as const;

const BLIVRE_BY_SOURCE_CODE = new Map<string, BlivreBookSpec>(
  BLIVRE_BOOKS.map((b) => [b.sourceBookCode, b]),
);

const BLIVRE_BY_CANONICAL_CODE = new Map<string, BlivreBookSpec>(
  BLIVRE_BOOKS.map((b) => [b.canonicalBookCode, b]),
);

export interface BlivreParsedVerse {
  readonly bookOrder: number;
  readonly bookCode: string;
  readonly sourceBookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly chapter: number;
  readonly verse: number;
  readonly verseText: string;
  readonly sourceLine: number;
}

export type BlivreAnomalyCategory =
  | 'duplicate_verse_number'
  | 'verse_gap'
  | 'chapter_gap'
  | 'empty_verse'
  | 'encoding_issue'
  | 'invalid_line'
  | 'unknown_book';

export interface BlivreParseAnomaly {
  readonly category: BlivreAnomalyCategory;
  readonly bookCode: string;
  readonly bookName: string;
  readonly chapter?: number;
  readonly verse?: number;
  readonly sourceLine?: number;
  readonly description: string;
  readonly rawExcerpt?: string;
}

export interface BlivreBookSummary {
  readonly bookOrder: number;
  readonly bookCode: string;
  readonly sourceBookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly parsedChapters: number;
  readonly parsedVerses: number;
}

export interface BlivreParseTotals {
  readonly books: number;
  readonly chapters: number;
  readonly verses: number;
  readonly rawSourceLines: number;
  readonly duplicates: number;
  readonly verseGaps: number;
  readonly chapterGaps: number;
  readonly emptyVerses: number;
  readonly encodingIssues: number;
  readonly invalidLines: number;
  readonly versesWithEditorialBrackets: number;
  readonly versesWithParentheses: number;
}

export interface BlivreParseResult {
  readonly verses: readonly BlivreParsedVerse[];
  readonly bookSummaries: readonly BlivreBookSummary[];
  readonly totals: BlivreParseTotals;
  readonly anomalies: readonly BlivreParseAnomaly[];
}

export interface BatchReferenceComparison {
  readonly lote1Count: number;
  readonly lote2Count: number;
  readonly commonCount: number;
  readonly onlyInLote1: readonly string[];
  readonly onlyInLote2: readonly string[];
}

const VPL_LINE_REGEX = /^([1-3]?[A-Z]{2,3})\s+(\d+):(\d+)\s?(.*)$/;

export function verifyBlivreCcByLicenseNotice(aboutHtmlOrText: string): {
  readonly confirmed: boolean;
  readonly reason: string;
} {
  const hasCcBy =
    /Creative Commons Atribui[cç][aã]o\s+(3\.0|4\.0)/i.test(aboutHtmlOrText) ||
    /creativecommons\.org\/licenses\/by\/(3\.0|4\.0)/i.test(aboutHtmlOrText);
  const hasNc = /BY-NC|N[aã]oComercial|NonCommercial/i.test(aboutHtmlOrText);

  if (!hasCcBy) {
    return {
      confirmed: false,
      reason: 'Licença Creative Commons Atribuição (CC BY) não encontrada nos metadados da fonte.',
    };
  }
  if (hasNc) {
    return {
      confirmed: false,
      reason: 'Fonte contém restrição não comercial (BY-NC), proibida pelas regras do projeto.',
    };
  }
  return {
    confirmed: true,
    reason: 'Licença Creative Commons Atribuição (CC BY 3.0 Brasil, sem restrição NC) confirmada na fonte oficial.',
  };
}

export function parseBlivreVplText(rawText: string): BlivreParseResult {
  const anomalies: BlivreParseAnomaly[] = [];
  let encodingIssues = 0;

  for (let i = 0; i < rawText.length; i++) {
    const code = rawText.charCodeAt(i);
    if (code === 0xfffd || (code < 32 && code !== 10 && code !== 13 && code !== 9)) {
      encodingIssues++;
      if (encodingIssues <= 20) {
        anomalies.push({
          category: 'encoding_issue',
          bookCode: 'FILE',
          bookName: 'Arquivo Original',
          description: `Caractere inválido ou de substituição (U+${code.toString(16).toUpperCase().padStart(4, '0')}) no offset ${i}.`,
        });
      }
    }
  }

  const lines = rawText.split(/\r?\n/);
  const verses: BlivreParsedVerse[] = [];
  const seenKeys = new Set<string>();
  const chaptersByBook = new Map<string, Set<number>>();
  const verseCountByBook = new Map<string, number>();

  let rawSourceLines = 0;
  let duplicates = 0;
  let verseGaps = 0;
  let chapterGaps = 0;
  let emptyVerses = 0;
  let invalidLines = 0;
  let versesWithEditorialBrackets = 0;
  let versesWithParentheses = 0;

  let prevBookCode = '';
  let prevChapter = 0;
  let prevVerse = 0;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i] ?? '';
    if (rawLine.trim().length === 0) continue;

    rawSourceLines++;
    const lineNo = i + 1;
    const match = rawLine.match(VPL_LINE_REGEX);
    if (!match || !match[1] || !match[2] || !match[3] || match[4] === undefined) {
      invalidLines++;
      anomalies.push({
        category: 'invalid_line',
        bookCode: 'FILE',
        bookName: 'Arquivo Original',
        sourceLine: lineNo,
        description: `Linha fora do padrão VPL (LIVRO CAP:VERSO texto) na linha ${lineNo}.`,
        rawExcerpt: rawLine.slice(0, 140),
      });
      continue;
    }

    const sourceBookCode = match[1];
    const chapter = Number.parseInt(match[2], 10);
    const verse = Number.parseInt(match[3], 10);
    const verseBody = match[4];

    const spec = BLIVRE_BY_SOURCE_CODE.get(sourceBookCode);
    if (!spec) {
      invalidLines++;
      anomalies.push({
        category: 'unknown_book',
        bookCode: sourceBookCode,
        bookName: sourceBookCode,
        chapter,
        verse,
        sourceLine: lineNo,
        description: `Código de livro desconhecido na fonte VPL: '${sourceBookCode}' (linha ${lineNo}).`,
      });
      continue;
    }

    // Detecta lacunas de capítulo ou versículo na sequência da própria fonte
    if (spec.canonicalBookCode === prevBookCode) {
      if (chapter === prevChapter && verse > prevVerse + 1) {
        for (let missing = prevVerse + 1; missing < verse; missing++) {
          verseGaps++;
          anomalies.push({
            category: 'verse_gap',
            bookCode: spec.canonicalBookCode,
            bookName: spec.bookName,
            chapter,
            verse: missing,
            sourceLine: lineNo,
            description: `Lacuna de versículo ${spec.bookName} ${chapter}:${missing} na fonte VPL (salto de ${prevVerse} para ${verse} na linha ${lineNo}; mantido fiel sem edição silenciosa).`,
          });
        }
      } else if (chapter > prevChapter + 1) {
        for (let missingCh = prevChapter + 1; missingCh < chapter; missingCh++) {
          chapterGaps++;
          anomalies.push({
            category: 'chapter_gap',
            bookCode: spec.canonicalBookCode,
            bookName: spec.bookName,
            chapter: missingCh,
            sourceLine: lineNo,
            description: `Lacuna de capítulo ${spec.bookName} ${missingCh} na fonte VPL (salto de capítulo ${prevChapter} para ${chapter}).`,
          });
        }
      } else if (chapter !== prevChapter && verse > 1) {
        for (let missing = 1; missing < verse; missing++) {
          verseGaps++;
          anomalies.push({
            category: 'verse_gap',
            bookCode: spec.canonicalBookCode,
            bookName: spec.bookName,
            chapter,
            verse: missing,
            sourceLine: lineNo,
            description: `Capítulo ${spec.bookName} ${chapter} iniciou no versículo ${verse} (ausente ${missing}).`,
          });
        }
      }
    } else if (chapter !== 1 || verse !== 1) {
      verseGaps++;
      anomalies.push({
        category: 'verse_gap',
        bookCode: spec.canonicalBookCode,
        bookName: spec.bookName,
        chapter,
        verse,
        sourceLine: lineNo,
        description: `Livro ${spec.bookName} iniciou em ${chapter}:${verse} em vez de 1:1.`,
      });
    }

    prevBookCode = spec.canonicalBookCode;
    prevChapter = chapter;
    prevVerse = verse;

    // Preserva exatamente o texto; se vazio na fonte, registra anomalia e não inventa texto
    if (verseBody.trim().length === 0) {
      emptyVerses++;
      anomalies.push({
        category: 'empty_verse',
        bookCode: spec.canonicalBookCode,
        bookName: spec.bookName,
        chapter,
        verse,
        sourceLine: lineNo,
        description: `Registro vazio na fonte oficial em ${spec.bookName} ${chapter}:${verse} (linha ${lineNo}). Não foi preenchido nem inventado texto; registro omitido do staging e destacado para revisão humana.`,
        rawExcerpt: rawLine,
      });
      continue;
    }

    const key = `${spec.canonicalBookCode}:${chapter}:${verse}`;
    if (seenKeys.has(key)) {
      duplicates++;
      anomalies.push({
        category: 'duplicate_verse_number',
        bookCode: spec.canonicalBookCode,
        bookName: spec.bookName,
        chapter,
        verse,
        sourceLine: lineNo,
        description: `Referência duplicada na fonte em ${spec.bookName} ${chapter}:${verse} (linha ${lineNo}). Primeiro registro preservado.`,
        rawExcerpt: rawLine.slice(0, 140),
      });
      continue;
    }

    seenKeys.add(key);

    if (!chaptersByBook.has(spec.canonicalBookCode)) {
      chaptersByBook.set(spec.canonicalBookCode, new Set());
    }
    chaptersByBook.get(spec.canonicalBookCode)!.add(chapter);
    verseCountByBook.set(
      spec.canonicalBookCode,
      (verseCountByBook.get(spec.canonicalBookCode) ?? 0) + 1,
    );

    if (/\[[^\]]+\]/.test(verseBody)) {
      versesWithEditorialBrackets++;
    }
    if (/\([^)]+\)/.test(verseBody)) {
      versesWithParentheses++;
    }

    verses.push({
      bookOrder: spec.bookOrder,
      bookCode: spec.canonicalBookCode,
      sourceBookCode: spec.sourceBookCode,
      bookName: spec.bookName,
      testament: spec.testament,
      chapter,
      verse,
      verseText: verseBody,
      sourceLine: lineNo,
    });
  }

  const bookSummaries: BlivreBookSummary[] = [];
  let totalChapters = 0;

  for (const spec of BLIVRE_BOOKS) {
    const chSet = chaptersByBook.get(spec.canonicalBookCode);
    const vCount = verseCountByBook.get(spec.canonicalBookCode) ?? 0;
    if (!chSet || vCount === 0) continue;
    totalChapters += chSet.size;
    bookSummaries.push({
      bookOrder: spec.bookOrder,
      bookCode: spec.canonicalBookCode,
      sourceBookCode: spec.sourceBookCode,
      bookName: spec.bookName,
      testament: spec.testament,
      parsedChapters: chSet.size,
      parsedVerses: vCount,
    });
  }

  return {
    verses,
    bookSummaries,
    totals: {
      books: bookSummaries.length,
      chapters: totalChapters,
      verses: verses.length,
      rawSourceLines,
      duplicates,
      verseGaps,
      chapterGaps,
      emptyVerses,
      encodingIssues,
      invalidLines,
      versesWithEditorialBrackets,
      versesWithParentheses,
    },
    anomalies,
  };
}

function formatCanonicalKey(key: string): string {
  const [bookCode, ch, v] = key.split(':');
  const spec = bookCode ? BLIVRE_BY_CANONICAL_CODE.get(bookCode) : undefined;
  return spec ? `${spec.bookName} (${bookCode}) ${ch}:${v}` : key;
}

function sortCanonicalKeys(keys: readonly string[]): string[] {
  return [...keys].sort((a, b) => {
    const [bA = '', cA = '0', vA = '0'] = a.split(':');
    const [bB = '', cB = '0', vB = '0'] = b.split(':');
    const ordA = BLIVRE_BY_CANONICAL_CODE.get(bA)?.bookOrder ?? 999;
    const ordB = BLIVRE_BY_CANONICAL_CODE.get(bB)?.bookOrder ?? 999;
    if (ordA !== ordB) return ordA - ordB;
    const chDiff = Number(cA) - Number(cB);
    if (chDiff !== 0) return chDiff;
    return Number(vA) - Number(vB);
  });
}

export function compareBatchReferences(
  lote1Keys: Iterable<string>,
  lote2Keys: Iterable<string>,
): BatchReferenceComparison {
  const set1 = new Set(lote1Keys);
  const set2 = new Set(lote2Keys);

  const only1: string[] = [];
  const only2: string[] = [];
  let commonCount = 0;

  for (const k of set1) {
    if (set2.has(k)) commonCount++;
    else only1.push(k);
  }
  for (const k of set2) {
    if (!set1.has(k)) only2.push(k);
  }

  return {
    lote1Count: set1.size,
    lote2Count: set2.size,
    commonCount,
    onlyInLote1: sortCanonicalKeys(only1).map(formatCanonicalKey),
    onlyInLote2: sortCanonicalKeys(only2).map(formatCanonicalKey),
  };
}
