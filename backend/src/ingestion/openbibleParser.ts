export const OPENBIBLE_METADATA = {
  baseVersion: '1.0.0-openbible-lote-3',
  reviewStatus: 'aguardando_revisao' as const,
  licenseCode: 'CC_BY_4_0' as const,
  licenseDisplay:
    'Creative Commons Attribution 4.0 International (CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/)',
  crossReferences: {
    sourceCode: 'openbible_cross_references',
    batchCode: 'lote-3a-openbible-cross-references',
    displayName: 'OpenBible.info — Referências Cruzadas Bíblicas',
    sourceName: 'OpenBible.info (cross-references.zip)',
    sourceUrl: 'https://a.openbible.info/data/cross-references.zip',
    detailsUrl: 'https://www.openbible.info/labs/cross-references/',
    attributionText:
      'OpenBible.info Bible Cross References (https://www.openbible.info/labs/cross-references/), licenciado sob Creative Commons Attribution 4.0 International (CC BY 4.0), baseado em fontes em domínio público incluindo Treasury of Scripture Knowledge.',
  },
  geocoding: {
    sourceCode: 'openbible_geocoding',
    batchCode: 'lote-3b-openbible-geocoding',
    displayName: 'OpenBible.info — Geocodificação Bíblica (Bible-Geocoding-Data)',
    sourceName: 'OpenBible.info / GitHub openbibleinfo/Bible-Geocoding-Data',
    repoUrl: 'https://github.com/openbibleinfo/Bible-Geocoding-Data',
    detailsUrl: 'https://www.openbible.info/geo/',
    commitSha: '7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f',
    ancientUrl:
      'https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f/data/ancient.jsonl',
    modernUrl:
      'https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f/data/modern.jsonl',
    attributionText:
      'OpenBible.info Bible Geocoding Data (https://www.openbible.info/geo/ — github.com/openbibleinfo/Bible-Geocoding-Data), licenciado sob Creative Commons Attribution 4.0 International (CC BY 4.0). Elementos derivados do OpenStreetMap sob ODbL 1.0.',
  },
} as const;

/**
 * Mapeamento oficial OSIS (OpenBible.info) -> código canônico dos 66 livros do Palavra Viva.
 * Livros fora dos 66 ou deuterocanônicos (ex.: 1Macc, Tob, Sir) NÃO são mapeados aqui
 * e vão obrigatoriamente para quarentena/relatório.
 */
export const OSIS_TO_CANONICAL_BOOK: Readonly<Record<string, string>> = {
  Gen: 'GEN',
  Exod: 'EXO',
  Lev: 'LEV',
  Num: 'NUM',
  Deut: 'DEU',
  Josh: 'JOS',
  Judg: 'JUI',
  Ruth: 'RUT',
  '1Sam': '1SA',
  '2Sam': '2SA',
  '1Kgs': '1RE',
  '2Kgs': '2RE',
  '1Chr': '1CR',
  '2Chr': '2CR',
  Ezra: 'ESD',
  Neh: 'NEH',
  Esth: 'EST',
  Job: 'JOB',
  Ps: 'PSA',
  Prov: 'PRO',
  Eccl: 'ECC',
  Song: 'CAN',
  Isa: 'ISA',
  Jer: 'JER',
  Lam: 'LAM',
  Ezek: 'EZE',
  Dan: 'DAN',
  Hos: 'OSE',
  Joel: 'JOE',
  Amos: 'AMO',
  Obad: 'OBA',
  Jonah: 'JON',
  Mic: 'MIQ',
  Nah: 'NAH',
  Hab: 'HAB',
  Zeph: 'SOF',
  Hag: 'AGG',
  Zech: 'ZAC',
  Mal: 'MAL',
  Matt: 'MAT',
  Mark: 'MAR',
  Luke: 'LUC',
  John: 'JOA',
  Acts: 'ACT',
  Rom: 'ROM',
  '1Cor': '1CO',
  '2Cor': '2CO',
  Gal: 'GAL',
  Eph: 'EPH',
  Phil: 'PHI',
  Col: 'COL',
  '1Thess': '1TH',
  '2Thess': '2TH',
  '1Tim': '1TI',
  '2Tim': '2TI',
  Titus: 'TIT',
  Phlm: 'PHM',
  Heb: 'HEB',
  Jas: 'THI',
  '1Pet': '1PE',
  '2Pet': '2PE',
  '1John': '1JO',
  '2John': '2JO',
  '3John': '3JO',
  Jude: 'JUD',
  Rev: 'APO',
};

