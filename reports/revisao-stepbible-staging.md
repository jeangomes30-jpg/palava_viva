# Relatório de Revisão Humana — Lote 4 (STEPBible-Data em Staging)

> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**
> Nenhuma tabela publicada recebeu dados (`publishedTotalAllTables = 0`).
> Lotes anteriores preservados intactos em staging: Lote 1 Almeida 1911 (`31103`), Lote 2 Bíblia Livre (`31100`), Lote 3 OpenBible XRefs (`344799`) e Lugares (`1342`).

---

## 1. Repositório, Licença CC BY 4.0, Atribuição e Checksums dos Arquivos Originais

| Campo | Valor |
| --- | --- |
| Lote (`batch_code`) | `lote-4-stepbible-data-esdras` (novo lote criado em staging) |
| Repositório Oficial | https://github.com/STEPBible/STEPBible-Data |
| Commit Fixado | `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` |
| Licença Verificada | `CC_BY_4_0` — Creative Commons Attribution 4.0 International (CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/) |
| Atribuição Obrigatória | Dados linguísticos, morfológicos e léxicos de STEP Bible (www.STEPBible.org), originalmente criados pela Tyndale House Cambridge e disponibilizados em github.com/STEPBible/STEPBible-Data sob licença Creative Commons Attribution 4.0 International (CC BY 4.0). |
| Versão da Base | `1.0.0-stepbible-lote-4` |
| Data da Coleta (UTC) | `2026-12-14T14:17:17.260Z` |
| Status dos Registros em Staging | `aguardando_revisao` |

### Arquivos Originais Carregados (10 arquivos CC BY 4.0)

| Grupo | Arquivo | Tamanho (bytes) | SHA-256 | Cabeçalho de Licença |
| --- | --- | --- | --- | --- |
| `TAHOT` | `TAHOT_Gen-Deu.txt` | 18.190.495 | `7763ef367bb0e6e1c1a95fb9b652e1d611b2481827611433e82abbf229216d70` | TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt |
| `TAHOT` | `TAHOT_Jos-Est.txt` | 24.500.357 | `b79add01a8c95673e31ec3ab8ad86183d2312cd96421ddf21f3d1f74377526a7` | TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt |
| `TAHOT` | `TAHOT_Job-Sng.txt` | 9.540.663 | `e0416880bb78f46715bb17ce526b623c3051da0ef83f7bf83beaad350e6272e8` | TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt |
| `TAHOT` | `TAHOT_Isa-Mal.txt` | 17.977.558 | `d5a609f5a4b9f7757a2615e55877b07f9f6931a8afccef012c0b4bf662caf540` | TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt |
| `TAGNT` | `TAGNT_Mat-Jhn.txt` | 14.188.364 | `d4c0c820fdf9f2b450c9f96ce6103d6875028affd2e44094d753f1329ca1fd85` | TAGNT Mat-Jhn - Translators Amalgamated Greek NT -  STEPBible.org CC BY 4.0 |
| `TAGNT` | `TAGNT_Act-Rev.txt` | 15.938.967 | `122040eeeaeba50d6abbf67b39cacaff687211bda69b080e5d53927c830d9968` | TAGNT Mat-Jhn - Translators Amalgamated Greek NT -  STEPBible.org CC BY 4.0 |
| `TBESH` | `TBESH.txt` | 3.288.115 | `848eef2ac16753a43694897dbb9e8f266725e7cc9da4809f367ee5b990f05dbb` | TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY |
| `TBESG` | `TBESG.txt` | 4.736.983 | `734a5b64a1152f67604bf09d32f15c0ba537151961752fcf168087b41b4d93ea` | TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY |
| `TEHMC` | `TEHMC.txt` | 394.651 | `fe37e62b97e531410159e5f1b1ac8a69db4512c3e8407c03bae38639bd09f97f` | TEHMC - Translators Expansion of Hebrew Morphhology Codes - STEPBible.org CC BY |
| `TEGMC` | `TEGMC.txt` | 467.126 | `9e8443fd4759f112253d7a1858c0687a8cf833f4d537e8fda97bfff74ea4c168` | TEGMC - Translators Expansion of Greek Morphhology Codes - STEPBible.org CC BY |

