import { describe, expect, it } from 'vitest';
import {
  compareBatchReferences,
  parseBlivreVplText,
  verifyBlivreCcByLicenseNotice,
} from '../src/ingestion/blivreParser.js';

describe('Parser Bíblia Livre / BLIVRE 2018 (eBible porbr2018 VPL)', () => {
  it('valida aviso de licença CC BY e bloqueia fontes BY-NC ou sem licença CC BY', () => {
    const ok = verifyBlivreCcByLicenseNotice(
      'Licença Creative Commons Atribuição 3.0 Brasil (http://creativecommons.org/licenses/by/3.0/br/).',
    );
    expect(ok.confirmed).toBe(true);

    const nc = verifyBlivreCcByLicenseNotice(
      'Licença Creative Commons Atribuição 4.0 CC BY-NC.',
    );
    expect(nc.confirmed).toBe(false);

    const missing = verifyBlivreCcByLicenseNotice('Todos os direitos reservados.');
    expect(missing.confirmed).toBe(false);
  });

  it('preserva texto literal com colchetes editoriais, detecta versículo vazio e lacunas sem corrigir silenciosamente', () => {
    const sample = [
      'GEN 1:1 No princípio criou Deus os céus e a terra.',
      'GEN 1:2 E a terra estava desordenada e vazia.',
      'MAR 5:18 E quando ele entrava no barco [Jesus ] falou.',
      'MAR 5:20 E foi embora, e começou a anunciar em Decápolis.',
      'ACT 28:28 Portanto seja conhecido por vós.',
      'ACT 28:29 ',
      'ACT 28:30 E Paulo ficou dois anos inteiros.',
      'REV 22:21 A graça do nosso Senhor Jesus Cristo [seja ] com todos vós . Amém!',
    ].join('\n');

    const parsed = parseBlivreVplText(sample);

    expect(parsed.totals.books).toBe(4);
    expect(parsed.totals.verses).toBe(7);
    expect(parsed.totals.emptyVerses).toBe(1);
    expect(parsed.totals.verseGaps).toBe(4); // MAR 1:1..5:18, MAR 5:19, ACT 28:28, REV 22:21
    expect(parsed.totals.versesWithEditorialBrackets).toBe(2);

    // Mapeamento canônico alinhado ao Lote 1 (REV -> APO)
    const revVerse = parsed.verses.find((v) => v.bookCode === 'APO');
    expect(revVerse?.verseText).toBe(
      'A graça do nosso Senhor Jesus Cristo [seja ] com todos vós . Amém!',
    );

    expect(
      parsed.anomalies.some(
        (a) =>
          a.category === 'empty_verse' &&
          a.bookCode === 'ACT' &&
          a.chapter === 28 &&
          a.verse === 29,
      ),
    ).toBe(true);

    expect(
      parsed.anomalies.some(
        (a) =>
          a.category === 'verse_gap' &&
          a.bookCode === 'MAR' &&
          a.chapter === 5 &&
          a.verse === 19,
      ),
    ).toBe(true);
  });

  it('compara referências estruturais entre Lote 1 e Lote 2 sem alterar nenhum lote', () => {
    const cmp = compareBatchReferences(
      ['GEN:1:1', 'MAR:5:19', 'ACT:28:29'],
      ['GEN:1:1', 'OSE:11:5', 'MAR:4:34'],
    );

    expect(cmp.lote1Count).toBe(3);
    expect(cmp.lote2Count).toBe(3);
    expect(cmp.commonCount).toBe(1);
    expect(cmp.onlyInLote1).toHaveLength(2);
    expect(cmp.onlyInLote2).toHaveLength(2);
  });
});
