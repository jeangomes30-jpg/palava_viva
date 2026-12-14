import { createWriteStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import PDFDocument from 'pdfkit';

function resolveRepoRoot(): string {
  const candidates = [process.cwd(), resolve(process.cwd(), '..')];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'REGRAS.md'))) return dir;
  }
  return process.cwd();
}

const PACKAGE_MARKDOWN = `# Palavra Viva IA — Pacote de Revisão do Pastor / Teólogo (Lotes 1 a 5)

Atualizado em 14/12/2026 após o arquivamento verificado dos Lotes 3 e 4 fora do banco (redução do Supabase de 922 MB para 98 MB com escrita liberada) e a gravação idempotente do Lote 5 em staging.

> **NADA FOI PUBLICADO.** Os Lotes 1, 2 e 5 estão em staging no Supabase (\`98 MB\` no total, escrita liberada) e os Lotes 3 e 4 estão com status \`arquivado_fora_do_banco\` em \`arquivo-lotes/\` (restauração integral verificada em PostgreSQL local, com metadados, licença, atribuição e checksums preservados no Supabase). Todos os lotes aguardam revisão humana registrada, conforme a **Regra 9** do projeto.

---

## 1. Resumo dos Lotes Conferidos

| Lote | Conteúdo | Total / Status Atual | Licença | Amostras Literais | Relatório Individual |
| ---: | --- | --- | --- | --- | --- |
| 1 | Almeida 1911 (texto base) | 66 livros, 1.189 capítulos, 31.103 versículos (**staging no Supabase**) | Domínio Público (Gutenberg nº 62383) | 73/73 OK | \`reports/revisao-almeida-1911-staging.pdf\` |
| 2 | Bíblia Livre / BLIVRE 2018 | 66 livros, 1.189 capítulos, 31.100 versículos (**staging no Supabase**) | CC BY 3.0 BR, atribuição por versículo | 73/73 OK | \`reports/revisao-biblia-livre-staging.pdf\` |
| 3 | OpenBible.info | 344.799 referências cruzadas, 1.342 lugares (1.335 com coordenadas), 8.742 ligações lugar–versículo (**\`arquivado_fora_do_banco\`** em \`arquivo-lotes/\`, restauração local 100% testada) | CC BY 4.0 (elementos OSM: ODbL) | 43/43 OK (20 xrefs + 23 lugares; conferidos também na restauração local) | \`reports/revisao-openbible-staging.pdf\` |
| 4 | STEPBible-Data | 447.743 palavras originais, 17.001 números de Strong, 22.717 entradas de léxico, 2.565 códigos morfológicos (**\`arquivado_fora_do_banco\`** em \`arquivo-lotes/\`, restauração local 100% testada) | CC BY 4.0 com atribuição | 45/45 OK (Gênesis 1:1, Salmos 23:1, Isaías 53:5, João 1:1, João 3:16 conferidos na restauração local) | \`reports/revisao-stepbible-staging.pdf\` |
| 5 | Festas bíblicas, Chanukah e religiões comparadas | 8 festas bíblicas (incl. Chanukah), 6 tradições / 18 temas de religiões comparadas, 40 afirmações com fonte (0 sem fonte), 4 fontes barradas em quarentena, 34/34 refs canônicas conferidas nos Lotes 1 e 2 (**staging no Supabase**, idempotente) | 14 fontes em Domínio Público + 1 fonte em CC BY 4.0 puro (zero \`CC BY-NC\`) | 26/26 OK (fontes primárias + staging DB) | \`reports/revisao-festas-chanukah-religioes-staging.pdf\` |

---

## 2. Decisões que Só o Revisor Pode Tomar

### Lote 1 — Almeida 1911
- [ ] Oseias 11:5 aparece fundido ao 11:4 na fonte. Manter como está ou ajustar?
- [ ] Marcos 4:31 com numeração duplicada e lacuna no 4:34. Manter ou ajustar?
- [ ] Marcadores editoriais \`[1]\`, \`[A]\` e \`_itálicos_\` preservados literalmente. Manter no texto exibido ou limpar na exibição (sem alterar o original)?

### Lote 2 — Bíblia Livre (BLIVRE 2018)
- [ ] Marcos 5:19 ausente na fonte (lacuna). Registrar como lacuna ou complementar de outra fonte licenciada?
- [ ] Atos 28:29 vazio na fonte. Registrar como lacuna ou complementar de outra fonte licenciada?
- [ ] Diferenças estruturais em relação ao Lote 1 listadas no relatório do lote (6 refs só no Lote 1; 3 só no Lote 2): aceitas?

### Lote 3 — OpenBible.info
- [ ] 7 lugares sem coordenadas em quarentena: manter fora do mapa até haver fonte?
- [ ] Referências cruzadas serão exibidas como apoio ao estudo, nunca como texto bíblico. De acordo?

### Lote 4 — STEPBible-Data
- [ ] 16 registros em quarentena, incluindo 14 ocorrências massoréticas Ketiv/Qere: manter em quarentena?
- [ ] Diferenças de versificação em relação aos Lotes 1–2 (ex.: sobrescritos de Salmos \`verse = 0\`): como o Esdras deve sinalizar ao usuário?
- [ ] Conjuntos \`CC BY-NC\` (TTESV) e \`CC BY-SA\` (Bíblias em árabe) foram excluídos por licença. Confirmado que ficam fora da produção?

### Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas
- [ ] Chanukah: 8 dias, rededicação do Templo, milagre do azeite da menorá, João 10:22, 1–2 Macabeus identificados como deuterocanônicos, Flávio Josefo e EB 1911. Correto e respeitoso?
- [ ] Religiões comparadas (Judaísmo, Islamismo, Catolicismo, Ortodoxia, Espiritismo/Kardecismo e Matriz Africana): visão factual, divergências marcadas explicitamente, sem vencedor doutrinário e sem caricatura. Aprovado o tom?
- [ ] 4 fontes barradas em quarentena (\`CC BY-NC\` / \`All rights reserved\`) e 6 lacunas documentadas (pós-Vaticano II na EB 1911, costumes rabínicos contemporâneos, fontes adicionais de Espiritismo e Matriz Africana): decisão registrada?

---

## 3. Decisão Final por Lote e Assinatura

- **Lote 1 (Almeida 1911):** [ ] Publicar &nbsp; [ ] Não publicar &nbsp; [ ] Publicar com ajustes: _______________________________
- **Lote 2 (Bíblia Livre):** [ ] Publicar &nbsp; [ ] Não publicar &nbsp; [ ] Publicar com ajustes: _______________________________
- **Lote 3 (OpenBible.info):** [ ] Publicar *(restaurar do arquivo)* &nbsp; [ ] Não publicar &nbsp; [ ] Publicar com ajustes: _______________________________
- **Lote 4 (STEPBible-Data):** [ ] Publicar *(restaurar do arquivo)* &nbsp; [ ] Não publicar &nbsp; [ ] Publicar com ajustes: _______________________________
- **Lote 5 (Festas, Chanukah e Religiões):** [ ] Publicar &nbsp; [ ] Não publicar &nbsp; [ ] Publicar com ajustes: _______________________________

| Campo | Preenchimento do Pastor / Teólogo Revisor |
| --- | --- |
| Nome completo | ____________________________________________________________ |
| Observações gerais | ____________________________________________________________ |
| Assinatura | ____________________________________________________________ |
| Data da revisão | ____ / ____ / ________ |

---

## 4. Relatórios Anexos

1. \`revisao-almeida-1911-staging.pdf\`
2. \`revisao-biblia-livre-staging.pdf\`
3. \`revisao-openbible-staging.pdf\`
4. \`revisao-stepbible-staging.pdf\`
5. \`revisao-festas-chanukah-religioes-staging.pdf\`
`;

