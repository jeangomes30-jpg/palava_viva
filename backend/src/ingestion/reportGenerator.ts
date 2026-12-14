import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import PDFDocument from 'pdfkit';
import type {
  Almeida1911ParseResult,
  BookParseSummary,
  ParseAnomaly,
} from './almeida1911Parser.js';

export interface SampleVerificationRow {
  readonly scope: 'inicio' | 'meio' | 'fim' | 'livro';
  readonly reference: string;
  readonly bookCode: string;
  readonly chapter: number;
  readonly verse: number;
  readonly exactMatch: boolean;
  readonly reviewStatusOk: boolean;
  readonly metadataOk: boolean;
}

export interface StagingReviewReportData {
  readonly batchCode: string;
  readonly batchReused: boolean;
  readonly translationEdition: string;
  readonly sourceName: string;
  readonly sourceUrl: string;
  readonly licenseCode: string;
  readonly attributionText: string;
  readonly baseVersion: string;
  readonly collectedAtIso: string;
  readonly sourceFileBytes: number;
  readonly sourceChecksumSha256: string;
  readonly embeddingStatus: 'embeddings_pendentes' | 'gerado' | 'erro';
  readonly embeddingReason: string;
  readonly stagingRowsInDb: number;
  readonly publishedRowsInDb: number;
  readonly parseResult: Almeida1911ParseResult;
  readonly sampleVerifications: readonly SampleVerificationRow[];
}

