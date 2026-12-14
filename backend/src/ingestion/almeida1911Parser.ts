export const ALMEIDA_1911_METADATA = {
  sourceCode: 'almeida_1911_gutenberg_62383',
  batchCode: 'lote-1-almeida-1911-gutenberg-62383',
  displayName: 'Almeida Antiga de 1911 (Project Gutenberg nº 62383)',
  translationEdition: 'Almeida Antiga 1911 — Edição Revista e Corrigida (Lisboa, 1911 / Gutenberg #62383)',
  sourceName: 'Project Gutenberg eBook #62383',
  sourceUrl: 'https://www.gutenberg.org/cache/epub/62383/pg62383.txt',
  licenseCode: 'PUBLIC_DOMAIN' as const,
  attributionText:
    'Domínio Público — A Biblia Sagrada, traduzida em portuguez por João Ferreira d’Almeida (Lisboa, 1911), Project Gutenberg eBook #62383.',
  baseVersion: '1.0.0-almeida-1911-lote-1',
  reviewStatus: 'aguardando_revisao' as const,
} as const;

export interface BookSpec {
  readonly bookOrder: number;
  readonly bookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly tocChapterCount: number;
  readonly headerLine: string;
}

export const ALMEIDA_1911_BOOKS: readonly BookSpec[] = [
  { bookOrder: 1, bookCode: 'GEN', bookName: 'Genesis', testament: 'old_testament', tocChapterCount: 50, headerLine: 'O PRIMEIRO LIVRO DE MOYSÉS CHAMADO GENESIS.' },
  { bookOrder: 2, bookCode: 'EXO', bookName: 'Exodo', testament: 'old_testament', tocChapterCount: 40, headerLine: 'O SEGUNDO LIVRO DE MOYSÉS CHAMADO EXODO.' },
  { bookOrder: 3, bookCode: 'LEV', bookName: 'Levitico', testament: 'old_testament', tocChapterCount: 27, headerLine: 'O TERCEIRO LIVRO DE MOYSÉS CHAMADO LEVITICO.' },
  { bookOrder: 4, bookCode: 'NUM', bookName: 'Numeros', testament: 'old_testament', tocChapterCount: 36, headerLine: 'O QUARTO LIVRO DE MOYSÉS CHAMADO NUMEROS.' },
  { bookOrder: 5, bookCode: 'DEU', bookName: 'Deuteronomio', testament: 'old_testament', tocChapterCount: 34, headerLine: 'O QUINTO LIVRO DE MOYSÉS CHAMADO DEUTERONOMIO.' },
  { bookOrder: 6, bookCode: 'JOS', bookName: 'Josué', testament: 'old_testament', tocChapterCount: 24, headerLine: 'O LIVRO DE JOSUÉ.' },
  { bookOrder: 7, bookCode: 'JUI', bookName: 'Juizes', testament: 'old_testament', tocChapterCount: 21, headerLine: 'O LIVRO DOS JUIZES.' },
  { bookOrder: 8, bookCode: 'RUT', bookName: 'Ruth', testament: 'old_testament', tocChapterCount: 4, headerLine: 'O LIVRO DE RUTH.' },
  { bookOrder: 9, bookCode: '1SA', bookName: 'I Samuel', testament: 'old_testament', tocChapterCount: 31, headerLine: 'O PRIMEIRO LIVRO DE SAMUEL.' },
  { bookOrder: 10, bookCode: '2SA', bookName: 'II Samuel', testament: 'old_testament', tocChapterCount: 24, headerLine: 'O SEGUNDO LIVRO DE SAMUEL.' },
  { bookOrder: 11, bookCode: '1RE', bookName: 'I Reis', testament: 'old_testament', tocChapterCount: 22, headerLine: 'O PRIMEIRO LIVRO DOS REIS.' },
  { bookOrder: 12, bookCode: '2RE', bookName: 'II Reis', testament: 'old_testament', tocChapterCount: 25, headerLine: 'O SEGUNDO LIVRO DOS REIS.' },
  { bookOrder: 13, bookCode: '1CR', bookName: 'I Chronicas', testament: 'old_testament', tocChapterCount: 29, headerLine: 'O PRIMEIRO LIVRO DAS CHRONICAS.' },
  { bookOrder: 14, bookCode: '2CR', bookName: 'II Chronicas', testament: 'old_testament', tocChapterCount: 36, headerLine: 'O SEGUNDO LIVRO DAS CHRONICAS.' },
  { bookOrder: 15, bookCode: 'ESD', bookName: 'Esdras', testament: 'old_testament', tocChapterCount: 10, headerLine: 'O LIVRO DE ESDRAS.' },
  { bookOrder: 16, bookCode: 'NEH', bookName: 'Nehemias', testament: 'old_testament', tocChapterCount: 13, headerLine: 'O LIVRO DE NEHEMIAS.' },
  { bookOrder: 17, bookCode: 'EST', bookName: 'Esther', testament: 'old_testament', tocChapterCount: 10, headerLine: 'O LIVRO DE ESTHER.' },
  { bookOrder: 18, bookCode: 'JOB', bookName: 'Job', testament: 'old_testament', tocChapterCount: 42, headerLine: '[MT] O LIVRO DE JOB.' },
  { bookOrder: 19, bookCode: 'PSA', bookName: 'Psalmos', testament: 'old_testament', tocChapterCount: 150, headerLine: 'O LIVRO DOS PSALMOS.' },
  { bookOrder: 20, bookCode: 'PRO', bookName: 'Proverbios', testament: 'old_testament', tocChapterCount: 31, headerLine: 'PROVERBIOS DE SALOMÃO.' },
  { bookOrder: 21, bookCode: 'ECC', bookName: 'Ecclesiastes', testament: 'old_testament', tocChapterCount: 12, headerLine: 'LIVRO DO ECCLESIASTES, OU PRÉGADOR.' },
  { bookOrder: 22, bookCode: 'CAN', bookName: 'Cantico dos Canticos', testament: 'old_testament', tocChapterCount: 8, headerLine: 'CANTARES DE SALOMÃO.' },
  { bookOrder: 23, bookCode: 'ISA', bookName: 'Isaias', testament: 'old_testament', tocChapterCount: 66, headerLine: 'ISAIAS.' },
  { bookOrder: 24, bookCode: 'JER', bookName: 'Jeremias', testament: 'old_testament', tocChapterCount: 52, headerLine: 'JEREMIAS.' },
  { bookOrder: 25, bookCode: 'LAM', bookName: 'Lamentações de Jeremias', testament: 'old_testament', tocChapterCount: 5, headerLine: 'LAMENTAÇÕES DE JEREMIAS.' },
  { bookOrder: 26, bookCode: 'EZE', bookName: 'Ezequiel', testament: 'old_testament', tocChapterCount: 48, headerLine: 'EZEQUIEL.' },
  { bookOrder: 27, bookCode: 'DAN', bookName: 'Daniel', testament: 'old_testament', tocChapterCount: 12, headerLine: 'DANIEL.' },
  { bookOrder: 28, bookCode: 'OSE', bookName: 'Oseas', testament: 'old_testament', tocChapterCount: 14, headerLine: 'OSEAS.' },
  { bookOrder: 29, bookCode: 'JOE', bookName: 'Joel', testament: 'old_testament', tocChapterCount: 3, headerLine: 'JOEL.' },
  { bookOrder: 30, bookCode: 'AMO', bookName: 'Amós', testament: 'old_testament', tocChapterCount: 9, headerLine: 'AMÓS.' },
  { bookOrder: 31, bookCode: 'OBA', bookName: 'Obadias', testament: 'old_testament', tocChapterCount: 1, headerLine: 'OBADIAS.' },
  { bookOrder: 32, bookCode: 'JON', bookName: 'Jonas', testament: 'old_testament', tocChapterCount: 4, headerLine: 'JONAS.' },
  { bookOrder: 33, bookCode: 'MIQ', bookName: 'Miqueas', testament: 'old_testament', tocChapterCount: 7, headerLine: 'MIQUEAS.' },
  { bookOrder: 34, bookCode: 'NAH', bookName: 'Nahum', testament: 'old_testament', tocChapterCount: 3, headerLine: 'NAHUM.' },
  { bookOrder: 35, bookCode: 'HAB', bookName: 'Habacuc', testament: 'old_testament', tocChapterCount: 3, headerLine: 'HABACUC.' },
  { bookOrder: 36, bookCode: 'SOF', bookName: 'Sofonias', testament: 'old_testament', tocChapterCount: 3, headerLine: 'SOFONIAS.' },
  { bookOrder: 37, bookCode: 'AGG', bookName: 'Aggeo', testament: 'old_testament', tocChapterCount: 2, headerLine: 'AGGEO.' },
  { bookOrder: 38, bookCode: 'ZAC', bookName: 'Zacharias', testament: 'old_testament', tocChapterCount: 14, headerLine: 'ZACHARIAS.' },
  { bookOrder: 39, bookCode: 'MAL', bookName: 'Malachias', testament: 'old_testament', tocChapterCount: 4, headerLine: 'MALACHIAS.' },
  { bookOrder: 40, bookCode: 'MAT', bookName: 'Mattheus', testament: 'new_testament', tocChapterCount: 28, headerLine: 'O SANCTO EVANGELHO SEGUNDO S. MATTHEUS.' },
  { bookOrder: 41, bookCode: 'MAR', bookName: 'Marcos', testament: 'new_testament', tocChapterCount: 16, headerLine: 'O SANCTO EVANGELHO SEGUNDO S. MARCOS.' },
  { bookOrder: 42, bookCode: 'LUC', bookName: 'Lucas', testament: 'new_testament', tocChapterCount: 24, headerLine: 'O SANCTO EVANGELHO SEGUNDO S. LUCAS.' },
  { bookOrder: 43, bookCode: 'JOA', bookName: 'João', testament: 'new_testament', tocChapterCount: 21, headerLine: 'O SANCTO EVANGELHO SEGUNDO S. JOÃO.' },
  { bookOrder: 44, bookCode: 'ACT', bookName: 'Actos dos Apostolos', testament: 'new_testament', tocChapterCount: 28, headerLine: 'ACTOS DOS APOSTOLOS.' },
  { bookOrder: 45, bookCode: 'ROM', bookName: 'Romanos', testament: 'new_testament', tocChapterCount: 16, headerLine: 'EPISTOLA DE S. PAULO AOS ROMANOS.' },
  { bookOrder: 46, bookCode: '1CO', bookName: 'I Corinthios', testament: 'new_testament', tocChapterCount: 16, headerLine: 'PRIMEIRA EPISTOLA DE S. PAULO APOSTOLO AOS CORINTHIOS.' },
  { bookOrder: 47, bookCode: '2CO', bookName: 'II Corinthios', testament: 'new_testament', tocChapterCount: 13, headerLine: 'SEGUNDA EPISTOLA DE S. PAULO APOSTOLO AOS CORINTHIOS.' },
  { bookOrder: 48, bookCode: 'GAL', bookName: 'Galatas', testament: 'new_testament', tocChapterCount: 6, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO AOS GALATAS.' },
  { bookOrder: 49, bookCode: 'EPH', bookName: 'Ephesios', testament: 'new_testament', tocChapterCount: 6, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO AOS EPHESIOS.' },
  { bookOrder: 50, bookCode: 'PHI', bookName: 'Philippenses', testament: 'new_testament', tocChapterCount: 4, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO AOS PHILIPPENSES.' },
  { bookOrder: 51, bookCode: 'COL', bookName: 'Colossenses', testament: 'new_testament', tocChapterCount: 4, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO AOS COLOSSENSES.' },
  { bookOrder: 52, bookCode: '1TH', bookName: 'I Thessalonicenses', testament: 'new_testament', tocChapterCount: 5, headerLine: 'PRIMEIRA EPISTOLA DE S. PAULO APOSTOLO AOS THESSALONICENSES.' },
  { bookOrder: 53, bookCode: '2TH', bookName: 'II Thessalonicenses', testament: 'new_testament', tocChapterCount: 3, headerLine: 'SEGUNDA EPISTOLA DE S. PAULO APOSTOLO AOS THESSALONICENSES.' },
  { bookOrder: 54, bookCode: '1TI', bookName: 'I Timotheo', testament: 'new_testament', tocChapterCount: 6, headerLine: 'PRIMEIRA EPISTOLA DE S. PAULO APOSTOLO A TIMOTHEO.' },
  { bookOrder: 55, bookCode: '2TI', bookName: 'II Timotheo', testament: 'new_testament', tocChapterCount: 4, headerLine: 'SEGUNDA EPISTOLA DE S. PAULO APOSTOLO A TIMOTHEO.' },
  { bookOrder: 56, bookCode: 'TIT', bookName: 'Tito', testament: 'new_testament', tocChapterCount: 3, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO A TITO.' },
  { bookOrder: 57, bookCode: 'PHM', bookName: 'Philemon', testament: 'new_testament', tocChapterCount: 1, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO A PHILEMON.' },
  { bookOrder: 58, bookCode: 'HEB', bookName: 'Hebreos', testament: 'new_testament', tocChapterCount: 13, headerLine: 'EPISTOLA DE S. PAULO APOSTOLO AOS HEBREOS.' },
  { bookOrder: 59, bookCode: 'THI', bookName: 'Thiago', testament: 'new_testament', tocChapterCount: 5, headerLine: 'EPISTOLA UNIVERSAL DO APOSTOLO S. THIAGO.' },
  { bookOrder: 60, bookCode: '1PE', bookName: 'I Pedro', testament: 'new_testament', tocChapterCount: 5, headerLine: 'PRIMEIRA EPISTOLA UNIVERSAL DO APOSTOLO S. PEDRO.' },
  { bookOrder: 61, bookCode: '2PE', bookName: 'II Pedro', testament: 'new_testament', tocChapterCount: 3, headerLine: 'SEGUNDA EPISTOLA UNIVERSAL DO APOSTOLO S. PEDRO.' },
  { bookOrder: 62, bookCode: '1JO', bookName: 'I João', testament: 'new_testament', tocChapterCount: 5, headerLine: 'PRIMEIRA EPISTOLA UNIVERSAL DO APOSTOLO S. JOÃO.' },
  { bookOrder: 63, bookCode: '2JO', bookName: 'II João', testament: 'new_testament', tocChapterCount: 1, headerLine: 'SEGUNDA EPISTOLA DO APOSTOLO S. JOÃO.' },
  { bookOrder: 64, bookCode: '3JO', bookName: 'III João', testament: 'new_testament', tocChapterCount: 1, headerLine: 'TERCEIRA EPISTOLA DO APOSTOLO S. JOÃO.' },
  { bookOrder: 65, bookCode: 'JUD', bookName: 'Judas', testament: 'new_testament', tocChapterCount: 1, headerLine: 'EPISTOLA UNIVERSAL DO APOSTOLO S. JUDAS.' },
  { bookOrder: 66, bookCode: 'APO', bookName: 'Apocalypse', testament: 'new_testament', tocChapterCount: 22, headerLine: 'APOCALYPSE DO APOSTOLO S. JOÃO.' },
] as const;

export interface ParsedVerse {
  readonly bookOrder: number;
  readonly bookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly chapter: number;
  readonly verse: number;
  readonly verseText: string;
  readonly sourceLineStart: number;
  readonly acrosticLetter?: string;
}

export type AnomalyCategory =
  | 'duplicate_verse_number'
  | 'verse_gap'
  | 'chapter_gap'
  | 'chapter_count_mismatch'
  | 'empty_verse'
  | 'encoding_issue'
  | 'missing_book';

export interface ParseAnomaly {
  readonly category: AnomalyCategory;
  readonly bookCode: string;
  readonly bookName: string;
  readonly chapter?: number;
  readonly verse?: number;
  readonly sourceLine?: number;
  readonly description: string;
  readonly rawExcerpt?: string;
}

export interface BookParseSummary {
  readonly bookOrder: number;
  readonly bookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly tocChapters: number;
  readonly parsedChapters: number;
  readonly parsedVerses: number;
  readonly chapterMismatch: boolean;
}

export interface ParseTotals {
  readonly books: number;
  readonly chapters: number;
  readonly verses: number;
  readonly rawVerseParagraphs: number;
  readonly duplicates: number;
  readonly verseGaps: number;
  readonly chapterGaps: number;
  readonly emptyVerses: number;
  readonly encodingIssues: number;
  readonly versesWithInlineRefMarkers: number;
  readonly versesWithItalicMarkers: number;
}

export interface Almeida1911ParseResult {
  readonly verses: readonly ParsedVerse[];
  readonly bookSummaries: readonly BookParseSummary[];
  readonly totals: ParseTotals;
  readonly anomalies: readonly ParseAnomaly[];
}

const HEBREW_ACROSTIC_REGEX =
  /^(ALEPH|BETH|GIMEL|DALETH|HE|VAU|ZAIN|HETH|TETH|JOD|CAPH|LAMED|MEM|NUN|SAMECH|AIN|PE|TSADE|COPH|KOPH|RESH|RESCH|SCHIN|THAU|TAU)\.\s+(?:\[([A-Z0-9]+)\]\s+)?(\d+)\s+(.+)$/;

const FOOTNOTE_LINE_REGEX = /^\[\d+\]\s/;
const DATE_TAG_REGEX = /^\[(?:Antes|Depois|A\.D\.|A\.C\.|Anno Domini|\d+\s+Annos)/i;
const ITALIC_HEADING_REGEX = /^_.*_\.?$/;

interface Paragraph {
  readonly text: string;
  readonly blankBefore: number;
  readonly startLine: number;
}

function collectParagraphs(
  lines: readonly string[],
  startIdx: number,
  endIdx: number,
): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  let current: string[] = [];
  let blankBefore = 0;
  let paraStartLine = -1;

  for (let i = startIdx; i < endIdx; i++) {
    const rawLine = lines[i] ?? '';
    const trimmed = rawLine.trim();
    if (trimmed === '') {
      if (current.length > 0) {
        paragraphs.push({
          text: current.join(' '),
          blankBefore,
          startLine: paraStartLine,
        });
        current = [];
        blankBefore = 1;
      } else {
        blankBefore++;
      }
    } else {
      if (current.length === 0) {
        paraStartLine = i + 1;
      }
      current.push(trimmed);
    }
  }

  if (current.length > 0) {
    paragraphs.push({
      text: current.join(' '),
      blankBefore,
      startLine: paraStartLine,
    });
  }

  return paragraphs;
}

export function parseAlmeida1911Text(
  rawText: string,
  books: readonly BookSpec[] = ALMEIDA_1911_BOOKS,
): Almeida1911ParseResult {
  const anomalies: ParseAnomaly[] = [];
  let encodingIssues = 0;

  // 1. Auditoria de codificação UTF-8 / caracteres de controle inválidos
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

  // Localiza início do corpo (após marcador START se existir) e fim antes de NOTAS / END
  const startMarkerIdx = lines.findIndex((l) =>
    l.startsWith('*** START OF THE PROJECT GUTENBERG'),
  );
  const searchStart = startMarkerIdx >= 0 ? startMarkerIdx + 1 : 0;

  let bodyEndIdx = lines.findIndex(
    (l, i) => i > searchStart && l.trim() === 'NOTAS',
  );
  if (bodyEndIdx === -1) {
    bodyEndIdx = lines.findIndex(
      (l, i) => i > searchStart && l.startsWith('*** END OF THE PROJECT GUTENBERG'),
    );
  }
  if (bodyEndIdx === -1) {
    bodyEndIdx = lines.length;
  }

  // Localiza cabeçalho de cada livro em ordem sequencial
  const locatedBooks: Array<{ readonly spec: BookSpec; readonly startLineIdx: number }> = [];
  let cursor = searchStart;

  for (const spec of books) {
    const foundIdx = lines.findIndex(
      (l, i) => i >= cursor && i < bodyEndIdx && l.trim() === spec.headerLine,
    );
    if (foundIdx === -1) {
      anomalies.push({
        category: 'missing_book',
        bookCode: spec.bookCode,
        bookName: spec.bookName,
        description: `Cabeçalho do livro não encontrado na fonte: "${spec.headerLine}".`,
      });
      continue;
    }
    locatedBooks.push({ spec, startLineIdx: foundIdx });
    cursor = foundIdx + 1;
  }

  const verses: ParsedVerse[] = [];
  const bookSummaries: BookParseSummary[] = [];

  let totalChapters = 0;
  let rawVerseParagraphs = 0;
  let duplicates = 0;
  let verseGaps = 0;
  let chapterGaps = 0;
  let emptyVerses = 0;
  let versesWithInlineRefMarkers = 0;
  let versesWithItalicMarkers = 0;

  for (let bi = 0; bi < locatedBooks.length; bi++) {
    const entry = locatedBooks[bi];
    if (!entry) continue;

    const { spec, startLineIdx } = entry;
    const nextEntry = locatedBooks[bi + 1];
    let bookEndIdx = nextEntry ? nextEntry.startLineIdx : bodyEndIdx;

    if (spec.bookCode === 'MAL') {
      const fimVtIdx = lines.findIndex(
        (l, i) =>
          i > startLineIdx &&
          i < bookEndIdx &&
          l.trim() === 'FIM DO VELHO TESTAMENTO.',
      );
      if (fimVtIdx !== -1) {
        bookEndIdx = fimVtIdx;
      }
    }

    const paragraphs = collectParagraphs(lines, startLineIdx + 1, bookEndIdx);

    let currentChapter = 0;
    let lastVerse = 0;
    let lastParsedVerse: ParsedVerse | null = null;
    let sawFootnoteSinceLastVerse = false;
    let sawBigGapSinceLastVerse = false;

    const chaptersSeen = new Set<number>();
    const seenKeys = new Set<string>();
    let bookVersesCount = 0;

    for (const para of paragraphs) {
      const text = para.text;
      if (para.blankBefore >= 3) {
        sawBigGapSinceLastVerse = true;
      }

      if (FOOTNOTE_LINE_REGEX.test(text)) {
        sawFootnoteSinceLastVerse = true;
        continue;
      }
      if (DATE_TAG_REGEX.test(text)) {
        continue;
      }
      if (ITALIC_HEADING_REGEX.test(text)) {
        continue;
      }

      let num: number | null = null;
      let verseBody = '';
      let acrosticLetter: string | undefined;

      const standardMatch = text.match(/^(\d+)\s+(.*)$/);
      if (standardMatch && standardMatch[1] !== undefined && standardMatch[2] !== undefined) {
        num = Number.parseInt(standardMatch[1], 10);
        verseBody = standardMatch[2];
      } else if (spec.bookCode === 'LAM') {
        const acrosticMatch = text.match(HEBREW_ACROSTIC_REGEX);
        if (
          acrosticMatch &&
          acrosticMatch[1] !== undefined &&
          acrosticMatch[3] !== undefined &&
          acrosticMatch[4] !== undefined
        ) {
          acrosticLetter = acrosticMatch[1];
          num = Number.parseInt(acrosticMatch[3], 10);
          const leadingRef = acrosticMatch[2] ? `[${acrosticMatch[2]}] ` : '';
          verseBody = `${leadingRef}${acrosticMatch[4]}`;
        }
      }

      if (num === null) {
        continue;
      }

      rawVerseParagraphs++;

      let assignedChapter: number;
      let assignedVerse: number;

      if (currentChapter === 0) {
        assignedChapter = 1;
        assignedVerse = num;
        if (num !== 1) {
          verseGaps++;
          anomalies.push({
            category: 'verse_gap',
            bookCode: spec.bookCode,
            bookName: spec.bookName,
            chapter: 1,
            verse: 1,
            sourceLine: para.startLine,
            description: `Primeiro versículo do livro iniciou em ${num} em vez de 1.`,
          });
        }
        currentChapter = 1;
      } else {
        const nextChapter = currentChapter + 1;
        const startsNewChapter =
          nextChapter <= spec.tocChapterCount &&
          num === nextChapter &&
          (sawBigGapSinceLastVerse ||
            sawFootnoteSinceLastVerse ||
            num <= lastVerse ||
            num > lastVerse + 1);

        if (startsNewChapter) {
          assignedChapter = nextChapter;
          assignedVerse = 1;
          currentChapter = nextChapter;
          lastVerse = 0;
          lastParsedVerse = null;
        } else {
          assignedChapter = currentChapter;
          assignedVerse = num;
        }
      }

      sawFootnoteSinceLastVerse = false;
      sawBigGapSinceLastVerse = false;

      if (verseBody.trim().length === 0) {
        emptyVerses++;
        anomalies.push({
          category: 'empty_verse',
          bookCode: spec.bookCode,
          bookName: spec.bookName,
          chapter: assignedChapter,
          verse: assignedVerse,
          sourceLine: para.startLine,
          description: `Versículo vazio encontrado em ${spec.bookName} ${assignedChapter}:${assignedVerse}.`,
        });
        continue;
      }

      const key = `${assignedChapter}:${assignedVerse}`;
      if (seenKeys.has(key)) {
        duplicates++;
        anomalies.push({
          category: 'duplicate_verse_number',
          bookCode: spec.bookCode,
          bookName: spec.bookName,
          chapter: assignedChapter,
          verse: assignedVerse,
          sourceLine: para.startLine,
          description:
            `Numeração duplicada na fonte em ${spec.bookName} ${assignedChapter}:${assignedVerse} ` +
            `(após versículo ${lastVerse}, linha ${para.startLine}). ` +
            'O registro original foi mantido em staging e este parágrafo foi colocado em quarentena no relatório para decisão do revisor (não renumerado silenciosamente).',
          rawExcerpt: text.slice(0, 140),
        });
        continue;
      }

      if (assignedVerse > lastVerse + 1) {
        for (let missing = lastVerse + 1; missing < assignedVerse; missing++) {
          verseGaps++;
          const inlineMergedRegex = new RegExp(`(?:^|[.!?;:])\\s+${missing}\\s+`);
          const mergedInPrevious =
            lastParsedVerse !== null &&
            inlineMergedRegex.test(lastParsedVerse.verseText);

          anomalies.push({
            category: 'verse_gap',
            bookCode: spec.bookCode,
            bookName: spec.bookName,
            chapter: assignedChapter,
            verse: missing,
            sourceLine: para.startLine,
            description: mergedInPrevious
              ? `Lacuna de versículo ${spec.bookName} ${assignedChapter}:${missing}: o texto do versículo ${missing} encontra-se fundido na mesma linha/parágrafo do versículo ${lastVerse} na fonte Gutenberg #62383 (mantido literal sem edição silenciosa).`
              : `Lacuna de versículo ${spec.bookName} ${assignedChapter}:${missing} (salto de ${lastVerse} para ${assignedVerse} na linha ${para.startLine} da fonte).`,
          });
        }
      }

      seenKeys.add(key);
      chaptersSeen.add(assignedChapter);

      const parsedVerse: ParsedVerse =
        acrosticLetter !== undefined
          ? {
              bookOrder: spec.bookOrder,
              bookCode: spec.bookCode,
              bookName: spec.bookName,
              testament: spec.testament,
              chapter: assignedChapter,
              verse: assignedVerse,
              verseText: verseBody,
              sourceLineStart: para.startLine,
              acrosticLetter,
            }
          : {
              bookOrder: spec.bookOrder,
              bookCode: spec.bookCode,
              bookName: spec.bookName,
              testament: spec.testament,
              chapter: assignedChapter,
              verse: assignedVerse,
              verseText: verseBody,
              sourceLineStart: para.startLine,
            };

      if (/\[\d+\]|\[[A-Z]{1,3}\]/.test(verseBody)) {
        versesWithInlineRefMarkers++;
      }
      if (/_[^_]+_/.test(verseBody)) {
        versesWithItalicMarkers++;
      }

      verses.push(parsedVerse);
      lastVerse = assignedVerse;
      lastParsedVerse = parsedVerse;
      bookVersesCount++;
    }

    // Verifica lacunas de capítulo dentro do livro
    const sortedChapters = [...chaptersSeen].sort((a, b) => a - b);
    for (let ch = 1; ch <= spec.tocChapterCount; ch++) {
      if (!chaptersSeen.has(ch)) {
        chapterGaps++;
        anomalies.push({
          category: 'chapter_gap',
          bookCode: spec.bookCode,
          bookName: spec.bookName,
          chapter: ch,
          description: `Capítulo ausente ${spec.bookName} ${ch} em comparação ao índice da própria edição (${spec.tocChapterCount} capítulos).`,
        });
      }
    }

    const chapterMismatch = sortedChapters.length !== spec.tocChapterCount;
    if (chapterMismatch) {
      anomalies.push({
        category: 'chapter_count_mismatch',
        bookCode: spec.bookCode,
        bookName: spec.bookName,
        description: `Total de capítulos parseados (${sortedChapters.length}) difere do índice da edição (${spec.tocChapterCount}).`,
      });
    }

    totalChapters += sortedChapters.length;
    bookSummaries.push({
      bookOrder: spec.bookOrder,
      bookCode: spec.bookCode,
      bookName: spec.bookName,
      testament: spec.testament,
      tocChapters: spec.tocChapterCount,
      parsedChapters: sortedChapters.length,
      parsedVerses: bookVersesCount,
      chapterMismatch,
    });
  }

  return {
    verses,
    bookSummaries,
    totals: {
      books: locatedBooks.length,
      chapters: totalChapters,
      verses: verses.length,
      rawVerseParagraphs,
      duplicates,
      verseGaps,
      chapterGaps,
      emptyVerses,
      encodingIssues,
      versesWithInlineRefMarkers,
      versesWithItalicMarkers,
    },
    anomalies,
  };
}