---

## 2. Totais Gerais e Validação de Integridade

| Indicador | Resultado |
| --- | --- |
| Total de tokens originais em `staging_word_tokens` | **447.743** (66 livros; 31.219 versículos distintos) |
| Tokens Antigo Testamento (`TAHOT`) | **305.648** (Hebraico: 300.821 ; Aramaico: 4.827) |
| Tokens Novo Testamento (`TAGNT`) | **142.095** (Grego: 142.095) |
| Lemas únicos | **13.653** |
| Números de Strong únicos | **17.001** |
| Entradas léxicas em `staging_lexicon_entries` | **22.717** (`TBESH`: 11.682 ; `TBESG`: 11.035) |
| Códigos morfológicos em `staging_morphology_codes` | **2.565** (`TEHMC`: 921 ; `TEGMC`: 1.644) |
| Tokens sem lema / sem Strong / sem morfologia | **19** / **14** / **14** *(inclui 14 ocorrências massoréticas `=Q(K)` Ketiv velo Qere)* |
| Duplicados / referências não mapeadas / erros Unicode | **0** / **0** / **1** |
| Registros em quarentena do Lote 4 (`staging_quarantine_records`) | **16** |

---

## 3. Cobertura de Versículos em Relação aos Lotes 1 e 2 (Somente Relatório)

*Comparação somente leitura — nenhum lote foi alterado.*

| Lote Comparado | Versículos Distintos STEPBible | Existentes em Staging | Pendentes / Divergência de Versificação | Exemplos Pendentes |
| --- | --- | --- | --- | --- |
| Lote 1 — Almeida 1911 | 31219 | **31100** | **119** | PSA:11:0, PSA:12:0, PSA:13:0, PSA:14:0, PSA:15:0, PSA:3:0, PSA:4:0, PSA:5:0, PSA:6:0, PSA:7:0, PSA:8:0, PSA:9:0 |
| Lote 2 — Bíblia Livre | 31219 | **31099** | **120** | PSA:11:0, PSA:12:0, PSA:13:0, PSA:14:0, PSA:15:0, PSA:3:0, PSA:4:0, PSA:5:0, PSA:6:0, PSA:7:0, PSA:8:0, PSA:9:0 |

---

## 4. Quarentena: Conjuntos Excluídos por Licença e Anomalias da Fonte

