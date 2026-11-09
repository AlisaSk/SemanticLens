import type { BatchAnalysis, CommentAnalysisResult } from '../entities/CommentAnalysis'
import type { ModelCatalog } from '../entities/ModelCatalog'
import type { ToxicityModelKind } from '../entities/ToxicityModelKind'

export interface ToxicityRepository {
  analyzeComment(text: string, model?: ToxicityModelKind): Promise<CommentAnalysisResult>
  analyzeBatch(file: File, model?: ToxicityModelKind): Promise<BatchAnalysis>
  listModels(): Promise<ModelCatalog>
}
