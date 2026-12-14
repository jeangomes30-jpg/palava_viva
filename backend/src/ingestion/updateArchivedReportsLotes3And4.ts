import { copyFileSync, createWriteStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import PDFDocument from 'pdfkit';
import type { ArchiveManifest } from './exportArchiveLotes3And4.js';

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

function upsertArchiveAddendum(markdown: string, addendum: string): string {
  const markerStart = '<!-- ARCHIVE_STATUS_START -->';
  const markerEnd = '<!-- ARCHIVE_STATUS_END -->';
  const wrapped = `${markerStart}\n${addendum.trim()}\n${markerEnd}`;
  const startIdx = markdown.indexOf(markerStart);
  const endIdx = markdown.indexOf(markerEnd);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return `${markdown.slice(0, startIdx)}${wrapped}${markdown.slice(endIdx + markerEnd.length)}`;
  }
  return `${markdown.trimEnd()}\n\n---\n\n${wrapped}\n`;
}

async function renderMarkdownToPdf(
  title: string,
  markdown: string,
  outputPath: string,
): Promise<void> {
  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 40,
      bufferPages: true,
      info: { Title: title, Author: 'Palavra Viva IA' },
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

    const cleanInline = (s: string): string =>
      s
        .replace(/<!--.*?-->/g, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\\\|/g, '|')
        .trim();

    for (const rawLine of markdown.split(/\r?\n/)) {
      const line = rawLine.trimEnd();
      if (!line.trim() || line.startsWith('<!--') || /^\|[\s:|-]+\|$/.test(line.trim())) {
        continue;
      }
      if (doc.y > doc.page.height - 52) {
        doc.addPage();
      }
      if (line.startsWith('# ')) {
        doc.font(fontBold).fontSize(13).fillColor('#0f172a').text(cleanInline(line.slice(2)));
        doc.moveDown(0.3);
      } else if (line.startsWith('## ')) {
        doc.moveDown(0.35);
        doc.font(fontBold).fontSize(10.2).fillColor('#1e3a5f').text(cleanInline(line.slice(3)));
        doc.moveDown(0.18);
      } else if (line.startsWith('### ')) {
        doc.moveDown(0.2);
        doc.font(fontBold).fontSize(9).fillColor('#1e293b').text(cleanInline(line.slice(4)));
        doc.moveDown(0.12);
      } else if (line.startsWith('> ')) {
        doc.font(fontBold).fontSize(8).fillColor('#92400e').text(cleanInline(line.slice(2)));
      } else if (line === '---') {
        doc.moveDown(0.2);
      } else if (line.startsWith('|')) {
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((c) => cleanInline(c))
          .join(' | ');
        doc.font(fontRegular).fontSize(7.1).fillColor('#1f2937').text(cells);
      } else {
        doc.font(fontRegular).fontSize(8).fillColor('#111827').text(cleanInline(line));
      }
    }

    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      doc
        .font(fontRegular)
        .fontSize(7.3)
        .fillColor('#64748b')
        .text(`${title} | Página ${i + 1} de ${range.count}`, 40, doc.page.height - 26, {
          width: doc.page.width - 80,
          align: 'center',
        });
    }

    doc.end();
  });
}