export interface ParsedOsisPoint {
  readonly osisBook: string;
  readonly bookCode: string;
  readonly chapter: number;
  readonly verse: number;
}

export interface ParsedCrossReference {
  readonly sourceRefRaw: string;
  readonly targetRefRaw: string;
  readonly sourceBookCode: string;
  readonly sourceChapter: number;
  readonly sourceVerse: number;
  readonly targetBookCode: string;
  readonly targetChapter: number;
  readonly targetVerseStart: number;
  readonly targetEndBookCode: string;
  readonly targetEndChapter: number;
  readonly targetVerseEnd: number;
  readonly votes: number;
  readonly isRange: boolean;
  readonly sourceLine: number;
}

export interface QuarantineItem {
  readonly datasetKind: 'cross_reference' | 'biblical_place' | 'place_verse_link';
  readonly recordKey: string;
  readonly reasonCode: string;
  readonly description: string;
  readonly rawPayload: Record<string, unknown>;
}

export interface CrossReferenceParseResult {
  readonly headerLine: string;
  readonly records: readonly ParsedCrossReference[];
  readonly quarantine: readonly QuarantineItem[];
  readonly totals: {
    readonly rawDataLines: number;
    readonly validRecords: number;
    readonly rangeTargets: number;
    readonly crossChapterRanges: number;
    readonly crossBookRanges: number;
    readonly duplicates: number;
    readonly unmappedOrInvalid: number;
    readonly emptyRecords: number;
    readonly encodingIssues: number;
    readonly distinctBooks: number;
    readonly minVotes: number | null;
    readonly maxVotes: number | null;
  };
}

export interface ParsedBiblicalPlace {
  readonly externalPlaceId: string;
  readonly friendlyName: string;
  readonly nameVariants: readonly string[];
  readonly placeTypes: readonly string[];
  readonly modernLocationId: string | null;
  readonly modernLocationName: string | null;
  readonly rawLonLat: string | null;
  readonly longitude: number | null;
  readonly latitude: number | null;
  readonly coordStatus: 'valid' | 'missing' | 'invalid';
  readonly confidenceScore: number | null;
  readonly verseReferencesCount: number;
  readonly metadata: Record<string, unknown>;
}

export interface ParsedPlaceVerseLink {
  readonly externalPlaceId: string;
  readonly friendlyName: string;
  readonly osisRefRaw: string;
  readonly bookCode: string;
  readonly chapter: number;
  readonly verse: number;
  readonly readable: string | null;
}

export interface GeocodingParseResult {
  readonly places: readonly ParsedBiblicalPlace[];
  readonly verseLinks: readonly ParsedPlaceVerseLink[];
  readonly quarantine: readonly QuarantineItem[];
  readonly totals: {
    readonly rawAncientLines: number;
    readonly rawModernLines: number;
    readonly validPlaces: number;
    readonly placesWithValidCoords: number;
    readonly placesWithMissingCoords: number;
    readonly placesWithInvalidCoords: number;
    readonly duplicatePlaces: number;
    readonly emptyPlaces: number;
    readonly totalPlaceVerseLinks: number;
    readonly duplicatePlaceVerseLinks: number;
    readonly unmappedPlaceVerseLinks: number;
    readonly encodingIssues: number;
    readonly distinctBooks: number;
  };
}

const OSIS_POINT_REGEX = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/;

export function parseOsisPoint(raw: string): ParsedOsisPoint | null {
  const m = raw.trim().match(OSIS_POINT_REGEX);
  if (!m || !m[1] || !m[2] || !m[3]) return null;
  const osisBook = m[1];
  const bookCode = OSIS_TO_CANONICAL_BOOK[osisBook];
  if (!bookCode) return null;
  const chapter = Number.parseInt(m[2], 10);
  const verse = Number.parseInt(m[3], 10);
  if (!Number.isInteger(chapter) || chapter <= 0 || !Number.isInteger(verse) || verse <= 0) {
    return null;
  }
  return { osisBook, bookCode, chapter, verse };
}

