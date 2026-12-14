export const LOTE_5_METADATA = {
  baseVersion: '1.0.0-festas-religioes-lote-5',
  reviewStatus: 'aguardando_revisao' as const,
  feastsBatchCode: 'lote-5a-festas-biblicas-chanukah',
  religionsBatchCode: 'lote-5b-religioes-comparadas',
  feastsSourceCode: 'lote5_festas_biblicas_curadoria_pd',
  religionsSourceCode: 'lote5_religioes_comparadas_pd_ccby',
} as const;

export type Lote5LicenseCode = 'PUBLIC_DOMAIN' | 'CC_BY_4_0' | 'CC0_1_0';

export interface VerifiedSourceFileSpec {
  readonly sourceId: string;
  readonly title: string;
  readonly edition: string;
  readonly url: string;
  readonly localRelativePath: string;
  readonly licenseCode: Lote5LicenseCode;
  readonly licenseDisplay: string;
  readonly attributionText: string;
  readonly isDeuterocanonicalSource?: boolean;
}

export interface RejectedSourceQuarantineSpec {
  readonly recordKey: string;
  readonly sourceTitle: string;
  readonly url: string;
  readonly detectedLicense: string;
  readonly reasonCode: string;
  readonly description: string;
}

export interface CanonicalReferencePointer {
  readonly bookCode: string;
  readonly chapter: number;
  readonly verseStart: number;
  readonly verseEnd: number;
  readonly displayRef: string;
}

export interface DeuterocanonicalReference {
  readonly bookName: string;
  readonly chapter: number;
  readonly verseRange: string;
  readonly isDeuterocanonical: true;
  readonly sourceId: string;
  readonly note: string;
}

export interface SourcedClaim {
  readonly claim: string;
  readonly sourceId: string;
  readonly sourceCitation: string;
  readonly licenseCode: Lote5LicenseCode;
  readonly isDeuterocanonical?: boolean;
  readonly isDivergence?: boolean;
}

export interface BiblicalFeastRecord {
  readonly feastSlug: string;
  readonly namePt: string;
  readonly nameHebrew: string;
  readonly transliteration: string;
  readonly calendarSeason: string;
  readonly durationDays: number;
  readonly meaningSummary: string;
  readonly observanceSummary: string;
  readonly canonicalReferences: readonly CanonicalReferencePointer[];
  readonly deuterocanonicalReferences: readonly DeuterocanonicalReference[];
  readonly historicalReferences: readonly string[];
  readonly sourcedClaims: readonly SourcedClaim[];
  readonly primarySourceId: string;
  readonly documentedGaps: readonly string[];
}

export interface ComparativeReligionRecord {
  readonly traditionSlug: string;
  readonly topicSlug: string;
  readonly traditionNamePt: string;
  readonly topicTitlePt: string;
  readonly factualSummary: string;
  readonly isDoctrinalDivergence: boolean;
  readonly divergenceNote: string | null;
  readonly canonicalReferences: readonly CanonicalReferencePointer[];
  readonly sourcedClaims: readonly SourcedClaim[];
  readonly primarySourceId: string;
  readonly documentedGaps: readonly string[];
}

