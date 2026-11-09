import type { ToxicityCategory } from '../domain/entities/ToxicityCategory'

export type ToxicityScoresDto = Record<`${ToxicityCategory}`, number>

export interface CommentAnalysisDto {
  text: string
  is_toxic: boolean
  overall_score: number
  scores: ToxicityScoresDto
}

export interface BatchRowDto extends CommentAnalysisDto {
  row: number
}

export interface AnalyzeCommentResponseDto {
  model: string
  analysis: CommentAnalysisDto
}

export interface AnalyzeBatchResponseDto {
  model: string
  total: number
  toxic_count: number
  results: BatchRowDto[]
}

export interface ModelCatalogDto {
  default: string
  available: string[]
}
