# Relatório de Revisão Humana — Lote 1 (Almeida 1911 em Staging)

> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**
> Nenhum versículo foi promovido para a base publicada (`published_scripture_verses = 0`).

---

## 1. Identificação da Fonte, Licença e Integridade

| Campo | Valor |
| --- | --- |
| Lote (`batch_code`) | `lote-1-almeida-1911-gutenberg-62383` (lote existente reutilizado/atualizado com idempotência) |
| Tradução / Edição | Almeida Antiga 1911 — Edição Revista e Corrigida (Lisboa, 1911 / Gutenberg #62383) |
| Fonte | Project Gutenberg eBook #62383 |
| URL Oficial | https://www.gutenberg.org/cache/epub/62383/pg62383.txt |
| Licença | `PUBLIC_DOMAIN` (Domínio Público — edição de 1911) |
| Atribuição | Domínio Público — A Biblia Sagrada, traduzida em portuguez por João Ferreira d’Almeida (Lisboa, 1911), Project Gutenberg eBook #62383. |
| Versão da Base | `1.0.0-almeida-1911-lote-1` |
| Data da Coleta (UTC) | `2026-12-14T01:45:12.139Z` |
| Tamanho do Arquivo Original | 5.161.686 bytes |
| SHA-256 do Arquivo Original | `bf9c6053bfb441d117a2a128d4edec9fbe935f415bc8f7bf4e1f3f9121790215` |
| Status dos Registros em Staging | `aguardando_revisao` |
| Status de Embeddings | `embeddings_pendentes` — GEMINI_API_KEY ainda em placeholder no .env local; estrutura vetorial vector(768) pronta em staging e nenhum embedding falso foi gerado. |

---

## 2. Resumo Quantitativo e Validação Estrutural

| Indicador | Resultado |
| --- | --- |
| Livros parseados | **66** (39 AT + 27 NT) |
| Capítulos parseados (conferidos contra índice da edição) | **1189** |
| Parágrafos de versículo lidos na fonte | **31104** |
| Versículos únicos carregados em `staging_scripture_verses` | **31103** |
| Versículos em `published_scripture_verses` | **0** (base publicada preservada vazia) |
| Duplicados detectados na numeração da fonte | **1** |
| Lacunas de capítulo | **0** |
| Lacunas de versículo | **2** |
| Registros vazios | **0** |
| Problemas de codificação UTF-8 / caracteres inválidos | **0** |
| Versículos com marcadores editoriais de nota (`[1]`, `[A]`) preservados literalmente | **18411** |
| Versículos com marcadores editoriais de itálico (`_palavra_`) preservados literalmente | **13209** |

> **Nota de fidelidade literal:** O texto foi preservado exatamente como na edição Almeida 1911 do Project Gutenberg nº 62383 (incluindo ortografia antiga, acentuação de 1911 e marcadores editoriais originais `[1]`, `[A]` e `_itálico_`), sem modernização, resumo ou correção silenciosa. Cabe ao revisor decidir se os marcadores editoriais `[1]`/`[A]`/`_..._` devem permanecer ou ser tratados antes da publicação.

---

## 3. Anomalias Detectadas na Fonte (para Decisão do Revisor)

| # | Categoria | Referência | Linha na Fonte | Descrição |
| --- | --- | --- | --- | --- |
| 1 | `verse_gap` | Oseas 11:5 | 108154 | Lacuna de versículo Oseas 11:5: o texto do versículo 5 encontra-se fundido na mesma linha/parágrafo do versículo 4 na fonte Gutenberg #62383 (mantido literal sem edição silenciosa). |
| 2 | `duplicate_verse_number` | Marcos 4:31 | 119357 | Numeração duplicada na fonte em Marcos 4:31 (após versículo 33, linha 119357). O registro original foi mantido em staging e este parágrafo foi colocado em quarentena no relatório para decisão do revisor (não renumerado silenciosamente). *(Trecho na fonte: `31 E sem parabolas nunca lhes fallava; porém tudo declarava em particular aos seus discipulos.`)* |
| 3 | `verse_gap` | Marcos 4:34 | 119365 | Lacuna de versículo Marcos 4:34 (salto de 33 para 35 na linha 119365 da fonte). |

---

## 4. Conferência Literal: Fonte Original vs. Banco Staging

Foram conferidas **73 amostras literais** (início, meio e fim da Bíblia + pelo menos 1 versículo de cada um dos 66 livros), comparando byte a byte o texto armazenado em `staging_scripture_verses` com o texto original da fonte e validando `review_status = 'aguardando_revisao'`, `license_code = 'PUBLIC_DOMAIN'` e `base_version`.

- **Resultado geral:** 73/73 conferências literais **OK**

| Escopo | Referência | Texto Literal (Fonte = Banco) | Metadados e Status |
| --- | --- | --- | --- |
| inicio | Genesis 1:1 | OK | OK (`aguardando_revisao`) |
| inicio | Genesis 1:2 | OK | OK (`aguardando_revisao`) |
| meio | Psalmos 117:1 | OK | OK (`aguardando_revisao`) |
| meio | Psalmos 118:8 | OK | OK (`aguardando_revisao`) |
| meio | Psalmos 119:105 | OK | OK (`aguardando_revisao`) |
| meio | Isaias 53:5 | OK | OK (`aguardando_revisao`) |
| fim | Apocalypse 22:20 | OK | OK (`aguardando_revisao`) |
| fim | Apocalypse 22:21 | OK | OK (`aguardando_revisao`) |
| livro | Exodo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Levitico 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Numeros 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Deuteronomio 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Josué 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Juizes 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ruth 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Samuel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Samuel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Reis 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Reis 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Chronicas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Chronicas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Esdras 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Nehemias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Esther 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Job 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Psalmos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Proverbios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ecclesiastes 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Cantico dos Canticos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Isaias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Jeremias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Lamentações de Jeremias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ezequiel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Daniel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Oseas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Joel 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Amós 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Obadias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Jonas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Miqueas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Nahum 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Habacuc 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Sofonias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Aggeo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Zacharias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Malachias 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Mattheus 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Marcos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Lucas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Actos dos Apostolos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Romanos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Corinthios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Corinthios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Galatas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Ephesios 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Philippenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Colossenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Thessalonicenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Thessalonicenses 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Timotheo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Timotheo 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Tito 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Philemon 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Hebreos 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Thiago 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I Pedro 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II Pedro 1:1 | OK | OK (`aguardando_revisao`) |
| livro | I João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | II João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | III João 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Judas 1:1 | OK | OK (`aguardando_revisao`) |
| livro | Apocalypse 1:1 | OK | OK (`aguardando_revisao`) |

---

## 5. Totais por Livro (66 Livros)

| # | Código | Livro (Grafia 1911) | Testamento | Cap. Índice | Cap. Staging | Versículos | Divergência Cap. |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `GEN` | Genesis | AT | 50 | 50 | 1533 | Não |
| 2 | `EXO` | Exodo | AT | 40 | 40 | 1213 | Não |
| 3 | `LEV` | Levitico | AT | 27 | 27 | 859 | Não |
| 4 | `NUM` | Numeros | AT | 36 | 36 | 1288 | Não |
| 5 | `DEU` | Deuteronomio | AT | 34 | 34 | 959 | Não |
| 6 | `JOS` | Josué | AT | 24 | 24 | 658 | Não |
| 7 | `JUI` | Juizes | AT | 21 | 21 | 619 | Não |
| 8 | `RUT` | Ruth | AT | 4 | 4 | 85 | Não |
| 9 | `1SA` | I Samuel | AT | 31 | 31 | 811 | Não |
| 10 | `2SA` | II Samuel | AT | 24 | 24 | 695 | Não |
| 11 | `1RE` | I Reis | AT | 22 | 22 | 817 | Não |
| 12 | `2RE` | II Reis | AT | 25 | 25 | 719 | Não |
| 13 | `1CR` | I Chronicas | AT | 29 | 29 | 942 | Não |
| 14 | `2CR` | II Chronicas | AT | 36 | 36 | 822 | Não |
| 15 | `ESD` | Esdras | AT | 10 | 10 | 280 | Não |
| 16 | `NEH` | Nehemias | AT | 13 | 13 | 406 | Não |
| 17 | `EST` | Esther | AT | 10 | 10 | 167 | Não |
| 18 | `JOB` | Job | AT | 42 | 42 | 1070 | Não |
| 19 | `PSA` | Psalmos | AT | 150 | 150 | 2461 | Não |
| 20 | `PRO` | Proverbios | AT | 31 | 31 | 915 | Não |
| 21 | `ECC` | Ecclesiastes | AT | 12 | 12 | 222 | Não |
| 22 | `CAN` | Cantico dos Canticos | AT | 8 | 8 | 117 | Não |
| 23 | `ISA` | Isaias | AT | 66 | 66 | 1292 | Não |
| 24 | `JER` | Jeremias | AT | 52 | 52 | 1364 | Não |
| 25 | `LAM` | Lamentações de Jeremias | AT | 5 | 5 | 154 | Não |
| 26 | `EZE` | Ezequiel | AT | 48 | 48 | 1273 | Não |
| 27 | `DAN` | Daniel | AT | 12 | 12 | 357 | Não |
| 28 | `OSE` | Oseas | AT | 14 | 14 | 196 | Não |
| 29 | `JOE` | Joel | AT | 3 | 3 | 73 | Não |
| 30 | `AMO` | Amós | AT | 9 | 9 | 146 | Não |
| 31 | `OBA` | Obadias | AT | 1 | 1 | 21 | Não |
| 32 | `JON` | Jonas | AT | 4 | 4 | 48 | Não |
| 33 | `MIQ` | Miqueas | AT | 7 | 7 | 105 | Não |
| 34 | `NAH` | Nahum | AT | 3 | 3 | 47 | Não |
| 35 | `HAB` | Habacuc | AT | 3 | 3 | 56 | Não |
| 36 | `SOF` | Sofonias | AT | 3 | 3 | 53 | Não |
| 37 | `AGG` | Aggeo | AT | 2 | 2 | 38 | Não |
| 38 | `ZAC` | Zacharias | AT | 14 | 14 | 211 | Não |
| 39 | `MAL` | Malachias | AT | 4 | 4 | 55 | Não |
| 40 | `MAT` | Mattheus | NT | 28 | 28 | 1071 | Não |
| 41 | `MAR` | Marcos | NT | 16 | 16 | 677 | Não |
| 42 | `LUC` | Lucas | NT | 24 | 24 | 1151 | Não |
| 43 | `JOA` | João | NT | 21 | 21 | 879 | Não |
| 44 | `ACT` | Actos dos Apostolos | NT | 28 | 28 | 1007 | Não |
| 45 | `ROM` | Romanos | NT | 16 | 16 | 433 | Não |
| 46 | `1CO` | I Corinthios | NT | 16 | 16 | 437 | Não |
| 47 | `2CO` | II Corinthios | NT | 13 | 13 | 256 | Não |
| 48 | `GAL` | Galatas | NT | 6 | 6 | 149 | Não |
| 49 | `EPH` | Ephesios | NT | 6 | 6 | 155 | Não |
| 50 | `PHI` | Philippenses | NT | 4 | 4 | 104 | Não |
| 51 | `COL` | Colossenses | NT | 4 | 4 | 95 | Não |
| 52 | `1TH` | I Thessalonicenses | NT | 5 | 5 | 89 | Não |
| 53 | `2TH` | II Thessalonicenses | NT | 3 | 3 | 47 | Não |
| 54 | `1TI` | I Timotheo | NT | 6 | 6 | 113 | Não |
| 55 | `2TI` | II Timotheo | NT | 4 | 4 | 83 | Não |
| 56 | `TIT` | Tito | NT | 3 | 3 | 46 | Não |
| 57 | `PHM` | Philemon | NT | 1 | 1 | 25 | Não |
| 58 | `HEB` | Hebreos | NT | 13 | 13 | 303 | Não |
| 59 | `THI` | Thiago | NT | 5 | 5 | 108 | Não |
| 60 | `1PE` | I Pedro | NT | 5 | 5 | 105 | Não |
| 61 | `2PE` | II Pedro | NT | 3 | 3 | 61 | Não |
| 62 | `1JO` | I João | NT | 5 | 5 | 105 | Não |
| 63 | `2JO` | II João | NT | 1 | 1 | 13 | Não |
| 64 | `3JO` | III João | NT | 1 | 1 | 15 | Não |
| 65 | `JUD` | Judas | NT | 1 | 1 | 25 | Não |
| 66 | `APO` | Apocalypse | NT | 22 | 22 | 404 | Não |

---

## 6. Decisão de Revisão Humana (Pastor / Teólogo)

- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar análise humana das anomalias da fonte (`Oseas 11:4–5` e `Marcos 4:31/34`) e decisão sobre marcadores editoriais `[1]`/`[A]`/`_itálico_` antes de promover qualquer registro para `published_scripture_verses`.

### Decisão do Revisor

- [ ] **Aprovar** para publicação (lote validado integralmente)
- [ ] **Rejeitar** lote em staging
- [ ] **Ajustar** antes de publicar (registrar diretrizes abaixo)

### Parecer e Assinatura

- **Nome do Pastor / Teólogo Revisor:** ______________________________________________
- **Observações / Diretrizes de Ajuste:** ___________________________________________
- **Assinatura:** __________________________________________________________________
- **Data:** ____ / ____ / ________
