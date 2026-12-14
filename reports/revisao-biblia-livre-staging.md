# Relatório de Revisão Humana — Lote 2 (Bíblia Livre / BLIVRE 2018 em Staging)

> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**
> Nenhum versículo foi promovido para a base publicada (`published_scripture_verses = 0`). O Lote 1 (Almeida 1911) permanece intacto e separado em staging (31103 registros).

---

## 1. Identificação da Fonte, Licença CC BY, Atribuição e Checksums

| Campo | Valor |
| --- | --- |
| Lote (`batch_code`) | `lote-2-blivre-2018-ebible-porbr2018` (lote existente reutilizado/atualizado com idempotência) |
| Tradução / Edição | Bíblia Livre (BLIVRE) — edição fevereiro de 2018 (Textus Receptus / porbr2018) |
| Fonte Oficial | eBible.org (porbr2018_vpl.zip) / Projeto Bíblia Livre (github.com/blivre/BibliaLivre) |
| URL do Pacote Original | https://ebible.org/Scriptures/porbr2018_vpl.zip |
| Página de Detalhes e Licença | https://ebible.org/Scriptures/details.php?id=porbr2018 |
| Licença Verificada | `CC_BY_3_0_BR` — Creative Commons Atribuição 3.0 Brasil (CC BY 3.0 BR — http://creativecommons.org/licenses/by/3.0/br/) |
| Texto de Atribuição Obrigatório | Todas as Escrituras em português citadas são da Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio, e Marco Teles, http://sites.google.com/site/biblialivre/ - fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil (http://creativecommons.org/licenses/by/3.0/br/). Reprodução permitida desde que devidamente mencionados fonte e autores. |
| Versão da Base | `1.0.0-blivre-2018-lote-2` |
| Data da Coleta (UTC) | `2026-12-14T02:03:36.179Z` |
| SHA-256 do Arquivo Original (`.zip`, 4.391.181 bytes) | `1402b4acf96f9977181615a84dee030af0e06beed8cfde825a7e024cc205e0fa` |
| SHA-256 do Texto VPL (`porbr2018_vpl.txt`, 4.207.694 bytes) | `5e70ed04ea33076c966cf421aef81b7dbcf3de15b8a2741287d8d7bf9a435364` |
| Status dos Registros em Staging | `aguardando_revisao` (com crédito CC BY salvo em `attribution_text` de cada versículo) |
| Status de Embeddings | `embeddings_pendentes` — GEMINI_API_KEY ainda em placeholder no .env local; estrutura vetorial vector(768) pronta em staging e nenhum embedding falso foi gerado. |

> **Nota jurídica de precisão de licença:** O briefing mencionava `CC BY 4.0`, porém a verificação direta nas duas fontes oficiais (`github.com/blivre/BibliaLivre` e `eBible.org/porbr2018`) confirmou que a licença oficial da edição de fevereiro de 2018 é **Creative Commons Atribuição 3.0 Brasil (`CC BY 3.0 BR`)** — licença CC BY permissiva, com uso comercial e redistribuição autorizados mediante atribuição obrigatória aos autores, sem cláusula `NC`. O código `CC_BY_3_0_BR` foi registrado fielmente para evitar rotulagem imprecisa.

---

## 2. Resumo Quantitativo e Validação Estrutural

| Indicador | Resultado |
| --- | --- |
| Livros parseados | **66** (39 AT + 27 NT) |
| Capítulos parseados | **1189** |
| Linhas lidas na fonte VPL | **31101** |
| Versículos válidos carregados em `staging_scripture_verses` (Lote 2) | **31100** |
| Versículos em `published_scripture_verses` | **0** (base publicada preservada vazia) |
| Duplicados detectados | **0** |
| Lacunas de capítulo | **0** |
| Lacunas de versículo | **1** |
| Registros vazios na fonte (omitidos, sem preenchimento artificial) | **1** |
| Linhas fora do padrão / livros desconhecidos | **0** |
| Problemas de codificação UTF-8 / caracteres inválidos | **0** |
| Versículos com colchetes editoriais (`[palavra ]`) preservados literalmente | **3905** |
| Versículos com parênteses (`(...)`) preservados literalmente | **321** |

---

## 3. Anomalias Detectadas na Fonte (para Decisão do Revisor)

| # | Categoria | Referência | Linha na Fonte | Descrição |
| --- | --- | --- | --- | --- |
| 1 | `verse_gap` | Marcos 5:19 | 24384 | Lacuna de versículo Marcos 5:19 na fonte VPL (salto de 18 para 20 na linha 24384; mantido fiel sem edição silenciosa). |
| 2 | `empty_verse` | Atos 28:29 | 27928 | Registro vazio na fonte oficial em Atos 28:29 (linha 27928). Não foi preenchido nem inventado texto; registro omitido do staging e destacado para revisão humana. |

---

## 4. Comparação Estrutural de Referências: Lote 1 (Almeida 1911) vs. Lote 2 (Bíblia Livre)

*Comparação estritamente informativa em staging — nenhum lote foi alterado silenciosamente.*

| Métrica | Quantidade |
| --- | --- |
| Referências em staging no Lote 1 (Almeida 1911) | **31103** |
| Referências em staging no Lote 2 (Bíblia Livre) | **31100** |
| Referências em comum | **31097** |
| Presentes apenas no Lote 1 (Almeida 1911) | **6** |
| Presentes apenas no Lote 2 (Bíblia Livre) | **3** |

### Presentes apenas no Lote 1 (Almeida 1911) e ausentes no Lote 2 (Bíblia Livre)

- Juízes (JUI) 5:32
- 1 Samuel (1SA) 20:43
- 1 Reis (1RE) 22:54
- Marcos (MAR) 5:19
- Atos (ACT) 28:29
- 3 João (3JO) 1:15

### Presentes apenas no Lote 2 (Bíblia Livre) e ausentes no Lote 1 (Almeida 1911)

- Oséias (OSE) 11:5
- Marcos (MAR) 4:34
- 2 Coríntios (2CO) 13:14

---

## 5. Conferência Literal: Fonte Original vs. Banco Staging

Foram conferidas **73 amostras literais** (início, meio e fim da Bíblia + pelo menos 1 versículo de cada um dos 66 livros), validando texto byte a byte, `attribution_text` CC BY, `license_code = 'CC_BY_3_0_BR'` e `review_status = 'aguardando_revisao'`.

- **Resultado geral:** 73/73 conferências literais **OK**

| Escopo | Referência | Texto Literal | Crédito CC BY e Status |
| --- | --- | --- | --- |
| inicio | Gênesis 1:1 | OK | OK (`aguardando_revisao`) |
| inicio | Gênesis 1:2 | OK | OK (`aguardando_revisao`) |
| meio | Salmos 117:1 | OK | OK (`aguardando_revisao`) |
| meio | Salmos 118:8 | OK | OK (`aguardando_revisao`) |
| meio | Salmos 119:105 | OK | OK (`aguardando_revisao`) |
| meio | Isaías 53:5 | OK | OK (`aguardando_revisao`) |
| fim | Apocalipse 22:20 | OK | OK (`aguardando_revisao`) |
| fim | Apocalipse 22:21 | OK | OK (`aguardando_revisao`) |
| livro | Êxodo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Levítico 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Números 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Deuteronômio 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Josué 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Juízes 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Rute 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Samuel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Samuel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Reis 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Reis 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Crônicas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Crônicas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Esdras 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Neemias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ester 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Jó 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Salmos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Provérbios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Eclesiastes 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Cantares 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Isaías 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Jeremias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Lamentações 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ezequiel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Daniel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Oséias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Joel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Amós 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Obadias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Jonas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Miquéias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Naum 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Habacuque 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Sofonias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ageu 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Zacarias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Malaquias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Mateus 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Marcos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Lucas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Atos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Romanos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Coríntios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Coríntios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Gálatas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Efésios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Filipenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Colossenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Tessalonicenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Tessalonicenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Timóteo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Timóteo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Tito 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Filemom 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Hebreus 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Tiago 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 Pedro 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 Pedro 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 1 João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 2 João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | 3 João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Judas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Apocalipse 1:1 | OK | OK (`aguardando_revisao`) |

---

## 6. Totais por Livro (66 Livros)

| # | Cód. Canônico | Cód. Fonte | Livro (BLIVRE) | Testamento | Capítulos | Versículos |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `GEN` | `GEN` | Gênesis | AT | 50 | 1533 |
| 2 | `EXO` | `EXO` | Êxodo | AT | 40 | 1213 |
| 3 | `LEV` | `LEV` | Levítico | AT | 27 | 859 |
| 4 | `NUM` | `NUM` | Números | AT | 36 | 1288 |
| 5 | `DEU` | `DEU` | Deuteronômio | AT | 34 | 959 |
| 6 | `JOS` | `JOS` | Josué | AT | 24 | 658 |
| 7 | `JUI` | `JDG` | Juízes | AT | 21 | 618 |
| 8 | `RUT` | `RUT` | Rute | AT | 4 | 85 |
| 9 | `1SA` | `1SA` | 1 Samuel | AT | 31 | 810 |
| 10 | `2SA` | `2SA` | 2 Samuel | AT | 24 | 695 |
| 11 | `1RE` | `1KI` | 1 Reis | AT | 22 | 816 |
| 12 | `2RE` | `2KI` | 2 Reis | AT | 25 | 719 |
| 13 | `1CR` | `1CH` | 1 Crônicas | AT | 29 | 942 |
| 14 | `2CR` | `2CH` | 2 Crônicas | AT | 36 | 822 |
| 15 | `ESD` | `EZR` | Esdras | AT | 10 | 280 |
| 16 | `NEH` | `NEH` | Neemias | AT | 13 | 406 |
| 17 | `EST` | `EST` | Ester | AT | 10 | 167 |
| 18 | `JOB` | `JOB` | Jó | AT | 42 | 1070 |
| 19 | `PSA` | `PSA` | Salmos | AT | 150 | 2461 |
| 20 | `PRO` | `PRO` | Provérbios | AT | 31 | 915 |
| 21 | `ECC` | `ECC` | Eclesiastes | AT | 12 | 222 |
| 22 | `CAN` | `SOL` | Cantares | AT | 8 | 117 |
| 23 | `ISA` | `ISA` | Isaías | AT | 66 | 1292 |
| 24 | `JER` | `JER` | Jeremias | AT | 52 | 1364 |
| 25 | `LAM` | `LAM` | Lamentações | AT | 5 | 154 |
| 26 | `EZE` | `EZE` | Ezequiel | AT | 48 | 1273 |
| 27 | `DAN` | `DAN` | Daniel | AT | 12 | 357 |
| 28 | `OSE` | `HOS` | Oséias | AT | 14 | 197 |
| 29 | `JOE` | `JOE` | Joel | AT | 3 | 73 |
| 30 | `AMO` | `AMO` | Amós | AT | 9 | 146 |
| 31 | `OBA` | `OBA` | Obadias | AT | 1 | 21 |
| 32 | `JON` | `JON` | Jonas | AT | 4 | 48 |
| 33 | `MIQ` | `MIC` | Miquéias | AT | 7 | 105 |
| 34 | `NAH` | `NAH` | Naum | AT | 3 | 47 |
| 35 | `HAB` | `HAB` | Habacuque | AT | 3 | 56 |
| 36 | `SOF` | `ZEP` | Sofonias | AT | 3 | 53 |
| 37 | `AGG` | `HAG` | Ageu | AT | 2 | 38 |
| 38 | `ZAC` | `ZEC` | Zacarias | AT | 14 | 211 |
| 39 | `MAL` | `MAL` | Malaquias | AT | 4 | 55 |
| 40 | `MAT` | `MAT` | Mateus | NT | 28 | 1071 |
| 41 | `MAR` | `MAR` | Marcos | NT | 16 | 677 |
| 42 | `LUC` | `LUK` | Lucas | NT | 24 | 1151 |
| 43 | `JOA` | `JOH` | João | NT | 21 | 879 |
| 44 | `ACT` | `ACT` | Atos | NT | 28 | 1006 |
| 45 | `ROM` | `ROM` | Romanos | NT | 16 | 433 |
| 46 | `1CO` | `1CO` | 1 Coríntios | NT | 16 | 437 |
| 47 | `2CO` | `2CO` | 2 Coríntios | NT | 13 | 257 |
| 48 | `GAL` | `GAL` | Gálatas | NT | 6 | 149 |
| 49 | `EPH` | `EPH` | Efésios | NT | 6 | 155 |
| 50 | `PHI` | `PHI` | Filipenses | NT | 4 | 104 |
| 51 | `COL` | `COL` | Colossenses | NT | 4 | 95 |
| 52 | `1TH` | `1TH` | 1 Tessalonicenses | NT | 5 | 89 |
| 53 | `2TH` | `2TH` | 2 Tessalonicenses | NT | 3 | 47 |
| 54 | `1TI` | `1TI` | 1 Timóteo | NT | 6 | 113 |
| 55 | `2TI` | `2TI` | 2 Timóteo | NT | 4 | 83 |
| 56 | `TIT` | `TIT` | Tito | NT | 3 | 46 |
| 57 | `PHM` | `PHM` | Filemom | NT | 1 | 25 |
| 58 | `HEB` | `HEB` | Hebreus | NT | 13 | 303 |
| 59 | `THI` | `JAM` | Tiago | NT | 5 | 108 |
| 60 | `1PE` | `1PE` | 1 Pedro | NT | 5 | 105 |
| 61 | `2PE` | `2PE` | 2 Pedro | NT | 3 | 61 |
| 62 | `1JO` | `1JO` | 1 João | NT | 5 | 105 |
| 63 | `2JO` | `2JO` | 2 João | NT | 1 | 13 |
| 64 | `3JO` | `3JO` | 3 João | NT | 1 | 14 |
| 65 | `JUD` | `JUD` | Judas | NT | 1 | 25 |
| 66 | `APO` | `REV` | Apocalipse | NT | 22 | 404 |

---

## 7. Decisão de Revisão Humana (Pastor / Teólogo)

- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar revisão humana da licença (`CC BY 3.0 BR`), das 2 anomalias da fonte (`Marcos 5:19` fundido em `5:18` e `Atos 28:29` vazio no arquivo VPL), das diferenças estruturais com o Lote 1 e da preservação dos colchetes editoriais `[...]` antes de qualquer publicação.

### Decisão do Revisor

- [ ] **Aprovar** para publicação (lote validado integralmente)
- [ ] **Rejeitar** lote em staging
- [ ] **Ajustar** antes de publicar (registrar diretrizes abaixo)

### Parecer e Assinatura

- **Nome do Pastor / Teólogo Revisor:** ______________________________________________
- **Observações / Diretrizes de Ajuste:** ___________________________________________
- **Assinatura:** __________________________________________________________________
- **Data:** ____ / ____ / ________
