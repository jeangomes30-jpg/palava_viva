import { describe, expect, it } from 'vitest';
import {
  ALMEIDA_1911_BOOKS,
  parseAlmeida1911Text,
} from '../src/ingestion/almeida1911Parser.js';

describe('Parser Almeida 1911 (Project Gutenberg #62383)', () => {
  it('preserva ortografia antiga, acentos e estrutura capítulo/versículo fielmente', () => {
    const sampleSource = [
      '*** START OF THE PROJECT GUTENBERG EBOOK A BIBLIA SAGRADA ***',
      '',
      'O PRIMEIRO LIVRO DE MOYSÉS CHAMADO GENESIS.',
      '',
      '_A creação do ceu e da terra._',
      '',
      '[Antes de Christo 4004]',
      '',
      '1 No [1] principio creou [2] Deus os céus e a terra.',
      '',
      '2 E a terra [3] era sem fórma e vasia; e _havia_ trevas sobre a face do',
      'abysmo: e o [4] Espirito de Deus se movia sobre a face das aguas.',
      '',
      '[1] Pro. 8.23.',
      '',
      '',
      '',
      '2 Assim os céus, e a terra e todo o seu exercito foram acabados.',
      '',
      '2 E havendo Deus acabado no dia setimo a sua obra, descançou.',
      '',
      'NOTAS',
    ].join('\n');

    const genesisOnly = [
      {
        ...ALMEIDA_1911_BOOKS[0]!,
        tocChapterCount: 2,
      },
    ];

    const parsed = parseAlmeida1911Text(sampleSource, genesisOnly);

    expect(parsed.totals.books).toBe(1);
    expect(parsed.totals.chapters).toBe(2);
    expect(parsed.totals.verses).toBe(4);
    expect(parsed.totals.duplicates).toBe(0);
    expect(parsed.totals.verseGaps).toBe(0);
    expect(parsed.totals.encodingIssues).toBe(0);

    expect(parsed.verses[0]?.chapter).toBe(1);
    expect(parsed.verses[0]?.verse).toBe(1);
    expect(parsed.verses[0]?.verseText).toBe(
      'No [1] principio creou [2] Deus os céus e a terra.',
    );

    expect(parsed.verses[1]?.verseText).toBe(
      'E a terra [3] era sem fórma e vasia; e _havia_ trevas sobre a face do abysmo: e o [4] Espirito de Deus se movia sobre a face das aguas.',
    );

    expect(parsed.verses[2]?.chapter).toBe(2);
    expect(parsed.verses[2]?.verse).toBe(1);
    expect(parsed.verses[3]?.chapter).toBe(2);
    expect(parsed.verses[3]?.verse).toBe(2);
  });

  it('reconhece acrósticos hebraicos de Lamentações e reporta duplicados e lacunas sem corrigir silenciosamente', () => {
    const sampleSource = [
      '*** START OF THE PROJECT GUTENBERG EBOOK ***',
      'LAMENTAÇÕES DE JEREMIAS.',
      '',
      'ALEPH. 1 Como _assim_ solitaria está assentada aquella cidade!',
      '',
      'KOPH. 2 Chamei os meus amadores.',
      '',
      'RESCH. 3 Olha, Senhor. 4 Texto fundido na mesma linha.',
      '',
      'TAU. 5 Venha todo o seu mal.',
      '',
      '3 Paragrafo com numero duplicado na fonte.',
      '',
      'NOTAS',
    ].join('\n');

    const lamSpec = ALMEIDA_1911_BOOKS.find((b) => b.bookCode === 'LAM')!;
    const parsed = parseAlmeida1911Text(sampleSource, [
      { ...lamSpec, tocChapterCount: 1 },
    ]);

    expect(parsed.totals.verses).toBe(4);
    expect(parsed.totals.duplicates).toBe(1);
    expect(parsed.totals.verseGaps).toBe(1);
    expect(parsed.verses[0]?.acrosticLetter).toBe('ALEPH');
    expect(parsed.verses[3]?.acrosticLetter).toBe('TAU');
    expect(
      parsed.anomalies.some((a) => a.category === 'duplicate_verse_number'),
    ).toBe(true);
    expect(parsed.anomalies.some((a) => a.category === 'verse_gap')).toBe(true);
  });
});
