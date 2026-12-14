import { createWriteStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import PDFDocument from 'pdfkit';
import type { StepBibleQuarantineItem } from './stepbibleParser.js';

export interface FileChecksumRecord {
  readonly localFileName: string;
  readonly datasetGroup: string;
  readonly repoPath: string;
  readonly rawUrl: string;
  readonly bytes: number;
  readonly sha256: string;
  readonly licenseHeader: string;
}

export interface BookTokenSummary {
  readonly bookOrder: number;
  readonly bookCode: string;
  readonly bookName: string;
  readonly testament: 'old_testament' | 'new_testament';
  readonly tokenCount: number;
  readonly distinctVerses: number;
}

export interface StepBibleVerseCoverage {
  readonly batchLabel: string;
  readonly stepbibleDistinctVerses: number;
  readonly matchedInStaging: number;
  readonly pendingVersesCount: number;
  readonly samplePendingRefs: readonly string[];
}

export interface StepBibleSampleVerification {
  readonly group: string;
  readonly sourceRefRaw: string;
  readonly canonicalRef: string;
  readonly languageCode: string;
  readonly surfaceForm: string;
  readonly transliteration: string | null;
  readonly lemma: string | null;
  readonly strongNumber: string | null;
  readonly morphologyCode: string | null;
  readonly exactMatch: boolean;
  readonly statusOk: boolean;
}

export interface StepBibleReviewReportData {
  readonly batchCode: string;
  readonly batchReused: boolean;
  readonly repoUrl: string;
  readonly commitSha: string;
  readonly licenseCode: string;
  readonly licenseDisplay: string;
  readonly attributionText: string;
  readonly baseVersion: string;
  readonly collectedAtIso: string;
  readonly files: readonly FileChecksumRecord[];
  readonly totals: {
    readonly totalTokens: number;
    readonly otTokens: number;
    readonly ntTokens: number;
    readonly hebrewTokens: number;
    readonly aramaicTokens: number;
    readonly greekTokens: number;
    readonly distinctBooks: number;
    readonly distinctVerses: number;
    readonly uniqueLemmas: number;
    readonly uniqueStrongs: number;
    readonly lexiconHebrewEntries: number;
    readonly lexiconGreekEntries: number;
    readonly morphHebrewEntries: number;
    readonly morphGreekEntries: number;
    readonly tokensWithoutLemma: number;
    readonly tokensWithoutStrong: number;
    readonly tokensWithoutMorph: number;
    readonly ketivWithoutQere: number;
    readonly duplicates: number;
    readonly unmappedRefs: number;
    readonly encodingIssues: number;
  };
  readonly bookSummaries: readonly BookTokenSummary[];
  readonly coverageLote1: StepBibleVerseCoverage;
  readonly coverageLote2: StepBibleVerseCoverage;
  readonly quarantineItems: readonly StepBibleQuarantineItem[];
  readonly sampleVerifications: readonly StepBibleSampleVerification[];
  readonly dbIntegrity: {
    readonly stagingWordTokens: number;
    readonly stagingLexiconEntries: number;
    readonly stagingMorphologyCodes: number;
    readonly stagingQuarantineRecords: number;
    readonly lote1AlmeidaStaging: number;
    readonly lote2BlivreStaging: number;
    readonly lote3XrefsStaging: number;
    readonly lote3PlacesStaging: number;
    readonly publishedTotalAllTables: number;
  };
}

export function buildStepBibleReviewMarkdown(
  data: StepBibleReviewReportData,
): string {
  const { totals } = data;
  const samplesOk = data.sampleVerifications.filter((s) => s.exactMatch && s.statusOk).length;

  const lines: string[] = [
    '# Relatório de Revisão Humana — Lote 4 (STEPBible-Data em Staging)',
    '',
    '> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**',
    `> Nenhuma tabela publicada recebeu dados (\`publishedTotalAllTables = ${data.dbIntegrity.publishedTotalAllTables}\`).`,
    `> Lotes anteriores preservados intactos em staging: Lote 1 Almeida 1911 (\`${data.dbIntegrity.lote1AlmeidaStaging}\`), Lote 2 Bíblia Livre (\`${data.dbIntegrity.lote2BlivreStaging}\`), Lote 3 OpenBible XRefs (\`${data.dbIntegrity.lote3XrefsStaging}\`) e Lugares (\`${data.dbIntegrity.lote3PlacesStaging}\`).`,
    '',
    '---',
    '',
    '## 1. Repositório, Licença CC BY 4.0, Atribuição e Checksums dos Arquivos Originais',
    '',
    '| Campo | Valor |',
    '| --- | --- |',
    `| Lote (\`batch_code\`) | \`${data.batchCode}\` (${data.batchReused ? 'lote existente reutilizado/atualizado com idempotência' : 'novo lote criado em staging'}) |`,
    `| Repositório Oficial | ${data.repoUrl} |`,
    `| Commit Fixado | \`${data.commitSha}\` |`,
    `| Licença Verificada | \`${data.licenseCode}\` — ${data.licenseDisplay} |`,
    `| Atribuição Obrigatória | ${data.attributionText} |`,
    `| Versão da Base | \`${data.baseVersion}\` |`,
    `| Data da Coleta (UTC) | \`${data.collectedAtIso}\` |`,
    `| Status dos Registros em Staging | \`aguardando_revisao\` |`,
    '',
    '### Arquivos Originais Carregados (10 arquivos CC BY 4.0)',
    '',
    '| Grupo | Arquivo | Tamanho (bytes) | SHA-256 | Cabeçalho de Licença |',
    '| --- | --- | --- | --- | --- |',
  ];

  for (const f of data.files) {
    lines.push(
      `| \`${f.datasetGroup}\` | \`${f.localFileName}\` | ${f.bytes.toLocaleString('pt-BR')} | \`${f.sha256}\` | ${f.licenseHeader.replace(/\|/g, '\\|')} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 2. Totais Gerais e Validação de Integridade',
    '',
    '| Indicador | Resultado |',
    '| --- | --- |',
    `| Total de tokens originais em \`staging_word_tokens\` | **${data.dbIntegrity.stagingWordTokens.toLocaleString('pt-BR')}** (${totals.distinctBooks} livros; ${totals.distinctVerses.toLocaleString('pt-BR')} versículos distintos) |`,
    `| Tokens Antigo Testamento (\`TAHOT\`) | **${totals.otTokens.toLocaleString('pt-BR')}** (Hebraico: ${totals.hebrewTokens.toLocaleString('pt-BR')} ; Aramaico: ${totals.aramaicTokens.toLocaleString('pt-BR')}) |`,
    `| Tokens Novo Testamento (\`TAGNT\`) | **${totals.ntTokens.toLocaleString('pt-BR')}** (Grego: ${totals.greekTokens.toLocaleString('pt-BR')}) |`,
    `| Lemas únicos | **${totals.uniqueLemmas.toLocaleString('pt-BR')}** |`,
    `| Números de Strong únicos | **${totals.uniqueStrongs.toLocaleString('pt-BR')}** |`,
    `| Entradas léxicas em \`staging_lexicon_entries\` | **${data.dbIntegrity.stagingLexiconEntries.toLocaleString('pt-BR')}** (\`TBESH\`: ${totals.lexiconHebrewEntries.toLocaleString('pt-BR')} ; \`TBESG\`: ${totals.lexiconGreekEntries.toLocaleString('pt-BR')}) |`,
    `| Códigos morfológicos em \`staging_morphology_codes\` | **${data.dbIntegrity.stagingMorphologyCodes.toLocaleString('pt-BR')}** (\`TEHMC\`: ${totals.morphHebrewEntries.toLocaleString('pt-BR')} ; \`TEGMC\`: ${totals.morphGreekEntries.toLocaleString('pt-BR')}) |`,
    `| Tokens sem lema / sem Strong / sem morfologia | **${totals.tokensWithoutLemma}** / **${totals.tokensWithoutStrong}** / **${totals.tokensWithoutMorph}** *(inclui ${totals.ketivWithoutQere} ocorrências massoréticas \`=Q(K)\` Ketiv velo Qere)* |`,
    `| Duplicados / referências não mapeadas / erros Unicode | **${totals.duplicates}** / **${totals.unmappedRefs}** / **${totals.encodingIssues}** |`,
    `| Registros em quarentena do Lote 4 (\`staging_quarantine_records\`) | **${data.dbIntegrity.stagingQuarantineRecords}** |`,
    '',
    '---',
    '',
    '## 3. Cobertura de Versículos em Relação aos Lotes 1 e 2 (Somente Relatório)',
    '',
    '*Comparação somente leitura — nenhum lote foi alterado.*',
    '',
    '| Lote Comparado | Versículos Distintos STEPBible | Existentes em Staging | Pendentes / Divergência de Versificação | Exemplos Pendentes |',
    '| --- | --- | --- | --- | --- |',
    `| ${data.coverageLote1.batchLabel} | ${data.coverageLote1.stepbibleDistinctVerses} | **${data.coverageLote1.matchedInStaging}** | **${data.coverageLote1.pendingVersesCount}** | ${data.coverageLote1.samplePendingRefs.join(', ') || '—'} |`,
    `| ${data.coverageLote2.batchLabel} | ${data.coverageLote2.stepbibleDistinctVerses} | **${data.coverageLote2.matchedInStaging}** | **${data.coverageLote2.pendingVersesCount}** | ${data.coverageLote2.samplePendingRefs.join(', ') || '—'} |`,
    '',
    '---',
    '',
    '## 4. Quarentena: Conjuntos Excluídos por Licença e Anomalias da Fonte',
    '',
    '| # | Tipo | Chave | Motivo | Descrição |',
    '| --- | --- | --- | --- | --- |',
  );

  data.quarantineItems.forEach((q, idx) => {
    lines.push(
      `| ${idx + 1} | \`${q.datasetKind}\` | \`${q.recordKey}\` | \`${q.reasonCode}\` | ${q.description.replace(/\|/g, '\\|')} |`,
    );
  });

  lines.push(
    '',
    '---',
    '',
    `## 5. Conferência Literal: Fonte Original vs. Banco Staging (${samplesOk}/${data.sampleVerifications.length} OK)`,
    '',
    '| # | Grupo | Ref. Fonte | Ref. Canônica | Idioma | Forma Original | Transliteração | Lema | Strong | Morfologia | Resultado |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  );

  data.sampleVerifications.forEach((s, idx) => {
    lines.push(
      `| ${idx + 1} | ${s.group} | \`${s.sourceRefRaw}\` | ${s.canonicalRef} | ${s.languageCode} | ${s.surfaceForm || '*(vazio Q(K))*'} | ${s.transliteration ?? '—'} | ${s.lemma ?? '—'} | \`${s.strongNumber ?? '—'}\` | \`${s.morphologyCode ?? '—'}\` | ${s.exactMatch && s.statusOk ? 'OK (`aguardando_revisao`)' : 'FALHA'} |`,
    );
  });

  lines.push(
    '',
    '---',
    '',
    '## 6. Totais de Tokens por Livro (66 Livros)',
    '',
    '| # | Código | Livro | Testamento | Tokens Originais | Versículos Distintos |',
    '| --- | --- | --- | --- | --- | --- |',
  );

  for (const b of data.bookSummaries) {
    lines.push(
      `| ${b.bookOrder} | \`${b.bookCode}\` | ${b.bookName} | ${b.testament === 'old_testament' ? 'AT' : 'NT'} | ${b.tokenCount.toLocaleString('pt-BR')} | ${b.distinctVerses} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 7. Decisão de Revisão Humana (Pastor / Teólogo)',
    '',
    '- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar revisão humana das licenças verificadas (confirmação da exclusão do `TTESV CC BY-NC` e `Arabic Bibles CC BY-SA`), das 14 ocorrências massoréticas `=Q(K)` em quarentena e das diferenças de versificação frente aos Lotes 1 e 2.',
    '',
    '### Decisão do Revisor',
    '',
    '- [ ] **Aprovar** para publicação (lote validado integralmente)',
    '- [ ] **Rejeitar** lote em staging',
    '- [ ] **Ajustar** antes de publicar (registrar diretrizes abaixo)',
    '',
    '### Parecer e Assinatura',
    '',
    '- **Nome do Pastor / Teólogo Revisor:** ______________________________________________',
    '- **Observações / Diretrizes de Ajuste:** ___________________________________________',
    '- **Assinatura:** __________________________________________________________________',
    '- **Data:** ____ / ____ / ________',
    '',
  );

  return lines.join('\n');
}

function drawCheckbox(
  doc: PDFKit.PDFDocument,
  fontBold: string,
  x: number,
  y: number,
  label: string,
): void {
  doc.rect(x, y + 1, 10, 10).lineWidth(1).strokeColor('#1f2937').stroke();
  doc.font(fontBold).fontSize(9.5).fillColor('#111827').text(label, x + 16, y + 1);
}

export async function generateStepBibleReviewPdf(
  data: StepBibleReviewReportData,
  outputPath: string,
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 40,
      bufferPages: true,
      info: {
        Title: 'Relatório de Revisão — STEPBible-Data em Staging (Lote 4)',
        Author: 'Palavra Viva — Governança de Dados Bíblicos',
      },
    });

    const stream = createWriteStream(outputPath);
    stream.on('finish', resolvePromise);
    stream.on('error', rejectPromise);
    doc.on('error', rejectPromise);
    doc.pipe(stream);

    // Usa Arial TrueType do sistema (suporte completo a Hebraico, Grego e Português) com fallback para Helvetica
    const arialPath = 'C:/Windows/Fonts/arial.ttf';
    const arialBoldPath = 'C:/Windows/Fonts/arialbd.ttf';
    const fontRegular = existsSync(arialPath) ? 'ArialUnicode' : 'Helvetica';
    const fontBold = existsSync(arialBoldPath) ? 'ArialUnicodeBold' : 'Helvetica-Bold';
    if (fontRegular === 'ArialUnicode') {
      doc.registerFont('ArialUnicode', arialPath);
    }
    if (fontBold === 'ArialUnicodeBold') {
      doc.registerFont('ArialUnicodeBold', arialBoldPath);
    }

    const { totals } = data;
    const samplesOk = data.sampleVerifications.filter((s) => s.exactMatch && s.statusOk).length;

    const ensureSpace = (needed: number): void => {
      if (doc.y + needed > doc.page.height - 52) doc.addPage();
    };

    const sectionTitle = (title: string): void => {
      ensureSpace(34);
      doc.moveDown(0.6);
      doc.font(fontBold).fontSize(11.5).fillColor('#1e3a5f').text(title);
      doc
        .moveTo(doc.page.margins.left, doc.y + 2)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y + 2)
        .lineWidth(0.75)
        .strokeColor('#cbd5e1')
        .stroke();
      doc.moveDown(0.35);
      doc.fillColor('#111827').font(fontRegular).fontSize(8.3);
    };

    doc.font(fontBold).fontSize(15).fillColor('#0f172a').text('PALAVRA VIVA — RELATÓRIO DE REVISÃO HUMANA');
    doc.font(fontRegular).fontSize(10).fillColor('#334155').text('Lote 4: STEPBible-Data (Camada de Estudo do Esdras) em Staging');
    doc.moveDown(0.45);

    const bannerY = doc.y;
    doc
      .rect(doc.page.margins.left, bannerY, doc.page.width - 80, 34)
      .fillColor('#fef3c7')
      .fill()
      .strokeColor('#d97706')
      .lineWidth(1)
      .stroke();
    doc
      .font(fontBold)
      .fontSize(9.2)
      .fillColor('#92400e')
      .text(
        'DECISÃO TÉCNICA ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA (PASTOR/TEÓLOGO)',
        doc.page.margins.left + 10,
        bannerY + 6,
        { width: doc.page.width - 100 },
      );
    doc
      .font(fontRegular)
      .fontSize(8)
      .fillColor('#78350f')
      .text(
        `Tokens: ${data.dbIntegrity.stagingWordTokens} | Léxicos: ${data.dbIntegrity.stagingLexiconEntries} | Morfologia: ${data.dbIntegrity.stagingMorphologyCodes} | Publicados: ${data.dbIntegrity.publishedTotalAllTables}`,
        doc.page.margins.left + 10,
        bannerY + 20,
        { width: doc.page.width - 100 },
      );
    doc.y = bannerY + 42;

    sectionTitle('1. Repositório, Licença CC BY 4.0, Atribuição e Checksums');
    const metaLines: Array<[string, string]> = [
      ['Lote', `${data.batchCode} (${data.batchReused ? 'reutilizado' : 'novo'}) | Versão: ${data.baseVersion}`],
      ['Repositório / Commit', `${data.repoUrl} @ ${data.commitSha}`],
      ['Licença', `${data.licenseCode} — ${data.licenseDisplay}`],
      ['Atribuição', data.attributionText],
      ['Data da Coleta (UTC)', `${data.collectedAtIso} | Status em staging: aguardando_revisao`],
    ];
    for (const [k, v] of metaLines) {
      ensureSpace(14);
      doc.font(fontBold).fontSize(8).fillColor('#1f2937').text(`${k}: `, { continued: true });
      doc.font(fontRegular).fillColor('#111827').text(v);
    }
    doc.moveDown(0.25);
    for (const f of data.files) {
      ensureSpace(12);
      doc
        .font(fontRegular)
        .fontSize(7.4)
        .fillColor('#334155')
        .text(`• [${f.datasetGroup}] ${f.localFileName} (${f.bytes.toLocaleString('pt-BR')} B) | SHA-256: ${f.sha256}`);
    }

    sectionTitle('2. Totais, Cobertura vs. Lotes 1 e 2 e Quarentena');
    const summaryLines = [
      `Tokens em staging: ${data.dbIntegrity.stagingWordTokens} (${totals.distinctBooks} livros; ${totals.distinctVerses} versículos) — AT: ${totals.otTokens} (Heb: ${totals.hebrewTokens}, Aram: ${totals.aramaicTokens}) | NT: ${totals.ntTokens} (Grego: ${totals.greekTokens}).`,
      `Lemas únicos: ${totals.uniqueLemmas} | Números de Strong únicos: ${totals.uniqueStrongs}.`,
      `Léxicos Strong: ${data.dbIntegrity.stagingLexiconEntries} (TBESH: ${totals.lexiconHebrewEntries} ; TBESG: ${totals.lexiconGreekEntries}) | Códigos morfológicos: ${data.dbIntegrity.stagingMorphologyCodes} (TEHMC: ${totals.morphHebrewEntries} ; TEGMC: ${totals.morphGreekEntries}).`,
      `Sem lema: ${totals.tokensWithoutLemma} | Sem Strong: ${totals.tokensWithoutStrong} | Sem morfologia: ${totals.tokensWithoutMorph} (inclui ${totals.ketivWithoutQere} casos massoréticos =Q(K) Ketiv velo Qere).`,
      `Duplicados: ${totals.duplicates} | Não mapeados: ${totals.unmappedRefs} | Erros Unicode: ${totals.encodingIssues}.`,
      `Cobertura versículos vs Lote 1 (Almeida 1911): ${data.coverageLote1.matchedInStaging}/${data.coverageLote1.stepbibleDistinctVerses} (${data.coverageLote1.pendingVersesCount} pendentes).`,
      `Cobertura versículos vs Lote 2 (Bíblia Livre): ${data.coverageLote2.matchedInStaging}/${data.coverageLote2.stepbibleDistinctVerses} (${data.coverageLote2.pendingVersesCount} pendentes).`,
      `Lotes anteriores intactos: Lote 1=${data.dbIntegrity.lote1AlmeidaStaging}, Lote 2=${data.dbIntegrity.lote2BlivreStaging}, Lote 3 XRefs=${data.dbIntegrity.lote3XrefsStaging}, Lugares=${data.dbIntegrity.lote3PlacesStaging} | Publicados=0.`,
    ];
    for (const s of summaryLines) {
      ensureSpace(14);
      doc.font(fontRegular).fontSize(8).fillColor('#111827').text(`• ${s}`);
    }

    sectionTitle(`3. Quarentena e Conjuntos Excluídos (${data.quarantineItems.length} registros)`);
    data.quarantineItems.forEach((q, idx) => {
      ensureSpace(22);
      doc
        .font(fontBold)
        .fontSize(7.8)
        .fillColor('#991b1b')
        .text(`${idx + 1}. [${q.datasetKind} / ${q.reasonCode}] ${q.recordKey}`);
      doc.font(fontRegular).fontSize(7.6).fillColor('#111827').text(q.description);
    });

    sectionTitle(`4. Conferência Literal de Amostras (${samplesOk}/${data.sampleVerifications.length} OK)`);
    for (const s of data.sampleVerifications) {
      ensureSpace(13);
      const ok = s.exactMatch && s.statusOk;
      doc
        .font(fontRegular)
        .fontSize(7.5)
        .fillColor(ok ? '#166534' : '#991b1b')
        .text(
          `[${ok ? 'OK' : 'FALHA'}] (${s.group}) ${s.sourceRefRaw} [${s.canonicalRef}] | ${s.surfaceForm || '(vazio Q(K))'} (${s.transliteration ?? '—'}) | lema=${s.lemma ?? '—'} | Strong=${s.strongNumber ?? '—'} | morph=${s.morphologyCode ?? '—'}`,
        );
    }

    sectionTitle('5. Totais por Livro (66 Livros)');
    const leftBooks = data.bookSummaries.slice(0, 33);
    const rightBooks = data.bookSummaries.slice(33, 66);
    ensureSpace(30);
    let tableY = doc.y;
    const renderBook = (b: BookTokenSummary | undefined, x: number, y: number): void => {
      if (!b) return;
      doc.font(fontRegular).fontSize(7.3).fillColor('#111827');
      doc.text(`${b.bookOrder}. ${b.bookCode}`, x, y, { width: 42, lineBreak: false });
      doc.text(b.bookName, x + 44, y, { width: 105, lineBreak: false, ellipsis: true });
      doc.text(`${b.tokenCount.toLocaleString('pt-BR')} tok / ${b.distinctVerses} v`, x + 150, y, {
        width: 102,
        align: 'right',
        lineBreak: false,
      });
    };
    for (let i = 0; i < 33; i++) {
      if (tableY > doc.page.height - 54) {
        doc.addPage();
        tableY = doc.y;
      }
      renderBook(leftBooks[i], 40, tableY);
      renderBook(rightBooks[i], 300, tableY);
      tableY += 11;
    }
    doc.y = tableY + 8;
    doc.x = doc.page.margins.left;

    ensureSpace(175);
    sectionTitle('6. Decisão de Revisão Humana e Assinatura');
    doc
      .font(fontRegular)
      .fontSize(8.8)
      .fillColor('#111827')
      .text(
        'Recomendação técnica atual: NÃO PUBLICAR ainda. Somente após análise e aprovação registrada abaixo o Lote 4 poderá ser promovido às tabelas publicadas.',
      );
    doc.moveDown(0.6);

    const cbY = doc.y;
    drawCheckbox(doc, fontBold, 44, cbY, 'Aprovar para publicação');
    drawCheckbox(doc, fontBold, 210, cbY, 'Rejeitar lote');
    drawCheckbox(doc, fontBold, 330, cbY, 'Ajustar antes de publicar');
    doc.y = cbY + 26;
    doc.x = doc.page.margins.left;

    const fields = [
      'Nome completo do Pastor / Teólogo Revisor: _______________________________________________________',
      'Observações / Diretrizes de Ajuste: ______________________________________________________________',
      '__________________________________________________________________________________________________',
      'Assinatura: ______________________________________________________    Data: ____ / ____ / ________',
    ];
    doc.font(fontRegular).fontSize(9.2).fillColor('#111827');
    for (const f of fields) {
      doc.text(f);
      doc.moveDown(0.75);
    }

    const pageRange = doc.bufferedPageRange();
    for (let i = 0; i < pageRange.count; i++) {
      doc.switchToPage(i);
      doc
        .font(fontRegular)
        .fontSize(7.4)
        .fillColor('#64748b')
        .text(
          `Palavra Viva — Revisão STEPBible-Data (Lote 4 Staging) | Página ${i + 1} de ${pageRange.count}`,
          40,
          doc.page.height - 28,
          { width: doc.page.width - 80, align: 'center' },
        );
    }

    doc.end();
  });
}

export async function writeStepBibleReviewReports(
  data: StepBibleReviewReportData,
  markdownPath: string,
  pdfPath: string,
): Promise<void> {
  mkdirSync(dirname(markdownPath), { recursive: true });
  writeFileSync(markdownPath, buildStepBibleReviewMarkdown(data), 'utf-8');
  await generateStepBibleReviewPdf(data, pdfPath);
}
