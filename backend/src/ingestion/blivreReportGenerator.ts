import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import PDFDocument from 'pdfkit';
import type {
  BatchReferenceComparison,
  BlivreBookSummary,
  BlivreParseAnomaly,
  BlivreParseResult,
} from './blivreParser.js';

export interface BlivreSampleVerificationRow {
  readonly scope: 'inicio' | 'meio' | 'fim' | 'livro';
  readonly reference: string;
  readonly bookCode: string;
  readonly chapter: number;
  readonly verse: number;
  readonly exactMatch: boolean;
  readonly reviewStatusOk: boolean;
  readonly attributionOk: boolean;
  readonly metadataOk: boolean;
}

export interface BlivreReviewReportData {
  readonly batchCode: string;
  readonly batchReused: boolean;
  readonly translationEdition: string;
  readonly sourceName: string;
  readonly sourceUrl: string;
  readonly sourceDetailsUrl: string;
  readonly licenseCode: string;
  readonly licenseDisplay: string;
  readonly attributionText: string;
  readonly baseVersion: string;
  readonly collectedAtIso: string;
  readonly zipBytes: number;
  readonly zipChecksumSha256: string;
  readonly txtBytes: number;
  readonly txtChecksumSha256: string;
  readonly embeddingStatus: 'embeddings_pendentes' | 'gerado' | 'erro';
  readonly embeddingReason: string;
  readonly stagingRowsInDb: number;
  readonly lote1StagingRowsInDb: number;
  readonly publishedRowsInDb: number;
  readonly parseResult: BlivreParseResult;
  readonly comparisonWithLote1: BatchReferenceComparison;
  readonly sampleVerifications: readonly BlivreSampleVerificationRow[];
}

