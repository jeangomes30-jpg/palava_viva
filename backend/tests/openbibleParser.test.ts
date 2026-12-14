import { describe, expect, it } from 'vitest';
import {
  parseOpenBibleCrossReferences,
  parseOpenBibleGeocoding,
  validateLonLatString,
  verifyOpenBibleCcByLicense,
} from '../src/ingestion/openbibleParser.js';

describe('Parser OpenBible.info (Referências Cruzadas e Geocodificação)', () => {
  it('valida licença CC BY 4.0 e bloqueia BY-NC', () => {
    const ok = verifyOpenBibleCcByLicense(
      'From Verse\tTo Verse\tVotes\t#www.openbible.info CC-BY 2026-12-07',
      'This data is licensed under a [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) license.',
    );
    expect(ok.confirmed).toBe(true);

    const nc = verifyOpenBibleCcByLicense(
      'From Verse\tTo Verse\tVotes\t#www.openbible.info CC-BY-NC',
      'Creative Commons Attribution 4.0 https://creativecommons.org/licenses/by/4.0/',
    );
    expect(nc.confirmed).toBe(false);
  });

  it('normaliza OSIS para códigos canônicos, preserva votos/faixas e envia deuterocanônicos/não mapeados para quarentena', () => {
    const sample = [
      'From Verse\tTo Verse\tVotes\t#www.openbible.info CC-BY 2026-12-07',
      'Gen.1.1\tJohn.1.1-John.1.3\t390',
      'Rev.22.21\tRom.16.23\t-1',
      'Gen.14.18\tHeb.6.20-Heb.7.3\t18',
      'John.10.22\t1Macc.4.52\t12',
      'Tob.1.1\tGen.1.1\t5',
      'Gen.1.1\tJohn.1.1-John.1.3\t390',
    ].join('\n');

    const parsed = parseOpenBibleCrossReferences(sample);

    expect(parsed.totals.validRecords).toBe(3);
    expect(parsed.totals.duplicates).toBe(1);
    expect(parsed.totals.unmappedOrInvalid).toBe(2);
    expect(parsed.totals.rangeTargets).toBe(2);
    expect(parsed.totals.crossChapterRanges).toBe(1);
    expect(parsed.totals.minVotes).toBe(-1);
    expect(parsed.totals.maxVotes).toBe(390);

    expect(parsed.records[0]?.sourceBookCode).toBe('GEN');
    expect(parsed.records[0]?.targetBookCode).toBe('JOA');
    expect(parsed.records[0]?.targetVerseEnd).toBe(3);
    expect(parsed.records[1]?.sourceBookCode).toBe('APO');
    expect(parsed.records[1]?.votes).toBe(-1);

    // Deuterocanônicos nunca são descartados silenciosamente nem forçados para outro livro
    expect(
      parsed.quarantine.some(
        (q) =>
          q.reasonCode === 'unmapped_target_reference' &&
          q.recordKey.includes('1Macc.4.52'),
      ),
    ).toBe(true);
    expect(
      parsed.quarantine.some(
        (q) =>
          q.reasonCode === 'unmapped_source_reference' &&
          q.recordKey.includes('Tob.1.1'),
      ),
    ).toBe(true);
  });

  it('valida coordenadas sem corrigir silenciosamente e envia ausentes/inválidas/não mapeadas para quarentena', () => {
    expect(validateLonLatString('35.234167,31.776667')).toEqual({
      status: 'valid',
      longitude: 35.234167,
      latitude: 31.776667,
    });
    expect(validateLonLatString('200.5,95.0').status).toBe('invalid');
    expect(validateLonLatString(null).status).toBe('missing');

    const modern = JSON.stringify({
      id: 'm1',
      friendly_id: 'Jerusalem',
      lonlat: '35.234167,31.776667',
    });
    const ancient = [
      JSON.stringify({
        id: 'a1',
        friendly_id: 'Jerusalem',
        types: ['settlement'],
        translation_name_counts: { Jerusalem: 10, Zion: 5 },
        identifications: [
          {
            id: 'm1',
            description: '<modern id="m1">Jerusalem</modern>',
            score: { time_total: 1000 },
            resolutions: [{ modern_id: 'm1', lonlat: '35.234167,31.776667' }],
          },
        ],
        verses: [{ osis: 'Josh.10.1' }, { osis: '1Macc.4.52' }],
      }),
      JSON.stringify({
        id: 'a2',
        friendly_id: 'Nod',
        types: ['region'],
        identifications: [],
        verses: [{ osis: 'Gen.4.16' }],
      }),
      JSON.stringify({
        id: 'a3',
        friendly_id: 'BadCoordPlace',
        types: ['settlement'],
        identifications: [{ resolutions: [{ lonlat: '999,999' }] }],
        verses: [],
      }),
    ].join('\n');

    const parsed = parseOpenBibleGeocoding(ancient, modern);

    expect(parsed.totals.validPlaces).toBe(3);
    expect(parsed.totals.placesWithValidCoords).toBe(1);
    expect(parsed.totals.placesWithMissingCoords).toBe(1);
    expect(parsed.totals.placesWithInvalidCoords).toBe(1);
    expect(parsed.totals.totalPlaceVerseLinks).toBe(2);
    expect(parsed.totals.unmappedPlaceVerseLinks).toBe(1);

    expect(
      parsed.quarantine.some(
        (q) => q.reasonCode === 'missing_coordinates' && q.recordKey === 'a2',
      ),
    ).toBe(true);
    expect(
      parsed.quarantine.some(
        (q) => q.reasonCode === 'invalid_coordinates' && q.recordKey === 'a3',
      ),
    ).toBe(true);
    expect(
      parsed.quarantine.some(
        (q) =>
          q.reasonCode === 'unmapped_book_or_ref' &&
          q.recordKey === 'a1:1Macc.4.52',
      ),
    ).toBe(true);
  });
});