export function validateLonLatString(rawLonLat: string | null): {
  readonly status: 'valid' | 'missing' | 'invalid';
  readonly longitude: number | null;
  readonly latitude: number | null;
} {
  if (rawLonLat === null || rawLonLat.trim().length === 0) {
    return { status: 'missing', longitude: null, latitude: null };
  }
  const parts = rawLonLat.trim().split(',');
  if (parts.length !== 2) {
    return { status: 'invalid', longitude: null, latitude: null };
  }
  const lon = Number(parts[0]);
  const lat = Number(parts[1]);
  if (
    !Number.isFinite(lon) ||
    !Number.isFinite(lat) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return { status: 'invalid', longitude: null, latitude: null };
  }
  return { status: 'valid', longitude: lon, latitude: lat };
}

export function verifyOpenBibleCcByLicense(
  xrefHeader: string,
  geoReadme: string,
): { readonly confirmed: boolean; readonly reason: string } {
  const xrefOk = /openbible\.info/i.test(xrefHeader) && /CC-BY/i.test(xrefHeader);
  const geoOk =
    /Creative Commons Attribution\s*4\.0/i.test(geoReadme) &&
    /creativecommons\.org\/licenses\/by\/4\.0/i.test(geoReadme);
  const hasNc = /BY-NC|NonCommercial/i.test(xrefHeader) || /BY-NC|NonCommercial/i.test(geoReadme);

  if (!xrefOk) {
    return { confirmed: false, reason: 'Cabeçalho de cross_references.txt não confirma licença CC-BY.' };
  }
  if (!geoOk) {
    return { confirmed: false, reason: 'README do Bible-Geocoding-Data não confirma licença CC BY 4.0.' };
  }
  if (hasNc) {
    return { confirmed: false, reason: 'Licença com restrição não comercial (BY-NC) detectada.' };
  }
  return {
    confirmed: true,
    reason: 'Licença CC BY 4.0 confirmada em cross_references.txt e Bible-Geocoding-Data/readme.md.',
  };
}

function countEncodingIssues(text: string): number {
  let issues = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 0xfffd || (code < 32 && code !== 10 && code !== 13 && code !== 9)) {
      issues++;
    }
  }
  return issues;
}