export function buildBlivreReviewMarkdown(data: BlivreReviewReportData): string {
  const { totals, bookSummaries, anomalies } = data.parseResult;
  const cmp = data.comparisonWithLote1;
  const passedSamples = data.sampleVerifications.filter(
    (s) => s.exactMatch && s.reviewStatusOk && s.attributionOk && s.metadataOk,
  ).length;
  const allSamplesPassed = passedSamples === data.sampleVerifications.length;

  const lines: string[] = [
    '# Relatório de Revisão Humana — Lote 2 (Bíblia Livre / BLIVRE 2018 em Staging)',
    '',
    '> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**',
    `> Nenhum versículo foi promovido para a base publicada (\`published_scripture_verses = ${data.publishedRowsInDb}\`). O Lote 1 (Almeida 1911) permanece intacto e separado em staging (${data.lote1StagingRowsInDb} registros).`,
    '',
    '---',
    '',
    '## 1. Identificação da Fonte, Licença CC BY, Atribuição e Checksums',
    '',
    '| Campo | Valor |',
    '| --- | --- |',
    `| Lote (\`batch_code\`) | \`${data.batchCode}\` (${data.batchReused ? 'lote existente reutilizado/atualizado com idempotência' : 'novo lote criado em staging'}) |`,
    `| Tradução / Edição | ${data.translationEdition} |`,
    `| Fonte Oficial | ${data.sourceName} |`,
    `| URL do Pacote Original | ${data.sourceUrl} |`,
    `| Página de Detalhes e Licença | ${data.sourceDetailsUrl} |`,
    `| Licença Verificada | \`${data.licenseCode}\` — ${data.licenseDisplay} |`,
    `| Texto de Atribuição Obrigatório | ${data.attributionText} |`,
    `| Versão da Base | \`${data.baseVersion}\` |`,
    `| Data da Coleta (UTC) | \`${data.collectedAtIso}\` |`,
    `| SHA-256 do Arquivo Original (\`.zip\`, ${data.zipBytes.toLocaleString('pt-BR')} bytes) | \`${data.zipChecksumSha256}\` |`,
    `| SHA-256 do Texto VPL (\`porbr2018_vpl.txt\`, ${data.txtBytes.toLocaleString('pt-BR')} bytes) | \`${data.txtChecksumSha256}\` |`,
    `| Status dos Registros em Staging | \`aguardando_revisao\` (com crédito CC BY salvo em \`attribution_text\` de cada versículo) |`,
    `| Status de Embeddings | \`${data.embeddingStatus}\` — ${data.embeddingReason} |`,
    '',
    '> **Nota jurídica de precisão de licença:** O briefing mencionava `CC BY 4.0`, porém a verificação direta nas duas fontes oficiais (`github.com/blivre/BibliaLivre` e `eBible.org/porbr2018`) confirmou que a licença oficial da edição de fevereiro de 2018 é **Creative Commons Atribuição 3.0 Brasil (`CC BY 3.0 BR`)** — licença CC BY permissiva, com uso comercial e redistribuição autorizados mediante atribuição obrigatória aos autores, sem cláusula `NC`. O código `CC_BY_3_0_BR` foi registrado fielmente para evitar rotulagem imprecisa.',
    '',
    '---',
    '',
    '## 2. Resumo Quantitativo e Validação Estrutural',
    '',
    '| Indicador | Resultado |',
    '| --- | --- |',
    `| Livros parseados | **${totals.books}** (39 AT + 27 NT) |`,
    `| Capítulos parseados | **${totals.chapters}** |`,
    `| Linhas lidas na fonte VPL | **${totals.rawSourceLines}** |`,
    `| Versículos válidos carregados em \`staging_scripture_verses\` (Lote 2) | **${data.stagingRowsInDb}** |`,
    `| Versículos em \`published_scripture_verses\` | **${data.publishedRowsInDb}** (base publicada preservada vazia) |`,
    `| Duplicados detectados | **${totals.duplicates}** |`,
    `| Lacunas de capítulo | **${totals.chapterGaps}** |`,
    `| Lacunas de versículo | **${totals.verseGaps}** |`,
    `| Registros vazios na fonte (omitidos, sem preenchimento artificial) | **${totals.emptyVerses}** |`,
    `| Linhas fora do padrão / livros desconhecidos | **${totals.invalidLines}** |`,
    `| Problemas de codificação UTF-8 / caracteres inválidos | **${totals.encodingIssues}** |`,
    `| Versículos com colchetes editoriais (\`[palavra ]\`) preservados literalmente | **${totals.versesWithEditorialBrackets}** |`,
    `| Versículos com parênteses (\`(...)\`) preservados literalmente | **${totals.versesWithParentheses}** |`,
    '',
    '---',
    '',
    '## 3. Anomalias Detectadas na Fonte (para Decisão do Revisor)',
    '',
  ];

  if (anomalies.length === 0) {
    lines.push('Nenhuma anomalia detectada.');
  } else {
    lines.push(
      '| # | Categoria | Referência | Linha na Fonte | Descrição |',
      '| --- | --- | --- | --- | --- |',
    );
    anomalies.forEach((a: BlivreParseAnomaly, idx: number) => {
      const ref =
        a.chapter !== undefined && a.verse !== undefined
          ? `${a.bookName} ${a.chapter}:${a.verse}`
          : a.bookName;
      const lineStr = a.sourceLine !== undefined ? String(a.sourceLine) : '—';
      lines.push(
        `| ${idx + 1} | \`${a.category}\` | ${ref} | ${lineStr} | ${a.description.replace(/\|/g, '\\|')} |`,
      );
    });
  }

  lines.push(
    '',
    '---',
    '',
    '## 4. Comparação Estrutural de Referências: Lote 1 (Almeida 1911) vs. Lote 2 (Bíblia Livre)',
    '',
    '*Comparação estritamente informativa em staging — nenhum lote foi alterado silenciosamente.*',
    '',
    '| Métrica | Quantidade |',
    '| --- | --- |',
    `| Referências em staging no Lote 1 (Almeida 1911) | **${cmp.lote1Count}** |`,
    `| Referências em staging no Lote 2 (Bíblia Livre) | **${cmp.lote2Count}** |`,
    `| Referências em comum | **${cmp.commonCount}** |`,
    `| Presentes apenas no Lote 1 (Almeida 1911) | **${cmp.onlyInLote1.length}** |`,
    `| Presentes apenas no Lote 2 (Bíblia Livre) | **${cmp.onlyInLote2.length}** |`,
    '',
    '### Presentes apenas no Lote 1 (Almeida 1911) e ausentes no Lote 2 (Bíblia Livre)',
    '',
    ...(cmp.onlyInLote1.length > 0
      ? cmp.onlyInLote1.map((r) => `- ${r}`)
      : ['- Nenhuma']),
    '',
    '### Presentes apenas no Lote 2 (Bíblia Livre) e ausentes no Lote 1 (Almeida 1911)',
    '',
    ...(cmp.onlyInLote2.length > 0
      ? cmp.onlyInLote2.map((r) => `- ${r}`)
      : ['- Nenhuma']),
    '',
    '---',
    '',
    '## 5. Conferência Literal: Fonte Original vs. Banco Staging',
    '',
    `Foram conferidas **${data.sampleVerifications.length} amostras literais** (início, meio e fim da Bíblia + pelo menos 1 versículo de cada um dos 66 livros), validando texto byte a byte, \`attribution_text\` CC BY, \`license_code = 'CC_BY_3_0_BR'\` e \`review_status = 'aguardando_revisao'\`.`,
    '',
    `- **Resultado geral:** ${passedSamples}/${data.sampleVerifications.length} conferências literais **${allSamplesPassed ? 'OK' : 'COM DIVERGÊNCIA'}**`,
    '',
    '| Escopo | Referência | Texto Literal | Crédito CC BY e Status |',
    '| --- | --- | --- | --- |',
  );

  for (const s of data.sampleVerifications) {
    lines.push(
      `| ${s.scope} | ${s.reference} | ${s.exactMatch ? 'OK' : 'DIVERGÊNCIA'} | ${s.attributionOk && s.reviewStatusOk && s.metadataOk ? 'OK (`aguardando_revisao`)' : 'FALHA'} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 6. Totais por Livro (66 Livros)',
    '',
    '| # | Cód. Canônico | Cód. Fonte | Livro (BLIVRE) | Testamento | Capítulos | Versículos |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  );

  for (const b of bookSummaries) {
    lines.push(
      `| ${b.bookOrder} | \`${b.bookCode}\` | \`${b.sourceBookCode}\` | ${b.bookName} | ${b.testament === 'old_testament' ? 'AT' : 'NT'} | ${b.parsedChapters} | ${b.parsedVerses} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 7. Decisão de Revisão Humana (Pastor / Teólogo)',
    '',
    '- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar revisão humana da licença (`CC BY 3.0 BR`), das 2 anomalias da fonte (`Marcos 5:19` fundido em `5:18` e `Atos 28:29` vazio no arquivo VPL), das diferenças estruturais com o Lote 1 e da preservação dos colchetes editoriais `[...]` antes de qualquer publicação.',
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
  x: number,
  y: number,
  label: string,
): void {
  doc.rect(x, y + 1, 10, 10).lineWidth(1).strokeColor('#1f2937').stroke();
  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .fillColor('#111827')
    .text(label, x + 16, y + 1);
}

export async function generateBlivreReviewPdf(
  data: BlivreReviewReportData,
  outputPath: string,
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 42,
      bufferPages: true,
      info: {
        Title: 'Relatório de Revisão — Bíblia Livre (BLIVRE 2018) em Staging (Lote 2)',
        Author: 'Palavra Viva — Governança de Dados Bíblicos',
      },
    });

    const stream = createWriteStream(outputPath);
    stream.on('finish', resolvePromise);
    stream.on('error', rejectPromise);
    doc.on('error', rejectPromise);
    doc.pipe(stream);

    const { totals, bookSummaries, anomalies } = data.parseResult;
    const cmp = data.comparisonWithLote1;
    const passedSamples = data.sampleVerifications.filter(
      (s) => s.exactMatch && s.reviewStatusOk && s.attributionOk && s.metadataOk,
    ).length;

    const ensureSpace = (neededHeight: number): void => {
      if (doc.y + neededHeight > doc.page.height - 54) {
        doc.addPage();
      }
    };

    const sectionTitle = (title: string): void => {
      ensureSpace(34);
      doc.moveDown(0.65);
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#1e3a5f')
        .text(title);
      doc
        .moveTo(doc.page.margins.left, doc.y + 2)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y + 2)
        .lineWidth(0.75)
        .strokeColor('#cbd5e1')
        .stroke();
      doc.moveDown(0.4);
      doc.fillColor('#111827').font('Helvetica').fontSize(9);
    };

    doc
      .font('Helvetica-Bold')
      .fontSize(15.5)
      .fillColor('#0f172a')
      .text('PALAVRA VIVA — RELATÓRIO DE REVISÃO HUMANA');
    doc
      .font('Helvetica')
      .fontSize(10.5)
      .fillColor('#334155')
      .text('Lote 2: Bíblia Livre (BLIVRE 2018) em Staging — eBible.org (porbr2018)');
    doc.moveDown(0.45);

    const bannerY = doc.y;
    doc
      .rect(doc.page.margins.left, bannerY, doc.page.width - 84, 34)
      .fillColor('#fef3c7')
      .fill()
      .strokeColor('#d97706')
      .lineWidth(1)
      .stroke();
    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor('#92400e')
      .text(
        'DECISÃO TÉCNICA ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA (PASTOR/TEÓLOGO)',
        doc.page.margins.left + 10,
        bannerY + 6,
        { width: doc.page.width - 104 },
      );
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#78350f')
      .text(
        `Lote 2 em staging: ${data.stagingRowsInDb} (aguardando_revisao) | Lote 1 intacto: ${data.lote1StagingRowsInDb} | Publicados: ${data.publishedRowsInDb}`,
        doc.page.margins.left + 10,
        bannerY + 20,
        { width: doc.page.width - 104 },
      );
    doc.y = bannerY + 42;

    sectionTitle('1. Fonte, Licença CC BY, Atribuição e Checksums');
    const metaRows: Array<[string, string]> = [
      ['Lote (batch_code)', `${data.batchCode} (${data.batchReused ? 'reutilizado/atualizado' : 'novo'})`],
      ['Tradução / Edição', data.translationEdition],
      ['Fonte / URL', `${data.sourceUrl} (detalhes: ${data.sourceDetailsUrl})`],
      ['Licença Verificada', `${data.licenseCode} — ${data.licenseDisplay}`],
      ['Atribuição Obrigatória', data.attributionText],
      ['Versão da Base', data.baseVersion],
      ['Data da Coleta (UTC)', data.collectedAtIso],
      ['SHA-256 (.zip original)', `${data.zipChecksumSha256} (${data.zipBytes.toLocaleString('pt-BR')} bytes)`],
      ['SHA-256 (porbr2018_vpl.txt)', `${data.txtChecksumSha256} (${data.txtBytes.toLocaleString('pt-BR')} bytes)`],
      ['Status de Embeddings', `${data.embeddingStatus} (${data.embeddingReason})`],
    ];
    for (const [label, value] of metaRows) {
      ensureSpace(16);
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#1f2937').text(`${label}: `, { continued: true });
      doc.font('Helvetica').fillColor('#111827').text(value);
    }

    sectionTitle('2. Resumo Quantitativo e Validação Estrutural');
    const summaryItems = [
      `Livros: ${totals.books} (39 AT + 27 NT) | Capítulos: ${totals.chapters}`,
      `Linhas na fonte VPL: ${totals.rawSourceLines} | Versículos válidos em staging (Lote 2): ${data.stagingRowsInDb}`,
      `Base publicada (published_scripture_verses): ${data.publishedRowsInDb} versículos`,
      `Duplicados: ${totals.duplicates} | Lacunas de capítulo: ${totals.chapterGaps} | Lacunas de versículo: ${totals.verseGaps} | Registros vazios: ${totals.emptyVerses}`,
      `Erros de codificação UTF-8: ${totals.encodingIssues} | Linhas inválidas: ${totals.invalidLines}`,
      `Marcadores editoriais preservados literalmente: ${totals.versesWithEditorialBrackets} versículos com colchetes [...] e ${totals.versesWithParentheses} com parênteses (...).`,
    ];
    for (const item of summaryItems) {
      ensureSpace(15);
      doc.font('Helvetica').fontSize(8.5).text(`• ${item}`);
    }

    sectionTitle('3. Anomalias Detectadas na Fonte');
    if (anomalies.length === 0) {
      doc.text('Nenhuma anomalia detectada.');
    } else {
      anomalies.forEach((a, idx) => {
        ensureSpace(30);
        const ref =
          a.chapter !== undefined && a.verse !== undefined
            ? `${a.bookName} ${a.chapter}:${a.verse}`
            : a.bookName;
        doc
          .font('Helvetica-Bold')
          .fontSize(8.5)
          .fillColor('#991b1b')
          .text(`${idx + 1}. [${a.category}] ${ref}${a.sourceLine ? ` (linha ${a.sourceLine})` : ''}`);
        doc.font('Helvetica').fontSize(8.5).fillColor('#111827').text(a.description);
        doc.moveDown(0.2);
      });
    }

    sectionTitle('4. Comparação Estrutural: Lote 1 (Almeida 1911) vs. Lote 2 (Bíblia Livre)');
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#111827')
      .text(
        `Lote 1: ${cmp.lote1Count} refs | Lote 2: ${cmp.lote2Count} refs | Em comum: ${cmp.commonCount} | Apenas no Lote 1: ${cmp.onlyInLote1.length} | Apenas no Lote 2: ${cmp.onlyInLote2.length}`,
      );
    doc.moveDown(0.2);
    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text('Apenas no Lote 1 (Almeida 1911): ', { continued: true });
    doc
      .font('Helvetica')
      .text(cmp.onlyInLote1.length > 0 ? cmp.onlyInLote1.join('; ') : 'Nenhuma');
    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text('Apenas no Lote 2 (Bíblia Livre): ', { continued: true });
    doc
      .font('Helvetica')
      .text(cmp.onlyInLote2.length > 0 ? cmp.onlyInLote2.join('; ') : 'Nenhuma');

    sectionTitle('5. Totais por Livro (66 Livros)');
    const drawBookTableHeader = (y: number): number => {
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#1e3a5f');
      doc.text('#', 42, y, { width: 18 });
      doc.text('Cód.', 60, y, { width: 26 });
      doc.text('Livro (BLIVRE)', 88, y, { width: 108 });
      doc.text('Test.', 196, y, { width: 24 });
      doc.text('Cap.', 220, y, { width: 24, align: 'right' });
      doc.text('Vers.', 246, y, { width: 34, align: 'right' });

      doc.text('#', 298, y, { width: 18 });
      doc.text('Cód.', 316, y, { width: 26 });
      doc.text('Livro (BLIVRE)', 344, y, { width: 108 });
      doc.text('Test.', 452, y, { width: 24 });
      doc.text('Cap.', 476, y, { width: 24, align: 'right' });
      doc.text('Vers.', 502, y, { width: 38, align: 'right' });

      doc.moveTo(42, y + 10).lineTo(552, y + 10).lineWidth(0.5).strokeColor('#94a3b8').stroke();
      return y + 13;
    };

    const leftBooks = bookSummaries.slice(0, 33);
    const rightBooks = bookSummaries.slice(33, 66);
    ensureSpace(40);
    let tableY = drawBookTableHeader(doc.y);

    const renderBookCell = (
      b: BlivreBookSummary | undefined,
      offsetX: number,
      y: number,
    ): void => {
      if (!b) return;
      doc.font('Helvetica').fontSize(7.5).fillColor('#111827');
      doc.text(String(b.bookOrder), offsetX, y, { width: 18 });
      doc.text(b.bookCode, offsetX + 18, y, { width: 26 });
      doc.text(b.bookName, offsetX + 46, y, { width: 108, ellipsis: true, lineBreak: false });
      doc.text(b.testament === 'old_testament' ? 'AT' : 'NT', offsetX + 154, y, { width: 24 });
      doc.text(String(b.parsedChapters), offsetX + 178, y, { width: 24, align: 'right' });
      doc.text(String(b.parsedVerses), offsetX + 204, y, { width: 36, align: 'right' });
    };

    for (let i = 0; i < 33; i++) {
      if (tableY > doc.page.height - 56) {
        doc.addPage();
        tableY = drawBookTableHeader(doc.y);
      }
      renderBookCell(leftBooks[i], 42, tableY);
      renderBookCell(rightBooks[i], 298, tableY);
      tableY += 11.5;
    }
    doc.y = tableY + 6;
    doc.x = doc.page.margins.left;

    sectionTitle('6. Conferência Literal de Amostras (Fonte vs. Banco Staging)');
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#111827')
      .text(
        `Amostras conferidas (início, meio, fim + 1 versículo por livro): ${passedSamples}/${data.sampleVerifications.length} OK (texto 100% literal, crédito CC BY e status aguardando_revisao).`,
      );
    doc.moveDown(0.3);

    const cols = 3;
    const colWidth = 170;
    let sampleY = doc.y;
    for (let i = 0; i < data.sampleVerifications.length; i += cols) {
      if (sampleY > doc.page.height - 56) {
        doc.addPage();
        sampleY = doc.y;
      }
      for (let c = 0; c < cols; c++) {
        const s = data.sampleVerifications[i + c];
        if (!s) continue;
        const ok = s.exactMatch && s.reviewStatusOk && s.attributionOk && s.metadataOk;
        doc
          .font('Helvetica')
          .fontSize(7.5)
          .fillColor(ok ? '#166534' : '#991b1b')
          .text(
            `[${ok ? 'OK' : 'FALHA'}] ${s.reference} (${s.scope})`,
            42 + c * colWidth,
            sampleY,
            { width: colWidth - 6, lineBreak: false, ellipsis: true },
          );
      }
      sampleY += 11;
    }
    doc.y = sampleY + 8;
    doc.x = doc.page.margins.left;

    ensureSpace(175);
    sectionTitle('7. Decisão de Revisão Humana e Assinatura');
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#111827')
      .text(
        'Recomendação técnica atual: NÃO PUBLICAR ainda. Somente após análise e aprovação registrada abaixo o lote poderá ser promovido para published_scripture_verses.',
      );
    doc.moveDown(0.6);

    const cbY = doc.y;
    drawCheckbox(doc, 46, cbY, 'Aprovar para publicação');
    drawCheckbox(doc, 210, cbY, 'Rejeitar lote');
    drawCheckbox(doc, 330, cbY, 'Ajustar antes de publicar');
    doc.y = cbY + 26;
    doc.x = doc.page.margins.left;

    const fieldLines = [
      'Nome completo do Pastor / Teólogo Revisor: _______________________________________________________',
      'Observações / Diretrizes de Ajuste: ______________________________________________________________',
      '__________________________________________________________________________________________________',
      'Assinatura: ______________________________________________________    Data: ____ / ____ / ________',
    ];
    doc.font('Helvetica').fontSize(9.5).fillColor('#111827');
    for (const line of fieldLines) {
      doc.text(line);
      doc.moveDown(0.75);
    }

    const pageRange = doc.bufferedPageRange();
    for (let i = 0; i < pageRange.count; i++) {
      doc.switchToPage(i);
      doc
        .font('Helvetica')
        .fontSize(7.5)
        .fillColor('#64748b')
        .text(
          `Palavra Viva — Revisão Bíblia Livre / BLIVRE 2018 (Lote 2 Staging) | Página ${i + 1} de ${pageRange.count}`,
          42,
          doc.page.height - 30,
          { width: doc.page.width - 84, align: 'center' },
        );
    }

    doc.end();
  });
}

export async function writeBlivreReviewReports(
  data: BlivreReviewReportData,
  markdownPath: string,
  pdfPath: string,
): Promise<void> {
  mkdirSync(dirname(markdownPath), { recursive: true });
  writeFileSync(markdownPath, buildBlivreReviewMarkdown(data), 'utf-8');
  await generateBlivreReviewPdf(data, pdfPath);
}
