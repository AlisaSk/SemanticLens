import { ErrorCode } from '@/core/errors/ErrorCode'
import type { AppError } from '@/core/errors/AppError'

const RETRYABLE_CODES = new Set<ErrorCode>([
  ErrorCode.AnalysisFailed,
  ErrorCode.InternalError,
  ErrorCode.NetworkError,
])

interface ErrorMessageProps {
  error: AppError
  onRetry: () => void
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  return (
    <div role="alert" className="error-box">
      <p>{error.message}</p>
      {RETRYABLE_CODES.has(error.code) && (
        <button type="button" className="button button-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
