# Relatório de Revisão Humana — Lote 3 (OpenBible.info em Staging)

> **STATUS ATUAL: NÃO PUBLICAR — AGUARDANDO REVISÃO HUMANA DE PASTOR/TEÓLOGO**
> Nenhuma tabela publicada recebeu dados (`published_scripture_verses = 0`, `published_cross_references = 0`, `published_biblical_places = 0`, `published_place_verse_links = 0`).
> Lotes anteriores preservados intactos em staging: Lote 1 Almeida 1911 (`31103`) e Lote 2 Bíblia Livre (`31100`).

---

## 1. Fontes Oficiais, Licenças CC BY 4.0, Atribuição e Checksums

| Conjunto | Campo | Valor |
| --- | --- | --- |
| Referências Cruzadas | Lote (`batch_code`) | `lote-3a-openbible-cross-references` (reutilizado/atualizado com idempotência) |
| Referências Cruzadas | URL Original / Detalhes | https://a.openbible.info/data/cross-references.zip (https://www.openbible.info/labs/cross-references/) |
| Referências Cruzadas | Cabeçalho / Licença | `From Verse	To Verse	Votes	#www.openbible.info CC-BY 2026-12-07` — `CC_BY_4_0` |
| Referências Cruzadas | Atribuição Obrigatória | OpenBible.info Bible Cross References (https://www.openbible.info/labs/cross-references/), licenciado sob Creative Commons Attribution 4.0 International (CC BY 4.0), baseado em fontes em domínio público incluindo Treasury of Scripture Knowledge. |
| Referências Cruzadas | SHA-256 `.zip` (1.984.227 bytes) | `ec8144fd34f09d0f4790f1ea13f38a61d3e9d2ac98852343a9f2647c9781d85f` |
| Referências Cruzadas | SHA-256 `cross_references.txt` (8.303.855 bytes) | `c197915cdf9bed531d84ea602fce46ff7c1ac7cb01155b0ec701d26fb15636dc` |
| Geocodificação Bíblica | Lote (`batch_code`) | `lote-3b-openbible-geocoding` (reutilizado/atualizado com idempotência) |
| Geocodificação Bíblica | Repositório / Commit | https://github.com/openbibleinfo/Bible-Geocoding-Data (commit `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f`, detalhes: https://www.openbible.info/geo/) |
| Geocodificação Bíblica | URLs dos Arquivos | `ancient.jsonl`: https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f/data/ancient.jsonl ; `modern.jsonl`: https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f/data/modern.jsonl |
| Geocodificação Bíblica | Licença Verificada | `CC_BY_4_0` — Creative Commons Attribution 4.0 International (CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/) *(elementos OSM sob ODbL 1.0)* |
| Geocodificação Bíblica | Atribuição Obrigatória | OpenBible.info Bible Geocoding Data (https://www.openbible.info/geo/ — github.com/openbibleinfo/Bible-Geocoding-Data), licenciado sob Creative Commons Attribution 4.0 International (CC BY 4.0). Elementos derivados do OpenStreetMap sob ODbL 1.0. |
| Geocodificação Bíblica | SHA-256 `data/ancient.jsonl` (11.550.193 bytes) | `b8187aa4737e8517ccc090f765d2be11da4c548cd2a59d3cdcb62e952cb8c0f2` |
| Geocodificação Bíblica | SHA-256 `data/modern.jsonl` (3.224.520 bytes) | `da731f6e110bac4ea66a9f037a0a31cfb11c4f1efc1206aa9e109092b2c60087` |
| Lote 3 (geral) | Versão da Base / Data Coleta (UTC) | `1.0.0-openbible-lote-3` / `2026-12-14T02:28:20.869Z` |
| Lote 3 (geral) | Status dos Registros em Staging | `aguardando_revisao` |

---

## 2. Totais e Validação de Integridade

### 2.1 Referências Cruzadas

| Indicador | Resultado |
| --- | --- |
| Linhas de dados na fonte | **344.799** |
| Registros carregados em `staging_cross_references` | **344.799** |
| Destinos em faixa (ex.: `Prov.8.22-Prov.8.30`) | **88.150** (inter-capítulo: 637; inter-livro: 18) |
| Faixa de votos preservados literalmente | **-85** a **1322** |
| Livros canônicos cobertos | **66** |
| Duplicados | **0** |
| Origens/destinos não mapeados ou inválidos | **0** |
| Registros vazios | **0** |
| Problemas de codificação UTF-8 | **0** |

### 2.2 Geocodificação Bíblica

| Indicador | Resultado |
| --- | --- |
| Lugares antigos em `data/ancient.jsonl` | **1342** |
| Localizações modernas em `data/modern.jsonl` (auxiliar) | **1596** |
| Lugares carregados em `staging_biblical_places` | **1342** |
| Lugares com coordenadas válidas (`coord_status = valid`) | **1335** |
| Lugares sem coordenadas (`coord_status = missing` — em quarentena) | **7** |
| Lugares com coordenadas inválidas (`coord_status = invalid`) | **0** |
| Associações lugar-versículo em `staging_place_verse_links` | **8742** (em 61 livros) |
| Associações duplicadas / não mapeadas | **0** / **0** |
| Registros vazios / erros de codificação UTF-8 | **0** / **0** |
| Total de registros em `staging_quarantine_records` | **7** |

---

## 3. Comparação com os Lotes 1 e 2 em Staging (Somente Relatório)

*Nenhuma referência ou versículo foi alterado silenciosamente em nenhum lote.*

### 3.1 Cobertura das Referências Cruzadas

| Lote Comparado | Total XRefs | Origem + Destino Existentes | Pendentes / Anômalas | Origem Ausente | Destino Início Ausente | Destino Fim Ausente | Exemplos Pendentes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lote 1 — Almeida 1911 | 344799 | **344676** | **123** | 59 | 57 | 61 | 2CO:13:14, MAR:4:34, OSE:11:5 |
| Lote 2 — Bíblia Livre | 344799 | **344781** | **18** | 10 | 4 | 7 | 3JO:1:15, MAR:5:19 |

### 3.2 Cobertura das Associações Lugar–Versículo

| Lote Comparado | Total Ligações | Existentes em Staging | Pendentes / Anômalas | Exemplos Pendentes |
| --- | --- | --- | --- | --- |
| Lote 1 — Almeida 1911 | 8742 | **8740** | **2** | OSE:11:5 |
| Lote 2 — Bíblia Livre | 8742 | **8742** | **0** | — |

---

## 4. Quarentena e Anomalias Detectadas (para Revisão Humana)

| # | Conjunto | Chave | Motivo | Descrição |
| --- | --- | --- | --- | --- |
| 1 | `biblical_place` | `ab9a5ec` | `missing_coordinates` | Lugar 'Azazel' (ab9a5ec) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |
| 2 | `biblical_place` | `a849ca2` | `missing_coordinates` | Lugar 'Bamah' (a849ca2) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |
| 3 | `biblical_place` | `a2227ba` | `missing_coordinates` | Lugar 'Biziothiah' (a2227ba) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |
| 4 | `biblical_place` | `a13cde9` | `missing_coordinates` | Lugar 'Holy Place 1' (a13cde9) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |
| 5 | `biblical_place` | `a378ddd` | `missing_coordinates` | Lugar 'Most Holy Place 1' (a378ddd) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |
| 6 | `biblical_place` | `a1ad8e1` | `missing_coordinates` | Lugar 'Nod' (a1ad8e1) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |
| 7 | `biblical_place` | `ab4d194` | `missing_coordinates` | Lugar 'Nohah' (ab4d194) sem coordenadas geográficas na fonte OpenBible.info (mantido em staging com coord_status='missing', sem inventar coordenadas). |

---

## 5. Conferência Literal: Fonte Original vs. Banco Staging

### 5.1 Amostras de Referências Cruzadas (20/20 OK)

| # | Categoria | Origem (Fonte) | Destino (Fonte) | Votos (Fonte = Banco) | Conferência |
| --- | --- | --- | --- | --- | --- |
| 1 | inicio | `Gen.1.1` | `Matt.11.25` | 18 = 18 | OK (`aguardando_revisao`) |
| 2 | conhecido | `Gen.1.1` | `John.1.1-John.1.3` | 390 = 390 | OK (`aguardando_revisao`) |
| 3 | conhecido | `Gen.1.1` | `Isa.42.5` | 164 = 164 | OK (`aguardando_revisao`) |
| 4 | conhecido | `Ps.23.1` | `Jer.23.3-Jer.23.4` | 69 = 69 | OK (`aguardando_revisao`) |
| 5 | conhecido | `Isa.53.5` | `1Pet.3.18` | 132 = 132 | OK (`aguardando_revisao`) |
| 6 | conhecido | `Matt.6.33` | `1Kgs.17.13` | 64 = 64 | OK (`aguardando_revisao`) |
| 7 | conhecido | `John.3.16` | `Gen.22.12` | 165 = 165 | OK (`aguardando_revisao`) |
| 8 | conhecido | `Rom.8.28` | `Gal.1.15` | 87 = 87 | OK (`aguardando_revisao`) |
| 9 | conhecido | `1Cor.13.4` | `Gal.5.21-Gal.5.22` | 73 = 73 | OK (`aguardando_revisao`) |
| 10 | conhecido | `Eph.2.8` | `1Pet.1.5` | 22 = 22 | OK (`aguardando_revisao`) |
| 11 | conhecido | `Phil.4.13` | `Eph.3.16` | 504 = 504 | OK (`aguardando_revisao`) |
| 12 | conhecido | `Heb.11.1` | `Heb.10.22` | 118 = 118 | OK (`aguardando_revisao`) |
| 13 | conhecido | `1Pet.5.7` | `Ps.142.4-Ps.142.5` | 93 = 93 | OK (`aguardando_revisao`) |
| 14 | faixa_inter_cap | `Gen.11.31` | `Gen.11.32-Gen.12.1` | 5 = 5 | OK (`aguardando_revisao`) |
| 15 | faixa_inter_livro | `Num.3.1` | `Lev.27.34-Num.1.1` | 2 = 2 | OK (`aguardando_revisao`) |
| 16 | voto_negativo | `Gen.1.1` | `Exod.31.18` | -41 = -41 | OK (`aguardando_revisao`) |
| 17 | voto_zero | `Gen.1.7` | `Gen.1.15` | 0 = 0 | OK (`aguardando_revisao`) |
| 18 | voto_alto | `Jer.29.11` | `Isa.55.8-Isa.55.12` | 1322 = 1322 | OK (`aguardando_revisao`) |
| 19 | fim | `Rev.22.21` | `Rom.16.20` | 8 = 8 | OK (`aguardando_revisao`) |
| 20 | fim | `Rev.22.21` | `Eph.6.23-Eph.6.24` | 2 = 2 | OK (`aguardando_revisao`) |

### 5.2 Amostras de Lugares Bíblicos (23/23 OK — inclui casos conhecidos e quarentena)

| # | Tipo | ID | Lugar | Status Coordenada | Coordenada Literal (`lon,lat`) | Conferência |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | conhecido | `a15257a` | Jerusalem | `valid` | `35.234167,31.776667` | OK (`aguardando_revisao`) |
| 2 | conhecido | `af5884f` | Nazareth | `valid` | `35.297690,32.702140` | OK (`aguardando_revisao`) |
| 3 | conhecido | `af2161c` | Capernaum | `valid` | `35.575000,32.881111` | OK (`aguardando_revisao`) |
| 4 | conhecido | `a69c1d4` | Damascus | `valid` | `36.306390,33.511112` | OK (`aguardando_revisao`) |
| 5 | conhecido | `afc8e7a` | Rome | `valid` | `12.485200,41.892200` | OK (`aguardando_revisao`) |
| 6 | conhecido | `a5feb15` | Ephesus | `valid` | `27.340700,37.939125` | OK (`aguardando_revisao`) |
| 7 | conhecido | `a6f437a` | Corinth | `valid` | `22.878741,37.905785` | OK (`aguardando_revisao`) |
| 8 | conhecido | `ae686c9` | Jordan | `valid` | `35.558333,31.761389` | OK (`aguardando_revisao`) |
| 9 | conhecido | `a85151a` | Hebron | `valid` | `35.102220,31.525087` | OK (`aguardando_revisao`) |
| 10 | conhecido | `aea17b7` | Abana | `valid` | `36.305000,33.513542` | OK (`aguardando_revisao`) |
| 11 | conhecido | `aa8275b` | Abarim | `valid` | `35.715200,31.753900` | OK (`aguardando_revisao`) |
| 12 | conhecido | `a72a1ff` | Abdon | `valid` | `35.161916,33.047692` | OK (`aguardando_revisao`) |
| 13 | conhecido | `abffcaa` | Abel-beth-maacah | `valid` | `35.581007,33.258051` | OK (`aguardando_revisao`) |
| 14 | conhecido | `a957c5b` | Abel-keramim | `valid` | `36.004860,31.875610` | OK (`aguardando_revisao`) |
| 15 | conhecido | `a5a1bdd` | Abel-meholah | `valid` | `35.560890,32.374300` | OK (`aguardando_revisao`) |
| 16 | conhecido | `a70ac98` | Abel-mizraim | `valid` | `35.530445,31.914888` | OK (`aguardando_revisao`) |
| 17 | quarentena | `ab9a5ec` | Azazel | `missing` | *(ausente)* | OK (`aguardando_revisao`) |
| 18 | quarentena | `a849ca2` | Bamah | `missing` | *(ausente)* | OK (`aguardando_revisao`) |
| 19 | quarentena | `a2227ba` | Biziothiah | `missing` | *(ausente)* | OK (`aguardando_revisao`) |
| 20 | quarentena | `a13cde9` | Holy Place 1 | `missing` | *(ausente)* | OK (`aguardando_revisao`) |
| 21 | quarentena | `a378ddd` | Most Holy Place 1 | `missing` | *(ausente)* | OK (`aguardando_revisao`) |
| 22 | quarentena | `a1ad8e1` | Nod | `missing` | *(ausente)* | OK (`aguardando_revisao`) |
| 23 | quarentena | `ab4d194` | Nohah | `missing` | *(ausente)* | OK (`aguardando_revisao`) |

---

## 6. Decisão de Revisão Humana (Pastor / Teólogo)

- **Recomendação técnica do lote atual:** **NÃO PUBLICAR ainda** — aguardar revisão humana da licença CC BY 4.0 (e nota ODbL de elementos OSM), dos 7 lugares sem coordenadas em quarentena e das pendências de cobertura derivadas das anomalias já listadas nos Lotes 1 e 2.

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
> Os dados volumosos de staging do **Lote 3 (OpenBible.info)** foram exportados integralmente para `arquivo-lotes/` (fora do Git), submetidos a **teste obrigatório de restauração integral em PostgreSQL local** (`PostgreSQL 19.0 (PGlite 0.6.3) on wasm32-unknown-emscripten, compiled by emcc (Emscripten gcc/clang-like replacement + linker emulating GNU ld) 6.0.13 (e13ee988ce3d87a738dd8f3661d02223308c412a), 32-bit`, **100% das contagens e amostras literais conferidas**) e removidos do Supabase para liberar espaço (`922 MB` → `98 MB`).
> Os metadados do lote (`batch`, fonte, licença, atribuição, totais e checksums SHA-256) permanecem preservados em `public.ingestion_batches`. **Nenhum registro foi publicado (`published = 0`).**

| Tabela | Arquivo em `arquivo-lotes/` | Linhas Conferidas | Tamanho (`.csv.gz`) | SHA-256 (`.csv.gz`) |
| --- | --- | ---: | ---: | --- |
| `staging_cross_references` | `data/staging_cross_references.csv.gz` | 344.799 | 7.73 MB | `6bdd01935045a791c75f16ccb95d47f702b5708a738d9746967099a365177a73` |
| `staging_biblical_places` | `data/staging_biblical_places.csv.gz` | 1.342 | 0.08 MB | `0d4e82d2576e623bebe14201a065d377ae54daf72d837f6e69c3edeac6157d29` |
| `staging_place_verse_links` | `data/staging_place_verse_links.csv.gz` | 8.742 | 0.16 MB | `cf19c289f1a961312de3be0c08c3562aeb12af1c579b871507d27a034a9b053c` |
| `staging_quarantine_records` | `data/staging_quarantine_records.csv.gz` | 23 | 0.00 MB | `e90d80d5b3c63d30fffe377a492b7ca3d57a5314d8b082b5775b97fb3d97e144` |

- **Manifesto versionado:** `arquivo-lotes/manifest.json`
- **Metadados SQL para restauração:** `data/lotes_3_4_metadata.sql` (SHA-256: `2edfa69b45da43d0b036d52a1205f08ede66db194c5e24397138098afac60429`)
- **Teste de restauração local:** **APROVADO** em `2026-12-14T18:30:57.749Z` (todas as contagens e amostras conferidas 100%).
<!-- ARCHIVE_STATUS_END -->