| # | Tipo | Chave | Motivo | Descrição |
| --- | --- | --- | --- | --- |
| 1 | `excluded_dataset` | `Tagged-Bibles/TTESV` | `forbidden_license_cc_by_nc` | Conjunto "TTESV - Tyndale Translation tags for ESV" licenciado sob CC BY-NC (não comercial). Proibido pelas regras do Palavra Viva; NÃO baixado nem carregado. |
| 2 | `excluded_dataset` | `Tagged-Bibles/Arabic Bibles` | `incompatible_license_or_out_of_scope_cc_by_sa` | Conjunto "Arabic Bibles (AraSVD / TTAraSVD)" licenciado sob CC BY-SA (share-alike) e fora do escopo hebraico/aramaico/grego do Esdras; NÃO baixado nem carregado. |
| 3 | `word_token` | `Jdg.16.25#02=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Jdg.16.25#02=Q(K)' (TAHOT_Jos-Est.txt:29878) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= ki (כִּי) "for" (H3588A=HR). |
| 4 | `word_token` | `Rut.3.12#05=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Rut.3.12#05=Q(K)' (TAHOT_Jos-Est.txt:35605) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= 'im (אִם) "if" (H0518B=HTc). |
| 5 | `word_token` | `1Sa.9.1#04=Q(K)` | `ketiv_without_qere` | Ocorrência massorética '1Sa.9.1#04=Q(K)' (TAHOT_Jos-Est.txt:41165) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= ya.Min (יָמִין) "-jamin" (H3225I=HNpm). |
| 6 | `word_token` | `1Sa.24.8(24.9)#06=Q(K)` | `ketiv_without_qere` | Ocorrência massorética '1Sa.24.8(24.9)#06=Q(K)' (TAHOT_Jos-Est.txt:53844) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= min- (מִן\־) "from" (H4480A\H9014=HR). |
| 7 | `word_token` | `2Sa.13.33#15=Q(K)` | `ketiv_without_qere` | Ocorrência massorética '2Sa.13.33#15=Q(K)' (TAHOT_Jos-Est.txt:67887) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= 'im- (אִם\־) "except" (H0518B\H9014=HTc). |
| 8 | `word_token` | `2Ki.5.18#23=Q(K)` | `ketiv_without_qere` | Ocorrência massorética '2Ki.5.18#23=Q(K)' (TAHOT_Jos-Est.txt:103728) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= na' (נָא) "please" (H4994=HTj). |
| 9 | `word_token` | `2Ch.34.6#07=Q(K)` | `ketiv_without_qere` | Ocorrência massorética '2Ch.34.6#07=Q(K)' (TAHOT_Jos-Est.txt:160522) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= be./har (בְּ/הַר) "in/ [the] hill country of" (H9003/H2022G=HR/Ncbsc). |
| 10 | `word_token` | `Isa.44.24#16=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Isa.44.24#16=Q(K)' (TAHOT_Isa-Mal.txt:20543) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= mi (מִי) "who [was]?" (H4310=HPi). |
| 11 | `word_token` | `Jer.38.16#10=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Jer.38.16#10=Q(K)' (TAHOT_Isa-Mal.txt:56136) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= 'et (אֵת) "<obj.>" (H0853=HTo). |
| 12 | `word_token` | `Jer.39.12#11=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Jer.39.12#11=Q(K)' (TAHOT_Isa-Mal.txt:56855) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= 'im (אִם) "except" (H0518B=HTc). |
| 13 | `word_token` | `Jer.51.3#03=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Jer.51.3#03=Q(K)' (TAHOT_Isa-Mal.txt:64649) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= yid.rokh (יִדְרֹךְ) "he bend" (H1869=HVqi3ms). |
| 14 | `word_token` | `Lam.1.6#02=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Lam.1.6#02=Q(K)' (TAHOT_Isa-Mal.txt:67262) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= min- (מִן\־) "from" (H4480A\H9014=HR). |
| 15 | `word_token` | `Lam.4.3#10=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Lam.4.3#10=Q(K)' (TAHOT_Isa-Mal.txt:69277) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= ki (כִּי) "for" (H3588A=HTc). |
| 16 | `word_token` | `Ezk.48.16#12=Q(K)` | `ketiv_without_qere` | Ocorrência massorética 'Ezk.48.16#12=Q(K)' (TAHOT_Isa-Mal.txt:101863) sem forma Qere (Ketiv velo Qere). Variante preservada nos metadados sem invenção de texto: K= cha.mesh (חֲמֵשׁ) "five" (H2568=HAcbsc). |

---

## 5. Conferência Literal: Fonte Original vs. Banco Staging (45/45 OK)

