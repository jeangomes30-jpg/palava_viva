import { createWriteStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import PDFDocument from 'pdfkit';
import type {
  BiblicalFeastRecord,
  ComparativeReligionRecord,
  RejectedSourceQuarantineSpec,
} from './feastsReligionsDataset.js';
import type {
  Lote5ValidationAnomaly,
  VerifiedFileAudit,
} from './feastsReligionsValidator.js';

export type Lote5ExecutionMode =
  | 'local-validation-only'
  | 'supabase-staging-committed';

export interface CanonicalRefCrossCheck {
  readonly displayRef: string;
  readonly bookCode: string;
  readonly chapter: number;
  readonly verseStart: number;
  readonly verseEnd: number;
  readonly foundInAlmeida1911: boolean;
  readonly foundInBlivre: boolean;
  readonly verificationSource: 'supabase_readonly' | 'local_almeida1911_file' | 'not_checked';
}

export interface Lote5SampleVerification {
  readonly itemKey: string;
  readonly category: 'festa_biblica' | 'chanukah' | 'religiao_comparada' | 'referencia_canonica';
  readonly itemLabel: string;
  readonly sourceId: string;
  readonly sourceCitation: string;
  readonly licenseCode: string;
  readonly sourceAnchorChecked: string;
  readonly sourceFileMatch: boolean;
  readonly dbRecordMatch: boolean | null;
  readonly notes: string;
}

export interface Lote5DbIntegritySnapshot {
  readonly supabaseReachable: boolean;
  readonly supabaseReadOnly: boolean;
  readonly dbTotalSizePretty: string | null;
  readonly deadTuplesLargeTables: number | null;
  readonly redundantIndexesPretty: string | null;
  readonly lote1AlmeidaStaging: number | null;
  readonly lote2BlivreStaging: number | null;
  readonly lote3XrefsStaging: number | null;
  readonly lote3PlacesStaging: number | null;
  readonly lote4TokensStaging: number | null;
  readonly lote5FeastsStaging: number;
  readonly lote5ReligionsStaging: number;
  readonly lote5QuarantineStaging: number;
  readonly publishedTotalAllTables: number | null;
}

export interface Lote5ReviewReportData {
  readonly executionMode: Lote5ExecutionMode;
  readonly baseVersion: string;
  readonly feastsBatchCode: string;
  readonly religionsBatchCode: string;
  readonly collectedAtIso: string;
  readonly fileAudits: readonly VerifiedFileAudit[];
  readonly totals: {
    readonly feastsCount: number;
    readonly religionsCount: number;
    readonly religionTopicsCount: number;
    readonly totalSourcedClaims: number;
    readonly unsourcedClaims: number;
    readonly canonicalRefsCount: number;
    readonly unmappedCanonicalRefs: number;
    readonly deuterocanonicalRefsCount: number;
    readonly duplicates: number;
    readonly encodingIssues: number;
    readonly quarantinedSourcesCount: number;
    readonly documentedGapsCount: number;
  };
  readonly anomalies: readonly Lote5ValidationAnomaly[];
  readonly quarantinedSources: readonly RejectedSourceQuarantineSpec[];
  readonly feasts: readonly BiblicalFeastRecord[];
  readonly religions: readonly ComparativeReligionRecord[];
  readonly canonicalCrossChecks: readonly CanonicalRefCrossCheck[];
  readonly sampleVerifications: readonly Lote5SampleVerification[];
  readonly dbIntegrity: Lote5DbIntegritySnapshot;
}

function formatNullableInt(val: number | null): string {
  return val === null ? 'N/D (sem consulta)' : val.toLocaleString('pt-BR');
}

export function buildFeastsReligionsReviewMarkdown(
  data: Lote5ReviewReportData,
): string {
  const { totals, dbIntegrity } = data;
  const samplesOk = data.sampleVerifications.filter(
    (s) => s.sourceFileMatch && (s.dbRecordMatch === null || s.dbRecordMatch),
  ).length;
  const refsVerifiedAlmeida = data.canonicalCrossChecks.filter((r) => r.foundInAlmeida1911).length;
  const refsVerifiedBlivre = data.canonicalCrossChecks.filter((r) => r.foundInBlivre).length;

  const isLocalOnly = data.executionMode === 'local-validation-only';
  const dbDiagSummary = dbIntegrity.dbTotalSizePretty
    ? `Diagnóstico read-only confirmado: banco em **${dbIntegrity.dbTotalSizePretty}** (limite Free Tier: 500 MB), \`default_transaction_read_only = ${dbIntegrity.supabaseReadOnly ? 'on' : 'off'}\`, dead tuples nas tabelas grandes = \`${dbIntegrity.deadTuplesLargeTables ?? 0}\`, índices redundantes = \`${dbIntegrity.redundantIndexesPretty ?? 'N/D'}\` (otimização segura insuficiente para baixar de 500 MB sem decisão arquitetural/plano).`
    : 'Banco Supabase em modo somente leitura (limite de armazenamento Free Tier atingido após Lote 4).';
  const modeBanner = isLocalOnly
    ? `> **MODO DE EXECUÇÃO: PENDENTE GRAVAÇÃO EM STAGING (\`local-validation-only\`)** — ${dbDiagSummary} Toda a curadoria, checksums, âncoras literais nas fontes primárias, migration \`006\` e testes foram validados localmente; gravação em staging pendente de desbloqueio de escrita (\`npm run db:migrate\` e \`npm run ingest:festas-religioes:staging\`).`
    : '> **MODO DE EXECUÇÃO: CARGA EM STAGING NO SUPABASE CONCLUÍDA (`supabase-staging-committed`)** — Registros gravados exclusivamente em tabelas de staging com status `aguardando_revisao`.';

  const lines: string[] = [
    '# Relatório de Revisão Humana — Lote 5 (Festas Bíblicas, Chanukah e Religiões Comparadas em Staging)',
    '',
    '> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**',
    modeBanner,
    `> **Base publicada:** \`${formatNullableInt(dbIntegrity.publishedTotalAllTables)}\` registros publicados em todas as tabelas (RAG vazio permanece respondendo "não encontrei na base").`,
    '',
    '---',
    '',
    '## 1. Fontes Primárias Verificadas, Licenças, Atribuição e Checksums SHA-256',
    '',
    '| Campo | Valor |',
    '| --- | --- |',
    `| Versão da Base | \`${data.baseVersion}\` |`,
    `| Lotes (\`batch_code\`) | \`${data.feastsBatchCode}\` e \`${data.religionsBatchCode}\` |`,
    `| Status de Revisão | \`aguardando_revisao\` |`,
    `| Data da Coleta / Validação (UTC) | \`${data.collectedAtIso}\` |`,
    `| Política de Licenciamento | Somente Domínio Público (\`PUBLIC_DOMAIN\`), \`CC BY 4.0\` ou \`CC0 1.0\`. Zero \`CC BY-NC\`, zero \`CC BY-SA\`, zero obra protegida sem licença. |`,
    '',
    `### Arquivos Originais Auditados (${data.fileAudits.length} fontes verificadas)`,
    '',
    '| ID da Fonte | Obra / Edição | Licença | Tamanho (bytes) | SHA-256 |',
    '| --- | --- | --- | ---: | --- |',
  ];

  for (const f of data.fileAudits) {
    const titleEsc = `${f.title} — ${f.edition}`.replace(/\|/g, '\\|');
    lines.push(
      `| \`${f.sourceId}\` | ${titleEsc} ([link](${f.url})) | \`${f.licenseCode}\` (${f.licenseDisplay.replace(/\|/g, '\\|')}) | ${f.bytes.toLocaleString('pt-BR')} | \`${f.sha256}\` |`,
    );
  }

  lines.push(
    '',
    '### Atribuições Obrigatórias (CC BY / Domínio Público)',
    '',
  );
  for (const f of data.fileAudits) {
    lines.push(`- **\`${f.sourceId}\` (\`${f.licenseCode}\`):** ${f.attributionText}`);
  }

  lines.push(
    '',
    '---',
    '',
    '## 2. Totais, Validação de Qualidade e Integridade dos Lotes',
    '',
    '| Métrica | Valor | Meta / Critério |',
    '| --- | ---: | --- |',
    `| Festas bíblicas (Levítico 23 + Chanukah) | ${totals.feastsCount} | 8 festas obrigatórias |`,
    `| Tradições em religiões comparadas | ${totals.religionsCount} | 6 tradições solicitadas |`,
    `| Temas em religiões comparadas | ${totals.religionTopicsCount} | 3 temas por tradição (inclui divergência marcada) |`,
    `| Total de afirmações rastreadas por fonte | ${totals.totalSourcedClaims} | 100% com fonte verificada |`,
    `| **Afirmações sem fonte** | **${totals.unsourcedClaims}** | **Meta: 0** |`,
    `| Referências bíblicas canônicas apontadas (Lotes 1/2) | ${totals.canonicalRefsCount} | Sem reescrever texto bíblico de memória |`,
    `| Referências canônicas não mapeadas | ${totals.unmappedCanonicalRefs} | Meta: 0 |`,
    `| Referências deuterocanônicas (1–2 Macabeus) | ${totals.deuterocanonicalRefsCount} | 100% marcadas como \`deuterocanônico\` |`,
    `| Registros duplicados | ${totals.duplicates} | Meta: 0 |`,
    `| Problemas de codificação UTF-8 | ${totals.encodingIssues} | Meta: 0 |`,
    `| Fontes rejeitadas em quarentena | ${totals.quarantinedSourcesCount} | Registradas com motivo (sem descarte silencioso) |`,
    `| Lacunas documentadas | ${totals.documentedGapsCount} | Registradas transparentemente para revisão |`,
    '',
    '### Integridade da Base de Dados (Staging vs. Publicado)',
    '',
    '| Componente | Quantidade | Observação |',
    '| --- | ---: | --- |',
    `| Lote 1 — Almeida 1911 (staging) | ${formatNullableInt(dbIntegrity.lote1AlmeidaStaging)} | Intacto em staging |`,
    `| Lote 2 — Bíblia Livre (staging) | ${formatNullableInt(dbIntegrity.lote2BlivreStaging)} | Intacto em staging |`,
    `| Lote 3 — OpenBible XRefs (staging) | ${formatNullableInt(dbIntegrity.lote3XrefsStaging)} | ${dbIntegrity.lote3XrefsStaging === 0 ? 'Arquivado fora do banco (`arquivado_fora_do_banco` — `arquivo-lotes/manifest.json`)' : 'Intacto em staging'} |`,
    `| Lote 3 — OpenBible Lugares (staging) | ${formatNullableInt(dbIntegrity.lote3PlacesStaging)} | ${dbIntegrity.lote3PlacesStaging === 0 ? 'Arquivado fora do banco (`arquivado_fora_do_banco` — `arquivo-lotes/manifest.json`)' : 'Intacto em staging'} |`,
    `| Lote 4 — STEPBible Tokens (staging) | ${formatNullableInt(dbIntegrity.lote4TokensStaging)} | ${dbIntegrity.lote4TokensStaging === 0 ? 'Arquivado fora do banco (`arquivado_fora_do_banco` — `arquivo-lotes/manifest.json`)' : 'Intacto em staging'} |`,
    `| Lote 5 — Festas Bíblicas (staging) | ${dbIntegrity.lote5FeastsStaging} | ${isLocalOnly ? 'Pendente gravação (DB somente leitura)' : 'Gravado com status aguardando_revisao'} |`,
    `| Lote 5 — Religiões Comparadas (staging) | ${dbIntegrity.lote5ReligionsStaging} | ${isLocalOnly ? 'Pendente gravação (DB somente leitura)' : 'Gravado com status aguardando_revisao'} |`,
    `| Lote 5 — Quarentena (staging) | ${dbIntegrity.lote5QuarantineStaging} | ${isLocalOnly ? 'Pendente gravação (DB somente leitura)' : 'Gravado em staging_quarantine_records'} |`,
    `| Tamanho total do banco (read-only) | ${dbIntegrity.dbTotalSizePretty ?? 'N/D'} | \`read_only=${dbIntegrity.supabaseReadOnly ? 'on' : 'off'}\`; dead tuples (tabelas grandes)=${dbIntegrity.deadTuplesLargeTables ?? 'N/D'}; índices redundantes=${dbIntegrity.redundantIndexesPretty ?? 'N/D'} |`,
    `| **Total em todas as tabelas publicadas** | **${formatNullableInt(dbIntegrity.publishedTotalAllTables)}** | **Zero publicação antes da revisão humana** |`,
    '',
    '### Conferência de Referências Canônicas contra Lotes 1 e 2',
    '',
    `Conferidas **${data.canonicalCrossChecks.length}** faixas canônicas distintas: **${refsVerifiedAlmeida}/${data.canonicalCrossChecks.length}** presentes na Almeida 1911 (Lote 1) e **${refsVerifiedBlivre}/${data.canonicalCrossChecks.length}** presentes na Bíblia Livre (Lote 2).`,
    '',
    '| Referência | Código | Lote 1 (Almeida 1911) | Lote 2 (Bíblia Livre) | Método |',
    '| --- | --- | --- | --- | --- |',
  );

  for (const r of data.canonicalCrossChecks) {
    lines.push(
      `| ${r.displayRef} | \`${r.bookCode} ${r.chapter}:${r.verseStart}${r.verseEnd > r.verseStart ? `-${r.verseEnd}` : ''}\` | ${r.foundInAlmeida1911 ? 'OK' : 'Pendente'} | ${r.foundInBlivre ? 'OK' : r.verificationSource === 'local_almeida1911_file' ? 'N/D (offline)' : 'Pendente'} | \`${r.verificationSource}\` |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    `## 3. Quarentena de Fontes Rejeitadas (${data.quarantinedSources.length}) e Lacunas Documentadas (${totals.documentedGapsCount})`,
    '',
    '### Fontes Barradas (NÃO baixadas/carregadas em staging)',
    '',
    '| Chave | Fonte | Licença Detectada | Motivo (\`reason_code\`) | Descrição |',
    '| --- | --- | --- | --- | --- |',
  );

  for (const q of data.quarantinedSources) {
    lines.push(
      `| \`${q.recordKey}\` | ${q.sourceTitle.replace(/\|/g, '\\|')} | ${q.detectedLicense.replace(/\|/g, '\\|')} | \`${q.reasonCode}\` | ${q.description.replace(/\|/g, '\\|')} |`,
    );
  }

  lines.push('', '### Lacunas Documentadas (o que não constava em fonte aberta verificada não entrou)', '');
  for (const f of data.feasts) {
    for (const gap of f.documentedGaps) {
      lines.push(`- **Festa — ${f.namePt}:** ${gap}`);
    }
  }
  for (const r of data.religions) {
    for (const gap of r.documentedGaps) {
      lines.push(`- **Religião — ${r.traditionNamePt} (${r.topicSlug}):** ${gap}`);
    }
  }

  if (data.anomalies.length > 0) {
    lines.push('', '### Anomalias de Validação Detectadas', '');
    for (const a of data.anomalies) {
      lines.push(`- **[\`${a.category}\`] \`${a.recordKey}\`:** ${a.description}`);
    }
  } else {
    lines.push('', '> **Anomalias de validação estrutural/licenciamento:** Nenhuma (`0`).');
  }

  lines.push(
    '',
    '---',
    '',
    '## 4. Visão Geral das Festas Bíblicas e Chanukah (8 Festas)',
    '',
    '| Festa (PT) | Hebraico / Translit. | Época / Duração | Refs Canônicas | Deuterocanônicos / Históricos | Afirmações |',
    '| --- | --- | --- | --- | --- | ---: |',
  );

  for (const f of data.feasts) {
    const canRefs = f.canonicalReferences.map((r) => r.displayRef).join('; ') || '—';
    const deutRefs = f.deuterocanonicalReferences.length > 0
      ? f.deuterocanonicalReferences
          .map((d) => `${d.bookName} ${d.chapter}:${d.verseRange} (**deuterocanônico**)`)
          .join('; ')
      : '—';
    lines.push(
      `| ${f.namePt} | ${f.nameHebrew} (${f.transliteration}) | ${f.calendarSeason.replace(/\|/g, '\\|')} (${f.durationDays} dia${f.durationDays > 1 ? 's' : ''}) | ${canRefs} | ${deutRefs} | ${f.sourcedClaims.length} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 5. Visão Geral de Religiões Comparadas (6 Tradições / 18 Temas)',
    '',
    '| Tradição | Tema | Divergência Doutrinária? | Fonte Principal / Licença | Afirmações |',
    '| --- | --- | --- | --- | ---: |',
  );

  for (const r of data.religions) {
    const src = data.fileAudits.find((f) => f.sourceId === r.primarySourceId);
    lines.push(
      `| ${r.traditionNamePt} | ${r.topicTitlePt} (\`${r.topicSlug}\`) | ${r.isDoctrinalDivergence ? 'Sim (marcada explicitamente)' : 'Não (factual/histórico)'} | \`${r.primarySourceId}\` (\`${src?.licenseCode ?? 'N/D'}\`) | ${r.sourcedClaims.length} |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    `## 6. Conferência Literal de Amostras (${samplesOk}/${data.sampleVerifications.length} OK)`,
    '',
    'Conferência literal contra os arquivos primários originais (incluindo Chanukah completa, João 10:22, festas de Levítico 23 e temas de todas as 6 religiões comparadas):',
    '',
    '| # | Categoria | Item | Fonte / Licença | Âncora Verificada na Fonte | Fonte OK | Staging DB |',
    '| ---: | --- | --- | --- | --- | --- | --- |',
  );

  data.sampleVerifications.forEach((s, idx) => {
    const dbStatus =
      s.dbRecordMatch === null ? 'Pendente (DB R/O)' : s.dbRecordMatch ? 'OK' : 'FALHA';
    lines.push(
      `| ${idx + 1} | \`${s.category}\` | ${s.itemLabel.replace(/\|/g, '\\|')} | \`${s.sourceId}\` (\`${s.licenseCode}\`) | \`${s.sourceAnchorChecked.replace(/\|/g, '\\|')}\` | ${s.sourceFileMatch ? 'OK' : 'FALHA'} | ${dbStatus} |`,
    );
  });

  lines.push(
    '',
    '---',
    '',
    '## 7. Decisão de Revisão Humana (Pastor / Teólogo)',
    '',
    '> **Recomendação técnica atual:** **NÃO PUBLICAR** até a conclusão da revisão humana abaixo (e gravação do lote em staging após desbloqueio de escrita do banco Supabase).',
    '',
    '- [ ] **Aprovar** para publicação na base oficial do Palavra Viva',
    '- [ ] **Rejeitar** este lote',
    '- [ ] **Ajustar** itens específicos antes da publicação (detalhar nas observações)',
    '',
    '| Campo | Preenchimento do Revisor |',
    '| --- | --- |',
    '| Nome completo do Pastor / Teólogo Revisor | ______________________________________________ |',
    '| Observações / Diretrizes de Ajuste | ______________________________________________ |',
    '| Assinatura | ______________________________________________ |',
    '| Data da Revisão | ____ / ____ / ________ |',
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
  doc
    .rect(x, y, 11, 11)
    .lineWidth(1)
    .strokeColor('#1f2937')
    .stroke();
  doc
    .font(fontBold)
    .fontSize(8.8)
    .fillColor('#111827')
    .text(label, x + 16, y + 1, { lineBreak: false });
}

export async function generateFeastsReligionsReviewPdf(
  data: Lote5ReviewReportData,
  outputPath: string,
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 40,
      bufferPages: true,
      info: {
        Title: 'Palavra Viva — Relatório de Revisão Humana — Lote 5 (Festas, Chanukah e Religiões)',
        Author: 'Palavra Viva Ingestion Audit',
      },
    });

    const stream = createWriteStream(outputPath);
    stream.on('finish', () => resolvePromise());
    stream.on('error', rejectPromise);
    doc.on('error', rejectPromise);
    doc.pipe(stream);

    const arialRegularPath = 'C:/Windows/Fonts/arial.ttf';
    const arialBoldPath = 'C:/Windows/Fonts/arialbd.ttf';
    let fontRegular = 'Helvetica';
    let fontBold = 'Helvetica-Bold';
    if (existsSync(arialRegularPath) && existsSync(arialBoldPath)) {
      doc.registerFont('ArialUnicode', arialRegularPath);
      doc.registerFont('ArialUnicodeBold', arialBoldPath);
      fontRegular = 'ArialUnicode';
      fontBold = 'ArialUnicodeBold';
    }

    const ensureSpace = (needed: number): void => {
      if (doc.y + needed > doc.page.height - 52) {
        doc.addPage();
      }
    };

    const sectionTitle = (title: string): void => {
      ensureSpace(30);
      doc.moveDown(0.5);
      doc.font(fontBold).fontSize(10.5).fillColor('#1e3a5f').text(title);
      doc
        .moveTo(doc.page.margins.left, doc.y + 2)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y + 2)
        .strokeColor('#cbd5e1')
        .lineWidth(0.7)
        .stroke();
      doc.moveDown(0.35);
    };

    const { totals, dbIntegrity } = data;
    const isLocalOnly = data.executionMode === 'local-validation-only';
    const samplesOk = data.sampleVerifications.filter(
      (s) => s.sourceFileMatch && (s.dbRecordMatch === null || s.dbRecordMatch),
    ).length;

    doc
      .font(fontBold)
      .fontSize(14)
      .fillColor('#0f172a')
      .text('Palavra Viva — Relatório de Revisão Humana (Lote 5 Staging)');
    doc
      .font(fontRegular)
      .fontSize(8.5)
      .fillColor('#475569')
      .text('Festas Bíblicas, Chanukah (1–2 Macabeus deuterocanônicos + Josefo) e Religiões Comparadas');
    doc.moveDown(0.45);

    const bannerY = doc.y;
    const bannerHeight = isLocalOnly ? 46 : 34;
    doc
      .rect(doc.page.margins.left, bannerY, doc.page.width - 80, bannerHeight)
      .fillColor('#fef3c7')
      .fill()
      .strokeColor('#d97706')
      .lineWidth(1)
      .stroke();
    doc
      .font(fontBold)
      .fontSize(9)
      .fillColor('#92400e')
      .text(
        'DECISÃO TÉCNICA ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA (PASTOR/TEÓLOGO)',
        doc.page.margins.left + 10,
        bannerY + 6,
        { width: doc.page.width - 100 },
      );
    doc
      .font(fontRegular)
      .fontSize(7.8)
      .fillColor('#78350f')
      .text(
        isLocalOnly
          ? `MODO PREPARAÇÃO LOCAL (Supabase somente leitura): ${totals.feastsCount} festas | ${totals.religionsCount} religiões (${totals.religionTopicsCount} temas) | ${totals.unsourcedClaims} afirmações sem fonte | Publicados: ${formatNullableInt(dbIntegrity.publishedTotalAllTables)}. Gravação em staging pendente de desbloqueio de escrita no Supabase.`
          : `STAGING SUPABASE GRAVADO: ${dbIntegrity.lote5FeastsStaging} festas | ${dbIntegrity.lote5ReligionsStaging} temas de religiões | ${totals.unsourcedClaims} sem fonte | Publicados: ${formatNullableInt(dbIntegrity.publishedTotalAllTables)}.`,
        doc.page.margins.left + 10,
        bannerY + 19,
        { width: doc.page.width - 100 },
      );
    doc.y = bannerY + bannerHeight + 8;

    sectionTitle('1. Fontes Verificadas, Licenças e Checksums SHA-256');
    const metaLines: Array<[string, string]> = [
      ['Versão / Lotes', `${data.baseVersion} | ${data.feastsBatchCode} & ${data.religionsBatchCode}`],
      ['Data (UTC) / Status', `${data.collectedAtIso} | aguardando_revisao`],
      ['Licenciamento', 'Somente PUBLIC_DOMAIN, CC_BY_4_0 ou CC0_1_0 (0 CC BY-NC / 0 protegidas)'],
    ];
    for (const [k, v] of metaLines) {
      ensureSpace(14);
      doc.font(fontBold).fontSize(8).fillColor('#1f2937').text(`${k}: `, { continued: true });
      doc.font(fontRegular).fillColor('#111827').text(v);
    }
    doc.moveDown(0.2);
    for (const f of data.fileAudits) {
      ensureSpace(20);
      doc
        .font(fontRegular)
        .fontSize(7.2)
        .fillColor('#334155')
        .text(
          `• [${f.licenseCode}] ${f.sourceId}: ${f.title} (${f.bytes.toLocaleString('pt-BR')} B) | SHA-256: ${f.sha256}`,
        );
    }

    sectionTitle('2. Totais, Qualidade e Integridade dos Lotes');
    const summaryLines = [
      `Festas bíblicas: ${totals.feastsCount} (Levítico 23 + Chanukah com 1–2 Macabeus marcados como deuterocanônicos e Flávio Josefo).`,
      `Religiões comparadas: ${totals.religionsCount} tradições / ${totals.religionTopicsCount} temas (divergências doutrinárias marcadas explicitamente, sem declarar vencedor).`,
      `Afirmações com fonte verificada: ${totals.totalSourcedClaims} | Afirmações sem fonte: ${totals.unsourcedClaims} (meta: 0).`,
      `Referências bíblicas canônicas apontadas (Lotes 1/2): ${totals.canonicalRefsCount} (não mapeadas: ${totals.unmappedCanonicalRefs}) | Referências deuterocanônicas: ${totals.deuterocanonicalRefsCount}.`,
      `Duplicados: ${totals.duplicates} | Problemas UTF-8: ${totals.encodingIssues} | Fontes em quarentena: ${totals.quarantinedSourcesCount} | Lacunas documentadas: ${totals.documentedGapsCount}.`,
      `Integridade DB: Lote 1=${formatNullableInt(dbIntegrity.lote1AlmeidaStaging)}, Lote 2=${formatNullableInt(dbIntegrity.lote2BlivreStaging)}, Lote 3 XRefs=${formatNullableInt(dbIntegrity.lote3XrefsStaging)}, Lote 4 Tokens=${formatNullableInt(dbIntegrity.lote4TokensStaging)}, Publicados=${formatNullableInt(dbIntegrity.publishedTotalAllTables)}.`,
    ];
    for (const s of summaryLines) {
      ensureSpace(14);
      doc.font(fontRegular).fontSize(8).fillColor('#111827').text(`• ${s}`);
    }

    sectionTitle(`3. Fontes Rejeitadas em Quarentena (${data.quarantinedSources.length}) e Lacunas`);
    data.quarantinedSources.forEach((q, idx) => {
      ensureSpace(24);
      doc
        .font(fontBold)
        .fontSize(7.6)
        .fillColor('#991b1b')
        .text(`${idx + 1}. [${q.reasonCode}] ${q.sourceTitle} (${q.detectedLicense})`);
      doc.font(fontRegular).fontSize(7.4).fillColor('#111827').text(q.description);
    });
    doc.moveDown(0.2);
    for (const f of data.feasts) {
      for (const gap of f.documentedGaps) {
        ensureSpace(14);
        doc.font(fontRegular).fontSize(7.4).fillColor('#334155').text(`• Lacuna (${f.namePt}): ${gap}`);
      }
    }
    for (const r of data.religions) {
      for (const gap of r.documentedGaps) {
        ensureSpace(14);
        doc.font(fontRegular).fontSize(7.4).fillColor('#334155').text(`• Lacuna (${r.traditionNamePt}): ${gap}`);
      }
    }

    sectionTitle('4. Festas Bíblicas e Chanukah (Resumo)');
    for (const f of data.feasts) {
      ensureSpace(22);
      const canRefs = f.canonicalReferences.map((r) => r.displayRef).join(', ');
      const deutRefs = f.deuterocanonicalReferences
        .map((d) => `${d.bookName} ${d.chapter}:${d.verseRange} [deuterocanônico]`)
        .join(', ');
      doc
        .font(fontBold)
        .fontSize(8)
        .fillColor('#0f172a')
        .text(`${f.namePt} — ${f.nameHebrew} (${f.transliteration}) | ${f.durationDays} dia(s)`);
      doc
        .font(fontRegular)
        .fontSize(7.4)
        .fillColor('#334155')
        .text(`Época: ${f.calendarSeason} | Refs canônicas: ${canRefs}${deutRefs ? ` | Deuterocanônicas: ${deutRefs}` : ''}`);
    }

    sectionTitle('5. Religiões Comparadas (6 Tradições / 18 Temas)');
    for (const r of data.religions) {
      ensureSpace(16);
      doc
        .font(fontRegular)
        .fontSize(7.5)
        .fillColor('#111827')
        .text(
          `• ${r.traditionNamePt} — ${r.topicTitlePt} [${r.isDoctrinalDivergence ? 'DIVERGÊNCIA MARCADA' : 'Factual'}] | Fonte: ${r.primarySourceId}`,
        );
    }

    sectionTitle(`6. Conferência Literal de Amostras (${samplesOk}/${data.sampleVerifications.length} OK)`);
    for (const s of data.sampleVerifications) {
      ensureSpace(14);
      const ok = s.sourceFileMatch && (s.dbRecordMatch === null || s.dbRecordMatch);
      const dbTag = s.dbRecordMatch === null ? 'DB: pendente R/O' : s.dbRecordMatch ? 'DB: OK' : 'DB: FALHA';
      doc
        .font(fontRegular)
        .fontSize(7.2)
        .fillColor(ok ? '#166534' : '#991b1b')
        .text(
          `[${ok ? 'OK' : 'FALHA'}] (${s.category}) ${s.itemLabel} | Fonte=${s.sourceId} (${s.licenseCode}) | Âncora="${s.sourceAnchorChecked}" | ${dbTag}`,
        );
    }

    ensureSpace(175);
    sectionTitle('7. Decisão de Revisão Humana e Assinatura');
    doc
      .font(fontRegular)
      .fontSize(8.6)
      .fillColor('#111827')
      .text(
        'Recomendação técnica atual: NÃO PUBLICAR ainda. Somente após análise, eventual ajuste e aprovação registrada abaixo o Lote 5 poderá ser promovido às tabelas publicadas.',
      );
    doc.moveDown(0.55);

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
    doc.font(fontRegular).fontSize(9).fillColor('#111827');
    for (const f of fields) {
      doc.text(f);
      doc.moveDown(0.72);
    }

    const pageRange = doc.bufferedPageRange();
    for (let i = 0; i < pageRange.count; i++) {
      doc.switchToPage(i);
      doc
        .font(fontRegular)
        .fontSize(7.3)
        .fillColor('#64748b')
        .text(
          `Palavra Viva — Revisão Lote 5 (Festas, Chanukah e Religiões Comparadas) | Página ${i + 1} de ${pageRange.count}`,
          40,
          doc.page.height - 28,
          { width: doc.page.width - 80, align: 'center' },
        );
    }

    doc.end();
  });
}

export async function writeFeastsReligionsReviewReports(
  data: Lote5ReviewReportData,
  markdownPath: string,
  pdfPath: string,
): Promise<void> {
  mkdirSync(dirname(markdownPath), { recursive: true });
  writeFileSync(markdownPath, buildFeastsReligionsReviewMarkdown(data), 'utf-8');
  await generateFeastsReligionsReviewPdf(data, pdfPath);
}