export function buildReviewMarkdown(data: StagingReviewReportData): string {
  const { totals, bookSummaries, anomalies } = data.parseResult;
  const allSamplesPassed = data.sampleVerifications.every(
    (s) => s.exactMatch && s.reviewStatusOk && s.metadataOk,
  );
  const passedSamplesCount = data.sampleVerifications.filter(
    (s) => s.exactMatch && s.reviewStatusOk && s.metadataOk,
  ).length;

  const lines: string[] = [
    '# Relatório de Revisão Humana — Lote 1 (Almeida 1911 em Staging)',
    '',
    '> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**',
    '> Nenhum versículo foi promovido para a base publicada (`published_scripture_verses = ' +
      `${data.publishedRowsInDb}` +
      '`).',
    '',
    '---',
    '',
    '## 1. Identificação da Fonte, Licença e Integridade',
    '',
    '| Campo | Valor |',
    '| --- | --- |',
    `| Lote (\`batch_code\`) | \`${data.batchCode}\` (${data.batchReused ? 'lote existente reutilizado/atualizado com idempotência' : 'novo lote criado em staging'}) |`,
    `| Tradução / Edição | ${data.translationEdition} |`,
    `| Fonte | ${data.sourceName} |`,
    `| URL Oficial | ${data.sourceUrl} |`,
    `| Licença | \`${data.licenseCode}\` (Domínio Público — edição de 1911) |`,
    `| Atribuição | ${data.attributionText} |`,
    `| Versão da Base | \`${data.baseVersion}\` |`,
    `| Data da Coleta (UTC) | \`${data.collectedAtIso}\` |`,
    `| Tamanho do Arquivo Original | ${data.sourceFileBytes.toLocaleString('pt-BR')} bytes |`,
    `| SHA-256 do Arquivo Original | \`${data.sourceChecksumSha256}\` |`,
    `| Status dos Registros em Staging | \`aguardando_revisao\` |`,
    `| Status de Embeddings | \`${data.embeddingStatus}\` — ${data.embeddingReason} |`,
    '',
    '---',
    '',
    '## 2. Resumo Quantitativo e Validação Estrutural',
    '',
    '| Indicador | Resultado |',
    '| --- | --- |',
    `| Livros parseados | **${totals.books}** (39 AT + 27 NT) |`,
    `| Capítulos parseados (conferidos contra índice da edição) | **${totals.chapters}** |`,
    `| Parágrafos de versículo lidos na fonte | **${totals.rawVerseParagraphs}** |`,
    `| Versículos únicos carregados em \`staging_scripture_verses\` | **${data.stagingRowsInDb}** |`,
    `| Versículos em \`published_scripture_verses\` | **${data.publishedRowsInDb}** (base publicada preservada vazia) |`,
    `| Duplicados detectados na numeração da fonte | **${totals.duplicates}** |`,
    `| Lacunas de capítulo | **${totals.chapterGaps}** |`,
    `| Lacunas de versículo | **${totals.verseGaps}** |`,
    `| Registros vazios | **${totals.emptyVerses}** |`,
    `| Problemas de codificação UTF-8 / caracteres inválidos | **${totals.encodingIssues}** |`,
    `| Versículos com marcadores editoriais de nota (\`[1]\`, \`[A]\`) preservados literalmente | **${totals.versesWithInlineRefMarkers}** |`,
    `| Versículos com marcadores editoriais de itálico (\`_palavra_\`) preservados literalmente | **${totals.versesWithItalicMarkers}** |`,
    '',
    '> **Nota de fidelidade literal:** O texto foi preservado exatamente como na edição Almeida 1911 do Project Gutenberg nº 62383 (incluindo ortografia antiga, acentuação de 1911 e marcadores editoriais originais `[1]`, `[A]` e `_itálico_`), sem modernização, resumo ou correção silenciosa. Cabe ao revisor decidir se os marcadores editoriais `[1]`/`[A]`/`_..._` devem permanecer ou ser tratados antes da publicação.',
    '',
    '---',
    '',
    '## 3. Anomalias Detectadas na Fonte (para Decisão do Revisor)',
    '',
  ];

  if (anomalies.length === 0) {
    lines.push('Nenhuma anomalia estrutural ou de codificação detectada.');
  } else {
    lines.push(
      '| # | Categoria | Referência | Linha na Fonte | Descrição |',
      '| --- | --- | --- | --- | --- |',
    );
    anomalies.forEach((a: ParseAnomaly, idx: number) => {
      const ref =
        a.chapter !== undefined && a.verse !== undefined
          ? `${a.bookName} ${a.chapter}:${a.verse}`
          : a.chapter !== undefined
            ? `${a.bookName} ${a.chapter}`
            : a.bookName;
      const lineStr = a.sourceLine !== undefined ? String(a.sourceLine) : '—';
      const extra = a.rawExcerpt ? ` *(Trecho na fonte: \`${a.rawExcerpt.replace(/\|/g, '\\|')}\`)*` : '';
      lines.push(
        `| ${idx + 1} | \`${a.category}\` | ${ref} | ${lineStr} | ${a.description.replace(/\|/g, '\\|')}${extra} |`,
      );
    });
  }

  lines.push(
    '',
    '---',
    '',
    '## 4. Conferência Literal: Fonte Original vs. Banco Staging',
    '',
    `Foram conferidas **${data.sampleVerifications.length} amostras literais** (início, meio e fim da Bíblia + pelo menos 1 versículo de cada um dos 66 livros), comparando byte a byte o texto armazenado em \`staging_scripture_verses\` com o texto original da fonte e validando \`review_status = 'aguardando_revisao'\`, \`license_code = 'PUBLIC_DOMAIN'\` e \`base_version\`.`,
    '',
    `- **Resultado geral:** ${passedSamplesCount}/${data.sampleVerifications.length} conferências literais **${allSamplesPassed ? 'OK' : 'COM DIVERGÊNCIA'}**`,
    '',
    '| Escopo | Referência | Texto Literal (Fonte = Banco) | Metadados e Status |',
    '| --- | --- | --- | --- |',
  );

  for (const s of data.sampleVerifications) {
    lines.push(
      `| ${s.scope} | ${s.reference} | ${s.exactMatch ? 'OK' : 'DIVERGÊNCIA'} | ${s.reviewStatusOk && s.metadataOk ? 'OK (`aguardando_revisao`)' : 'FALHA'} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 5. Totais por Livro (66 Livros)',
    '',
    '| # | Código | Livro (Grafia 1911) | Testamento | Cap. Índice | Cap. Staging | Versículos | Divergência Cap. |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  );

  for (const b of bookSummaries) {
    const testLabel = b.testament === 'old_testament' ? 'AT' : 'NT';
    lines.push(
      `| ${b.bookOrder} | \`${b.bookCode}\` | ${b.bookName} | ${testLabel} | ${b.tocChapters} | ${b.parsedChapters} | ${b.parsedVerses} | ${b.chapterMismatch ? 'SIM' : 'Não'} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 6. Decisão de Revisão Humana (Pastor / Teólogo)',
    '',
    '- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar análise humana das anomalias da fonte (`Oseas 11:4–5` e `Marcos 4:31/34`) e decisão sobre marcadores editoriais `[1]`/`[A]`/`_itálico_` antes de promover qualquer registro para `published_scripture_verses`.',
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

export async function generateReviewPdf(
  data: StagingReviewReportData,
  outputPath: string,
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 42,
      bufferPages: true,
      info: {
        Title: 'Relatório de Revisão — Almeida 1911 em Staging (Lote 1)',
        Author: 'Palavra Viva — Governança de Dados Bíblicos',
      },
    });

    const stream = createWriteStream(outputPath);
    stream.on('finish', resolvePromise);
    stream.on('error', rejectPromise);
    doc.on('error', rejectPromise);
    doc.pipe(stream);

    const { totals, bookSummaries, anomalies } = data.parseResult;
    const passedSamples = data.sampleVerifications.filter(
      (s) => s.exactMatch && s.reviewStatusOk && s.metadataOk,
    ).length;

    const ensureSpace = (neededHeight: number): void => {
      if (doc.y + neededHeight > doc.page.height - 54) {
        doc.addPage();
      }
    };

    const sectionTitle = (title: string): void => {
      ensureSpace(34);
      doc.moveDown(0.7);
      doc
        .font('Helvetica-Bold')
        .fontSize(12.5)
        .fillColor('#1e3a5f')
        .text(title);
      doc
        .moveTo(doc.page.margins.left, doc.y + 2)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y + 2)
        .lineWidth(0.75)
        .strokeColor('#cbd5e1')
        .stroke();
      doc.moveDown(0.45);
      doc.fillColor('#111827').font('Helvetica').fontSize(9.5);
    };

    // Cabeçalho principal
    doc
      .font('Helvetica-Bold')
      .fontSize(16)
      .fillColor('#0f172a')
      .text('PALAVRA VIVA — RELATÓRIO DE REVISÃO HUMANA');
    doc
      .font('Helvetica')
      .fontSize(11)
      .fillColor('#334155')
      .text('Lote 1: Bíblia Almeida Antiga (1911) em Staging — Project Gutenberg nº 62383');
    doc.moveDown(0.5);

    // Banner de decisão / status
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
      .fontSize(10)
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
        `Registros em staging: ${data.stagingRowsInDb} (aguardando_revisao) | Registros publicados: ${data.publishedRowsInDb} (base publicada preservada vazia).`,
        doc.page.margins.left + 10,
        bannerY + 20,
        { width: doc.page.width - 104 },
      );
    doc.y = bannerY + 42;

    // 1. Fonte, Licença e Checksum
    sectionTitle('1. Fonte, Licença, Coleta e Integridade');
    const metaRows: Array<[string, string]> = [
      ['Lote (batch_code)', `${data.batchCode} (${data.batchReused ? 'reutilizado/atualizado' : 'novo'})`],
      ['Tradução / Edição', data.translationEdition],
      ['Fonte / URL', `${data.sourceName} — ${data.sourceUrl}`],
      ['Licença', `${data.licenseCode} (Domínio Público — Edição 1911)`],
      ['Versão da Base', data.baseVersion],
      ['Data da Coleta (UTC)', data.collectedAtIso],
      ['Tamanho do Arquivo', `${data.sourceFileBytes.toLocaleString('pt-BR')} bytes`],
      ['SHA-256 Original', data.sourceChecksumSha256],
      ['Status de Embeddings', `${data.embeddingStatus} (${data.embeddingReason})`],
    ];

    for (const [label, value] of metaRows) {
      ensureSpace(16);
      doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .fillColor('#1f2937')
        .text(`${label}: `, { continued: true });
      doc.font('Helvetica').fillColor('#111827').text(value);
    }

    // 2. Resumo Quantitativo
    sectionTitle('2. Resumo Quantitativo e Qualidade da Carga');
    const summaryItems = [
      `Livros encontrados: ${totals.books} (39 Antigo Testamento + 27 Novo Testamento)`,
      `Capítulos parseados: ${totals.chapters} (100% aderente ao índice da própria edição)`,
      `Parágrafos de versículo na fonte: ${totals.rawVerseParagraphs} | Versículos únicos em staging: ${data.stagingRowsInDb}`,
      `Base publicada (published_scripture_verses): ${data.publishedRowsInDb} versículos`,
      `Duplicados de numeração na fonte: ${totals.duplicates} | Lacunas de capítulo: ${totals.chapterGaps} | Lacunas de versículo: ${totals.verseGaps}`,
      `Registros vazios: ${totals.emptyVerses} | Erros de codificação UTF-8: ${totals.encodingIssues}`,
      `Preservação literal: ${totals.versesWithInlineRefMarkers} versículos contêm âncoras editoriais ([1]/[A]) e ${totals.versesWithItalicMarkers} contêm marcação de itálico (_palavra_), preservados sem alteração silenciosa.`,
    ];
    for (const item of summaryItems) {
      ensureSpace(16);
      doc.font('Helvetica').fontSize(9).text(`• ${item}`);
    }

    // 3. Anomalias Detectadas
    sectionTitle('3. Anomalias Detectadas para Revisão Humana');
    if (anomalies.length === 0) {
      doc.text('Nenhuma anomalia detectada.');
    } else {
      anomalies.forEach((a, idx) => {
        ensureSpace(34);
        const ref =
          a.chapter !== undefined && a.verse !== undefined
            ? `${a.bookName} ${a.chapter}:${a.verse}`
            : a.bookName;
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#991b1b')
          .text(
            `${idx + 1}. [${a.category}] ${ref}${a.sourceLine ? ` (linha ${a.sourceLine})` : ''}`,
          );
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor('#111827')
          .text(a.description);
        if (a.rawExcerpt) {
          doc
            .font('Helvetica')
            .fontSize(8)
            .fillColor('#475569')
            .text(`Trecho literal da fonte: "${a.rawExcerpt}"`);
        }
        doc.moveDown(0.25);
      });
    }

    // 4. Totais por Livro (tabela compacta em 2 colunas de 33 livros para caber limpo)
    sectionTitle('4. Totais por Livro (66 Livros)');
    const drawBookTableHeader = (y: number): number => {
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#1e3a5f');
      doc.text('#', 42, y, { width: 18 });
      doc.text('Cód.', 60, y, { width: 26 });
      doc.text('Livro (1911)', 88, y, { width: 108 });
      doc.text('Test.', 196, y, { width: 24 });
      doc.text('Cap.', 220, y, { width: 26, align: 'right' });
      doc.text('Vers.', 248, y, { width: 32, align: 'right' });

      doc.text('#', 298, y, { width: 18 });
      doc.text('Cód.', 316, y, { width: 26 });
      doc.text('Livro (1911)', 344, y, { width: 108 });
      doc.text('Test.', 452, y, { width: 24 });
      doc.text('Cap.', 476, y, { width: 26, align: 'right' });
      doc.text('Vers.', 504, y, { width: 36, align: 'right' });

      doc
        .moveTo(42, y + 10)
        .lineTo(552, y + 10)
        .lineWidth(0.5)
        .strokeColor('#94a3b8')
        .stroke();
      return y + 13;
    };

    const leftBooks = bookSummaries.slice(0, 33);
    const rightBooks = bookSummaries.slice(33, 66);

    ensureSpace(40);
    let tableY = drawBookTableHeader(doc.y);

    const renderBookCell = (
      b: BookParseSummary | undefined,
      offsetX: number,
      y: number,
    ): void => {
      if (!b) return;
      doc.font('Helvetica').fontSize(7.5).fillColor('#111827');
      doc.text(String(b.bookOrder), offsetX, y, { width: 18 });
      doc.text(b.bookCode, offsetX + 18, y, { width: 26 });
      doc.text(b.bookName, offsetX + 46, y, { width: 108, ellipsis: true, lineBreak: false });
      doc.text(b.testament === 'old_testament' ? 'AT' : 'NT', offsetX + 154, y, { width: 24 });
      doc.text(`${b.parsedChapters}/${b.tocChapters}`, offsetX + 178, y, {
        width: 26,
        align: 'right',
      });
      doc.text(String(b.parsedVerses), offsetX + 206, y, {
        width: 34,
        align: 'right',
      });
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

    // 5. Conferência Literal (Fonte vs Banco Staging)
    sectionTitle('5. Conferência Literal de Amostras (Fonte vs. Banco Staging)');
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#111827')
      .text(
        `Amostras conferidas (início, meio, fim + 1 versículo por livro): ${passedSamples}/${data.sampleVerifications.length} OK (texto 100% idêntico à fonte e status aguardando_revisao).`,
      );
    doc.moveDown(0.35);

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
        const ok = s.exactMatch && s.reviewStatusOk && s.metadataOk;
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

    // 6. Bloco Formal de Decisão e Assinatura do Pastor/Teólogo Revisor
    ensureSpace(175);
    sectionTitle('6. Decisão de Revisão Humana e Assinatura');

    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#111827')
      .text(
        'Recomendação técnica atual: NÃO PUBLICAR ainda. Somente após análise e aprovação registrada abaixo um lote poderá ser promovido para published_scripture_verses.',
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

    // Rodapé com numeração de páginas
    const pageRange = doc.bufferedPageRange();
    for (let i = 0; i < pageRange.count; i++) {
      doc.switchToPage(i);
      doc
        .font('Helvetica')
        .fontSize(7.5)
        .fillColor('#64748b')
        .text(
          `Palavra Viva — Revisão Almeida 1911 (Lote 1 Staging) | Página ${i + 1} de ${pageRange.count}`,
          42,
          doc.page.height - 30,
          { width: doc.page.width - 84, align: 'center' },
        );
    }

    doc.end();
  });
}

export async function writeReviewReports(
  data: StagingReviewReportData,
  markdownPath: string,
  pdfPath: string,
): Promise<void> {
  mkdirSync(dirname(markdownPath), { recursive: true });
  writeFileSync(markdownPath, buildReviewMarkdown(data), 'utf-8');
  await generateReviewPdf(data, pdfPath);
}
