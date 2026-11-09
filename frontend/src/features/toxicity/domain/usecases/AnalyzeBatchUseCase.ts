import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import type { BatchAnalysis } from '../entities/CommentAnalysis'
import type { ToxicityModelKind } from '../entities/ToxicityModelKind'
import type { ToxicityRepository } from '../repositories/ToxicityRepository'
import { CSV_FILE_EXTENSION } from '../rules'

export class AnalyzeBatchUseCase {
  constructor(private readonly repository: ToxicityRepository) {}

  async execute(file: File | null, model?: ToxicityModelKind): Promise<BatchAnalysis> {
    this.ensureUsableFile(file)
    return this.repository.analyzeBatch(file, model)
  }

  private ensureUsableFile(file: File | null): asserts file is File {
    if (!file) {
      throw new AppError(ErrorCode.InvalidFile, 'Please choose a CSV file first.')
    }
    if (!file.name.toLowerCase().endsWith(CSV_FILE_EXTENSION)) {
      throw new AppError(ErrorCode.InvalidFile, 'The file must be a CSV file (.csv).')
    }
    if (file.size === 0) {
      throw new AppError(ErrorCode.InvalidFile, 'The selected file is empty.')
    }
  }
}