export function parseOpenBibleCrossReferences(
  rawText: string,
): CrossReferenceParseResult {
  const encodingIssues = countEncodingIssues(rawText);
  const lines = rawText.split(/\r?\n/);
  const headerLine = (lines[0] ?? '').trim();

  const records: ParsedCrossReference[] = [];
  const quarantine: QuarantineItem[] = [];
  const seenKeys = new Set<string>();
  const distinctBooks = new Set<string>();

  let rawDataLines = 0;
  let rangeTargets = 0;
  let crossChapterRanges = 0;
  let crossBookRanges = 0;
  let duplicates = 0;
  let unmappedOrInvalid = 0;
  let emptyRecords = 0;
  let minVotes: number | null = null;
  let maxVotes: number | null = null;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (line.trim().length === 0) continue;
    if (line.startsWith('#')) continue;

    rawDataLines++;
    const lineNo = i + 1;
    const parts = line.split('\t');
    const sourceRefRaw = (parts[0] ?? '').trim();
    const targetRefRaw = (parts[1] ?? '').trim();
    const votesRaw = (parts[2] ?? '').trim();

    if (!sourceRefRaw || !targetRefRaw || !votesRaw) {
      emptyRecords++;
      quarantine.push({
        datasetKind: 'cross_reference',
        recordKey: `line:${lineNo}`,
        reasonCode: 'empty_field',
        description: `Linha ${lineNo} com campos vazios em cross_references.txt.`,
        rawPayload: { lineNo, rawLine: line.slice(0, 200) },
      });
      continue;
    }

    const votes = Number.parseInt(votesRaw, 10);
    if (!Number.isInteger(votes) || String(votes) !== votesRaw) {
      unmappedOrInvalid++;
      quarantine.push({
        datasetKind: 'cross_reference',
        recordKey: `${sourceRefRaw}->${targetRefRaw}`,
        reasonCode: 'invalid_votes',
        description: `Valor de votos inválido '${votesRaw}' na linha ${lineNo}.`,
        rawPayload: { lineNo, sourceRefRaw, targetRefRaw, votesRaw },
      });
      continue;
    }

    const srcPoint = parseOsisPoint(sourceRefRaw);
    if (!srcPoint) {
      unmappedOrInvalid++;
      quarantine.push({
        datasetKind: 'cross_reference',
        recordKey: `${sourceRefRaw}->${targetRefRaw}`,
        reasonCode: 'unmapped_source_reference',
        description: `Referência de origem não mapeada nos 66 livros canônicos ou formato inválido: '${sourceRefRaw}' (linha ${lineNo}).`,
        rawPayload: { lineNo, sourceRefRaw, targetRefRaw, votes },
      });
      continue;
    }

    let targetStart: ParsedOsisPoint | null = null;
    let targetEnd: ParsedOsisPoint | null = null;
    let isRange = false;

    if (targetRefRaw.includes('-')) {
      isRange = true;
      const rangeParts = targetRefRaw.split('-');
      if (rangeParts.length === 2 && rangeParts[0] && rangeParts[1]) {
        targetStart = parseOsisPoint(rangeParts[0]);
        targetEnd = parseOsisPoint(rangeParts[1]);
      }
    } else {
      targetStart = parseOsisPoint(targetRefRaw);
      targetEnd = targetStart;
    }

    if (!targetStart || !targetEnd) {
      unmappedOrInvalid++;
      quarantine.push({
        datasetKind: 'cross_reference',
        recordKey: `${sourceRefRaw}->${targetRefRaw}`,
        reasonCode: 'unmapped_target_reference',
        description: `Referência de destino não mapeada nos 66 livros canônicos ou formato inválido: '${targetRefRaw}' (linha ${lineNo}).`,
        rawPayload: { lineNo, sourceRefRaw, targetRefRaw, votes },
      });
      continue;
    }

    const dedupeKey = `${sourceRefRaw}|${targetRefRaw}`;
    if (seenKeys.has(dedupeKey)) {
      duplicates++;
      quarantine.push({
        datasetKind: 'cross_reference',
        recordKey: `${sourceRefRaw}->${targetRefRaw}`,
        reasonCode: 'duplicate_cross_reference',
        description: `Referência cruzada duplicada na linha ${lineNo}: ${sourceRefRaw} -> ${targetRefRaw}.`,
        rawPayload: { lineNo, sourceRefRaw, targetRefRaw, votes },
      });
      continue;
    }
    seenKeys.add(dedupeKey);

    if (isRange) {
      rangeTargets++;
      if (targetStart.bookCode !== targetEnd.bookCode) {
        crossBookRanges++;
      } else if (targetStart.chapter !== targetEnd.chapter) {
        crossChapterRanges++;
      }
    }

    distinctBooks.add(srcPoint.bookCode);
    distinctBooks.add(targetStart.bookCode);
    distinctBooks.add(targetEnd.bookCode);
    if (minVotes === null || votes < minVotes) minVotes = votes;
    if (maxVotes === null || votes > maxVotes) maxVotes = votes;

    records.push({
      sourceRefRaw,
      targetRefRaw,
      sourceBookCode: srcPoint.bookCode,
      sourceChapter: srcPoint.chapter,
      sourceVerse: srcPoint.verse,
      targetBookCode: targetStart.bookCode,
      targetChapter: targetStart.chapter,
      targetVerseStart: targetStart.verse,
      targetEndBookCode: targetEnd.bookCode,
      targetEndChapter: targetEnd.chapter,
      targetVerseEnd: targetEnd.verse,
      votes,
      isRange,
      sourceLine: lineNo,
    });
  }

  return {
    headerLine,
    records,
    quarantine,
    totals: {
      rawDataLines,
      validRecords: records.length,
      rangeTargets,
      crossChapterRanges,
      crossBookRanges,
      duplicates,
      unmappedOrInvalid,
      emptyRecords,
      encodingIssues,
      distinctBooks: distinctBooks.size,
      minVotes,
      maxVotes,
    },
  };
}

interface RawModernLocation {
  readonly id?: string;
  readonly friendly_id?: string;
  readonly lonlat?: string;
}

interface RawAncientResolution {
  readonly lonlat?: string;
  readonly modern_id?: string;
  readonly modern_basis_id?: string;
}

interface RawAncientIdentification {
  readonly id?: string;
  readonly description?: string;
  readonly score?: { readonly time_total?: number; readonly vote_average?: number };
  readonly resolutions?: readonly RawAncientResolution[];
}

interface RawAncientVerse {
  readonly osis?: string;
  readonly readable?: string;
}

interface RawAncientPlace {
  readonly id?: string;
  readonly friendly_id?: string;
  readonly types?: readonly string[];
  readonly translation_name_counts?: Readonly<Record<string, number>>;
  readonly identifications?: readonly RawAncientIdentification[];
  readonly verses?: readonly (string | RawAncientVerse)[];
  readonly geometry_credit?: string;
}

