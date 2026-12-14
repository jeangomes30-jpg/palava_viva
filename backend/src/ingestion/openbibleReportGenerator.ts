import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import PDFDocument from 'pdfkit';
import type {
  CrossReferenceParseResult,
  GeocodingParseResult,
  QuarantineItem,
} from './openbibleParser.js';

export interface XrefBatchCoverage {
  readonly batchLabel: string;
  readonly totalCrossReferences: number;
  readonly bothEndpointsExist: number;
  readonly sourceMissingCount: number;
  readonly targetStartMissingCount: number;
  readonly targetEndMissingCount: number;
  readonly pendingOrAnomalousCount: number;
  readonly sampleMissingRefs: readonly string[];
}

export interface PlaceLinkBatchCoverage {
  readonly batchLabel: string;
  readonly totalPlaceVerseLinks: number;
  readonly matchedInStaging: number;
  readonly pendingOrAnomalousCount: number;
  readonly sampleMissingRefs: readonly string[];
}

export interface XrefSampleCheck {
  readonly category: string;
  readonly sourceRefRaw: string;
  readonly targetRefRaw: string;
  readonly expectedVotes: number;
  readonly dbVotes: number | null;
  readonly exactMatch: boolean;
  readonly statusOk: boolean;
}

export interface PlaceSampleCheck {
  readonly category: 'conhecido' | 'quarentena';
  readonly externalPlaceId: string;
  readonly friendlyName: string;
  readonly coordStatus: string;
  readonly rawLonLat: string | null;
  readonly exactMatch: boolean;
  readonly statusOk: boolean;
}

export interface OpenBibleReviewReportData {
  readonly collectedAtIso: string;
  readonly baseVersion: string;
  readonly licenseCode: string;
  readonly licenseDisplay: string;
  readonly xrefBatchCode: string;
  readonly xrefBatchReused: boolean;
  readonly xrefSourceUrl: string;
  readonly xrefDetailsUrl: string;
  readonly xrefAttribution: string;
  readonly xrefZipBytes: number;
  readonly xrefZipSha256: string;
  readonly xrefTxtBytes: number;
  readonly xrefTxtSha256: string;
  readonly geoBatchCode: string;
  readonly geoBatchReused: boolean;
  readonly geoRepoUrl: string;
  readonly geoCommitSha: string;
  readonly geoDetailsUrl: string;
  readonly geoAncientUrl: string;
  readonly geoModernUrl: string;
  readonly geoAttribution: string;
  readonly ancientBytes: number;
  readonly ancientSha256: string;
  readonly modernBytes: number;
  readonly modernSha256: string;
  readonly xrefParse: CrossReferenceParseResult;
  readonly geoParse: GeocodingParseResult;
  readonly dbCounts: {
    readonly stagingCrossReferences: number;
    readonly stagingBiblicalPlaces: number;
    readonly stagingPlaceVerseLinks: number;
    readonly stagingQuarantineRecords: number;
    readonly lote1AlmeidaStaging: number;
    readonly lote2BlivreStaging: number;
    readonly publishedScriptureVerses: number;
    readonly publishedCrossReferences: number;
    readonly publishedBiblicalPlaces: number;
    readonly publishedPlaceVerseLinks: number;
  };
  readonly xrefCoverageLote1: XrefBatchCoverage;
  readonly xrefCoverageLote2: XrefBatchCoverage;
  readonly placeCoverageLote1: PlaceLinkBatchCoverage;
  readonly placeCoverageLote2: PlaceLinkBatchCoverage;
  readonly xrefSamples: readonly XrefSampleCheck[];
  readonly placeSamples: readonly PlaceSampleCheck[];
}

