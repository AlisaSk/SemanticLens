import type { ModelCatalogSource, ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { BatchAnalysis, CommentAnalysisResult } from '../entities/CommentAnalysis'

export interface ToxicityRepository extends ModelCatalogSource {
  analyzeComment(text: string, model?: ModelKind): Promise<CommentAnalysisResult>
  analyzeBatch(file: File, model?: ModelKind): Promise<BatchAnalysis>
}
