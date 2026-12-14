# Relatório de Revisão Humana — Lote 5 (Festas Bíblicas, Chanukah e Religiões Comparadas em Staging)

> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**
> **MODO DE EXECUÇÃO: PENDENTE GRAVAÇÃO EM STAGING (`local-validation-only`)** — Diagnóstico read-only confirmado: banco em **922 MB** (limite Free Tier: 500 MB), `default_transaction_read_only = on`, dead tuples nas tabelas grandes = `0`, índices redundantes = `9912 kB` (otimização segura insuficiente para baixar de 500 MB sem decisão arquitetural/plano). Toda a curadoria, checksums, âncoras literais nas fontes primárias, migration `006` e testes foram validados localmente; gravação em staging pendente de desbloqueio de escrita (`npm run db:migrate` e `npm run ingest:festas-religioes:staging`).
> **Base publicada:** `0` registros publicados em todas as tabelas (RAG vazio permanece respondendo "não encontrei na base").

---

## 1. Fontes Primárias Verificadas, Licenças, Atribuição e Checksums SHA-256

| Campo | Valor |
| --- | --- |
| Versão da Base | `1.0.0-festas-religioes-lote-5` |
| Lotes (`batch_code`) | `lote-5a-festas-biblicas-chanukah` e `lote-5b-religioes-comparadas` |
| Status de Revisão | `aguardando_revisao` |
| Data da Coleta / Validação (UTC) | `2026-12-14T16:12:45.439Z` |
| Política de Licenciamento | Somente Domínio Público (`PUBLIC_DOMAIN`), `CC BY 4.0` ou `CC0 1.0`. Zero `CC BY-NC`, zero `CC BY-SA`, zero obra protegida sem licença. |

### Arquivos Originais Auditados (15 fontes verificadas)

