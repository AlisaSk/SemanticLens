import type { ApiClient } from '@/core/http/ApiClient'
import type { ModelCatalogDto } from '@/shared/data/modelCatalogDto'
import { toModelCatalog } from '@/shared/data/modelCatalogMapper'
import type { ModelCatalog, ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { BatchAnalysis, CommentAnalysisResult } from '../domain/entities/CommentAnalysis'
import type { ToxicityRepository } from '../domain/repositories/ToxicityRepository'
import type { AnalyzeBatchResponseDto, AnalyzeCommentResponseDto } from './dto'
import { toBatchAnalysis, toCommentAnalysisResult } from './toxicityMapper'

export class ToxicityApiRepository implements ToxicityRepository {
  constructor(private readonly client: ApiClient) {}

  async analyzeComment(text: string, model?: ModelKind): Promise<CommentAnalysisResult> {
    const dto = await this.client.postJson<AnalyzeCommentResponseDto>('/toxicity/analyze', {
      text,
      model,
    })
    return toCommentAnalysisResult(dto)
  }

  async analyzeBatch(file: File, model?: ModelKind): Promise<BatchAnalysis> {
    const form = new FormData()
    form.append('file', file)
    if (model) form.append('model', model)
    const dto = await this.client.postForm<AnalyzeBatchResponseDto>('/toxicity/batch', form)
    return toBatchAnalysis(dto)
  }

  async listModels(): Promise<ModelCatalog> {
    return toModelCatalog(await this.client.get<ModelCatalogDto>('/toxicity/models'))
  }
}