| # | Grupo | Ref. Fonte | Ref. Canônica | Idioma | Forma Original | Transliteração | Lema | Strong | Morfologia | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Gênesis 1:1 | `Gen.1.1#01=L` | GEN 1:1 | hebrew | בְּ/רֵאשִׁ֖ית | be./re.Shit | רֵאשִׁית | `H7225G` | `HR/Ncfsa` | OK (`aguardando_revisao`) |
| 2 | Gênesis 1:1 | `Gen.1.1#02=L` | GEN 1:1 | hebrew | בָּרָ֣א | ba.Ra' | בָּרָא | `H1254A` | `HVqp3ms` | OK (`aguardando_revisao`) |
| 3 | Gênesis 1:1 | `Gen.1.1#03=L` | GEN 1:1 | hebrew | אֱלֹהִ֑ים | 'E.lo.Him | אֱלֹהִים | `H0430G` | `HNcmpa` | OK (`aguardando_revisao`) |
| 4 | Gênesis 1:1 | `Gen.1.1#04=L` | GEN 1:1 | hebrew | אֵ֥ת | 'et | אֵת | `H0853` | `HTo` | OK (`aguardando_revisao`) |
| 5 | Gênesis 1:1 | `Gen.1.1#05=L` | GEN 1:1 | hebrew | הַ/שָּׁמַ֖יִם | ha./sha.Ma.yim | שָׁמַיִם | `H8064` | `HTd/Ncmpa` | OK (`aguardando_revisao`) |
| 6 | Gênesis 1:1 | `Gen.1.1#06=L` | GEN 1:1 | hebrew | וְ/אֵ֥ת | ve./'Et | אֵת | `H0853` | `HC/To` | OK (`aguardando_revisao`) |
| 7 | Gênesis 1:1 | `Gen.1.1#07=L` | GEN 1:1 | hebrew | הָ/אָֽרֶץ\׃ | ha./'A.retz | אֶ֫רֶץ | `H0776G` | `HTd/Ncfsa` | OK (`aguardando_revisao`) |
| 8 | Salmos 23:1 | `Psa.23.1#03=L` | PSA 23:1 | hebrew | יְהוָ֥ה | Yah.weh | יהוה | `H3068G` | `HNpt` | OK (`aguardando_revisao`) |
| 9 | Salmos 23:1 | `Psa.23.1#04=L` | PSA 23:1 | hebrew | רֹ֝עִ֗/י | ro.'/I | רָעָה | `H7462B` | `HVqrmsc/Sp1bs` | OK (`aguardando_revisao`) |
| 10 | Salmos 23:1 | `Psa.23.1#05=L` | PSA 23:1 | hebrew | לֹ֣א | lo' | לֹא | `H3808` | `HTn` | OK (`aguardando_revisao`) |
| 11 | Salmos 23:1 | `Psa.23.1#06=L` | PSA 23:1 | hebrew | אֶחְסָֽר\׃ | 'ech.Sar | חָסֵר | `H2637` | `HVqi1cs` | OK (`aguardando_revisao`) |
| 12 | Isaías 53:5 | `Isa.53.5#01=L` | ISA 53:5 | hebrew | וְ/הוּא֙ | ve./Hu' | הוּא | `H1931` | `HC/Pp3ms` | OK (`aguardando_revisao`) |
| 13 | Isaías 53:5 | `Isa.53.5#02=L` | ISA 53:5 | hebrew | מְחֹלָ֣ל | me.cho.Lal | חָלַל | `H2490A` | `HVPsmsa` | OK (`aguardando_revisao`) |
| 14 | Isaías 53:5 | `Isa.53.5#03=L` | ISA 53:5 | hebrew | מִ/פְּשָׁעֵ֔/נוּ | mi./pe.sha.'E./nu | פֶּ֫שַׁע | `H6588` | `HR/Ncmpc/Sp1bp` | OK (`aguardando_revisao`) |
| 15 | Isaías 53:5 | `Isa.53.5#04=L` | ISA 53:5 | hebrew | מְדֻכָּ֖א | me.du.Ka' | דָּכָא | `H1792` | `HVPsmsa` | OK (`aguardando_revisao`) |
| 16 | Isaías 53:5 | `Isa.53.5#05=L` | ISA 53:5 | hebrew | מֵ/עֲוֹנֹתֵ֑י/נוּ | me./'a.vo.no.Tei./nu | עָוֺן | `H5771G` | `HR/Ncfpc/Sp1bp` | OK (`aguardando_revisao`) |
| 17 | Isaías 53:5 | `Isa.53.5#06=L` | ISA 53:5 | hebrew | מוּסַ֤ר | mu.Sar | מוּסָר | `H4148G` | `HNcmsc` | OK (`aguardando_revisao`) |
| 18 | João 1:1 | `Jhn.1.1#01=NKO` | JOA 1:1 | greek | Ἐν | En | ἐν | `G1722` | `PREP` | OK (`aguardando_revisao`) |
| 19 | João 1:1 | `Jhn.1.1#02=NKO` | JOA 1:1 | greek | ἀρχῇ | archē | ἀρχή | `G0746` | `N-DSF` | OK (`aguardando_revisao`) |
| 20 | João 1:1 | `Jhn.1.1#03=NKO` | JOA 1:1 | greek | ἦν | ēn | εἰμί | `G1510` | `V-IAI-3S` | OK (`aguardando_revisao`) |
| 21 | João 1:1 | `Jhn.1.1#04=NKO` | JOA 1:1 | greek | ὁ | ho | ὁ | `G3588` | `T-NSM` | OK (`aguardando_revisao`) |
| 22 | João 1:1 | `Jhn.1.1#05=NKO` | JOA 1:1 | greek | λόγος, | logos | λόγος | `G3056` | `N-NSM` | OK (`aguardando_revisao`) |
| 23 | João 1:1 | `Jhn.1.1#06=NKO` | JOA 1:1 | greek | καὶ | kai | καί | `G2532` | `CONJ` | OK (`aguardando_revisao`) |
| 24 | João 1:1 | `Jhn.1.1#07=NKO` | JOA 1:1 | greek | ὁ | ho | ὁ | `G3588` | `T-NSM` | OK (`aguardando_revisao`) |
| 25 | João 1:1 | `Jhn.1.1#08=NKO` | JOA 1:1 | greek | λόγος | logos | λόγος | `G3056` | `N-NSM` | OK (`aguardando_revisao`) |
| 26 | João 3:16 | `Jhn.3.16#01=NKO` | JOA 3:16 | greek | οὕτως | houtōs | οὕτω, οὕτως | `G3779` | `ADV` | OK (`aguardando_revisao`) |
| 27 | João 3:16 | `Jhn.3.16#02=NKO` | JOA 3:16 | greek | γὰρ | gar | γάρ | `G1063` | `CONJ` | OK (`aguardando_revisao`) |
| 28 | João 3:16 | `Jhn.3.16#03=NKO` | JOA 3:16 | greek | ἠγάπησεν | ēgapēsen | ἀγαπάω | `G0025` | `V-AAI-3S` | OK (`aguardando_revisao`) |
| 29 | João 3:16 | `Jhn.3.16#04=NKO` | JOA 3:16 | greek | ὁ | ho | ὁ | `G3588` | `T-NSM` | OK (`aguardando_revisao`) |
| 30 | João 3:16 | `Jhn.3.16#05=NKO` | JOA 3:16 | greek | θεὸς | theos | θεός | `G2316` | `N-NSM-T` | OK (`aguardando_revisao`) |
| 31 | João 3:16 | `Jhn.3.16#06=NKO` | JOA 3:16 | greek | τὸν | ton | ὁ | `G3588` | `T-ASM` | OK (`aguardando_revisao`) |
| 32 | João 3:16 | `Jhn.3.16#07=NKO` | JOA 3:16 | greek | κόσμον, | kosmon | κόσμος | `G2889` | `N-ASM` | OK (`aguardando_revisao`) |
| 33 | João 3:16 | `Jhn.3.16#08=NKO` | JOA 3:16 | greek | ὥστε | hōste | ὥστε | `G5620` | `CONJ` | OK (`aguardando_revisao`) |
| 34 | João 10:22 (Chanukah) | `Jhn.10.22#01=NKO` | JOA 10:22 | greek | Ἐγένετο | Egeneto | γίνομαι | `G1096` | `V-2ADI-3S` | OK (`aguardando_revisao`) |
| 35 | João 10:22 (Chanukah) | `Jhn.10.22#02=N(K)O` | JOA 10:22 | greek | τότε | tote | τότε | `G5119` | `ADV` | OK (`aguardando_revisao`) |
| 36 | João 10:22 (Chanukah) | `Jhn.10.22#03=NKO` | JOA 10:22 | greek | τὰ | ta | ὁ | `G3588` | `T-NPN` | OK (`aguardando_revisao`) |
| 37 | João 10:22 (Chanukah) | `Jhn.10.22#04=NKO` | JOA 10:22 | greek | ἐγκαίνια | egkainia | ἐγκαίνια | `G1456` | `N-NPN` | OK (`aguardando_revisao`) |
| 38 | Aramaico (Daniel 2:4) | `Dan.2.4#05=L` | DAN 2:4 | aramaic | מַלְכָּ/א֙ | mal.Ka/' | מֶ֫לֶךְ | `H4430` | `ANcbsd/Ta` | OK (`aguardando_revisao`) |
| 39 | Aramaico (Daniel 2:4) | `Dan.2.4#06=L` | DAN 2:4 | aramaic | לְ/עָלְמִ֣ין | le./'al.Min | עָלַם | `H5957` | `AR/Ncmpa` | OK (`aguardando_revisao`) |
| 40 | Aramaico (Daniel 2:4) | `Dan.2.4#07=L` | DAN 2:4 | aramaic | חֱיִ֔י | che.Yi | חֲיָא | `H2418` | `AVqv2ms` | OK (`aguardando_revisao`) |
| 41 | Quarentena Ketiv Q(K) | `Jdg.16.25#02=Q(K)` | JUI 16:25 | hebrew | *(vazio Q(K))* | [ ] | — | `—` | `—` | OK (`aguardando_revisao`) |
| 42 | Quarentena Ketiv Q(K) | `Rut.3.12#05=Q(K)` | RUT 3:12 | hebrew | *(vazio Q(K))* | [ ] | — | `—` | `—` | OK (`aguardando_revisao`) |
| 43 | Quarentena Ketiv Q(K) | `1Sa.9.1#04=Q(K)` | 1SA 9:1 | hebrew | *(vazio Q(K))* | [ ] | — | `—` | `—` | OK (`aguardando_revisao`) |
| 44 | Quarentena Ketiv Q(K) | `1Sa.24.8(24.9)#06=Q(K)` | 1SA 24:8 | hebrew | *(vazio Q(K))* | [ ] | — | `—` | `—` | OK (`aguardando_revisao`) |
| 45 | Quarentena Ketiv Q(K) | `2Sa.13.33#15=Q(K)` | 2SA 13:33 | hebrew | *(vazio Q(K))* | [ ] | — | `—` | `—` | OK (`aguardando_revisao`) |

