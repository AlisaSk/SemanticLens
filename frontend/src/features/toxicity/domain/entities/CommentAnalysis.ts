import type { ToxicityCategory } from './ToxicityCategory'
import type { ToxicityModelKind } from './ToxicityModelKind'

export type ToxicityScores = Readonly<Record<ToxicityCategory, number>>

export interface CommentAnalysis {
  readonly text: string
  readonly isToxic: boolean
  readonly overallScore: number
  readonly scores: ToxicityScores
}

export interface CommentAnalysisResult {
  readonly model: ToxicityModelKind
  readonly analysis: CommentAnalysis
}

export interface BatchRow extends CommentAnalysis {
  readonly row: number
}

export interface BatchAnalysis {
  readonly model: ToxicityModelKind
  readonly total: number
  readonly toxicCount: number
  readonly rows: readonly BatchRow[]
}
