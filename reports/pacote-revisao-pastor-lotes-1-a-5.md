# Palavra Viva IA — Pacote de Revisão do Pastor / Teólogo (Lotes 1 a 5)

Atualizado em 14/12/2026 após o arquivamento verificado dos Lotes 3 e 4 fora do banco (redução do Supabase de 922 MB para 98 MB com escrita liberada) e a gravação idempotente do Lote 5 em staging.

> **NADA FOI PUBLICADO.** Os Lotes 1, 2 e 5 estão em staging no Supabase (`98 MB` no total, escrita liberada) e os Lotes 3 e 4 estão com status `arquivado_fora_do_banco` em `arquivo-lotes/` (restauração integral verificada em PostgreSQL local, com metadados, licença, atribuição e checksums preservados no Supabase). Todos os lotes aguardam revisão humana registrada, conforme a **Regra 9** do projeto.

---

## 1. Resumo dos Lotes Conferidos

| Lote | Conteúdo | Total / Status Atual | Licença | Amostras Literais | Relatório Individual |
| ---: | --- | --- | --- | --- | --- |
| 1 | Almeida 1911 (texto base) | 66 livros, 1.189 capítulos, 31.103 versículos (**staging no Supabase**) | Domínio Público (Gutenberg nº 62383) | 73/73 OK | `reports/revisao-almeida-1911-staging.pdf` |
| 2 | Bíblia Livre / BLIVRE 2018 | 66 livros, 1.189 capítulos, 31.100 versículos (**staging no Supabase**) | CC BY 3.0 BR, atribuição por versículo | 73/73 OK | `reports/revisao-biblia-livre-staging.pdf` |
| 3 | OpenBible.info | 344.799 referências cruzadas, 1.342 lugares (1.335 com coordenadas), 8.742 ligações lugar–versículo (**`arquivado_fora_do_banco`** em `arquivo-lotes/`, restauração local 100% testada) | CC BY 4.0 (elementos OSM: ODbL) | 43/43 OK (20 xrefs + 23 lugares; conferidos também na restauração local) | `reports/revisao-openbible-staging.pdf` |
| 4 | STEPBible-Data | 447.743 palavras originais, 17.001 números de Strong, 22.717 entradas de léxico, 2.565 códigos morfológicos (**`arquivado_fora_do_banco`** em `arquivo-lotes/`, restauração local 100% testada) | CC BY 4.0 com atribuição | 45/45 OK (Gênesis 1:1, Salmos 23:1, Isaías 53:5, João 1:1, João 3:16 conferidos na restauração local) | `reports/revisao-stepbible-staging.pdf` |
| 5 | Festas bíblicas, Chanukah e religiões comparadas | 8 festas bíblicas (incl. Chanukah), 6 tradições / 18 temas de religiões comparadas, 40 afirmações com fonte (0 sem fonte), 4 fontes barradas em quarentena, 34/34 refs canônicas conferidas nos Lotes 1 e 2 (**staging no Supabase**, idempotente) | 14 fontes em Domínio Público + 1 fonte em CC BY 4.0 puro (zero `CC BY-NC`) | 26/26 OK (fontes primárias + staging DB) | `reports/revisao-festas-chanukah-religioes-staging.pdf` |

---

## 2. Decisões que Só o Revisor Pode Tomar

### Lote 1 — Almeida 1911
- [ ] Oseias 11:5 aparece fundido ao 11:4 na fonte. Manter como está ou ajustar?
- [ ] Marcos 4:31 com numeração duplicada e lacuna no 4:34. Manter ou ajustar?
- [ ] Marcadores editoriais `[1]`, `[A]` e `_itálicos_` preservados literalmente. Manter no texto exibido ou limpar na exibição (sem alterar o original)?

### Lote 2 — Bíblia Livre (BLIVRE 2018)
- [ ] Marcos 5:19 ausente na fonte (lacuna). Registrar como lacuna ou complementar de outra fonte licenciada?
- [ ] Atos 28:29 vazio na fonte. Registrar como lacuna ou complementar de outra fonte licenciada?
- [ ] Diferenças estruturais em relação ao Lote 1 listadas no relatório do lote (6 refs só no Lote 1; 3 só no Lote 2): aceitas?

### Lote 3 — OpenBible.info
- [ ] 7 lugares sem coordenadas em quarentena: manter fora do mapa até haver fonte?
- [ ] Referências cruzadas serão exibidas como apoio ao estudo, nunca como texto bíblico. De acordo?

### Lote 4 — STEPBible-Data
- [ ] 16 registros em quarentena, incluindo 14 ocorrências massoréticas Ketiv/Qere: manter em quarentena?
- [ ] Diferenças de versificação em relação aos Lotes 1–2 (ex.: sobrescritos de Salmos `verse = 0`): como o Esdras deve sinalizar ao usuário?
- [ ] Conjuntos `CC BY-NC` (TTESV) e `CC BY-SA` (Bíblias em árabe) foram excluídos por licença. Confirmado que ficam fora da produção?

### Lote 5 — Festas Bíblicas, Chanukah e Religiões Comparadas
- [ ] Chanukah: 8 dias, rededicação do Templo, milagre do azeite da menorá, João 10:22, 1–2 Macabeus identificados como deuterocanônicos, Flávio Josefo e EB 1911. Correto e respeitoso?
- [ ] Religiões comparadas (Judaísmo, Islamismo, Catolicismo, Ortodoxia, Espiritismo/Kardecismo e Matriz Africana): visão factual, divergências marcadas explicitamente, sem vencedor doutrinário e sem caricatura. Aprovado o tom?
- [ ] 4 fontes barradas em quarentena (`CC BY-NC` / `All rights reserved`) e 6 lacunas documentadas (pós-Vaticano II na EB 1911, costumes rabínicos contemporâneos, fontes adicionais de Espiritismo e Matriz Africana): decisão registrada?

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

1. `revisao-almeida-1911-staging.pdf`
2. `revisao-biblia-livre-staging.pdf`
3. `revisao-openbible-staging.pdf`
4. `revisao-stepbible-staging.pdf`
5. `revisao-festas-chanukah-religioes-staging.pdf`
