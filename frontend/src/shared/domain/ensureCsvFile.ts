import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { CSV_FILE_EXTENSION } from './csvRules'

export function ensureCsvFile(file: File | null): asserts file is File {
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