---

## 6. Totais de Tokens por Livro (66 Livros)

| # | Código | Livro | Testamento | Tokens Originais | Versículos Distintos |
| --- | --- | --- | --- | --- | --- |
| 1 | `GEN` | Gênesis | AT | 20.614 | 1533 |
| 2 | `EXO` | Êxodo | AT | 16.713 | 1213 |
| 3 | `LEV` | Levítico | AT | 11.950 | 859 |
| 4 | `NUM` | Números | AT | 16.413 | 1288 |
| 5 | `DEU` | Deuteronômio | AT | 14.300 | 959 |
| 6 | `JOS` | Josué | AT | 10.051 | 658 |
| 7 | `JUI` | Juízes | AT | 9.901 | 618 |
| 8 | `RUT` | Rute | AT | 1.294 | 85 |
| 9 | `1SA` | 1 Samuel | AT | 13.323 | 810 |
| 10 | `2SA` | 2 Samuel | AT | 11.054 | 695 |
| 11 | `1RE` | 1 Reis | AT | 13.140 | 816 |
| 12 | `2RE` | 2 Reis | AT | 12.282 | 719 |
| 13 | `1CR` | 1 Crônicas | AT | 10.774 | 942 |
| 14 | `2CR` | 2 Crônicas | AT | 13.314 | 822 |
| 15 | `ESD` | Esdras | AT | 3.755 | 280 |
| 16 | `NEH` | Neemias | AT | 5.319 | 406 |
| 17 | `EST` | Ester | AT | 3.052 | 167 |
| 18 | `JOB` | Jó | AT | 8.343 | 1070 |
| 19 | `PSA` | Salmos | AT | 19.591 | 2577 |
| 20 | `PRO` | Provérbios | AT | 6.915 | 915 |
| 21 | `ECC` | Eclesiastes | AT | 2.988 | 222 |
| 22 | `CAN` | Cantares | AT | 1.249 | 117 |
| 23 | `ISA` | Isaías | AT | 16.931 | 1292 |
| 24 | `JER` | Jeremias | AT | 21.835 | 1364 |
| 25 | `LAM` | Lamentações | AT | 1.542 | 154 |
| 26 | `EZE` | Ezequiel | AT | 18.730 | 1273 |
| 27 | `DAN` | Daniel | AT | 5.920 | 357 |
| 28 | `OSE` | Oséias | AT | 2.381 | 197 |
| 29 | `JOE` | Joel | AT | 957 | 73 |
| 30 | `AMO` | Amós | AT | 2.042 | 146 |
| 31 | `OBA` | Obadias | AT | 291 | 21 |
| 32 | `JON` | Jonas | AT | 688 | 48 |
| 33 | `MIQ` | Miquéias | AT | 1.396 | 105 |
| 34 | `NAH` | Naum | AT | 558 | 47 |
| 35 | `HAB` | Habacuque | AT | 671 | 56 |
| 36 | `SOF` | Sofonias | AT | 767 | 53 |
| 37 | `AGG` | Ageu | AT | 600 | 38 |
| 38 | `ZAC` | Zacarias | AT | 3.128 | 211 |
| 39 | `MAL` | Malaquias | AT | 876 | 55 |
| 40 | `MAT` | Mateus | NT | 18.898 | 1071 |
| 41 | `MAR` | Marcos | NT | 11.869 | 678 |
| 42 | `LUC` | Lucas | NT | 20.141 | 1151 |
| 43 | `JOA` | João | NT | 16.076 | 879 |
| 44 | `ACT` | Atos | NT | 18.986 | 1007 |
| 45 | `ROM` | Romanos | NT | 7.261 | 433 |
| 46 | `1CO` | 1 Coríntios | NT | 6.986 | 437 |
| 47 | `2CO` | 2 Coríntios | NT | 4.547 | 256 |
| 48 | `GAL` | Gálatas | NT | 2.270 | 149 |
| 49 | `EPH` | Efésios | NT | 2.484 | 155 |
| 50 | `PHI` | Filipenses | NT | 1.659 | 104 |
| 51 | `COL` | Colossenses | NT | 1.636 | 95 |
| 52 | `1TH` | 1 Tessalonicenses | NT | 1.516 | 89 |
| 53 | `2TH` | 2 Tessalonicenses | NT | 842 | 47 |
| 54 | `1TI` | 1 Timóteo | NT | 1.640 | 113 |
| 55 | `2TI` | 2 Timóteo | NT | 1.273 | 83 |
| 56 | `TIT` | Tito | NT | 680 | 46 |
| 57 | `PHM` | Filemom | NT | 349 | 25 |
| 58 | `HEB` | Hebreus | NT | 5.037 | 303 |
| 59 | `THI` | Tiago | NT | 1.779 | 108 |
| 60 | `1PE` | 1 Pedro | NT | 1.734 | 105 |
| 61 | `2PE` | 2 Pedro | NT | 1.112 | 61 |
| 62 | `1JO` | 1 João | NT | 2.198 | 105 |
| 63 | `2JO` | 2 João | NT | 249 | 13 |
| 64 | `3JO` | 3 João | NT | 221 | 15 |
| 65 | `JUD` | Judas | NT | 468 | 25 |
| 66 | `APO` | Apocalipse | NT | 10.184 | 405 |

