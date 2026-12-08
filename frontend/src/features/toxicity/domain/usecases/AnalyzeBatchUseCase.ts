import { ensureCsvFile } from '@/shared/domain/ensureCsvFile'
import type { BatchAnalysis } from '../entities/CommentAnalysis'
import type { ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { ToxicityRepository } from '../repositories/ToxicityRepository'

export class AnalyzeBatchUseCase {
  constructor(private readonly repository: ToxicityRepository) {}

  async execute(file: File | null, model?: ModelKind): Promise<BatchAnalysis> {
    ensureCsvFile(file)
    return this.repository.analyzeBatch(file, model)
  }
}
