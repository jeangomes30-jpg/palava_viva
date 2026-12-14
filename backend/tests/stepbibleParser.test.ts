import { describe, expect, it } from 'vitest';
import {
  parseMorphologyExpansions,
  parseTagntText,
  parseTahotText,
  parseTbesLexicon,
  verifyStepBibleCcByFileHeader,
} from '../src/ingestion/stepbibleParser.js';

describe('Parser STEPBible-Data (TAHOT, TAGNT, TBESH/G, TEHMC/G)', () => {
  it('valida licença CC BY no cabeçalho e bloqueia CC BY-NC e CC BY-SA', () => {
    expect(
      verifyStepBibleCcByFileHeader(
        'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC BY 4.0',
        'TAGNT_Mat-Jhn.txt',
      ).confirmed,
    ).toBe(true);

    expect(
      verifyStepBibleCcByFileHeader(
        'TTESV - TyndaleHouse.com STEPBible.org CC BY-NC',
        'TTESV.txt',
      ).confirmed,
    ).toBe(false);

    expect(
      verifyStepBibleCcByFileHeader(
        'TTAraSVD - STEPBible.org CC BY-SA 4.0',
        'TTAraSVD.txt',
      ).confirmed,
    ).toBe(false);
  });

  it('parseia TAHOT preservando hebraico/aramaico, lema, Strong, morfologia e quarentena Q(K) / livros fora dos 66', () => {
    const sample = [
      '# header',
      'Eng (Heb) Ref & Type\tHebrew\tTransliteration\tTranslation\tdStrongs\tGrammar\tMeaning Variants\tSpelling Variants\tRoot dStrong+Instance\tAlternative Strongs+Instance\tConjoin word\tExpanded Strong tags',
      "Gen.1.1#01=L\tבְּ/רֵאשִׁ֖ית\tbe./re.Shit\tin/ beginning\tH9003/{H7225G}\tHR/Ncfsa\t\t\tH7225G\t\t\tH9003=ב=in/{H7225G=רֵאשִׁית=: beginning»first:1_beginning}",
      "Dan.2.4#05=L\tמַלְכָּ֖א\tmal.Ka'\tO king\t{H4430}\tANcmsd\t\t\tH4430\t\t\t{H4430=מֶ֫לֶךְ=king}",
      'Jdg.16.25#02=Q(K)\t\t[ ]\t[ ]\t\t\tK= ki (כִּי) "for"\tL= כְּי\t\tH3588A\t\t',
      '1Ma.4.52#01=L\tאב\tab\tfather\t{H0001}\tHNcmsa\t\t\tH0001\t\t\t{H0001=אָב=father}',
    ].join('\n');

    const res = parseTahotText(sample, 'sample_tahot.txt');

    expect(res.tokens).toHaveLength(3);
    expect(res.tokens[0]?.bookCode).toBe('GEN');
    expect(res.tokens[0]?.surfaceForm).toBe('בְּ/רֵאשִׁ֖ית');
    expect(res.tokens[0]?.lemma).toBe('רֵאשִׁית');
    expect(res.tokens[0]?.strongNumber).toBe('H7225G');
    expect(res.tokens[0]?.languageCode).toBe('hebrew');

    expect(res.tokens[1]?.bookCode).toBe('DAN');
    expect(res.tokens[1]?.languageCode).toBe('aramaic');

    expect(res.stats.ketivWithoutQere).toBe(1);
    expect(res.stats.unmappedRefs).toBe(1);
    expect(res.quarantine.some((q) => q.reasonCode === 'ketiv_without_qere')).toBe(true);
    expect(
      res.quarantine.some(
        (q) =>
          q.reasonCode === 'unmapped_book_or_deuterocanonical' &&
          q.recordKey === '1Ma.4.52#01=L',
      ),
    ).toBe(true);
  });

  it('parseia TAGNT (incluindo versificações alternadas (), {}, []), TBES e TEGMC/TEHMC', () => {
    const tagntSample = [
      'Word & Type\tGreek\tEnglish translation\tdStrongs = Grammar\tDictionary form =  Gloss\teditions',
      'Jhn.1.1#01=NKO\tἘν (En)\tIn\tG1722=PREP\tἐν=in/on/among\tNA28+TR',
      'Mat.15.6{15.5}#01=k\tκαὶ (kai)\tand\tG2532=CONJ\tκαί=and\tTR+Byz',
      'Mat.17.15[17.14]#01=NKO\tκαὶ (kai)\tand\tG2532=CONJ\tκαί=and\tNA28+TR',
    ].join('\n');

    const nt = parseTagntText(tagntSample, 'sample_tagnt.txt');
    expect(nt.tokens).toHaveLength(3);
    expect(nt.tokens[0]?.bookCode).toBe('JOA');
    expect(nt.tokens[0]?.surfaceForm).toBe('Ἐν');
    expect(nt.tokens[0]?.transliteration).toBe('En');
    expect(nt.tokens[0]?.lemma).toBe('ἐν');
    expect(nt.tokens[0]?.strongNumber).toBe('G1722');
    expect(nt.tokens[0]?.morphologyCode).toBe('PREP');

    const lexSample =
      'H0001\tH0001G =\tH0001G\tאָב\tav\tH:N-M\tfather\t1) father of an individual';
    const lex = parseTbesLexicon(lexSample, 'hebrew', 'TBESH.txt');
    expect(lex.entries).toHaveLength(1);
    expect(lex.entries[0]?.lemma).toBe('אָב');
    expect(lex.entries[0]?.extendedStrong).toBe('H0001');

    const morphSample = [
      '$',
      'A-APF\tFunction=Adjective; Case=Accusative; Number=Plural; Gender=Feminine',
      '\tAdjective Accusative Plural Feminine',
      '\tDESCRIBING female people',
      '\t"giving _wise_ women"',
    ].join('\n');
    const morph = parseMorphologyExpansions(morphSample, 'greek', 'TEGMC.txt');
    expect(morph.entries).toHaveLength(1);
    expect(morph.entries[0]?.morphCode).toBe('A-APF');
  });
});
