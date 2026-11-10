import type {
  BatchAnalysis,
  BatchRow,
  CommentAnalysis,
  CommentAnalysisResult,
  ToxicityScores,
} from '../domain/entities/CommentAnalysis'
import { TOXICITY_CATEGORIES, type ToxicityCategory } from '../domain/entities/ToxicityCategory'
import type {
  AnalyzeBatchResponseDto,
  AnalyzeCommentResponseDto,
  BatchRowDto,
  CommentAnalysisDto,
  ToxicityScoresDto,
} from './dto'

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
  return { model: dto.model, analysis: toAnalysis(dto.analysis) }
}

export function toBatchAnalysis(dto: AnalyzeBatchResponseDto): BatchAnalysis {
  return {
    model: dto.model,
    total: dto.total,
    toxicCount: dto.toxic_count,
    rows: dto.results.map(toBatchRow),
  }
}