---

## 7. Decisão de Revisão Humana (Pastor / Teólogo)

- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar revisão humana das licenças verificadas (confirmação da exclusão do `TTESV CC BY-NC` e `Arabic Bibles CC BY-SA`), das 14 ocorrências massoréticas `=Q(K)` em quarentena e das diferenças de versificação frente aos Lotes 1 e 2.

### Decisão do Revisor

- [ ] **Aprovar** para publicação (lote validado integralmente)
- [ ] **Rejeitar** lote em staging
- [ ] **Ajustar** antes de publicar (registrar diretrizes abaixo)

### Parecer e Assinatura

- **Nome do Pastor / Teólogo Revisor:** ______________________________________________
- **Observações / Diretrizes de Ajuste:** ___________________________________________
- **Assinatura:** __________________________________________________________________
- **Data:** ____ / ____ / ________

---

<!-- ARCHIVE_STATUS_START -->
## 7. Status Atualizado: Arquivado Fora do Banco (`arquivado_fora_do_banco`)

> **STATUS NO SUPABASE:** `arquivado_fora_do_banco` (atualizado em `2026-12-14T18:42:52.344Z`).
> Os dados volumosos de staging do **Lote 4 (STEPBible-Data)** foram exportados integralmente para `arquivo-lotes/` (fora do Git), submetidos a **teste obrigatório de restauração integral em PostgreSQL local** (`PostgreSQL 19.0 (PGlite 0.6.3) on wasm32-unknown-emscripten, compiled by emcc (Emscripten gcc/clang-like replacement + linker emulating GNU ld) 6.0.13 (e13ee988ce3d87a738dd8f3661d02223308c412a), 32-bit`, **100% das contagens e amostras literais conferidas**) e removidos do Supabase para liberar espaço (`922 MB` → `98 MB`).
> Os metadados do lote (`batch`, fonte, licença, atribuição, totais e checksums SHA-256) permanecem preservados em `public.ingestion_batches`. **Nenhum registro foi publicado (`published = 0`).**

