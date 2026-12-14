export interface RagCitation {
  readonly bookCode: string;
  readonly bookName: string;
  readonly chapter: number;
  readonly verse: number;
  readonly verseText: string;
  readonly sourceCode: string;
  readonly attributionText: string;
  readonly isDeuterocanonical: boolean;
  readonly isCommentary: boolean;
  readonly score: number;
}

export interface RagQuery {
  readonly queryText: string;
  readonly agentCode: string;
  readonly limit?: number;
  readonly includeStudyLayer?: boolean;
}

export interface RagSearchResult {
  readonly grounded: boolean;
  readonly hits: readonly RagCitation[];
  readonly totalPublishedVerses: number;
}

export interface RagRepository {
  search(query: RagQuery): Promise<RagSearchResult>;
  getPublishedCount(): Promise<number>;
}

/**
 * Implementação do Prompt 0 (Fundação):
 * Base publicada estritamente vazia — retorna sempre zero resultados para
 * garantir que o sistema responda "não encontrei na base" sem inventar versículos.
 */
export class EmptyRagRepository implements RagRepository {
  async search(_query: RagQuery): Promise<RagSearchResult> {
    return {
      grounded: false,
      hits: [],
      totalPublishedVerses: 0,
    };
  }

  async getPublishedCount(): Promise<number> {
    return 0;
  }
}