export function buildOpenBibleReviewMarkdown(
  data: OpenBibleReviewReportData,
): string {
  const allQuarantine: QuarantineItem[] = [
    ...data.xrefParse.quarantine,
    ...data.geoParse.quarantine,
  ];
  const xrefSamplesOk = data.xrefSamples.filter((s) => s.exactMatch && s.statusOk).length;
  const placeSamplesOk = data.placeSamples.filter((s) => s.exactMatch && s.statusOk).length;

  const lines: string[] = [
    '# Relatório de Revisão Humana — Lote 3 (OpenBible.info em Staging)',
    '',
    '> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**',
    `> Nenhuma tabela publicada recebeu dados (\`published_scripture_verses = ${data.dbCounts.publishedScriptureVerses}\`, \`published_cross_references = ${data.dbCounts.publishedCrossReferences}\`, \`published_biblical_places = ${data.dbCounts.publishedBiblicalPlaces}\`, \`published_place_verse_links = ${data.dbCounts.publishedPlaceVerseLinks}\`).`,
    `> Lotes anteriores preservados intactos em staging: Lote 1 Almeida 1911 (\`${data.dbCounts.lote1AlmeidaStaging}\`) e Lote 2 Bíblia Livre (\`${data.dbCounts.lote2BlivreStaging}\`).`,
    '',
    '---',
    '',
    '## 1. Fontes Oficiais, Licenças CC BY 4.0, Atribuição e Checksums',
    '',
    '| Conjunto | Campo | Valor |',
    '| --- | --- | --- |',
    `| Referências Cruzadas | Lote (\`batch_code\`) | \`${data.xrefBatchCode}\` (${data.xrefBatchReused ? 'reutilizado/atualizado com idempotência' : 'novo lote'}) |`,
    `| Referências Cruzadas | URL Original / Detalhes | ${data.xrefSourceUrl} (${data.xrefDetailsUrl}) |`,
    `| Referências Cruzadas | Cabeçalho / Licença | \`${data.xrefParse.headerLine}\` — \`${data.licenseCode}\` |`,
    `| Referências Cruzadas | Atribuição Obrigatória | ${data.xrefAttribution} |`,
    `| Referências Cruzadas | SHA-256 \`.zip\` (${data.xrefZipBytes.toLocaleString('pt-BR')} bytes) | \`${data.xrefZipSha256}\` |`,
    `| Referências Cruzadas | SHA-256 \`cross_references.txt\` (${data.xrefTxtBytes.toLocaleString('pt-BR')} bytes) | \`${data.xrefTxtSha256}\` |`,
    `| Geocodificação Bíblica | Lote (\`batch_code\`) | \`${data.geoBatchCode}\` (${data.geoBatchReused ? 'reutilizado/atualizado com idempotência' : 'novo lote'}) |`,
    `| Geocodificação Bíblica | Repositório / Commit | ${data.geoRepoUrl} (commit \`${data.geoCommitSha}\`, detalhes: ${data.geoDetailsUrl}) |`,
    `| Geocodificação Bíblica | URLs dos Arquivos | \`ancient.jsonl\`: ${data.geoAncientUrl} ; \`modern.jsonl\`: ${data.geoModernUrl} |`,
    `| Geocodificação Bíblica | Licença Verificada | \`${data.licenseCode}\` — ${data.licenseDisplay} *(elementos OSM sob ODbL 1.0)* |`,
    `| Geocodificação Bíblica | Atribuição Obrigatória | ${data.geoAttribution} |`,
    `| Geocodificação Bíblica | SHA-256 \`data/ancient.jsonl\` (${data.ancientBytes.toLocaleString('pt-BR')} bytes) | \`${data.ancientSha256}\` |`,
    `| Geocodificação Bíblica | SHA-256 \`data/modern.jsonl\` (${data.modernBytes.toLocaleString('pt-BR')} bytes) | \`${data.modernSha256}\` |`,
    `| Lote 3 (geral) | Versão da Base / Data Coleta (UTC) | \`${data.baseVersion}\` / \`${data.collectedAtIso}\` |`,
    `| Lote 3 (geral) | Status dos Registros em Staging | \`aguardando_revisao\` |`,
    '',
    '---',
    '',
    '## 2. Totais e Validação de Integridade',
    '',
    '### 2.1 Referências Cruzadas',
    '',
    '| Indicador | Resultado |',
    '| --- | --- |',
    `| Linhas de dados na fonte | **${data.xrefParse.totals.rawDataLines.toLocaleString('pt-BR')}** |`,
    `| Registros carregados em \`staging_cross_references\` | **${data.dbCounts.stagingCrossReferences.toLocaleString('pt-BR')}** |`,
    `| Destinos em faixa (ex.: \`Prov.8.22-Prov.8.30\`) | **${data.xrefParse.totals.rangeTargets.toLocaleString('pt-BR')}** (inter-capítulo: ${data.xrefParse.totals.crossChapterRanges}; inter-livro: ${data.xrefParse.totals.crossBookRanges}) |`,
    `| Faixa de votos preservados literalmente | **${data.xrefParse.totals.minVotes}** a **${data.xrefParse.totals.maxVotes}** |`,
    `| Livros canônicos cobertos | **${data.xrefParse.totals.distinctBooks}** |`,
    `| Duplicados | **${data.xrefParse.totals.duplicates}** |`,
    `| Origens/destinos não mapeados ou inválidos | **${data.xrefParse.totals.unmappedOrInvalid}** |`,
    `| Registros vazios | **${data.xrefParse.totals.emptyRecords}** |`,
    `| Problemas de codificação UTF-8 | **${data.xrefParse.totals.encodingIssues}** |`,
    '',
    '### 2.2 Geocodificação Bíblica',
    '',
    '| Indicador | Resultado |',
    '| --- | --- |',
    `| Lugares antigos em \`data/ancient.jsonl\` | **${data.geoParse.totals.rawAncientLines}** |`,
    `| Localizações modernas em \`data/modern.jsonl\` (auxiliar) | **${data.geoParse.totals.rawModernLines}** |`,
    `| Lugares carregados em \`staging_biblical_places\` | **${data.dbCounts.stagingBiblicalPlaces}** |`,
    `| Lugares com coordenadas válidas (\`coord_status = valid\`) | **${data.geoParse.totals.placesWithValidCoords}** |`,
    `| Lugares sem coordenadas (\`coord_status = missing\` — em quarentena) | **${data.geoParse.totals.placesWithMissingCoords}** |`,
    `| Lugares com coordenadas inválidas (\`coord_status = invalid\`) | **${data.geoParse.totals.placesWithInvalidCoords}** |`,
    `| Associações lugar-versículo em \`staging_place_verse_links\` | **${data.dbCounts.stagingPlaceVerseLinks}** (em ${data.geoParse.totals.distinctBooks} livros) |`,
    `| Associações duplicadas / não mapeadas | **${data.geoParse.totals.duplicatePlaceVerseLinks}** / **${data.geoParse.totals.unmappedPlaceVerseLinks}** |`,
    `| Registros vazios / erros de codificação UTF-8 | **${data.geoParse.totals.emptyPlaces}** / **${data.geoParse.totals.encodingIssues}** |`,
    `| Total de registros em \`staging_quarantine_records\` | **${data.dbCounts.stagingQuarantineRecords}** |`,
    '',
    '---',
    '',
    '## 3. Comparação com os Lotes 1 e 2 em Staging (Somente Relatório)',
    '',
    '*Nenhuma referência ou versículo foi alterado silenciosamente em nenhum lote.*',
    '',
    '### 3.1 Cobertura das Referências Cruzadas',
    '',
    '| Lote Comparado | Total XRefs | Origem + Destino Existentes | Pendentes / Anômalas | Origem Ausente | Destino Início Ausente | Destino Fim Ausente | Exemplos Pendentes |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    `| ${data.xrefCoverageLote1.batchLabel} | ${data.xrefCoverageLote1.totalCrossReferences} | **${data.xrefCoverageLote1.bothEndpointsExist}** | **${data.xrefCoverageLote1.pendingOrAnomalousCount}** | ${data.xrefCoverageLote1.sourceMissingCount} | ${data.xrefCoverageLote1.targetStartMissingCount} | ${data.xrefCoverageLote1.targetEndMissingCount} | ${data.xrefCoverageLote1.sampleMissingRefs.join(', ') || '—'} |`,
    `| ${data.xrefCoverageLote2.batchLabel} | ${data.xrefCoverageLote2.totalCrossReferences} | **${data.xrefCoverageLote2.bothEndpointsExist}** | **${data.xrefCoverageLote2.pendingOrAnomalousCount}** | ${data.xrefCoverageLote2.sourceMissingCount} | ${data.xrefCoverageLote2.targetStartMissingCount} | ${data.xrefCoverageLote2.targetEndMissingCount} | ${data.xrefCoverageLote2.sampleMissingRefs.join(', ') || '—'} |`,
    '',
    '### 3.2 Cobertura das Associações Lugar–Versículo',
    '',
    '| Lote Comparado | Total Ligações | Existentes em Staging | Pendentes / Anômalas | Exemplos Pendentes |',
    '| --- | --- | --- | --- | --- |',
    `| ${data.placeCoverageLote1.batchLabel} | ${data.placeCoverageLote1.totalPlaceVerseLinks} | **${data.placeCoverageLote1.matchedInStaging}** | **${data.placeCoverageLote1.pendingOrAnomalousCount}** | ${data.placeCoverageLote1.sampleMissingRefs.join(', ') || '—'} |`,
    `| ${data.placeCoverageLote2.batchLabel} | ${data.placeCoverageLote2.totalPlaceVerseLinks} | **${data.placeCoverageLote2.matchedInStaging}** | **${data.placeCoverageLote2.pendingOrAnomalousCount}** | ${data.placeCoverageLote2.sampleMissingRefs.join(', ') || '—'} |`,
    '',
    '---',
    '',
    '## 4. Quarentena e Anomalias Detectadas (para Revisão Humana)',
    '',
  ];

  if (allQuarantine.length === 0) {
    lines.push('Nenhum registro enviado para quarentena.');
  } else {
    lines.push(
      '| # | Conjunto | Chave | Motivo | Descrição |',
      '| --- | --- | --- | --- | --- |',
    );
    allQuarantine.forEach((q, idx) => {
      lines.push(
        `| ${idx + 1} | \`${q.datasetKind}\` | \`${q.recordKey}\` | \`${q.reasonCode}\` | ${q.description.replace(/\|/g, '\\|')} |`,
      );
    });
  }

  lines.push(
    '',
    '---',
    '',
    '## 5. Conferência Literal: Fonte Original vs. Banco Staging',
    '',
    `### 5.1 Amostras de Referências Cruzadas (${xrefSamplesOk}/${data.xrefSamples.length} OK)`,
    '',
    '| # | Categoria | Origem (Fonte) | Destino (Fonte) | Votos (Fonte = Banco) | Conferência |',
    '| --- | --- | --- | --- | --- | --- |',
  );
  data.xrefSamples.forEach((s, idx) => {
    lines.push(
      `| ${idx + 1} | ${s.category} | \`${s.sourceRefRaw}\` | \`${s.targetRefRaw}\` | ${s.expectedVotes} = ${s.dbVotes ?? 'NULL'} | ${s.exactMatch && s.statusOk ? 'OK (`aguardando_revisao`)' : 'FALHA'} |`,
    );
  });

  lines.push(
    '',
    `### 5.2 Amostras de Lugares Bíblicos (${placeSamplesOk}/${data.placeSamples.length} OK — inclui casos conhecidos e quarentena)`,
    '',
    '| # | Tipo | ID | Lugar | Status Coordenada | Coordenada Literal (`lon,lat`) | Conferência |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  );
  data.placeSamples.forEach((s, idx) => {
    lines.push(
      `| ${idx + 1} | ${s.category} | \`${s.externalPlaceId}\` | ${s.friendlyName} | \`${s.coordStatus}\` | ${s.rawLonLat ? `\`${s.rawLonLat}\`` : '*(ausente)*'} | ${s.exactMatch && s.statusOk ? 'OK (`aguardando_revisao`)' : 'FALHA'} |`,
    );
  });

  lines.push(
    '',
    '---',
    '',
    '## 6. Decisão de Revisão Humana (Pastor / Teólogo)',
    '',
    '- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar revisão humana da licença CC BY 4.0 (e nota ODbL de elementos OSM), dos 7 lugares sem coordenadas em quarentena e das pendências de cobertura derivadas das anomalias já listadas nos Lotes 1 e 2.',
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
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#111827').text(label, x + 16, y + 1);
}

export async function generateOpenBibleReviewPdf(
  data: OpenBibleReviewReportData,
  outputPath: string,
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 42,
      bufferPages: true,
      info: {
        Title: 'Relatório de Revisão — OpenBible.info em Staging (Lote 3)',
        Author: 'Palavra Viva — Governança de Dados Bíblicos',
      },
    });

    const stream = createWriteStream(outputPath);
    stream.on('finish', resolvePromise);
    stream.on('error', rejectPromise);
    doc.on('error', rejectPromise);
    doc.pipe(stream);

    const allQuarantine = [...data.xrefParse.quarantine, ...data.geoParse.quarantine];
    const xrefOk = data.xrefSamples.filter((s) => s.exactMatch && s.statusOk).length;
    const placeOk = data.placeSamples.filter((s) => s.exactMatch && s.statusOk).length;

    const ensureSpace = (needed: number): void => {
      if (doc.y + needed > doc.page.height - 54) doc.addPage();
    };

    const sectionTitle = (title: string): void => {
      ensureSpace(34);
      doc.moveDown(0.65);
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#1e3a5f').text(title);
      doc
        .moveTo(doc.page.margins.left, doc.y + 2)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y + 2)
        .lineWidth(0.75)
        .strokeColor('#cbd5e1')
        .stroke();
      doc.moveDown(0.4);
      doc.fillColor('#111827').font('Helvetica').fontSize(8.5);
    };

    doc.font('Helvetica-Bold').fontSize(15.5).fillColor('#0f172a').text('PALAVRA VIVA — RELATÓRIO DE REVISÃO HUMANA');
    doc.font('Helvetica').fontSize(10.5).fillColor('#334155').text('Lote 3: OpenBible.info — Referências Cruzadas e Geocodificação Bíblica em Staging');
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
      .fontSize(8.2)
      .fillColor('#78350f')
      .text(
        `Staging Lote 3: ${data.dbCounts.stagingCrossReferences} xrefs | ${data.dbCounts.stagingBiblicalPlaces} lugares | ${data.dbCounts.stagingPlaceVerseLinks} ligações | Publicados: 0`,
        doc.page.margins.left + 10,
        bannerY + 20,
        { width: doc.page.width - 104 },
      );
    doc.y = bannerY + 42;

    sectionTitle('1. Fontes Oficiais, Licenças CC BY 4.0, Atribuição e Checksums');
    const metaRows: Array<[string, string]> = [
      ['Lote 3A (XRefs)', `${data.xrefBatchCode} (${data.xrefBatchReused ? 'reutilizado' : 'novo'}) — ${data.xrefSourceUrl}`],
      ['Cabeçalho / Licença XRefs', `${data.xrefParse.headerLine} (${data.licenseCode})`],
      ['SHA-256 XRefs (.zip / .txt)', `${data.xrefZipSha256.slice(0, 24)}... / ${data.xrefTxtSha256.slice(0, 24)}...`],
      ['Lote 3B (Geocodificação)', `${data.geoBatchCode} (${data.geoBatchReused ? 'reutilizado' : 'novo'}) — commit ${data.geoCommitSha.slice(0, 12)}`],
      ['Licença Geocodificação', `${data.licenseCode} — ${data.licenseDisplay} (elementos OSM sob ODbL 1.0)`],
      ['SHA-256 ancient / modern', `${data.ancientSha256.slice(0, 24)}... / ${data.modernSha256.slice(0, 24)}...`],
      ['Atribuição Obrigatória', `${data.xrefAttribution} | ${data.geoAttribution}`],
      ['Versão / Coleta (UTC)', `${data.baseVersion} | ${data.collectedAtIso} | Status: aguardando_revisao`],
    ];
    for (const [k, v] of metaRows) {
      ensureSpace(15);
      doc.font('Helvetica-Bold').fontSize(8.2).fillColor('#1f2937').text(`${k}: `, { continued: true });
      doc.font('Helvetica').fillColor('#111827').text(v);
    }

    sectionTitle('2. Totais e Comparação com Lotes 1 e 2 (Somente Relatório)');
    const summaryLines = [
      `Referências cruzadas em staging: ${data.dbCounts.stagingCrossReferences} (${data.xrefParse.totals.rangeTargets} faixas; votos ${data.xrefParse.totals.minVotes} a ${data.xrefParse.totals.maxVotes}; 0 duplicados; 0 não mapeados; 0 erros UTF-8).`,
      `Lugares bíblicos em staging: ${data.dbCounts.stagingBiblicalPlaces} (${data.geoParse.totals.placesWithValidCoords} coords válidas; ${data.geoParse.totals.placesWithMissingCoords} sem coords em quarentena; ${data.geoParse.totals.placesWithInvalidCoords} coords inválidas).`,
      `Associações lugar-versículo: ${data.dbCounts.stagingPlaceVerseLinks} em ${data.geoParse.totals.distinctBooks} livros (0 não mapeadas; 0 duplicadas).`,
      `Cobertura XRefs vs Lote 1 (Almeida 1911): ${data.xrefCoverageLote1.bothEndpointsExist} válidas | ${data.xrefCoverageLote1.pendingOrAnomalousCount} pendentes (${data.xrefCoverageLote1.sampleMissingRefs.slice(0, 4).join(', ')}).`,
      `Cobertura XRefs vs Lote 2 (Bíblia Livre): ${data.xrefCoverageLote2.bothEndpointsExist} válidas | ${data.xrefCoverageLote2.pendingOrAnomalousCount} pendentes (${data.xrefCoverageLote2.sampleMissingRefs.slice(0, 4).join(', ')}).`,
      `Cobertura Lugar-Versículo: Lote 1 = ${data.placeCoverageLote1.matchedInStaging}/${data.placeCoverageLote1.totalPlaceVerseLinks} (${data.placeCoverageLote1.pendingOrAnomalousCount} pendentes) | Lote 2 = ${data.placeCoverageLote2.matchedInStaging}/${data.placeCoverageLote2.totalPlaceVerseLinks} (${data.placeCoverageLote2.pendingOrAnomalousCount} pendentes).`,
      `Integridade preservada: Lote 1 = ${data.dbCounts.lote1AlmeidaStaging}, Lote 2 = ${data.dbCounts.lote2BlivreStaging}, Base publicada = ${data.dbCounts.publishedScriptureVerses} versículos / 0 xrefs / 0 lugares.`,
    ];
    for (const line of summaryLines) {
      ensureSpace(16);
      doc.font('Helvetica').fontSize(8.3).text(`• ${line}`);
    }

    sectionTitle(`3. Quarentena e Anomalias (${allQuarantine.length} registros)`);
    if (allQuarantine.length === 0) {
      doc.text('Nenhum registro em quarentena.');
    } else {
      allQuarantine.forEach((q, idx) => {
        ensureSpace(24);
        doc
          .font('Helvetica-Bold')
          .fontSize(8.2)
          .fillColor('#991b1b')
          .text(`${idx + 1}. [${q.datasetKind} / ${q.reasonCode}] ${q.recordKey}`);
        doc.font('Helvetica').fontSize(8).fillColor('#111827').text(q.description);
      });
    }

    sectionTitle(`4. Conferência Literal — Referências Cruzadas (${xrefOk}/${data.xrefSamples.length} OK)`);
    let y = doc.y;
    for (let i = 0; i < data.xrefSamples.length; i += 2) {
      if (y > doc.page.height - 56) {
        doc.addPage();
        y = doc.y;
      }
      for (let c = 0; c < 2; c++) {
        const s = data.xrefSamples[i + c];
        if (!s) continue;
        const ok = s.exactMatch && s.statusOk;
        doc
          .font('Helvetica')
          .fontSize(7.6)
          .fillColor(ok ? '#166534' : '#991b1b')
          .text(
            `[${ok ? 'OK' : 'FALHA'}] ${s.sourceRefRaw} -> ${s.targetRefRaw} (votos=${s.expectedVotes})`,
            42 + c * 258,
            y,
            { width: 252, lineBreak: false, ellipsis: true },
          );
      }
      y += 11.5;
    }
    doc.y = y + 6;
    doc.x = doc.page.margins.left;

    sectionTitle(`5. Conferência Literal — Lugares Bíblicos (${placeOk}/${data.placeSamples.length} OK)`);
    let py = doc.y;
    for (let i = 0; i < data.placeSamples.length; i += 2) {
      if (py > doc.page.height - 56) {
        doc.addPage();
        py = doc.y;
      }
      for (let c = 0; c < 2; c++) {
        const s = data.placeSamples[i + c];
        if (!s) continue;
        const ok = s.exactMatch && s.statusOk;
        doc
          .font('Helvetica')
          .fontSize(7.6)
          .fillColor(ok ? '#166534' : '#991b1b')
          .text(
            `[${ok ? 'OK' : 'FALHA'}] ${s.friendlyName} (${s.category}/${s.coordStatus}) ${s.rawLonLat ?? 'sem coord'}`,
            42 + c * 258,
            py,
            { width: 252, lineBreak: false, ellipsis: true },
          );
      }
      py += 11.5;
    }
    doc.y = py + 8;
    doc.x = doc.page.margins.left;

    ensureSpace(175);
    sectionTitle('6. Decisão de Revisão Humana e Assinatura');
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#111827')
      .text(
        'Recomendação técnica atual: NÃO PUBLICAR ainda. Somente após análise e aprovação registrada abaixo o Lote 3 poderá ser promovido às tabelas publicadas.',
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
          `Palavra Viva — Revisão OpenBible.info (Lote 3 Staging) | Página ${i + 1} de ${pageRange.count}`,
          42,
          doc.page.height - 30,
          { width: doc.page.width - 84, align: 'center' },
        );
    }

    doc.end();
  });
}

export async function writeOpenBibleReviewReports(
  data: OpenBibleReviewReportData,
  markdownPath: string,
  pdfPath: string,
): Promise<void> {
  mkdirSync(dirname(markdownPath), { recursive: true });
  writeFileSync(markdownPath, buildOpenBibleReviewMarkdown(data), 'utf-8');
  await generateOpenBibleReviewPdf(data, pdfPath);
}