function drawCheckbox(
  doc: PDFKit.PDFDocument,
  fontRegular: string,
  x: number,
  y: number,
  label: string,
  maxWidth: number,
): number {
  doc.rect(x, y + 1, 9, 9).lineWidth(0.85).strokeColor('#1f2937').stroke();
  doc.font(fontRegular).fontSize(8.2).fillColor('#111827').text(label, x + 14, y, {
    width: maxWidth - 14,
  });
  return doc.y;
}

async function generatePdf(outputPath: string): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 38,
      bufferPages: true,
      info: {
        Title: 'Palavra Viva IA — Pacote de Revisão do Pastor/Teólogo (Lotes 1 a 5)',
        Author: 'Palavra Viva IA',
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

    const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    const ensureSpace = (needed: number): void => {
      if (doc.y + needed > doc.page.height - 46) {
        doc.addPage();
      }
    };

    const sectionTitle = (title: string): void => {
      ensureSpace(28);
      doc.moveDown(0.45);
      doc.font(fontBold).fontSize(10.5).fillColor('#1e3a5f').text(title);
      doc
        .moveTo(doc.page.margins.left, doc.y + 2)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y + 2)
        .strokeColor('#cbd5e1')
        .lineWidth(0.7)
        .stroke();
      doc.moveDown(0.35);
    };

    // Header
    doc
      .font(fontBold)
      .fontSize(14)
      .fillColor('#0f172a')
      .text('Palavra Viva IA — Pacote de Revisão do Pastor / Teólogo (Lotes 1 a 5)');
    doc
      .font(fontRegular)
      .fontSize(8.3)
      .fillColor('#475569')
      .text('Folha Consolidada de Decisões Humanas — Atualizada em 14/12/2026 (Regra 9)');
    doc.moveDown(0.4);

    // Warning banner
    const bannerY = doc.y;
    doc
      .rect(doc.page.margins.left, bannerY, contentWidth, 34)
      .fillColor('#fef3c7')
      .fill()
      .strokeColor('#d97706')
      .lineWidth(1)
      .stroke();
    doc
      .font(fontBold)
      .fontSize(8.8)
      .fillColor('#92400e')
      .text('NADA FOI PUBLICADO — TODOS OS LOTES AGUARDAM REVISÃO HUMANA REGISTRADA', doc.page.margins.left + 9, bannerY + 6, {
        width: contentWidth - 18,
      });
    doc
      .font(fontRegular)
      .fontSize(7.7)
      .fillColor('#78350f')
      .text(
        'Lotes 1, 2 e 5 em staging no Supabase (98 MB total, escrita liberada); Lotes 3 e 4 arquivados fora do banco (restauração testada 100%). Publicados = 0.',
        doc.page.margins.left + 9,
        bannerY + 19,
        { width: contentWidth - 18 },
      );
    doc.y = bannerY + 42;

    // Section 1: Summary of all 5 batches
    sectionTitle('1. Resumo dos 5 Lotes Conferidos');
    const batches = [
      {
        title: 'Lote 1 — Almeida 1911 (texto base) | Domínio Público (Gutenberg nº 62383)',
        detail: '66 livros, 1.189 capítulos, 31.103 versículos em staging | Amostras literais: 73/73 OK | Relatório: revisao-almeida-1911-staging.pdf',
      },
      {
        title: 'Lote 2 — Bíblia Livre / BLIVRE 2018 | CC BY 3.0 BR (atribuição por versículo)',
        detail: '66 livros, 1.189 capítulos, 31.100 versículos em staging | Amostras literais: 73/73 OK | Relatório: revisao-biblia-livre-staging.pdf',
      },
      {
        title: 'Lote 3 — OpenBible.info | CC BY 4.0 (elementos OSM: ODbL) — ARQUIVADO FORA DO BANCO',
        detail: '344.799 xrefs, 1.342 lugares, 8.742 ligações | Exportado em arquivo-lotes/ (restauração local 100% OK, 43/43 amostras) | Metadados + SHA-256 no Supabase.',
      },
      {
        title: 'Lote 4 — STEPBible-Data (camada Esdras) | CC BY 4.0 — ARQUIVADO FORA DO BANCO',
        detail: '447.743 palavras originais, 17.001 Strong, 22.717 léxicos, 2.565 morfologias | Exportado em arquivo-lotes/ (restauração local 100% OK) | Metadados + SHA-256 no Supabase.',
      },
      {
        title: 'Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas | Domínio Público + CC BY 4.0 puro',
        detail: '8 festas (incl. Chanukah), 6 tradições / 18 temas, 40 afirmações com fonte (0 sem fonte), 4 quarentenas | Gravado em staging no Supabase (26/26 OK) | revisao-festas-chanukah-religioes-staging.pdf',
      },
    ];
    for (const b of batches) {
      ensureSpace(26);
      doc.font(fontBold).fontSize(8.2).fillColor('#0f172a').text(`• ${b.title}`);
      doc.font(fontRegular).fontSize(7.6).fillColor('#334155').text(b.detail, { indent: 9 });
      doc.moveDown(0.18);
    }

    // Section 2: Reviewer decisions
    sectionTitle('2. Decisões que Só o Revisor Pode Tomar');
    const decisionGroups: Array<{ heading: string; items: string[] }> = [
      {
        heading: 'Lote 1 — Almeida 1911',
        items: [
          'Oseias 11:5 aparece fundido ao 11:4 na fonte. Manter como está ou ajustar?',
          'Marcos 4:31 com numeração duplicada e lacuna no 4:34. Manter ou ajustar?',
          'Marcadores editoriais [1], [A] e _itálicos_ preservados literalmente. Manter no texto exibido ou limpar na exibição (sem alterar o original)?',
        ],
      },
      {
        heading: 'Lote 2 — Bíblia Livre (BLIVRE 2018)',
        items: [
          'Marcos 5:19 ausente na fonte (lacuna). Registrar como lacuna ou complementar de outra fonte licenciada?',
          'Atos 28:29 vazio na fonte. Registrar como lacuna ou complementar de outra fonte licenciada?',
          'Diferenças estruturais em relação ao Lote 1 listadas no relatório (6 refs só no Lote 1; 3 só no Lote 2): aceitas?',
        ],
      },
      {
        heading: 'Lote 3 — OpenBible.info',
        items: [
          '7 lugares sem coordenadas em quarentena: manter fora do mapa até haver fonte?',
          'Referências cruzadas serão exibidas como apoio ao estudo, nunca como texto bíblico. De acordo?',
        ],
      },
      {
        heading: 'Lote 4 — STEPBible-Data',
        items: [
          '16 registros em quarentena, incluindo 14 ocorrências massoréticas Ketiv/Qere: manter em quarentena?',
          'Diferenças de versificação em relação aos Lotes 1–2 (ex.: sobrescritos de Salmos verse = 0): como o Esdras deve sinalizar ao usuário?',
          'Conjuntos CC BY-NC (TTESV) e CC BY-SA (Bíblias em árabe) foram excluídos por licença. Confirmado que ficam fora da produção?',
        ],
      },
      {
        heading: 'Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas',
        items: [
          'Chanukah: 8 dias, rededicação do Templo, milagre do azeite da menorá, João 10:22, 1–2 Macabeus identificados como deuterocanônicos, Flávio Josefo e EB 1911. Correto e respeitoso?',
          'Religiões comparadas (Judaísmo, Islamismo, Catolicismo, Ortodoxia, Espiritismo/Kardecismo e Matriz Africana): visão factual, divergências marcadas explicitamente, sem vencedor doutrinário e sem caricatura. Aprovado o tom?',
          '4 fontes barradas em quarentena (CC BY-NC / All rights reserved) e 6 lacunas documentadas (pós-Vaticano II na EB 1911, costumes rabínicos contemporâneos, fontes adicionais de Espiritismo e Matriz Africana): decisão registrada?',
        ],
      },
    ];

    for (const grp of decisionGroups) {
      ensureSpace(40);
      doc.font(fontBold).fontSize(8.6).fillColor('#1e293b').text(grp.heading);
      doc.moveDown(0.15);
      for (const item of grp.items) {
        ensureSpace(22);
        const endY = drawCheckbox(doc, fontRegular, doc.page.margins.left + 4, doc.y, item, contentWidth - 4);
        doc.y = endY + 3;
        doc.x = doc.page.margins.left;
      }
      doc.moveDown(0.2);
    }

    // Section 3: Final decision per batch + signature
    ensureSpace(210);
    sectionTitle('3. Decisão Final por Lote e Assinatura do Revisor');
    const batchLabels: Array<{ label: string; publishLabel: string }> = [
      { label: 'Lote 1 (Almeida 1911)', publishLabel: 'Publicar' },
      { label: 'Lote 2 (Bíblia Livre)', publishLabel: 'Publicar' },
      { label: 'Lote 3 (OpenBible.info)', publishLabel: 'Publicar (do arquivo)' },
      { label: 'Lote 4 (STEPBible-Data)', publishLabel: 'Publicar (do arquivo)' },
      { label: 'Lote 5 (Festas / Religiões)', publishLabel: 'Publicar' },
    ];
    for (const item of batchLabels) {
      ensureSpace(20);
      const y = doc.y;
      doc.font(fontBold).fontSize(8.2).fillColor('#0f172a').text(item.label, doc.page.margins.left, y, {
        width: 114,
        lineBreak: false,
      });
      drawCheckbox(doc, fontRegular, doc.page.margins.left + 116, y, item.publishLabel, 114);
      drawCheckbox(doc, fontRegular, doc.page.margins.left + 230, y, 'Não publicar', 76);
      drawCheckbox(doc, fontRegular, doc.page.margins.left + 308, y, 'Ajustes: ________________________', 210);
      doc.y = y + 17;
      doc.x = doc.page.margins.left;
    }

    doc.moveDown(0.45);
    const sigFields = [
      'Nome completo do Pastor / Teólogo Revisor: _______________________________________________________',
      'Observações gerais: ______________________________________________________________________________',
      '__________________________________________________________________________________________________',
      'Assinatura: ______________________________________________________    Data: ____ / ____ / ________',
    ];
    doc.font(fontRegular).fontSize(8.8).fillColor('#111827');
    for (const line of sigFields) {
      doc.text(line);
      doc.moveDown(0.6);
    }

    sectionTitle('4. Relatórios Anexos');
    const attachments = [
      '1. revisao-almeida-1911-staging.pdf',
      '2. revisao-biblia-livre-staging.pdf',
      '3. revisao-openbible-staging.pdf',
      '4. revisao-stepbible-staging.pdf',
      '5. revisao-festas-chanukah-religioes-staging.pdf',
    ];
    doc.font(fontRegular).fontSize(8.1).fillColor('#334155');
    for (const att of attachments) {
      ensureSpace(13);
      doc.text(att);
    }

    // Footer with page numbers
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      doc
        .font(fontRegular)
        .fontSize(7.3)
        .fillColor('#64748b')
        .text(
          `Palavra Viva IA — Pacote de Revisão do Pastor / Teólogo (Lotes 1 a 5) | Página ${i + 1} de ${range.count}`,
          doc.page.margins.left,
          doc.page.height - 26,
          { width: contentWidth, align: 'center' },
        );
    }

    doc.end();
  });
}

async function run(): Promise<void> {
  const repoRoot = resolveRepoRoot();
  const mdPath = resolve(repoRoot, 'reports/pacote-revisao-pastor-lotes-1-a-5.md');
  const pdfPath = resolve(repoRoot, 'reports/pacote-revisao-pastor-lotes-1-a-5.pdf');

  mkdirSync(dirname(mdPath), { recursive: true });
  writeFileSync(mdPath, PACKAGE_MARKDOWN, 'utf-8');
  await generatePdf(pdfPath);

  console.log(
    JSON.stringify(
      {
        status: 'OK',
        markdown: 'reports/pacote-revisao-pastor-lotes-1-a-5.md',
        pdf: 'reports/pacote-revisao-pastor-lotes-1-a-5.pdf',
      },
      null,
      2,
    ),
  );
}

run().catch((err) => {
  console.error('Erro ao gerar pacote consolidado:', err);
  process.exitCode = 1;
});
