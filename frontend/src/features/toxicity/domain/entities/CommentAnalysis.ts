import type { ToxicityCategory } from './ToxicityCategory'
import type { ModelKind } from '@/shared/domain/models/ModelCatalog'

export type ToxicityScores = Readonly<Record<ToxicityCategory, number>>

export interface CommentAnalysis {
  readonly text: string
  readonly isToxic: boolean
  readonly overallScore: number
  readonly scores: ToxicityScores
}

export interface CommentAnalysisResult {
  readonly model: ModelKind
  readonly analysis: CommentAnalysis
}

export interface BatchRow extends CommentAnalysis {
  readonly row: number
}

export interface BatchAnalysis {
  readonly model: ModelKind
  readonly total: number
  readonly toxicCount: number
  readonly rows: readonly BatchRow[]
}