function stripSimpleHtml(input: string | undefined): string | null {
  if (!input) return null;
  const cleaned = input.replace(/<[^>]+>/g, '').trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function parseOpenBibleGeocoding(
  ancientJsonl: string,
  modernJsonl: string,
): GeocodingParseResult {
  const encodingIssues =
    countEncodingIssues(ancientJsonl) + countEncodingIssues(modernJsonl);

  const modernLines = modernJsonl.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const modernMap = new Map<string, RawModernLocation>();
  for (const line of modernLines) {
    try {
      const obj = JSON.parse(line) as RawModernLocation;
      if (obj.id) {
        modernMap.set(obj.id, obj);
      }
    } catch {
      // linhas inválidas em modern.jsonl são ignoradas no lookup auxiliar
    }
  }

  const ancientLines = ancientJsonl.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const places: ParsedBiblicalPlace[] = [];
  const verseLinks: ParsedPlaceVerseLink[] = [];
  const quarantine: QuarantineItem[] = [];
  const seenPlaceIds = new Set<string>();
  const distinctBooks = new Set<string>();

  let placesWithValidCoords = 0;
  let placesWithMissingCoords = 0;
  let placesWithInvalidCoords = 0;
  let duplicatePlaces = 0;
  let emptyPlaces = 0;
  let duplicatePlaceVerseLinks = 0;
  let unmappedPlaceVerseLinks = 0;

  for (let i = 0; i < ancientLines.length; i++) {
    const rawLine = ancientLines[i] ?? '';
    const lineNo = i + 1;

    let obj: RawAncientPlace;
    try {
      obj = JSON.parse(rawLine) as RawAncientPlace;
    } catch {
      emptyPlaces++;
      quarantine.push({
        datasetKind: 'biblical_place',
        recordKey: `line:${lineNo}`,
        reasonCode: 'invalid_json',
        description: `JSON inválido em data/ancient.jsonl linha ${lineNo}.`,
        rawPayload: { lineNo, snippet: rawLine.slice(0, 160) },
      });
      continue;
    }

    const externalPlaceId = (obj.id ?? '').trim();
    const friendlyName = (obj.friendly_id ?? '').trim();
    if (!externalPlaceId || !friendlyName) {
      emptyPlaces++;
      quarantine.push({
        datasetKind: 'biblical_place',
        recordKey: externalPlaceId || `line:${lineNo}`,
        reasonCode: 'empty_place_identity',
        description: `Lugar sem id ou friendly_id em data/ancient.jsonl linha ${lineNo}.`,
        rawPayload: { lineNo, id: externalPlaceId, friendlyName },
      });
      continue;
    }

    if (seenPlaceIds.has(externalPlaceId)) {
      duplicatePlaces++;
      quarantine.push({
        datasetKind: 'biblical_place',
        recordKey: externalPlaceId,
        reasonCode: 'duplicate_place',
        description: `Lugar duplicado '${friendlyName}' (${externalPlaceId}) na linha ${lineNo}.`,
        rawPayload: { lineNo, externalPlaceId, friendlyName },
      });
      continue;
    }
    seenPlaceIds.add(externalPlaceId);

    const nameVariants = Object.keys(obj.translation_name_counts ?? {}).sort();
    const placeTypes = [...(obj.types ?? [])];

    // Seleciona coordenada principal da primeira identificação resolvida sem alterar precisão
    let rawLonLat: string | null = null;
    let modernLocationId: string | null = null;
    let modernLocationName: string | null = null;
    let confidenceScore: number | null = null;

    const firstIdent = obj.identifications?.[0];
    if (firstIdent) {
      modernLocationId = firstIdent.id ?? null;
      modernLocationName = stripSimpleHtml(firstIdent.description);
      const scoreVal = firstIdent.score?.time_total ?? firstIdent.score?.vote_average;
      if (typeof scoreVal === 'number' && Number.isFinite(scoreVal)) {
        confidenceScore = Math.round(scoreVal);
      }
    }

    for (const ident of obj.identifications ?? []) {
      for (const res of ident.resolutions ?? []) {
        if (res.lonlat && res.lonlat.trim().length > 0) {
          rawLonLat = res.lonlat.trim();
          modernLocationId = modernLocationId ?? res.modern_basis_id ?? res.modern_id ?? null;
          break;
        }
        const mId = res.modern_basis_id ?? res.modern_id;
        const modernObj = mId ? modernMap.get(mId) : undefined;
        if (modernObj?.lonlat && modernObj.lonlat.trim().length > 0) {
          rawLonLat = modernObj.lonlat.trim();
          modernLocationId = modernLocationId ?? mId ?? null;
          modernLocationName = modernLocationName ?? modernObj.friendly_id ?? null;
          break;
        }
      }
      if (rawLonLat !== null) break;
    }

    const coordCheck = validateLonLatString(rawLonLat);
    if (coordCheck.status === 'valid') {
      placesWithValidCoords++;
    } else if (coordCheck.status === 'missing') {
      placesWithMissingCoords++;
      quarantine.push({
        datasetKind: 'biblical_place',
        recordKey: externalPlaceId,
        reasonCode: 'missing_coordinates',
        description: `Lugar '${friendlyName}' (${externalPlaceId}) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas).`,
        rawPayload: {
          externalPlaceId,
          friendlyName,
          placeTypes,
          versesCount: (obj.verses ?? []).length,
        },
      });
    } else {
      placesWithInvalidCoords++;
      quarantine.push({
        datasetKind: 'biblical_place',
        recordKey: externalPlaceId,
        reasonCode: 'invalid_coordinates',
        description: `Coordenada inválida '${rawLonLat}' para '${friendlyName}' (${externalPlaceId}); mantida sem correção silenciosa.`,
        rawPayload: { externalPlaceId, friendlyName, rawLonLat },
      });
    }

    // Associações lugar -> versículo
    const seenVerseOsis = new Set<string>();
    let validPlaceLinksCount = 0;

    for (const rawV of obj.verses ?? []) {
      const osis = (typeof rawV === 'string' ? rawV : rawV.osis ?? '').trim();
      const readable = typeof rawV === 'string' ? null : (rawV.readable ?? null);

      if (!osis) {
        unmappedPlaceVerseLinks++;
        quarantine.push({
          datasetKind: 'place_verse_link',
          recordKey: `${externalPlaceId}:empty`,
          reasonCode: 'empty_osis_reference',
          description: `Referência OSIS vazia vinculada ao lugar '${friendlyName}' (${externalPlaceId}).`,
          rawPayload: { externalPlaceId, friendlyName, rawV },
        });
        continue;
      }

      if (seenVerseOsis.has(osis)) {
        duplicatePlaceVerseLinks++;
        continue;
      }
      seenVerseOsis.add(osis);

      const parsedPoint = parseOsisPoint(osis);
      if (!parsedPoint) {
        unmappedPlaceVerseLinks++;
        quarantine.push({
          datasetKind: 'place_verse_link',
          recordKey: `${externalPlaceId}:${osis}`,
          reasonCode: 'unmapped_book_or_ref',
          description: `Referência '${osis}' do lugar '${friendlyName}' (${externalPlaceId}) fora dos 66 livros canônicos ou não mapeada (enviada para quarentena).`,
          rawPayload: { externalPlaceId, friendlyName, osis, readable },
        });
        continue;
      }

      distinctBooks.add(parsedPoint.bookCode);
      validPlaceLinksCount++;
      verseLinks.push({
        externalPlaceId,
        friendlyName,
        osisRefRaw: osis,
        bookCode: parsedPoint.bookCode,
        chapter: parsedPoint.chapter,
        verse: parsedPoint.verse,
        readable,
      });
    }

    places.push({
      externalPlaceId,
      friendlyName,
      nameVariants,
      placeTypes,
      modernLocationId,
      modernLocationName,
      rawLonLat,
      longitude: coordCheck.longitude,
      latitude: coordCheck.latitude,
      coordStatus: coordCheck.status,
      confidenceScore,
      verseReferencesCount: validPlaceLinksCount,
      metadata: {
        geometryCredit: obj.geometry_credit ?? null,
        identificationsCount: (obj.identifications ?? []).length,
        sourceLine: lineNo,
      },
    });
  }

  return {
    places,
    verseLinks,
    quarantine,
    totals: {
      rawAncientLines: ancientLines.length,
      rawModernLines: modernLines.length,
      validPlaces: places.length,
      placesWithValidCoords,
      placesWithMissingCoords,
      placesWithInvalidCoords,
      duplicatePlaces,
      emptyPlaces,
      totalPlaceVerseLinks: verseLinks.length,
      duplicatePlaceVerseLinks,
      unmappedPlaceVerseLinks,
      encodingIssues,
      distinctBooks: distinctBooks.size,
    },
  };
}
