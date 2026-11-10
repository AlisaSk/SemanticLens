import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import type { CommentAnalysisResult } from '../entities/CommentAnalysis'
import type { ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { ToxicityRepository } from '../repositories/ToxicityRepository'

export class AnalyzeCommentUseCase {
  constructor(private readonly repository: ToxicityRepository) {}

  async execute(text: string, model?: ModelKind): Promise<CommentAnalysisResult> {
    if (!text.trim()) {
      throw new AppError(ErrorCode.EmptyComment, 'Please enter some text to analyze.')
    }
    return this.repository.analyzeComment(text, model)
  }
}