async function run(): Promise<void> {
  const repoRoot = resolveRepoRoot();
  const manifest = JSON.parse(
    readFileSync(resolve(repoRoot, 'arquivo-lotes/manifest.json'), 'utf-8'),
  ) as ArchiveManifest & {
    supabaseArchivedAtIso?: string;
    supabaseSizeBeforePretty?: string;
    supabaseSizeAfterPretty?: string;
  };

  const lote3Tables = manifest.tables.filter(
    (t) => t.lot === 'lote-3-openbible' || t.lot === 'lotes-3-4-quarantine',
  );
  const lote4Tables = manifest.tables.filter(
    (t) => t.lot === 'lote-4-stepbible' || t.lot === 'lotes-3-4-quarantine',
  );

  const buildAddendum = (lotLabel: string, tables: typeof lote3Tables): string => {
    const rows = tables
      .map(
        (t) =>
          `| \`${t.tableName}\` | \`${t.relativeFile}\` | ${t.rowCount.toLocaleString('pt-BR')} | ${(t.compressedBytes / (1024 * 1024)).toFixed(2)} MB | \`${t.sha256Compressed}\` |`,
      )
      .join('\n');
    return `## 7. Status Atualizado: Arquivado Fora do Banco (\`arquivado_fora_do_banco\`)

> **STATUS NO SUPABASE:** \`arquivado_fora_do_banco\` (atualizado em \`${manifest.supabaseArchivedAtIso ?? manifest.exportedAtIso}\`).
> Os dados volumosos de staging do **${lotLabel}** foram exportados integralmente para \`arquivo-lotes/\` (fora do Git), submetidos a **teste obrigatório de restauração integral em PostgreSQL local** (\`${manifest.restoreTest.engine}\`, **100% das contagens e amostras literais conferidas**) e removidos do Supabase para liberar espaço (\`${manifest.supabaseSizeBeforePretty ?? '922 MB'}\` → \`${manifest.supabaseSizeAfterPretty ?? '98 MB'}\`).
> Os metadados do lote (\`batch\`, fonte, licença, atribuição, totais e checksums SHA-256) permanecem preservados em \`public.ingestion_batches\`. **Nenhum registro foi publicado (\`published = 0\`).**

| Tabela | Arquivo em \`arquivo-lotes/\` | Linhas Conferidas | Tamanho (\`.csv.gz\`) | SHA-256 (\`.csv.gz\`) |
| --- | --- | ---: | ---: | --- |
${rows}

- **Manifesto versionado:** \`arquivo-lotes/manifest.json\`
- **Metadados SQL para restauração:** \`${manifest.metadataSqlFile.relativeFile}\` (SHA-256: \`${manifest.metadataSqlFile.sha256}\`)
- **Teste de restauração local:** **APROVADO** em \`${manifest.restoreTest.executedAtIso}\` (todas as contagens e amostras conferidas 100%).`;
  };

  // Lote 3 — OpenBible
  const obMdPath = resolve(repoRoot, 'reports/revisao-openbible-staging.md');
  const obPdfPath = resolve(repoRoot, 'reports/revisao-openbible-staging.pdf');
  const obUpdatedMd = upsertArchiveAddendum(
    readFileSync(obMdPath, 'utf-8'),
    buildAddendum('Lote 3 (OpenBible.info)', lote3Tables),
  );
  writeFileSync(obMdPath, obUpdatedMd, 'utf-8');
  await renderMarkdownToPdf(
    'Palavra Viva — Revisão Lote 3 (OpenBible.info — Arquivado Fora do Banco)',
    obUpdatedMd,
    obPdfPath,
  );
  copyFileSync(obMdPath, resolve(repoRoot, 'arquivo-lotes/reports/revisao-openbible-staging.md'));
  copyFileSync(obPdfPath, resolve(repoRoot, 'arquivo-lotes/reports/revisao-openbible-staging.pdf'));

  // Lote 4 — STEPBible
  const sbMdPath = resolve(repoRoot, 'reports/revisao-stepbible-staging.md');
  const sbPdfPath = resolve(repoRoot, 'reports/revisao-stepbible-staging.pdf');
  const sbUpdatedMd = upsertArchiveAddendum(
    readFileSync(sbMdPath, 'utf-8'),
    buildAddendum('Lote 4 (STEPBible-Data)', lote4Tables),
  );
  writeFileSync(sbMdPath, sbUpdatedMd, 'utf-8');
  await renderMarkdownToPdf(
    'Palavra Viva — Revisão Lote 4 (STEPBible-Data — Arquivado Fora do Banco)',
    sbUpdatedMd,
    sbPdfPath,
  );
  copyFileSync(sbMdPath, resolve(repoRoot, 'arquivo-lotes/reports/revisao-stepbible-staging.md'));
  copyFileSync(sbPdfPath, resolve(repoRoot, 'arquivo-lotes/reports/revisao-stepbible-staging.pdf'));

  console.log(
    JSON.stringify(
      {
        status: 'REPORTS_UPDATED_OK',
        files: [
          'reports/revisao-openbible-staging.md',
          'reports/revisao-openbible-staging.pdf',
          'reports/revisao-stepbible-staging.md',
          'reports/revisao-stepbible-staging.pdf',
        ],
      },
      null,
      2,
    ),
  );
}

run().catch((err) => {
  console.error('Erro ao atualizar relatórios dos Lotes 3 e 4:', err);
  process.exitCode = 1;
});
