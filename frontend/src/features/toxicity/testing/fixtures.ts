import { vi } from 'vitest'
import type {
  BatchAnalysis,
  BatchRow,
  CommentAnalysis,
  CommentAnalysisResult,
  ToxicityScores,
} from '../domain/entities/CommentAnalysis'
import type { ModelCatalog } from '../domain/entities/ModelCatalog'
import { TOXICITY_CATEGORIES, ToxicityCategory } from '../domain/entities/ToxicityCategory'
import { ToxicityModelKind } from '../domain/entities/ToxicityModelKind'
import type { ToxicityRepository } from '../domain/repositories/ToxicityRepository'

export function buildScores(overrides: Partial<ToxicityScores> = {}): ToxicityScores {
  const zeroScores = Object.fromEntries(
    TOXICITY_CATEGORIES.map((category) => [category, 0]),
  ) as Record<ToxicityCategory, number>
  return { ...zeroScores, ...overrides }
}

export function buildAnalysis(overrides: Partial<CommentAnalysis> = {}): CommentAnalysis {
  return {
    text: 'You are such an idiot!',
    isToxic: true,
    overallScore: 0.96,
    scores: buildScores({ [ToxicityCategory.Toxic]: 0.96, [ToxicityCategory.Insult]: 0.91 }),
    ...overrides,
  }
}

export function buildCommentResult(
  overrides: Partial<CommentAnalysisResult> = {},
): CommentAnalysisResult {
  return { model: ToxicityModelKind.Mock, analysis: buildAnalysis(), ...overrides }
}

export function buildBatchRow(overrides: Partial<BatchRow> = {}): BatchRow {
  return { row: 1, ...buildAnalysis(), ...overrides }
}

export function buildBatch(rows: BatchRow[] = [buildBatchRow()]): BatchAnalysis {
  return {
    model: ToxicityModelKind.Mock,
    total: rows.length,
    toxicCount: rows.filter((row) => row.isToxic).length,
    rows,
  }
}

export function buildCatalog(): ModelCatalog {
  return {
    defaultModel: ToxicityModelKind.Mock,
    availableModels: [ToxicityModelKind.Mock, ToxicityModelKind.Dummy],
  }
}

export function buildFakeRepository(
  overrides: Partial<ToxicityRepository> = {},
): { [Key in keyof ToxicityRepository]: ReturnType<typeof vi.fn> } & ToxicityRepository {
  return {
    analyzeComment: vi.fn().mockResolvedValue(buildCommentResult()),
    analyzeBatch: vi.fn().mockResolvedValue(buildBatch()),
    listModels: vi.fn().mockResolvedValue(buildCatalog()),
    ...overrides,
  } as never
}

export function buildCsvFile(content = 'comment_text\nhello\n', name = 'comments.csv'): File {
  return new File([content], name, { type: 'text/csv' })
}