| ID da Fonte | Obra / Edição | Licença | Tamanho (bytes) | SHA-256 |
| --- | --- | --- | ---: | --- |
| `almeida_1911_pg62383` | A Biblia Sagrada — João Ferreira d’Almeida (Lisboa, 1911) — Edição 1911 — Project Gutenberg eBook #62383 ([link](https://www.gutenberg.org/cache/epub/62383/pg62383.txt)) | `PUBLIC_DOMAIN` (Domínio Público (edição 1911)) | 5.161.686 | `bf9c6053bfb441d117a2a128d4edec9fbe935f415bc8f7bf4e1f3f9121790215` |
| `apocrypha_maccabees_pg124` | Deuterocanonical Books of the Bible (1 e 2 Macabeus) — Project Gutenberg eBook #124 (textos explicitamente identificados como deuterocanônicos) ([link](https://www.gutenberg.org/cache/epub/124/pg124.txt)) | `PUBLIC_DOMAIN` (Domínio Público (Project Gutenberg #124)) | 835.071 | `83de0c18742ba22b3d442c3a5bc828fe9e91dff27ae3c298e9b5c9a6ecfbf4d4` |
| `josephus_antiquities_pg2848` | Flavius Josephus — The Antiquities of the Jews — Tradução de William Whiston — Project Gutenberg eBook #2848 ([link](https://www.gutenberg.org/cache/epub/2848/pg2848.txt)) | `PUBLIC_DOMAIN` (Domínio Público (trad. William Whiston, Project Gutenberg #2848)) | 3.067.150 | `bb2e32da8ba3adc109b7694e6a8f2f11570462af2bedd55798da70b754c6e440` |
| `eb1911_hanukkah` | Encyclopædia Britannica (11ª ed., 1911), Vol. 12 — verbete "Hanukkah" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Hanukkah)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 11.319 | `876f5519658ad2f7a016e34c0d92e9059b6de96d5c4707136870c44c0a501447` |
| `eb1911_passover` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Passover" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Passover)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 34.742 | `5706dd51e97f04c24a88778ae3b03742a9fab2c77a5b6173d6c4f1498f20b2cc` |
| `eb1911_pentecost` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Pentecost" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Pentecost)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 17.792 | `a12e3cb1d20c974f69a25f102a4e1695633451c7bbbe8725198f2ed743380d86` |
| `eb1911_atonement` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Atonement and Day of Atonement" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Atonement_and_Day_of_Atonement)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 46.655 | `282ae4f8d4caf51ee5a432dfe7d209b73de52b86012d6cd925e30324ec158153` |
| `eb1911_tabernacles` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Tabernacles, Feast of" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Tabernacles,_Feast_of)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 17.559 | `5852f8b5a98ec448f35241c479a74636be4b233ddea0752b2e33ba54326b97f2` |
| `eb1911_hebrew_religion` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Hebrew Religion" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Hebrew_Religion)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 155.453 | `65d5a30a6710c5585647dbc2a2b4d27c301fc8fd07407bd5f814c3e29254cf3a` |
| `eb1911_catholic` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Roman Catholic Church" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Roman_Catholic_Church)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 171.230 | `624238fec7fbb9f46c5c1cf47c3e7d3d754dccffeae23c8e028213fb0a70ecdc` |
| `eb1911_orthodox` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Orthodox Eastern Church" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Orthodox_Eastern_Church)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 93.238 | `5c983c163fa46910aa94287139f91f5b28782ed995a166f205063a90aafee223` |
| `eb1911_islam` | Encyclopædia Britannica (11ª ed., 1911) — verbete "Mahommedan Religion" — 11ª edição (1911), via Wikisource ([link](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Mahommedan_Religion)) | `PUBLIC_DOMAIN` (Domínio Público (publicado em 1911)) | 110.640 | `03b178a52f65d8fad8131b29bfdeaa39e5a354413877506335151a4ced2c6c4b` |
| `koran_rodwell_pg3434` | The Koran (tradução histórica de J. M. Rodwell) — Project Gutenberg eBook #3434 ([link](https://www.gutenberg.org/cache/epub/3434/pg3434.txt)) | `PUBLIC_DOMAIN` (Domínio Público (Project Gutenberg #3434)) | 1.147.261 | `1d683d75ccf7f06adfe5473f39637737a6f8c5410e1aab2188b0ee692d28fee9` |
| `kardec_1857_intro` | Allan Kardec — Le Livre des Esprits (Introduction, Paris, 1857) — Obra original de 1857 (autor falecido em 1869), via Wikisource FR ([link](https://fr.wikisource.org/wiki/Le_Livre_des_Esprits/Introduction)) | `PUBLIC_DOMAIN` (Domínio Público (Allan Kardec, 1857)) | 122.885 | `41f4c1f27106a3cdba2eae2337657dc2f20ec5a6e02e79e037cfad7d497c6a2c` |
| `scielo_oro_1995_afro` | Ari Pedro Oro — "A desterritorialização das religiões afro-brasileiras" — Horizontes Antropológicos, Porto Alegre, ano 1, nº 3, p. 69-79, 1995 (DOI: 10.1590/S0104-71831995000300006) ([link](https://doi.org/10.1590/S0104-71831995000300006)) | `CC_BY_4_0` (Creative Commons Attribution 4.0 International (CC BY 4.0)) | 130.321 | `1c9b1bb05fae0a55bc140cf4e75ca681489d2b5b81aec80f07c9d995659d188f` |

### Atribuições Obrigatórias (CC BY / Domínio Público)

- **`almeida_1911_pg62383` (`PUBLIC_DOMAIN`):** Domínio Público — Bíblia Almeida Antiga (1911), Project Gutenberg #62383.
- **`apocrypha_maccabees_pg124` (`PUBLIC_DOMAIN`):** Domínio Público — Deuterocanonical Books of the Bible (1–2 Macabeus), Project Gutenberg #124.
- **`josephus_antiquities_pg2848` (`PUBLIC_DOMAIN`):** Domínio Público — Flavius Josephus, The Antiquities of the Jews (trad. William Whiston), Project Gutenberg #2848.
- **`eb1911_hanukkah` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), Vol. 12, "Hanukkah".
- **`eb1911_passover` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Passover".
- **`eb1911_pentecost` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Pentecost".
- **`eb1911_atonement` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Atonement and Day of Atonement".
- **`eb1911_tabernacles` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Tabernacles, Feast of".
- **`eb1911_hebrew_religion` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Hebrew Religion".
- **`eb1911_catholic` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Roman Catholic Church".
- **`eb1911_orthodox` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Orthodox Eastern Church".
- **`eb1911_islam` (`PUBLIC_DOMAIN`):** Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Mahommedan Religion".
- **`koran_rodwell_pg3434` (`PUBLIC_DOMAIN`):** Domínio Público — The Koran (trad. J. M. Rodwell), Project Gutenberg #3434.
- **`kardec_1857_intro` (`PUBLIC_DOMAIN`):** Domínio Público — Allan Kardec, Le Livre des Esprits (Introduction, 1857), via Wikisource.
- **`scielo_oro_1995_afro` (`CC_BY_4_0`):** ORO, Ari Pedro. A desterritorialização das religiões afro-brasileiras. Horizontes Antropológicos, ano 1, n. 3, 1995 (SciELO Brasil, DOI: 10.1590/S0104-71831995000300006), licenciado sob CC BY 4.0.

---

## 2. Totais, Validação de Qualidade e Integridade dos Lotes

| Métrica | Valor | Meta / Critério |
| --- | ---: | --- |
| Festas bíblicas (Levítico 23 + Chanukah) | 8 | 8 festas obrigatórias |
| Tradições em religiões comparadas | 6 | 6 tradições solicitadas |
| Temas em religiões comparadas | 18 | 3 temas por tradição (inclui divergência marcada) |
| Total de afirmações rastreadas por fonte | 40 | 100% com fonte verificada |
| **Afirmações sem fonte** | **0** | **Meta: 0** |
| Referências bíblicas canônicas apontadas (Lotes 1/2) | 34 | Sem reescrever texto bíblico de memória |
| Referências canônicas não mapeadas | 0 | Meta: 0 |
| Referências deuterocanônicas (1–2 Macabeus) | 2 | 100% marcadas como `deuterocanônico` |
| Registros duplicados | 0 | Meta: 0 |
| Problemas de codificação UTF-8 | 0 | Meta: 0 |
| Fontes rejeitadas em quarentena | 4 | Registradas com motivo (sem descarte silencioso) |
| Lacunas documentadas | 6 | Registradas transparentemente para revisão |

### Integridade da Base de Dados (Staging vs. Publicado)

| Componente | Quantidade | Observação |
| --- | ---: | --- |
| Lote 1 — Almeida 1911 (staging) | 31.103 | Intacto em staging |
| Lote 2 — Bíblia Livre (staging) | 31.100 | Intacto em staging |
| Lote 3 — OpenBible XRefs (staging) | 344.799 | Intacto em staging |
| Lote 3 — OpenBible Lugares (staging) | 1.342 | Intacto em staging |
| Lote 4 — STEPBible Tokens (staging) | 447.743 | Intacto em staging |
| Lote 5 — Festas Bíblicas (staging) | 0 | Pendente gravação (DB somente leitura) |
| Lote 5 — Religiões Comparadas (staging) | 0 | Pendente gravação (DB somente leitura) |
| Lote 5 — Quarentena (staging) | 0 | Pendente gravação (DB somente leitura) |
| Tamanho total do banco (read-only) | 922 MB | `read_only=on`; dead tuples (tabelas grandes)=0; índices redundantes=9912 kB |
| **Total em todas as tabelas publicadas** | **0** | **Zero publicação antes da revisão humana** |

### Conferência de Referências Canônicas contra Lotes 1 e 2

Conferidas **34** faixas canônicas distintas: **34/34** presentes na Almeida 1911 (Lote 1) e **34/34** presentes na Bíblia Livre (Lote 2).

| Referência | Código | Lote 1 (Almeida 1911) | Lote 2 (Bíblia Livre) | Método |
| --- | --- | --- | --- | --- |
| Êxodo 12:1-14 | `EXO 12:1-14` | OK | OK | `supabase_readonly` |
| Levítico 23:5 | `LEV 23:5` | OK | OK | `supabase_readonly` |
| Números 28:16 | `NUM 28:16` | OK | OK | `supabase_readonly` |
| Deuteronômio 16:1-2 | `DEU 16:1-2` | OK | OK | `supabase_readonly` |
| 1 Coríntios 5:7 | `1CO 5:7` | OK | OK | `supabase_readonly` |
| Êxodo 12:15-20 | `EXO 12:15-20` | OK | OK | `supabase_readonly` |
| Levítico 23:6-8 | `LEV 23:6-8` | OK | OK | `supabase_readonly` |
| Números 28:17-25 | `NUM 28:17-25` | OK | OK | `supabase_readonly` |
| Deuteronômio 16:3-8 | `DEU 16:3-8` | OK | OK | `supabase_readonly` |
| 1 Coríntios 5:8 | `1CO 5:8` | OK | OK | `supabase_readonly` |
| Levítico 23:9-14 | `LEV 23:9-14` | OK | OK | `supabase_readonly` |
| 1 Coríntios 15:20 | `1CO 15:20` | OK | OK | `supabase_readonly` |
| Levítico 23:15-21 | `LEV 23:15-21` | OK | OK | `supabase_readonly` |
| Números 28:26-31 | `NUM 28:26-31` | OK | OK | `supabase_readonly` |
| Deuteronômio 16:9-12 | `DEU 16:9-12` | OK | OK | `supabase_readonly` |
| Atos 2:1-4 | `ACT 2:1-4` | OK | OK | `supabase_readonly` |
| Levítico 23:23-25 | `LEV 23:23-25` | OK | OK | `supabase_readonly` |
| Números 29:1-6 | `NUM 29:1-6` | OK | OK | `supabase_readonly` |
| Neemias 8:1-12 | `NEH 8:1-12` | OK | OK | `supabase_readonly` |
| Levítico 16:1-34 | `LEV 16:1-34` | OK | OK | `supabase_readonly` |
| Levítico 23:26-32 | `LEV 23:26-32` | OK | OK | `supabase_readonly` |
| Números 29:7-11 | `NUM 29:7-11` | OK | OK | `supabase_readonly` |
| Hebreus 9:7 | `HEB 9:7` | OK | OK | `supabase_readonly` |
| Levítico 23:33-43 | `LEV 23:33-43` | OK | OK | `supabase_readonly` |
| Números 29:12-38 | `NUM 29:12-38` | OK | OK | `supabase_readonly` |
| Deuteronômio 16:13-15 | `DEU 16:13-15` | OK | OK | `supabase_readonly` |
| Neemias 8:14-18 | `NEH 8:14-18` | OK | OK | `supabase_readonly` |
| João 7:2 | `JOA 7:2` | OK | OK | `supabase_readonly` |
| João 7:37 | `JOA 7:37` | OK | OK | `supabase_readonly` |
| João 10:22-23 | `JOA 10:22-23` | OK | OK | `supabase_readonly` |
| Deuteronômio 6:4-5 | `DEU 6:4-5` | OK | OK | `supabase_readonly` |
| Levítico 23:1-4 | `LEV 23:1-4` | OK | OK | `supabase_readonly` |
| Deuteronômio 18:10-12 | `DEU 18:10-12` | OK | OK | `supabase_readonly` |
| Hebreus 9:27 | `HEB 9:27` | OK | OK | `supabase_readonly` |

---

## 3. Quarentena de Fontes Rejeitadas (4) e Lacunas Documentadas (6)

### Fontes Barradas (NÃO baixadas/carregadas em staging)

| Chave | Fonte | Licença Detectada | Motivo (`reason_code`) | Descrição |
| --- | --- | --- | --- | --- |
| `llcc.pressbooks.pub/worldreligions` | LLCC World Religions (capítulos 2, 3 e 4) | CC BY-NC-SA 4.0 | `forbidden_license_cc_by_nc_sa` | Capítulos individuais de Judaísmo, Cristianismo e Islamismo declararam licença CC BY-NC-SA 4.0 no rodapé do texto. Proibido pelas regras do Palavra Viva; fonte descartada e colocada em quarentena. |
| `sefaria_william_davidson_shabbat_21b` | Sefaria — William Davidson Edition (Talmud Shabbat 21b) | CC-BY-NC | `forbidden_license_cc_by_nc` | Edição William Davidson na API do Sefaria possui licença CC-BY-NC (não comercial). Proibida pelas regras; substituída pelo verbete "Hanukkah" da Encyclopædia Britannica 1911 (Domínio Público), que documenta a tradição talmúdica do azeite. |
| `scielo_lewgoy_2008_giumbelli_2003` | SciELO — Lewgoy (2008, Religião & Sociedade) e Giumbelli (2003, Horizontes Antropológicos) | CC BY-NC 4.0 (marcação de artigo) | `forbidden_license_cc_by_nc` | Auditoria automática detectou marcação de artigo "by-nc 4.0" nos metadados de acesso aberto da página. Não carregados; substituídos por Allan Kardec (1857, Domínio Público) e Ari Pedro Oro (1995, CC BY 4.0 puro). |
| `jewishencyclopedia.com` | JewishEncyclopedia.com (edição web digitalizada) | Aviso "©2002-2021 All rights reserved" na página web | `unclear_web_wrapper_license` | Embora o texto impresso de 1901–1906 esteja em domínio público, o site exibe aviso "All rights reserved" no rodapé da versão digitalizada. Colocado em quarentena por cautela de licenciamento. |

### Lacunas Documentadas (o que não constava em fonte aberta verificada não entrou)

- **Festa — Festa das Primícias (Bikkurim / Oferta do Omer):** A interpretação exata da expressão "no dia seguinte ao sábado" (Levítico 23:11) teve divergência histórica entre fariseus e saduceus (registrada para revisão teológica).
- **Festa — Festa das Trombetas (Yom Teruah / Rosh Hashanah):** Costumes rabínicos contemporâneos específicos (ex.: duração de 2 dias na diáspora e alimentos simbólicos como maçã com mel) não foram detalhados por não constarem integralmente nas fontes de domínio público carregadas neste lote.
- **Festa — Chanukah / Festa da Dedicação (Festa das Luzes):** A edição digital William Davidson do Talmud Shabbat 21b (Sefaria) foi barrada por licença CC-BY-NC; a tradição talmúdica do azeite foi fundamentada no verbete "Hanukkah" da Encyclopædia Britannica 1911 (Domínio Público).
- **Religião — Catolicismo (visao-geral-historica):** A Encyclopædia Britannica 1911 precede o Concílio Vaticano II (1962–1965); desdobramentos litúrgicos pós-1962 não foram acrescentados sem fonte aberta verificada e ficam registrados como lacuna para revisão.
- **Religião — Espiritismo (Kardecismo) (visao-geral-historica):** Artigos contemporâneos da SciELO sobre a história do espiritismo brasileiro (Lewgoy 2008; Giumbelli 2003) apresentaram marcação "by-nc 4.0" e foram barrados/quarentenados; apenas a obra primária de 1857 em Domínio Público foi usada neste lote.
- **Religião — Religiões de Matriz Africana (visao-geral-historica):** Fontes acadêmicas adicionais sobre detalhes rituais específicos de cada nação de Candomblé e Umbanda que apresentavam licença CC BY-NC na SciELO não foram carregadas e permanecem registradas como lacuna/quarentena até seleção de novas fontes CC BY / Domínio Público.

> **Anomalias de validação estrutural/licenciamento:** Nenhuma (`0`).

---

## 4. Visão Geral das Festas Bíblicas e Chanukah (8 Festas)

| Festa (PT) | Hebraico / Translit. | Época / Duração | Refs Canônicas | Deuterocanônicos / Históricos | Afirmações |
| --- | --- | --- | --- | --- | ---: |
| Páscoa (Pessach) | פֶּסַח (Pesach) | 14º dia do 1º mês (Nisã / Abibe), ao entardecer; duração de 1 dia abrindo os 7 dias dos Pães Ázimos (1 dia) | Êxodo 12:1-14; Levítico 23:5; Números 28:16; Deuteronômio 16:1-2; 1 Coríntios 5:7 | — | 3 |
| Festa dos Pães Ázimos (Chag HaMatzot) | חַג הַמַּצּוֹת (Chag HaMatzot) | 15º ao 21º dia do 1º mês (Nisã); duração de 7 dias (7 dias) | Êxodo 12:15-20; Levítico 23:6-8; Números 28:17-25; Deuteronômio 16:3-8; 1 Coríntios 5:8 | — | 2 |
| Festa das Primícias (Bikkurim / Oferta do Omer) | רֵאשִׁית / בִּכּוּרִים (Reshit / Bikkurim (Omer)) | No dia seguinte ao sábado durante os Pães Ázimos (início da colheita da cevada); duração de 1 dia (1 dia) | Levítico 23:9-14; 1 Coríntios 15:20 | — | 2 |
| Pentecostes / Festa das Semanas (Shavuot) | שָׁבוּעוֹת (Shavuot) | 50º dia após a oferta das Primícias (sete semanas completas — início do 3º mês, Sivan); duração de 1 dia na prescrição bíblica (1 dia) | Levítico 23:15-21; Números 28:26-31; Deuteronômio 16:9-12; Atos 2:1-4 | — | 3 |
| Festa das Trombetas (Yom Teruah / Rosh Hashanah) | יוֹם תְּרוּעָה / רֹאשׁ הַשָּׁנָה (Yom Teruah / Rosh Hashanah) | 1º dia do 7º mês (Tishrei); duração de 1 dia na prescrição bíblica (1 dia) | Levítico 23:23-25; Números 29:1-6; Neemias 8:1-12 | — | 2 |
| Dia da Expiação (Yom Kippur) | יוֹם כִּפּוּר (Yom Kippur) | 10º dia do 7º mês (Tishrei), de tarde a tarde; duração de 1 dia (1 dia) | Levítico 16:1-34; Levítico 23:26-32; Números 29:7-11; Hebreus 9:7 | — | 2 |
| Festa dos Tabernáculos (Sucot) | סֻכּוֹת (Sukkot) | 15º ao 21º dia do 7º mês (Tishrei), seguida de assembleia solene no 8º dia; duração de 7 dias (+ 8º dia solene) (8 dias) | Levítico 23:33-43; Números 29:12-38; Deuteronômio 16:13-15; Neemias 8:14-18; João 7:2; João 7:37 | — | 2 |
| Chanukah / Festa da Dedicação (Festa das Luzes) | חֲנֻכָּה (Chanukah / Hanukkah) | A partir de 25 de Kislev (9º mês, novembro/dezembro — inverno); duração de 8 dias (8 dias) | João 10:22-23 | 1 Macabeus 4:36-59 (**deuterocanônico**); 2 Macabeus 10:1-8 (**deuterocanônico**) | 5 |

---

## 5. Visão Geral de Religiões Comparadas (6 Tradições / 18 Temas)

| Tradição | Tema | Divergência Doutrinária? | Fonte Principal / Licença | Afirmações |
| --- | --- | --- | --- | ---: |
| Judaísmo | Origem histórica e monoteísmo ético (`visao-geral-historica`) | Não (factual/histórico) | `eb1911_hebrew_religion` (`PUBLIC_DOMAIN`) | 1 |
| Judaísmo | Escrituras, sinagoga e ciclo litúrgico (`escrituras-e-praticas`) | Não (factual/histórico) | `eb1911_hebrew_religion` (`PUBLIC_DOMAIN`) | 1 |
| Judaísmo | Divergências doutrinárias em relação ao cristianismo (`divergencias-doutrinarias`) | Sim (marcada explicitamente) | `eb1911_hebrew_religion` (`PUBLIC_DOMAIN`) | 1 |
| Islamismo | Origem histórica e monoteísmo estrito (`visao-geral-historica`) | Não (factual/histórico) | `eb1911_islam` (`PUBLIC_DOMAIN`) | 2 |
| Islamismo | Alcorão, pilares de prática e correntes históricas (`escrituras-e-praticas`) | Não (factual/histórico) | `eb1911_islam` (`PUBLIC_DOMAIN`) | 1 |
| Islamismo | Divergências doutrinárias em relação ao cristianismo (`divergencias-doutrinarias`) | Sim (marcada explicitamente) | `eb1911_islam` (`PUBLIC_DOMAIN`) | 1 |
| Catolicismo | Visão geral histórica e estrutura eclesial (`visao-geral-historica`) | Não (factual/histórico) | `eb1911_catholic` (`PUBLIC_DOMAIN`) | 1 |
| Catolicismo | Escritura, Tradição e vida sacramental (`escrituras-e-praticas`) | Não (factual/histórico) | `eb1911_catholic` (`PUBLIC_DOMAIN`) | 1 |
| Catolicismo | Divergências doutrinárias entre tradições cristãs (`divergencias-doutrinarias`) | Sim (marcada explicitamente) | `eb1911_catholic` (`PUBLIC_DOMAIN`) | 1 |
| Ortodoxia (Igreja Ortodoxa Oriental) | Visão geral histórica e organização autocéfala (`visao-geral-historica`) | Não (factual/histórico) | `eb1911_orthodox` (`PUBLIC_DOMAIN`) | 1 |
| Ortodoxia (Igreja Ortodoxa Oriental) | Liturgia, tradição patrística e ícones (`escrituras-e-praticas`) | Não (factual/histórico) | `eb1911_orthodox` (`PUBLIC_DOMAIN`) | 1 |
| Ortodoxia (Igreja Ortodoxa Oriental) | Divergências históricas (Cisma de 1054 e Filioque) (`divergencias-doutrinarias`) | Sim (marcada explicitamente) | `eb1911_orthodox` (`PUBLIC_DOMAIN`) | 1 |
| Espiritismo (Kardecismo) | Origem histórica na codificação de Allan Kardec (1857) (`visao-geral-historica`) | Não (factual/histórico) | `kardec_1857_intro` (`PUBLIC_DOMAIN`) | 1 |
| Espiritismo (Kardecismo) | Princípios da obra fundadora e mediunidade (`conceitos-e-praticas`) | Não (factual/histórico) | `kardec_1857_intro` (`PUBLIC_DOMAIN`) | 1 |
| Espiritismo (Kardecismo) | Divergências doutrinárias em relação ao cristianismo histórico (`divergencias-doutrinarias`) | Sim (marcada explicitamente) | `kardec_1857_intro` (`PUBLIC_DOMAIN`) | 1 |
| Religiões de Matriz Africana | Diversidade histórica no Brasil (Candomblé, Umbanda, Batuque e Xangô) (`visao-geral-historica`) | Não (factual/histórico) | `scielo_oro_1995_afro` (`CC_BY_4_0`) | 1 |
| Religiões de Matriz Africana | Culto aos Orixás, tradição oral e comunidade de terreiro (`praticas-e-comunidade`) | Não (factual/histórico) | `scielo_oro_1995_afro` (`CC_BY_4_0`) | 1 |
| Religiões de Matriz Africana | Divergências cosmológicas e rituais em relação ao cristianismo (`divergencias-doutrinarias`) | Sim (marcada explicitamente) | `scielo_oro_1995_afro` (`CC_BY_4_0`) | 1 |

---

## 6. Conferência Literal de Amostras (26/26 OK)

Conferência literal contra os arquivos primários originais (incluindo Chanukah completa, João 10:22, festas de Levítico 23 e temas de todas as 6 religiões comparadas):

| # | Categoria | Item | Fonte / Licença | Âncora Verificada na Fonte | Fonte OK | Staging DB |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `referencia_canonica` | Chanukah — Referência canônica João 10:22 (Festa da Dedicação) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `festa da dedicação` | OK | Pendente (DB R/O) |
| 2 | `chanukah` | Chanukah — 1 Macabeus 4:36-59 (deuterocanônico, 25 de Kislev, 8 dias) | `apocrypha_maccabees_pg124` (`PUBLIC_DOMAIN`) | `five and twentieth day of the ninth month` | OK | Pendente (DB R/O) |
| 3 | `chanukah` | Chanukah — 2 Macabeus 10:1-8 (deuterocanônico, purificação do Templo) | `apocrypha_maccabees_pg124` (`PUBLIC_DOMAIN`) | `dedication of the altar` | OK | Pendente (DB R/O) |
| 4 | `chanukah` | Chanukah — Flávio Josefo (Festa das Luzes / 8 dias) | `josephus_antiquities_pg2848` (`PUBLIC_DOMAIN`) | `Lights. I suppose the reason was` | OK | Pendente (DB R/O) |
| 5 | `chanukah` | Chanukah — Milagre do azeite da menorá e escolas de Hillel/Shammai | `eb1911_hanukkah` (`PUBLIC_DOMAIN`) | `oil` | OK | Pendente (DB R/O) |
| 6 | `festa_biblica` | Páscoa / Pessach (Levítico 23:5; Êxodo 12) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `paschoa do Senhor` | OK | Pendente (DB R/O) |
| 7 | `festa_biblica` | Pães Ázimos / Chag HaMatzot (Levítico 23:6-8) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `pães asmos` | OK | Pendente (DB R/O) |
| 8 | `festa_biblica` | Primícias / Bikkurim (Levítico 23:9-14) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `primicias` | OK | Pendente (DB R/O) |
| 9 | `festa_biblica` | Pentecostes / Shavuot (Levítico 23:15-21 — 50 dias) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `cincoenta dias` | OK | Pendente (DB R/O) |
| 10 | `festa_biblica` | Pentecostes / Shavuot — contexto histórico e colheita | `eb1911_pentecost` (`PUBLIC_DOMAIN`) | `harvest` | OK | Pendente (DB R/O) |
| 11 | `festa_biblica` | Trombetas / Rosh Hashanah (Levítico 23:23-25) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `trombetas` | OK | Pendente (DB R/O) |
| 12 | `festa_biblica` | Dia da Expiação / Yom Kippur (Levítico 23:26-32) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `dia da expiação` | OK | Pendente (DB R/O) |
| 13 | `festa_biblica` | Dia da Expiação / Yom Kippur — jejum e rito sacerdotal | `eb1911_atonement` (`PUBLIC_DOMAIN`) | `fast` | OK | Pendente (DB R/O) |
| 14 | `festa_biblica` | Tabernáculos / Sucot (Levítico 23:33-43) | `almeida_1911_pg62383` (`PUBLIC_DOMAIN`) | `festa dos tabernaculos` | OK | Pendente (DB R/O) |
| 15 | `religiao_comparada` | Judaísmo — Origem histórica e monoteísmo ético | `eb1911_hebrew_religion` (`PUBLIC_DOMAIN`) | `monotheism` | OK | Pendente (DB R/O) |
| 16 | `religiao_comparada` | Judaísmo — Divergência doutrinária (Messias / Trindade) | `eb1911_hebrew_religion` (`PUBLIC_DOMAIN`) | `Messiah` | OK | Pendente (DB R/O) |
| 17 | `religiao_comparada` | Islamismo — Alcorão, jejum (Ramadhān) e pilares | `eb1911_islam` (`PUBLIC_DOMAIN`) | `Ramadhān` | OK | Pendente (DB R/O) |
| 18 | `religiao_comparada` | Islamismo — Referência a Jesus e Maria no Alcorão | `koran_rodwell_pg3434` (`PUBLIC_DOMAIN`) | `Jesus` | OK | Pendente (DB R/O) |
| 19 | `religiao_comparada` | Catolicismo — Estrutura episcopal e primazia romana | `eb1911_catholic` (`PUBLIC_DOMAIN`) | `Pope` | OK | Pendente (DB R/O) |
| 20 | `religiao_comparada` | Catolicismo — Escritura, Tradição e sacramentos | `eb1911_catholic` (`PUBLIC_DOMAIN`) | `sacrament` | OK | Pendente (DB R/O) |
| 21 | `religiao_comparada` | Ortodoxia — Igrejas autocéfalas e concílios ecumênicos | `eb1911_orthodox` (`PUBLIC_DOMAIN`) | `ecumenical` | OK | Pendente (DB R/O) |
| 22 | `religiao_comparada` | Ortodoxia — Divergência histórica (Cisma de 1054 e Filioque) | `eb1911_orthodox` (`PUBLIC_DOMAIN`) | `Filioque` | OK | Pendente (DB R/O) |
| 23 | `religiao_comparada` | Espiritismo — Obra fundadora de Allan Kardec (1857) e médiuns | `kardec_1857_intro` (`PUBLIC_DOMAIN`) | `médium` | OK | Pendente (DB R/O) |
| 24 | `religiao_comparada` | Espiritismo — Divergência doutrinária (reencarnação vs. cristianismo histórico) | `kardec_1857_intro` (`PUBLIC_DOMAIN`) | `réincarnation` | OK | Pendente (DB R/O) |
| 25 | `religiao_comparada` | Religiões de Matriz Africana — Candomblé, Umbanda, Batuque e Xangô | `scielo_oro_1995_afro` (`CC_BY_4_0`) | `candomblé` | OK | Pendente (DB R/O) |
| 26 | `religiao_comparada` | Religiões de Matriz Africana — Culto aos Orixás e tradições nagô/banto | `scielo_oro_1995_afro` (`CC_BY_4_0`) | `orixás` | OK | Pendente (DB R/O) |

---

## 7. Decisão de Revisão Humana (Pastor / Teólogo)

> **Recomendação técnica atual:** **NÃO PUBLICAR** até a conclusão da revisão humana abaixo (e gravação do lote em staging após desbloqueio de escrita do banco Supabase).

- [ ] **Aprovar** para publicação na base oficial do Palavra Viva
- [ ] **Rejeitar** este lote
- [ ] **Ajustar** itens específicos antes da publicação (detalhar nas observações)

| Campo | Preenchimento do Revisor |
| --- | --- |
| Nome completo do Pastor / Teólogo Revisor | ______________________________________________ |
| Observações / Diretrizes de Ajuste | ______________________________________________ |
| Assinatura | ______________________________________________ |
| Data da Revisão | ____ / ____ / ________ |
