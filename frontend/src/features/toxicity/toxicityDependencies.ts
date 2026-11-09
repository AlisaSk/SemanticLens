import { AnalyzeBatchUseCase } from './domain/usecases/AnalyzeBatchUseCase'
import { AnalyzeCommentUseCase } from './domain/usecases/AnalyzeCommentUseCase'
import { BuildBatchCsvUseCase } from './domain/usecases/BuildBatchCsvUseCase'
import type { ToxicityRepository } from './domain/repositories/ToxicityRepository'

export interface ToxicityDependencies {
  analyzeComment: AnalyzeCommentUseCase
  analyzeBatch: AnalyzeBatchUseCase
  buildBatchCsv: BuildBatchCsvUseCase
}

export function createToxicityDependencies(repository: ToxicityRepository): ToxicityDependencies {
  return {
    analyzeComment: new AnalyzeCommentUseCase(repository),
    analyzeBatch: new AnalyzeBatchUseCase(repository),
    buildBatchCsv: new BuildBatchCsvUseCase(),
  }
}
