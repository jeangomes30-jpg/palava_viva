export type AllowedLicenseCode =
  | 'PUBLIC_DOMAIN'
  | 'CC_BY_4_0'
  | 'CC_BY_3_0_BR'
  | 'CC0_1_0'
  | 'LICENSED_COMMERCIAL';

export type BlockedLicenseCode =
  | 'CC_BY_NC'
  | 'CC_BY_NC_SA'
  | 'CC_BY_NC_ND'
  | 'ALL_RIGHTS_RESERVED'
  | 'UNKNOWN';

export type AnyLicenseCode = AllowedLicenseCode | BlockedLicenseCode;

export type ContentKind =
  | 'scripture_canonical'
  | 'scripture_deuterocanonical'
  | 'lexicon_morphology'
  | 'cross_reference'
  | 'geography'
  | 'commentary'
  | 'biblical_feast'
  | 'comparative_religion';

export interface SourceGovernanceDescriptor {
  readonly sourceCode: string;
  readonly displayName: string;
  readonly contentKind: ContentKind;
  readonly licenseCode: AnyLicenseCode;
  readonly attributionText: string;
  readonly licenseDocumentRef?: string;
  readonly requiresPastoralReview: boolean;
  readonly isDeuterocanonical?: boolean;
  readonly isCommentary?: boolean;
}

export interface LicenseValidationResult {
  readonly allowed: boolean;
  readonly reasons: readonly string[];
}

/**
 * Traduções em português protegidas por direitos autorais — proibidas sem licença escrita.
 * Correção permanente: ARC atual da SBB é protegida por direitos autorais.
 */
export const PROTECTED_UNLICENSED_TRANSLATIONS = [
  'ARC_SBB',
  'ARC',
  'ARA',
  'NAA',
  'NVI',
  'NVT',
  'NTLH',
  'ACF',
] as const;

const ALLOWED_LICENSES = new Set<string>([
  'PUBLIC_DOMAIN',
  'CC_BY_4_0',
  'CC_BY_3_0_BR',
  'CC0_1_0',
  'LICENSED_COMMERCIAL',
]);

/**
 * Catálogo de referência de fontes aprovadas para lotes futuros (NENHUM conteúdo carregado no Prompt 0).
 */
export const APPROVED_SOURCE_SPECIFICATIONS: readonly SourceGovernanceDescriptor[] = [
  {
    sourceCode: 'almeida_1911_gutenberg_62383',
    displayName: 'Almeida Antiga de 1911 (Project Gutenberg nº 62383)',
    contentKind: 'scripture_canonical',
    licenseCode: 'PUBLIC_DOMAIN',
    attributionText: 'Domínio Público — Bíblia Almeida Antiga (1911), Project Gutenberg #62383.',
    requiresPastoralReview: true,
  },
  {
    sourceCode: 'blivre_2018',
    displayName: 'Bíblia Livre (BLIVRE 2018)',
    contentKind: 'scripture_canonical',
    licenseCode: 'CC_BY_3_0_BR',
    attributionText:
      'Todas as Escrituras em português citadas são da Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio, e Marco Teles, http://sites.google.com/site/biblialivre/ - fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil (http://creativecommons.org/licenses/by/3.0/br/). Reprodução permitida desde que devidamente mencionados fonte e autores.',
    requiresPastoralReview: true,
  },
  {
    sourceCode: 'stepbible_data',
    displayName: 'STEPBible-Data (grego/hebraico, Strong, morfologia)',
    contentKind: 'lexicon_morphology',
    licenseCode: 'CC_BY_4_0',
    attributionText: 'STEPBible-Data, licenciado sob CC BY 4.0.',
    requiresPastoralReview: true,
  },
  {
    sourceCode: 'openbible_info',
    displayName: 'OpenBible.info (referências cruzadas e geocodificação)',
    contentKind: 'cross_reference',
    licenseCode: 'CC_BY_4_0',
    attributionText: 'OpenBible.info, licenciado sob CC BY 4.0.',
    requiresPastoralReview: true,
  },
  {
    sourceCode: 'strong_bdb_public_domain',
    displayName: 'Léxicos Strong / BDB (Domínio Público)',
    contentKind: 'commentary',
    licenseCode: 'PUBLIC_DOMAIN',
    attributionText: 'Strong / Brown-Driver-Briggs (Domínio Público — material de referência/comentário).',
    requiresPastoralReview: true,
    isCommentary: true,
  },
  {
    sourceCode: 'feasts_chanukah_reference',
    displayName: 'Festas Bíblicas — Chanukah (João 10:22; 1–2 Macabeus deuterocanônicos)',
    contentKind: 'biblical_feast',
    licenseCode: 'PUBLIC_DOMAIN',
    attributionText:
      'Estudo curado sobre Festas Bíblicas (João 10:22; 1–2 Macabeus explicitamente identificados como deuterocanônicos), sujeito a revisão de pastor/teólogo.',
    requiresPastoralReview: true,
    isDeuterocanonical: true,
  },
] as const;

export function validateSourceForProduction(
  source: SourceGovernanceDescriptor,
): LicenseValidationResult {
  const reasons: string[] = [];

  if (!ALLOWED_LICENSES.has(source.licenseCode)) {
    reasons.push(
      `Licença '${source.licenseCode}' proibida em produção (fontes CC BY-NC e textos protegidos sem licença não são permitidos).`,
    );
  }

  const normalizedCode = source.sourceCode.trim().toUpperCase();
  const isProtectedBibleCode = (
    PROTECTED_UNLICENSED_TRANSLATIONS as readonly string[]
  ).includes(normalizedCode);

  if (
    isProtectedBibleCode &&
    (source.licenseCode !== 'LICENSED_COMMERCIAL' || !source.licenseDocumentRef)
  ) {
    reasons.push(
      `Tradução protegida '${source.sourceCode}' exige licença comercial formal registrada (licenseDocumentRef).`,
    );
  }

  if (
    source.licenseCode === 'LICENSED_COMMERCIAL' &&
    (!source.licenseDocumentRef || source.licenseDocumentRef.trim().length === 0)
  ) {
    reasons.push(
      'Fontes sob LICENSED_COMMERCIAL exigem referência documental da licença (licenseDocumentRef).',
    );
  }

  if (source.attributionText.trim().length === 0) {
    reasons.push('Atribuição de fonte (attributionText) é obrigatória.');
  }

  if (source.contentKind === 'commentary' && source.isCommentary !== true) {
    reasons.push('Comentários clássicos devem ser marcados explicitamente com isCommentary = true.');
  }

  if (
    source.contentKind === 'scripture_deuterocanonical' &&
    source.isDeuterocanonical !== true
  ) {
    reasons.push(
      'Textos deuterocanônicos (ex.: 1–2 Macabeus) devem ser marcados explicitamente com isDeuterocanonical = true.',
    );
  }

  if (!source.requiresPastoralReview) {
    reasons.push('Regra 9: todo conteúdo fixo exige revisão humana de pastor/teólogo.');
  }

  return {
    allowed: reasons.length === 0,
    reasons,
  };
}