| Tabela | Arquivo em `arquivo-lotes/` | Linhas Conferidas | Tamanho (`.csv.gz`) | SHA-256 (`.csv.gz`) |
| --- | --- | ---: | ---: | --- |
| `staging_word_tokens` | `data/staging_word_tokens.csv.gz` | 447.743 | 19.48 MB | `c90c2188c0c12bea05e51f7860a124f70cfc29f0bcf4fd965118dd16b7651801` |
| `staging_lexicon_entries` | `data/staging_lexicon_entries.csv.gz` | 22.717 | 2.61 MB | `8ef6ba777ef9f473f242f16310389e27d2cc2942e3d2853d6b9b9107f1339422` |
| `staging_morphology_codes` | `data/staging_morphology_codes.csv.gz` | 2.565 | 0.08 MB | `292fc06c2a736534cf3b8efe7f19fa8dcf9bdc5e131185d57ea5f5dbd1fbac11` |
| `staging_quarantine_records` | `data/staging_quarantine_records.csv.gz` | 23 | 0.00 MB | `e90d80d5b3c63d30fffe377a492b7ca3d57a5314d8b082b5775b97fb3d97e144` |

- **Manifesto versionado:** `arquivo-lotes/manifest.json`
- **Metadados SQL para restauração:** `data/lotes_3_4_metadata.sql` (SHA-256: `2edfa69b45da43d0b036d52a1205f08ede66db194c5e24397138098afac60429`)
- **Teste de restauração local:** **APROVADO** em `2026-12-14T18:30:57.749Z` (todas as contagens e amostras conferidas 100%).
<!-- ARCHIVE_STATUS_END -->
