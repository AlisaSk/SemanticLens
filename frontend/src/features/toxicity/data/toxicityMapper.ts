import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import type {
  BatchAnalysis,
  BatchRow,
  CommentAnalysis,
  CommentAnalysisResult,
  ToxicityScores,
} from '../domain/entities/CommentAnalysis'
import type { ModelCatalog } from '../domain/entities/ModelCatalog'
import { TOXICITY_CATEGORIES, type ToxicityCategory } from '../domain/entities/ToxicityCategory'
import { ToxicityModelKind } from '../domain/entities/ToxicityModelKind'
import type {
  AnalyzeBatchResponseDto,
  AnalyzeCommentResponseDto,
  BatchRowDto,
  CommentAnalysisDto,
  ModelCatalogDto,
  ToxicityScoresDto,
} from './dto'

const KNOWN_MODELS = new Set<string>(Object.values(ToxicityModelKind))

function toModelKind(value: string): ToxicityModelKind {
  if (KNOWN_MODELS.has(value)) return value as ToxicityModelKind
  throw new AppError(
    ErrorCode.UnexpectedResponse,
    `The server returned an unknown model: ${value}.`,
  )
}

function toScores(dto: ToxicityScoresDto): ToxicityScores {
  const entries = TOXICITY_CATEGORIES.map((category: ToxicityCategory) => [category, dto[category]])
  return Object.fromEntries(entries) as ToxicityScores
}

function toAnalysis(dto: CommentAnalysisDto): CommentAnalysis {
  return {
    text: dto.text,
    isToxic: dto.is_toxic,
    overallScore: dto.overall_score,
    scores: toScores(dto.scores),
  }
}

function toBatchRow(dto: BatchRowDto): BatchRow {
  return { row: dto.row, ...toAnalysis(dto) }
}

export function toCommentAnalysisResult(dto: AnalyzeCommentResponseDto): CommentAnalysisResult {
  return { model: toModelKind(dto.model), analysis: toAnalysis(dto.analysis) }
}

export function toBatchAnalysis(dto: AnalyzeBatchResponseDto): BatchAnalysis {
  return {
    model: toModelKind(dto.model),
    total: dto.total,
    toxicCount: dto.toxic_count,
    rows: dto.results.map(toBatchRow),
  }
}

export function toModelCatalog(dto: ModelCatalogDto): ModelCatalog {
  return {
    defaultModel: toModelKind(dto.default),
    availableModels: dto.available.map(toModelKind),
  }
}