export const VERIFIED_LOTE5_SOURCES: readonly VerifiedSourceFileSpec[] = [
  {
    sourceId: 'almeida_1911_pg62383',
    title: 'A Biblia Sagrada — João Ferreira d’Almeida (Lisboa, 1911)',
    edition: 'Edição 1911 — Project Gutenberg eBook #62383',
    url: 'https://www.gutenberg.org/cache/epub/62383/pg62383.txt',
    localRelativePath: 'tmp/gutenberg-62383/pg62383.txt',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (edição 1911)',
    attributionText: 'Domínio Público — Bíblia Almeida Antiga (1911), Project Gutenberg #62383.',
  },
  {
    sourceId: 'apocrypha_maccabees_pg124',
    title: 'Deuterocanonical Books of the Bible (1 e 2 Macabeus)',
    edition: 'Project Gutenberg eBook #124 (textos explicitamente identificados como deuterocanônicos)',
    url: 'https://www.gutenberg.org/cache/epub/124/pg124.txt',
    localRelativePath: 'tmp/lote5-sources/pg124_apocrypha.txt',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (Project Gutenberg #124)',
    attributionText: 'Domínio Público — Deuterocanonical Books of the Bible (1–2 Macabeus), Project Gutenberg #124.',
    isDeuterocanonicalSource: true,
  },
  {
    sourceId: 'josephus_antiquities_pg2848',
    title: 'Flavius Josephus — The Antiquities of the Jews',
    edition: 'Tradução de William Whiston — Project Gutenberg eBook #2848',
    url: 'https://www.gutenberg.org/cache/epub/2848/pg2848.txt',
    localRelativePath: 'tmp/lote5-sources/pg2848_josephus_antiquities.txt',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (trad. William Whiston, Project Gutenberg #2848)',
    attributionText: 'Domínio Público — Flavius Josephus, The Antiquities of the Jews (trad. William Whiston), Project Gutenberg #2848.',
  },
  {
    sourceId: 'eb1911_hanukkah',
    title: 'Encyclopædia Britannica (11ª ed., 1911), Vol. 12 — verbete "Hanukkah"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Hanukkah',
    localRelativePath: 'tmp/lote5-sources/eb1911_hanukkah.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), Vol. 12, "Hanukkah".',
  },
  {
    sourceId: 'eb1911_passover',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Passover"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Passover',
    localRelativePath: 'tmp/lote5-sources/eb1911_passover.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Passover".',
  },
  {
    sourceId: 'eb1911_pentecost',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Pentecost"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Pentecost',
    localRelativePath: 'tmp/lote5-sources/eb1911_pentecost.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Pentecost".',
  },
  {
    sourceId: 'eb1911_atonement',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Atonement and Day of Atonement"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Atonement_and_Day_of_Atonement',
    localRelativePath: 'tmp/lote5-sources/eb1911_atonement.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Atonement and Day of Atonement".',
  },
  {
    sourceId: 'eb1911_tabernacles',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Tabernacles, Feast of"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Tabernacles,_Feast_of',
    localRelativePath: 'tmp/lote5-sources/eb1911_tabernacles.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Tabernacles, Feast of".',
  },
  {
    sourceId: 'eb1911_hebrew_religion',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Hebrew Religion"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Hebrew_Religion',
    localRelativePath: 'tmp/lote5-sources/eb1911_hebrew_religion.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Hebrew Religion".',
  },
  {
    sourceId: 'eb1911_catholic',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Roman Catholic Church"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Roman_Catholic_Church',
    localRelativePath: 'tmp/lote5-sources/eb1911_catholic.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Roman Catholic Church".',
  },
  {
    sourceId: 'eb1911_orthodox',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Orthodox Eastern Church"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Orthodox_Eastern_Church',
    localRelativePath: 'tmp/lote5-sources/eb1911_orthodox.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Orthodox Eastern Church".',
  },
  {
    sourceId: 'eb1911_islam',
    title: 'Encyclopædia Britannica (11ª ed., 1911) — verbete "Mahommedan Religion"',
    edition: '11ª edição (1911), via Wikisource',
    url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Mahommedan_Religion',
    localRelativePath: 'tmp/lote5-sources/eb1911_islam.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (publicado em 1911)',
    attributionText: 'Domínio Público — Encyclopædia Britannica, 11th Edition (1911), "Mahommedan Religion".',
  },
  {
    sourceId: 'koran_rodwell_pg3434',
    title: 'The Koran (tradução histórica de J. M. Rodwell)',
    edition: 'Project Gutenberg eBook #3434',
    url: 'https://www.gutenberg.org/cache/epub/3434/pg3434.txt',
    localRelativePath: 'tmp/lote5-sources/gutenberg_koran_rodwell.txt',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (Project Gutenberg #3434)',
    attributionText: 'Domínio Público — The Koran (trad. J. M. Rodwell), Project Gutenberg #3434.',
  },
  {
    sourceId: 'kardec_1857_intro',
    title: 'Allan Kardec — Le Livre des Esprits (Introduction, Paris, 1857)',
    edition: 'Obra original de 1857 (autor falecido em 1869), via Wikisource FR',
    url: 'https://fr.wikisource.org/wiki/Le_Livre_des_Esprits/Introduction',
    localRelativePath: 'tmp/lote5-sources/kardec_1857_intro.json',
    licenseCode: 'PUBLIC_DOMAIN',
    licenseDisplay: 'Domínio Público (Allan Kardec, 1857)',
    attributionText: 'Domínio Público — Allan Kardec, Le Livre des Esprits (Introduction, 1857), via Wikisource.',
  },
  {
    sourceId: 'scielo_oro_1995_afro',
    title: 'Ari Pedro Oro — "A desterritorialização das religiões afro-brasileiras"',
    edition: 'Horizontes Antropológicos, Porto Alegre, ano 1, nº 3, p. 69-79, 1995 (DOI: 10.1590/S0104-71831995000300006)',
    url: 'https://doi.org/10.1590/S0104-71831995000300006',
    localRelativePath: 'tmp/lote5-sources/doi_oro_afro.html',
    licenseCode: 'CC_BY_4_0',
    licenseDisplay: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
    attributionText:
      'ORO, Ari Pedro. A desterritorialização das religiões afro-brasileiras. Horizontes Antropológicos, ano 1, n. 3, 1995 (SciELO Brasil, DOI: 10.1590/S0104-71831995000300006), licenciado sob CC BY 4.0.',
  },
] as const;

export const REJECTED_SOURCES_QUARANTINE: readonly RejectedSourceQuarantineSpec[] = [
  {
    recordKey: 'llcc.pressbooks.pub/worldreligions',
    sourceTitle: 'LLCC World Religions (capítulos 2, 3 e 4)',
    url: 'https://llcc.pressbooks.pub/worldreligions/',
    detectedLicense: 'CC BY-NC-SA 4.0',
    reasonCode: 'forbidden_license_cc_by_nc_sa',
    description:
      'Capítulos individuais de Judaísmo, Cristianismo e Islamismo declararam licença CC BY-NC-SA 4.0 no rodapé do texto. Proibido pelas regras do Palavra Viva; fonte descartada e colocada em quarentena.',
  },
  {
    recordKey: 'sefaria_william_davidson_shabbat_21b',
    sourceTitle: 'Sefaria — William Davidson Edition (Talmud Shabbat 21b)',
    url: 'https://www.sefaria.org/Shabbat.21b',
    detectedLicense: 'CC-BY-NC',
    reasonCode: 'forbidden_license_cc_by_nc',
    description:
      'Edição William Davidson na API do Sefaria possui licença CC-BY-NC (não comercial). Proibida pelas regras; substituída pelo verbete "Hanukkah" da Encyclopædia Britannica 1911 (Domínio Público), que documenta a tradição talmúdica do azeite.',
  },
  {
    recordKey: 'scielo_lewgoy_2008_giumbelli_2003',
    sourceTitle: 'SciELO — Lewgoy (2008, Religião & Sociedade) e Giumbelli (2003, Horizontes Antropológicos)',
    url: 'https://doi.org/10.1590/S0100-85872008000100005',
    detectedLicense: 'CC BY-NC 4.0 (marcação de artigo)',
    reasonCode: 'forbidden_license_cc_by_nc',
    description:
      'Auditoria automática detectou marcação de artigo "by-nc 4.0" nos metadados de acesso aberto da página. Não carregados; substituídos por Allan Kardec (1857, Domínio Público) e Ari Pedro Oro (1995, CC BY 4.0 puro).',
  },
  {
    recordKey: 'jewishencyclopedia.com',
    sourceTitle: 'JewishEncyclopedia.com (edição web digitalizada)',
    url: 'https://www.jewishencyclopedia.com/articles/7236-hanukkah',
    detectedLicense: 'Aviso "©2002-2021 All rights reserved" na página web',
    reasonCode: 'unclear_web_wrapper_license',
    description:
      'Embora o texto impresso de 1901–1906 esteja em domínio público, o site exibe aviso "All rights reserved" no rodapé da versão digitalizada. Colocado em quarentena por cautela de licenciamento.',
  },
] as const;

export const BIBLICAL_FEASTS_DATA: readonly BiblicalFeastRecord[] = [
  {
    feastSlug: 'pessach',
    namePt: 'Páscoa (Pessach)',
    nameHebrew: 'פֶּסַח',
    transliteration: 'Pesach',
    calendarSeason: '14º dia do 1º mês (Nisã / Abibe), ao entardecer; duração de 1 dia abrindo os 7 dias dos Pães Ázimos',
    durationDays: 1,
    meaningSummary:
      'Memorial da libertação de Israel da escravidão no Egito, quando o Senhor passou por cima das casas marcadas com o sangue do cordeiro pascal.',
    observanceSummary:
      'Prescrição bíblica de sacrifício e refeição do cordeiro pascal no 14º dia do primeiro mês ao cair da tarde, com pães sem fermento e ervas amargas; na tradição judaica posterior, celebrada com refeição ritual (Sêder) e narrativa do Êxodo.',
    canonicalReferences: [
      { bookCode: 'EXO', chapter: 12, verseStart: 1, verseEnd: 14, displayRef: 'Êxodo 12:1-14' },
      { bookCode: 'LEV', chapter: 23, verseStart: 5, verseEnd: 5, displayRef: 'Levítico 23:5' },
      { bookCode: 'NUM', chapter: 28, verseStart: 16, verseEnd: 16, displayRef: 'Números 28:16' },
      { bookCode: 'DEU', chapter: 16, verseStart: 1, verseEnd: 2, displayRef: 'Deuteronômio 16:1-2' },
      { bookCode: '1CO', chapter: 5, verseStart: 7, verseEnd: 7, displayRef: '1 Coríntios 5:7' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §5 (Domínio Público, Gutenberg #2848).',
      'Encyclopædia Britannica (11ª ed., 1911), verbete "Passover" (Domínio Público).',
    ],
    sourcedClaims: [
      {
        claim: 'A Páscoa do Senhor ocorre no décimo quarto dia do primeiro mês, entre as duas tardes.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:5; Êxodo 12:6 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Flávio Josefo registra a observância da Páscoa no 14º dia do mês de Nisã em memória da saída do Egito.',
        sourceId: 'josephus_antiquities_pg2848',
        sourceCitation: 'Flávio Josefo, Antiguidades Judaicas III.10.5 (Gutenberg #2848)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'O verbete histórico descreve a ligação da Páscoa com os pães ázimos, as ervas amargas e a narrativa memorial do Êxodo.',
        sourceId: 'eb1911_passover',
        sourceCitation: 'Encyclopædia Britannica 1911, "Passover"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [],
  },
  {
    feastSlug: 'paes-azimos',
    namePt: 'Festa dos Pães Ázimos (Chag HaMatzot)',
    nameHebrew: 'חַג הַמַּצּוֹת',
    transliteration: 'Chag HaMatzot',
    calendarSeason: '15º ao 21º dia do 1º mês (Nisã); duração de 7 dias',
    durationDays: 7,
    meaningSummary:
      'Comemoração da saída apressada de Israel do Egito, sem tempo para levedar a massa, simbolizando consagração e remoção do fermento.',
    observanceSummary:
      'Sete dias comendo pães sem fermento (matzot), removendo todo fermento das casas, com santa convocação e cessação de trabalho servil no 1º e no 7º dia.',
    canonicalReferences: [
      { bookCode: 'EXO', chapter: 12, verseStart: 15, verseEnd: 20, displayRef: 'Êxodo 12:15-20' },
      { bookCode: 'LEV', chapter: 23, verseStart: 6, verseEnd: 8, displayRef: 'Levítico 23:6-8' },
      { bookCode: 'NUM', chapter: 28, verseStart: 17, verseEnd: 25, displayRef: 'Números 28:17-25' },
      { bookCode: 'DEU', chapter: 16, verseStart: 3, verseEnd: 8, displayRef: 'Deuteronômio 16:3-8' },
      { bookCode: '1CO', chapter: 5, verseStart: 8, verseEnd: 8, displayRef: '1 Coríntios 5:8' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §5 (Domínio Público, Gutenberg #2848).',
      'Encyclopædia Britannica (11ª ed., 1911), verbete "Passover" (Domínio Público).',
    ],
    sourcedClaims: [
      {
        claim: 'Inicia-se no décimo quinto dia do primeiro mês e dura sete dias, durante os quais se comem pães asmos, com santa convocação no primeiro e no sétimo dia.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:6-8; Êxodo 12:15-16 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Josefo registra que a festa dos Pães Ázimos sucede imediatamente à Páscoa no dia 15 de Nisã e dura sete dias.',
        sourceId: 'josephus_antiquities_pg2848',
        sourceCitation: 'Flávio Josefo, Antiguidades Judaicas III.10.5 (Gutenberg #2848)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [],
  },
  {
    feastSlug: 'primicias',
    namePt: 'Festa das Primícias (Bikkurim / Oferta do Omer)',
    nameHebrew: 'רֵאשִׁית / בִּכּוּרִים',
    transliteration: 'Reshit / Bikkurim (Omer)',
    calendarSeason: 'No dia seguinte ao sábado durante os Pães Ázimos (início da colheita da cevada); duração de 1 dia',
    durationDays: 1,
    meaningSummary:
      'Consagração a Deus do primeiro molho da colheita antes do consumo da safra nova, reconhecendo a provisão divina sobre a terra.',
    observanceSummary:
      'Apresentação e oferta movida de um molho das primícias da colheita ao sacerdote, acompanhada de holocausto e oferta de manjares, inaugurando a contagem de sete semanas até Pentecostes.',
    canonicalReferences: [
      { bookCode: 'LEV', chapter: 23, verseStart: 9, verseEnd: 14, displayRef: 'Levítico 23:9-14' },
      { bookCode: '1CO', chapter: 15, verseStart: 20, verseEnd: 20, displayRef: '1 Coríntios 15:20' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §5 (oferta do primeiro molho de cevada no segundo dia dos Pães Ázimos).',
    ],
    sourcedClaims: [
      {
        claim: 'O povo devia levar ao sacerdote um molho das primícias da sega, movido perante o Senhor no dia seguinte ao sábado.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:10-14 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Josefo descreve a oferta dos primeiros frutos da cevada antes de iniciar a colheita geral.',
        sourceId: 'josephus_antiquities_pg2848',
        sourceCitation: 'Flávio Josefo, Antiguidades Judaicas III.10.5 (Gutenberg #2848)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [
      'A interpretação exata da expressão "no dia seguinte ao sábado" (Levítico 23:11) teve divergência histórica entre fariseus e saduceus (registrada para revisão teológica).',
    ],
  },
  {
    feastSlug: 'shavuot',
    namePt: 'Pentecostes / Festa das Semanas (Shavuot)',
    nameHebrew: 'שָׁבוּעוֹת',
    transliteration: 'Shavuot',
    calendarSeason: '50º dia após a oferta das Primícias (sete semanas completas — início do 3º mês, Sivan); duração de 1 dia na prescrição bíblica',
    durationDays: 1,
    meaningSummary:
      'Celebração da conclusão da colheita de cereais (trigo) e ação de graças pelas primícias; na tradição judaica, associada também à entrega da Lei no Sinai, e no Novo Testamento marcada pelo derramamento do Espírito Santo.',
    observanceSummary:
      'Santa convocação sem trabalho servil, oferta de dois pães levedados das primícias do trigo, sacrifícios prescritos e peregrinação festiva a Jerusalém.',
    canonicalReferences: [
      { bookCode: 'LEV', chapter: 23, verseStart: 15, verseEnd: 21, displayRef: 'Levítico 23:15-21' },
      { bookCode: 'NUM', chapter: 28, verseStart: 26, verseEnd: 31, displayRef: 'Números 28:26-31' },
      { bookCode: 'DEU', chapter: 16, verseStart: 9, verseEnd: 12, displayRef: 'Deuteronômio 16:9-12' },
      { bookCode: 'ACT', chapter: 2, verseStart: 1, verseEnd: 4, displayRef: 'Atos 2:1-4' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §6 (festa chamada Pentecostes pelos gregos, 50 dias após o molho).',
      'Encyclopædia Britannica (11ª ed., 1911), verbete "Pentecost" (Domínio Público).',
    ],
    sourcedClaims: [
      {
        claim: 'Contam-se sete semanas completas até o quinquagésimo dia, com oferta de nova oferta de manjares e dois pães das primícias, em santa convocação.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:15-21 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Josefo explica que a festa ocorre no quinquagésimo dia (Pentecostes) e reúne ofertas de pães de trigo.',
        sourceId: 'josephus_antiquities_pg2848',
        sourceCitation: 'Flávio Josefo, Antiguidades Judaicas III.10.6 (Gutenberg #2848)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'A Encyclopædia Britannica 1911 registra a dupla dimensão histórica de Shavuot como festa da colheita e, na tradição judaica posterior, comemoração da entrega da Torá, além de sua celebração cristã ligada a Atos 2.',
        sourceId: 'eb1911_pentecost',
        sourceCitation: 'Encyclopædia Britannica 1911, "Pentecost"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [],
  },
  {
    feastSlug: 'rosh-hashanah',
    namePt: 'Festa das Trombetas (Yom Teruah / Rosh Hashanah)',
    nameHebrew: 'יוֹם תְּרוּעָה / רֹאשׁ הַשָּׁנָה',
    transliteration: 'Yom Teruah / Rosh Hashanah',
    calendarSeason: '1º dia do 7º mês (Tishrei); duração de 1 dia na prescrição bíblica',
    durationDays: 1,
    meaningSummary:
      'Dia de descanso solene e memorial acompanhado pelo toque das trombetas (shofar) no início do sétimo mês; na tradição judaica, celebrado como Ano Novo civil (Rosh Hashanah) e abertura dos dias de reflexão até Yom Kippur.',
    observanceSummary:
      'Santa convocação com descanso de trabalho servil, toque de trombetas/shofar e oferta queimada ao Senhor, conforme Levítico 23 e Números 29.',
    canonicalReferences: [
      { bookCode: 'LEV', chapter: 23, verseStart: 23, verseEnd: 25, displayRef: 'Levítico 23:23-25' },
      { bookCode: 'NUM', chapter: 29, verseStart: 1, verseEnd: 6, displayRef: 'Números 29:1-6' },
      { bookCode: 'NEH', chapter: 8, verseStart: 1, verseEnd: 12, displayRef: 'Neemias 8:1-12' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §2 (celebração do primeiro dia do sétimo mês).',
      'Encyclopædia Britannica (11ª ed., 1911), verbete "Hebrew Religion" (calendário festivo do 7º mês).',
    ],
    sourcedClaims: [
      {
        claim: 'O primeiro dia do sétimo mês é prescrito como descanso solene, memorial com sonido de trombetas e santa convocação.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:24-25; Números 29:1 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Flávio Josefo registra a celebração litúrgica prescrita para o início do sétimo mês no calendário festivo de Israel.',
        sourceId: 'josephus_antiquities_pg2848',
        sourceCitation: 'Flávio Josefo, Antiguidades Judaicas III.10.2 (Gutenberg #2848)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [
      'Costumes rabínicos contemporâneos específicos (ex.: duração de 2 dias na diáspora e alimentos simbólicos como maçã com mel) não foram detalhados por não constarem integralmente nas fontes de domínio público carregadas neste lote.',
    ],
  },
  {
    feastSlug: 'yom-kippur',
    namePt: 'Dia da Expiação (Yom Kippur)',
    nameHebrew: 'יוֹם כִּפּוּר',
    transliteration: 'Yom Kippur',
    calendarSeason: '10º dia do 7º mês (Tishrei), de tarde a tarde; duração de 1 dia',
    durationDays: 1,
    meaningSummary:
      'Dia mais solene do calendário bíblico, dedicado ao arrependimento, jejum/aflição da alma e expiação anual pelos pecados do povo e do santuário.',
    observanceSummary:
      'Descanso absoluto de todo trabalho, aflição da alma (jejum) do entardecer do 9º ao entardecer do 10º dia; no período do Tabernáculo/Templo, entrada anual do sumo sacerdote no Santo dos Santos conforme Levítico 16.',
    canonicalReferences: [
      { bookCode: 'LEV', chapter: 16, verseStart: 1, verseEnd: 34, displayRef: 'Levítico 16:1-34' },
      { bookCode: 'LEV', chapter: 23, verseStart: 26, verseEnd: 32, displayRef: 'Levítico 23:26-32' },
      { bookCode: 'NUM', chapter: 29, verseStart: 7, verseEnd: 11, displayRef: 'Números 29:7-11' },
      { bookCode: 'HEB', chapter: 9, verseStart: 7, verseEnd: 7, displayRef: 'Hebreus 9:7' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §3 (jejum do décimo dia do sétimo mês).',
      'Encyclopædia Britannica (11ª ed., 1911), verbete "Atonement and Day of Atonement" (Domínio Público).',
    ],
    sourcedClaims: [
      {
        claim: 'No décimo dia do sétimo mês é o Dia da Expiação: santa convocação, aflição da alma e sábado de descanso solene de tarde a tarde.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:27-32; Levítico 16:29-31 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'A Encyclopædia Britannica 1911 documenta o rito sacerdotal de Levítico 16 e a observância histórica judaica do jejum e oração penitencial em Yom Kippur.',
        sourceId: 'eb1911_atonement',
        sourceCitation: 'Encyclopædia Britannica 1911, "Atonement and Day of Atonement"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [],
  },
  {
    feastSlug: 'sucot',
    namePt: 'Festa dos Tabernáculos (Sucot)',
    nameHebrew: 'סֻכּוֹת',
    transliteration: 'Sukkot',
    calendarSeason: '15º ao 21º dia do 7º mês (Tishrei), seguida de assembleia solene no 8º dia; duração de 7 dias (+ 8º dia solene)',
    durationDays: 8,
    meaningSummary:
      'Festa de alegria pela colheita final do ano agrícola e memorial da peregrinação de Israel no deserto habitando em tendas/cabanas sob o cuidado de Deus.',
    observanceSummary:
      'Habitação em cabanas/tendas (sucot) durante sete dias com ramos de árvores frondosas e palmeiras, alegria perante o Senhor, santa convocação no 1º dia e assembleia solene no 8º dia.',
    canonicalReferences: [
      { bookCode: 'LEV', chapter: 23, verseStart: 33, verseEnd: 43, displayRef: 'Levítico 23:33-43' },
      { bookCode: 'NUM', chapter: 29, verseStart: 12, verseEnd: 38, displayRef: 'Números 29:12-38' },
      { bookCode: 'DEU', chapter: 16, verseStart: 13, verseEnd: 15, displayRef: 'Deuteronômio 16:13-15' },
      { bookCode: 'NEH', chapter: 8, verseStart: 14, verseEnd: 18, displayRef: 'Neemias 8:14-18' },
      { bookCode: 'JOA', chapter: 7, verseStart: 2, verseEnd: 2, displayRef: 'João 7:2' },
      { bookCode: 'JOA', chapter: 7, verseStart: 37, verseEnd: 37, displayRef: 'João 7:37' },
    ],
    deuterocanonicalReferences: [],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro III, cap. 10, §4 (festa de oito dias habitando em tabernáculos).',
      'Encyclopædia Britannica (11ª ed., 1911), verbete "Tabernacles, Feast of" (Domínio Público).',
    ],
    sourcedClaims: [
      {
        claim: 'Começa no décimo quinto dia do sétimo mês por sete dias, com habitação em cabanas em memória da saída do Egito e santa convocação no primeiro e no oitavo dia.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'Levítico 23:34-43 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Josefo e a Encyclopædia Britannica 1911 documentam a celebração de oito dias, o uso de ramos e a alegria pela conclusão das colheitas.',
        sourceId: 'eb1911_tabernacles',
        sourceCitation: 'Encyclopædia Britannica 1911, "Tabernacles, Feast of"; Josefo, Antiguidades III.10.4',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'almeida_1911_pg62383',
    documentedGaps: [],
  },
  {
    feastSlug: 'chanukah',
    namePt: 'Chanukah / Festa da Dedicação (Festa das Luzes)',
    nameHebrew: 'חֲנֻכָּה',
    transliteration: 'Chanukah / Hanukkah',
    calendarSeason: 'A partir de 25 de Kislev (9º mês, novembro/dezembro — inverno); duração de 8 dias',
    durationDays: 8,
    meaningSummary:
      'Comemoração da purificação e rededicação do Templo e do altar de Jerusalém por Judas Macabeu (165 a.C.) após a profanação sob Antíoco IV Epifânio e a revolta dos Macabeus; na tradição talmúdica, associada ao milagre do único frasco de azeite puro da menorá que ardeu por oito dias.',
    observanceSummary:
      'Celebrada durante oito dias consecutivos com louvor, ações de graças e acendimento progressivo das luzes em sinagogas e lares (uma luz na primeira noite até oito na oitava segundo a escola de Hillel, ou ordem inversa segundo Shammai). No Novo Testamento, João 10:22 registra a presença de Jesus em Jerusalém durante a Festa da Dedicação no inverno.',
    canonicalReferences: [
      { bookCode: 'JOA', chapter: 10, verseStart: 22, verseEnd: 23, displayRef: 'João 10:22-23' },
    ],
    deuterocanonicalReferences: [
      {
        bookName: '1 Macabeus',
        chapter: 4,
        verseRange: '36-59',
        isDeuterocanonical: true,
        sourceId: 'apocrypha_maccabees_pg124',
        note: 'Livro deuterocanônico: relata a purificação do santuário por Judas Macabeu, a dedicação do novo altar em 25 de Kislev e a celebração anual de oito dias.',
      },
      {
        bookName: '2 Macabeus',
        chapter: 10,
        verseRange: '1-8',
        isDeuterocanonical: true,
        sourceId: 'apocrypha_maccabees_pg124',
        note: 'Livro deuterocanônico: narra a purificação do Templo e a celebração alegre de oito dias à semelhança da Festa dos Tabernáculos.',
      },
    ],
    historicalReferences: [
      'Flávio Josefo, Antiguidades Judaicas, Livro XII, cap. 7, §6–7 (Domínio Público, Gutenberg #2848): relata a restauração do culto do Templo por oito dias e registra o nome "Festa das Luzes".',
      'Encyclopædia Britannica (11ª ed., 1911), Vol. 12, verbete "Hanukkah" (Domínio Público): sintetiza a data de 25 de Kislev (165 a.C.), a tradição talmúdica do milagre do frasco de azeite da menorá por 8 dias e o acendimento das luzes (Hillel e Shammai).',
    ],
    sourcedClaims: [
      {
        claim: 'No Novo Testamento, João 10:22 menciona explicitamente a Festa da Dedicação celebrada em Jerusalém durante o inverno.',
        sourceId: 'almeida_1911_pg62383',
        sourceCitation: 'João 10:22-23 (Almeida 1911, Gutenberg #62383)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: '1 Macabeus 4:52-59 (deuterocanônico) relata a dedicação do novo altar no dia 25 do nono mês (Kislev) e a instituição da celebração de oito dias.',
        sourceId: 'apocrypha_maccabees_pg124',
        sourceCitation: '1 Macabeus 4:36-59 — Deuterocanônico (Project Gutenberg #124)',
        licenseCode: 'PUBLIC_DOMAIN',
        isDeuterocanonical: true,
      },
      {
        claim: '2 Macabeus 10:1-8 (deuterocanônico) registra a purificação do Templo por Judas Macabeu e os oito dias de celebração em memória da restauração do culto.',
        sourceId: 'apocrypha_maccabees_pg124',
        sourceCitation: '2 Macabeus 10:1-8 — Deuterocanônico (Project Gutenberg #124)',
        licenseCode: 'PUBLIC_DOMAIN',
        isDeuterocanonical: true,
      },
      {
        claim: 'Flávio Josefo confirma a instituição da festa de oito dias pela restauração do culto do Templo após a vitória macabeia e informa que ela é chamada "Festa das Luzes".',
        sourceId: 'josephus_antiquities_pg2848',
        sourceCitation: 'Flávio Josefo, Antiguidades Judaicas XII.7.6-7 (Gutenberg #2848)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'Fontes talmúdicas (documentadas na Encyclopædia Britannica 1911) relatam o milagre do único frasco de azeite sagrado da lâmpada perpétua (menorá) que durou oito dias, originando o acendimento das luzes nas oito noites.',
        sourceId: 'eb1911_hanukkah',
        sourceCitation: 'Encyclopædia Britannica 1911, Vol. 12, "Hanukkah"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_hanukkah',
    documentedGaps: [
      'A edição digital William Davidson do Talmud Shabbat 21b (Sefaria) foi barrada por licença CC-BY-NC; a tradição talmúdica do azeite foi fundamentada no verbete "Hanukkah" da Encyclopædia Britannica 1911 (Domínio Público).',
    ],
  },
] as const;

export const COMPARATIVE_RELIGIONS_DATA: readonly ComparativeReligionRecord[] = [
  // 1. JUDAÍSMO
  {
    traditionSlug: 'judaismo',
    topicSlug: 'visao-geral-historica',
    traditionNamePt: 'Judaísmo',
    topicTitlePt: 'Origem histórica e monoteísmo ético',
    factualSummary:
      'Tradição religiosa monoteísta originada na história do povo de Israel, centrada na aliança com um único Deus criador, na revelação da Torá e na ética dos profetas.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [
      { bookCode: 'DEU', chapter: 6, verseStart: 4, verseEnd: 5, displayRef: 'Deuteronômio 6:4-5' },
    ],
    sourcedClaims: [
      {
        claim: 'O judaísmo desenvolveu-se historicamente a partir da religião de Israel, afirmando o monoteísmo ético e a aliança expressa na Torá e nos profetas.',
        sourceId: 'eb1911_hebrew_religion',
        sourceCitation: 'Encyclopædia Britannica 1911, "Hebrew Religion"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_hebrew_religion',
    documentedGaps: [],
  },
  {
    traditionSlug: 'judaismo',
    topicSlug: 'escrituras-e-praticas',
    traditionNamePt: 'Judaísmo',
    topicTitlePt: 'Escrituras, sinagoga e ciclo litúrgico',
    factualSummary:
      'Tem como escritura sagrada a Bíblia Hebraica (Tanakh: Torá, Profetas e Escritos) e a tradição interpretativa rabínica (Talmud), estruturando a vida comunitária em torno do sábado (Shabat), da sinagoga e das festas anuais.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [
      { bookCode: 'LEV', chapter: 23, verseStart: 1, verseEnd: 4, displayRef: 'Levítico 23:1-4' },
    ],
    sourcedClaims: [
      {
        claim: 'O culto sinagogal, o estudo da Lei e a observância do sábado e das festas bíblicas constituem pilares da prática religiosa judaica.',
        sourceId: 'eb1911_hebrew_religion',
        sourceCitation: 'Encyclopædia Britannica 1911, "Hebrew Religion"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_hebrew_religion',
    documentedGaps: [],
  },
  {
    traditionSlug: 'judaismo',
    topicSlug: 'divergencias-doutrinarias',
    traditionNamePt: 'Judaísmo',
    topicTitlePt: 'Divergências doutrinárias em relação ao cristianismo',
    factualSummary:
      'Embora compartilhem as Escrituras Hebraicas e o monoteísmo ético, judaísmo e cristianismo divergem de forma central quanto à identidade messiânica e divina de Jesus de Nazaré, à doutrina da Trindade e ao papel normativo do Novo Testamento e do Talmud.',
    isDoctrinalDivergence: true,
    divergenceNote:
      'Divergência doutrinária apresentada de modo respeitoso e descritivo, sem declarar vencedor: o judaísmo não reconhece Jesus como o Messias prometido nem a doutrina trinitária, mantendo a unidade indivisa de Deus e a observância da Torá.',
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A concepção judaica de unidade absoluta de Deus e a expectativa messiânica diferem da cristologia e da doutrina da Trindade desenvolvidas no cristianismo.',
        sourceId: 'eb1911_hebrew_religion',
        sourceCitation: 'Encyclopædia Britannica 1911, "Hebrew Religion"',
        licenseCode: 'PUBLIC_DOMAIN',
        isDivergence: true,
      },
    ],
    primarySourceId: 'eb1911_hebrew_religion',
    documentedGaps: [],
  },

  // 2. ISLAMISMO
  {
    traditionSlug: 'islamismo',
    topicSlug: 'visao-geral-historica',
    traditionNamePt: 'Islamismo',
    topicTitlePt: 'Origem histórica e monoteísmo estrito',
    factualSummary:
      'Religião monoteísta surgida na Península Arábica no século VII a partir da pregação de Maomé (Muhammad), fundamentada na submissão à vontade de Deus único (Alá) e na continuidade profética associada a Abraão, Moisés e outros profetas.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'O islamismo afirma a unidade absoluta de Deus (Alá) e reconhece Maomé como o mensageiro final da revelação divina.',
        sourceId: 'eb1911_islam',
        sourceCitation: 'Encyclopædia Britannica 1911, "Mahommedan Religion"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
      {
        claim: 'O texto do Alcorão proclama repetidamente a unicidade de Deus e faz referência a figuras bíblicas como Abraão, Moisés e Jesus.',
        sourceId: 'koran_rodwell_pg3434',
        sourceCitation: 'The Koran (trad. J. M. Rodwell, Project Gutenberg #3434)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_islam',
    documentedGaps: [],
  },
  {
    traditionSlug: 'islamismo',
    topicSlug: 'escrituras-e-praticas',
    traditionNamePt: 'Islamismo',
    topicTitlePt: 'Alcorão, pilares de prática e correntes históricas',
    factualSummary:
      'Tem o Alcorão como escritura sagrada central e organiza a prática religiosa em cinco obrigações fundamentais (profissão de fé, oração diária, esmola, jejum no Ramadã e peregrinação a Meca), com duas grandes correntes históricas principais: sunita e xiita.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A prática islâmica clássica estrutura-se na profissão de fé, orações rituais, caridade obrigatória, jejum do mês de Ramadã e peregrinação (Hajj), com divisão histórica principal entre sunitas e xiitas.',
        sourceId: 'eb1911_islam',
        sourceCitation: 'Encyclopædia Britannica 1911, "Mahommedan Religion"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_islam',
    documentedGaps: [],
  },
  {
    traditionSlug: 'islamismo',
    topicSlug: 'divergencias-doutrinarias',
    traditionNamePt: 'Islamismo',
    topicTitlePt: 'Divergências doutrinárias em relação ao cristianismo',
    factualSummary:
      'O islamismo honra Jesus (Isa) como grande profeta nascido da Virgem Maria, mas diverge da fé cristã ao rejeitar sua divindade, sua filiação divina, a doutrina da Trindade e o relato da crucificação redentora.',
    isDoctrinalDivergence: true,
    divergenceNote:
      'Divergência doutrinária apresentada de modo respeitoso e descritivo, sem declarar vencedor: o Alcorão e a teologia islâmica enfatizam a unicidade estrita de Deus e rejeitam a encarnação e a Trindade cristãs.',
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'No Alcorão e na doutrina islâmica, Jesus é venerado como mensageiro e profeta, rejeitando-se a atribuição de divindade ou filiação divina em sentido trinitário.',
        sourceId: 'eb1911_islam',
        sourceCitation: 'Encyclopædia Britannica 1911, "Mahommedan Religion"; The Koran (Rodwell, Gutenberg #3434)',
        licenseCode: 'PUBLIC_DOMAIN',
        isDivergence: true,
      },
    ],
    primarySourceId: 'eb1911_islam',
    documentedGaps: [],
  },

  // 3. CATOLICISMO
  {
    traditionSlug: 'catolicismo',
    topicSlug: 'visao-geral-historica',
    traditionNamePt: 'Catolicismo',
    topicTitlePt: 'Visão geral histórica e estrutura eclesial',
    factualSummary:
      'Maior ramo histórico do cristianismo ocidental, organizado em comunhão episcopal sob a primazia do bispo de Roma (o Papa), com continuidade institucional ligada à Igreja antiga e aos concílios reconhecidos pela Igreja Católica Romana.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A Igreja Católica Romana define-se pela comunhão visível dos bispos com o bispo de Roma, considerado sucessor de São Pedro, e pela preservação da hierarquia episcopal.',
        sourceId: 'eb1911_catholic',
        sourceCitation: 'Encyclopædia Britannica 1911, "Roman Catholic Church"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_catholic',
    documentedGaps: [
      'A Encyclopædia Britannica 1911 precede o Concílio Vaticano II (1962–1965); desdobramentos litúrgicos pós-1962 não foram acrescentados sem fonte aberta verificada e ficam registrados como lacuna para revisão.',
    ],
  },
  {
    traditionSlug: 'catolicismo',
    topicSlug: 'escrituras-e-praticas',
    traditionNamePt: 'Catolicismo',
    topicTitlePt: 'Escritura, Tradição e vida sacramental',
    factualSummary:
      'Reconhece a Sagrada Escritura (incluindo os livros deuterocanônicos no cânon do Antigo Testamento) juntamente com a Tradição Apostólica interpretada pelo Magistério, estruturando a vida litúrgica em torno da Missa/Eucaristia e de sete sacramentos.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A doutrina católica associa Escritura e Tradição sob a autoridade do Magistério e celebra sete sacramentos, com centralidade na Eucaristia.',
        sourceId: 'eb1911_catholic',
        sourceCitation: 'Encyclopædia Britannica 1911, "Roman Catholic Church"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_catholic',
    documentedGaps: [],
  },
  {
    traditionSlug: 'catolicismo',
    topicSlug: 'divergencias-doutrinarias',
    traditionNamePt: 'Catolicismo',
    topicTitlePt: 'Divergências doutrinárias entre tradições cristãs',
    factualSummary:
      'Há divergências históricas entre o catolicismo romano, a ortodoxia oriental e o protestantismo quanto à primazia jurisdicional papal, à relação entre Escritura e Tradição (vs. Sola Scriptura), à extensão do cânon do Antigo Testamento (deuterocanônicos), à justificação e à veneração de santos e Maria.',
    isDoctrinalDivergence: true,
    divergenceNote:
      'Divergência intraconfessional cristã apresentada com respeito e equilíbrio, sem declarar vencedor entre tradições católica, ortodoxa e protestante.',
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'As controvérsias históricas com o Oriente e com a Reforma do século XVI concentraram-se na autoridade papal, no papel da Tradição, nos sacramentos e no cânon bíblico.',
        sourceId: 'eb1911_catholic',
        sourceCitation: 'Encyclopædia Britannica 1911, "Roman Catholic Church"',
        licenseCode: 'PUBLIC_DOMAIN',
        isDivergence: true,
      },
    ],
    primarySourceId: 'eb1911_catholic',
    documentedGaps: [],
  },

  // 4. ORTODOXIA
  {
    traditionSlug: 'ortodoxia',
    topicSlug: 'visao-geral-historica',
    traditionNamePt: 'Ortodoxia (Igreja Ortodoxa Oriental)',
    topicTitlePt: 'Visão geral histórica e organização autocéfala',
    factualSummary:
      'Comunhão de Igrejas cristãs orientais autocéfalas (como os patriarcados de Constantinopla, Alexandria, Antioquia, Jerusalém e igrejas nacionais como a Russa e a Grega) unidas pela mesma fé dos sete primeiros concílios ecumênicos.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A Igreja Ortodoxa Oriental constitui uma comunhão de igrejas autocéfalas em governo sinodal, reconhecendo a autoridade doutrinária dos sete primeiros concílios ecumênicos.',
        sourceId: 'eb1911_orthodox',
        sourceCitation: 'Encyclopædia Britannica 1911, "Orthodox Eastern Church"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_orthodox',
    documentedGaps: [],
  },
  {
    traditionSlug: 'ortodoxia',
    topicSlug: 'escrituras-e-praticas',
    traditionNamePt: 'Ortodoxia (Igreja Ortodoxa Oriental)',
    topicTitlePt: 'Liturgia, tradição patrística e ícones',
    factualSummary:
      'Valoriza profundamente a Divina Liturgia (como as de São João Crisóstomo e São Basílio), os escritos dos Padres da Igreja, os sete mistérios (sacramentos) e a veneração litúrgica de ícones (distinta da adoração devida somente a Deus).',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A tradição ortodoxa destaca a continuidade litúrgica, a teologia patrística dos concílios ecumênicos e o uso devocional dos ícones.',
        sourceId: 'eb1911_orthodox',
        sourceCitation: 'Encyclopædia Britannica 1911, "Orthodox Eastern Church"',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'eb1911_orthodox',
    documentedGaps: [],
  },
  {
    traditionSlug: 'ortodoxia',
    topicSlug: 'divergencias-doutrinarias',
    traditionNamePt: 'Ortodoxia (Igreja Ortodoxa Oriental)',
    topicTitlePt: 'Divergências históricas (Cisma de 1054 e Filioque)',
    factualSummary:
      'As principais divergências históricas entre a Ortodoxia e o Cristianismo Ocidental envolvem a inserção da cláusula "Filioque" no Credo Niceno-Constantinopolitano, a rejeição da jurisdição universal papal em favor da conciliaridade episcopal e diferenças litúrgicas e teológicas.',
    isDoctrinalDivergence: true,
    divergenceNote:
      'Divergência histórica apresentada com respeito às tradições oriental e ocidental, sem declarar vencedor doutrinário.',
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A separação formal entre Oriente e Ocidente (1054) consolidou divergências acerca da cláusula Filioque e da autoridade jurisdicional do papado romano.',
        sourceId: 'eb1911_orthodox',
        sourceCitation: 'Encyclopædia Britannica 1911, "Orthodox Eastern Church"',
        licenseCode: 'PUBLIC_DOMAIN',
        isDivergence: true,
      },
    ],
    primarySourceId: 'eb1911_orthodox',
    documentedGaps: [],
  },

  // 5. ESPIRITISMO / KARDECISMO
  {
    traditionSlug: 'espiritismo-kardecismo',
    topicSlug: 'visao-geral-historica',
    traditionNamePt: 'Espiritismo (Kardecismo)',
    topicTitlePt: 'Origem histórica na codificação de Allan Kardec (1857)',
    factualSummary:
      'Doutrina filosófica e religiosa codificada na França em 1857 pelo educador Hippolyte Léon Denizard Rivail sob o pseudônimo Allan Kardec, a partir da publicação de "O Livro dos Espíritos" (Le Livre des Esprits).',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'Allan Kardec apresentou o espiritismo em "Le Livre des Esprits" (1857) como doutrina fundada na observação dos fenômenos atribuídos à relação entre o mundo material e o mundo dos espíritos.',
        sourceId: 'kardec_1857_intro',
        sourceCitation: 'Allan Kardec, Le Livre des Esprits — Introduction (Paris, 1857, Domínio Público)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'kardec_1857_intro',
    documentedGaps: [
      'Artigos contemporâneos da SciELO sobre a história do espiritismo brasileiro (Lewgoy 2008; Giumbelli 2003) apresentaram marcação "by-nc 4.0" e foram barrados/quarentenados; apenas a obra primária de 1857 em Domínio Público foi usada neste lote.',
    ],
  },
  {
    traditionSlug: 'espiritismo-kardecismo',
    topicSlug: 'conceitos-e-praticas',
    traditionNamePt: 'Espiritismo (Kardecismo)',
    topicTitlePt: 'Princípios da obra fundadora e mediunidade',
    factualSummary:
      'Na introdução da obra fundadora de 1857, o espiritismo descreve a existência de Deus, a imortalidade dos espíritos, sua progressão moral por existências sucessivas (reencarnação) e a comunicação com o mundo espiritual por intermédio de médiuns.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A Introdução de "Le Livre des Esprits" (1857) define o papel dos médiuns como intermediários nas comunicações atribuídas aos espíritos e expõe os princípios gerais de Deus, imortalidade e evolução espiritual.',
        sourceId: 'kardec_1857_intro',
        sourceCitation: 'Allan Kardec, Le Livre des Esprits — Introduction (1857, Domínio Público)',
        licenseCode: 'PUBLIC_DOMAIN',
      },
    ],
    primarySourceId: 'kardec_1857_intro',
    documentedGaps: [],
  },
  {
    traditionSlug: 'espiritismo-kardecismo',
    topicSlug: 'divergencias-doutrinarias',
    traditionNamePt: 'Espiritismo (Kardecismo)',
    topicTitlePt: 'Divergências doutrinárias em relação ao cristianismo histórico',
    factualSummary:
      'Embora o espiritismo kardecista valorize ensinamentos morais atribuídos a Jesus, diverge das confissões cristãs históricas quanto à doutrina da reencarnação (em contraste com a ressurreição única e juízo), à prática da comunicação mediúnica com espíritos e à compreensão sobre a divindade e expiação de Cristo.',
    isDoctrinalDivergence: true,
    divergenceNote:
      'Divergência doutrinária apresentada com respeito e sem caricatura, sem declarar vencedor: reencarnação e mediunidade distinguem o espiritismo kardecista da teologia bíblica cristã histórica.',
    canonicalReferences: [
      { bookCode: 'DEU', chapter: 18, verseStart: 10, verseEnd: 12, displayRef: 'Deuteronômio 18:10-12' },
      { bookCode: 'HEB', chapter: 9, verseStart: 27, verseEnd: 27, displayRef: 'Hebreus 9:27' },
    ],
    sourcedClaims: [
      {
        claim: 'O espiritismo kardecista adota a comunicação mediúnica e a pluralidade de existências (reencarnação), pontos historicamente distintos da doutrina cristã clássica baseada em textos como Deuteronômio 18:10-12 e Hebreus 9:27.',
        sourceId: 'kardec_1857_intro',
        sourceCitation: 'Allan Kardec, Le Livre des Esprits — Introduction (1857); refs bíblicas Almeida 1911 (Domínio Público)',
        licenseCode: 'PUBLIC_DOMAIN',
        isDivergence: true,
      },
    ],
    primarySourceId: 'kardec_1857_intro',
    documentedGaps: [],
  },

  // 6. RELIGIÕES DE MATRIZ AFRICANA
  {
    traditionSlug: 'matriz-africana',
    topicSlug: 'visao-geral-historica',
    traditionNamePt: 'Religiões de Matriz Africana',
    topicTitlePt: 'Diversidade histórica no Brasil (Candomblé, Umbanda, Batuque e Xangô)',
    factualSummary:
      'Conjunto plural de tradições religiosas desenvolvidas no Brasil a partir de heranças culturais e espirituais africanas (especialmente tradições nagô/iorubá e banto), expressas em vertentes como o Candomblé, o Xangô, o Batuque e a Umbanda.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'As religiões afro-brasileiras abrangem diferentes expressões ritualísticas organizadas no Brasil, incluindo tradições centradas no culto aos orixás (como o candomblé da Bahia, o xangô de Recife e o batuque do Rio Grande do Sul) e a umbanda.',
        sourceId: 'scielo_oro_1995_afro',
        sourceCitation: 'ORO, Ari Pedro. Horizontes Antropológicos, ano 1, n. 3, 1995 (SciELO Brasil, CC BY 4.0)',
        licenseCode: 'CC_BY_4_0',
      },
    ],
    primarySourceId: 'scielo_oro_1995_afro',
    documentedGaps: [
      'Fontes acadêmicas adicionais sobre detalhes rituais específicos de cada nação de Candomblé e Umbanda que apresentavam licença CC BY-NC na SciELO não foram carregadas e permanecem registradas como lacuna/quarentena até seleção de novas fontes CC BY / Domínio Público.',
    ],
  },
  {
    traditionSlug: 'matriz-africana',
    topicSlug: 'praticas-e-comunidade',
    traditionNamePt: 'Religiões de Matriz Africana',
    topicTitlePt: 'Culto aos Orixás, tradição oral e comunidade de terreiro',
    factualSummary:
      'Organizam-se de forma comunitária em casas ou terreiros, transmitindo mitologia, língua ritual, música, cantos e práticas devocionais ligadas aos Orixás e entidades espirituais, tendo se expandido historicamente no Brasil e para outros países da América Latina.',
    isDoctrinalDivergence: false,
    divergenceNote: null,
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A literatura antropológica registra a preservação de elementos mitológicos, simbólicos, linguísticos e ritualísticos das tradições banto e nagô, bem como sua inserção multiétnica e expansão transnacional a partir do Brasil.',
        sourceId: 'scielo_oro_1995_afro',
        sourceCitation: 'ORO, Ari Pedro. Horizontes Antropológicos, ano 1, n. 3, 1995 (SciELO Brasil, CC BY 4.0)',
        licenseCode: 'CC_BY_4_0',
      },
    ],
    primarySourceId: 'scielo_oro_1995_afro',
    documentedGaps: [],
  },
  {
    traditionSlug: 'matriz-africana',
    topicSlug: 'divergencias-doutrinarias',
    traditionNamePt: 'Religiões de Matriz Africana',
    topicTitlePt: 'Divergências cosmológicas e rituais em relação ao cristianismo',
    factualSummary:
      'As religiões de matriz africana possuem cosmologia, culto aos Orixás e práticas rituais de terreiro distintos do monoteísmo bíblico cristão e da mediação exclusiva em Jesus Cristo, sendo apresentadas com respeito à dignidade humana e à liberdade religiosa, sem caricatura ou hostilidade.',
    isDoctrinalDivergence: true,
    divergenceNote:
      'Divergência cosmológica e teológica apresentada com respeito, tom factual e sem caricatura nem declarar vencedor, preservando a distinção entre a fé bíblica cristã e as tradições religiosas de matriz africana.',
    canonicalReferences: [],
    sourcedClaims: [
      {
        claim: 'A centralidade simbólica e ritual dos Orixás e das tradições nagô e banto constitui um sistema religioso próprio, distinto da doutrina cristã histórica.',
        sourceId: 'scielo_oro_1995_afro',
        sourceCitation: 'ORO, Ari Pedro. Horizontes Antropológicos, ano 1, n. 3, 1995 (SciELO Brasil, CC BY 4.0)',
        licenseCode: 'CC_BY_4_0',
        isDivergence: true,
      },
    ],
    primarySourceId: 'scielo_oro_1995_afro',
    documentedGaps: [],
  },
] as const;
