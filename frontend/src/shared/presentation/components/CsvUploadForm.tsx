import { useId, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { CSV_COMMENT_COLUMN, MAX_BATCH_COMMENTS } from '@/shared/domain/csvRules'

interface CsvUploadFormProps {
  submitLabel: string
  loadingLabel: string
  isLoading: boolean
  onFileChange: (file: File | null) => void
  onSubmit: () => void
  children?: ReactNode
}

export function CsvUploadForm({
  submitLabel,
  loadingLabel,
  isLoading,
  onFileChange,
  onSubmit,
  children,
}: CsvUploadFormProps) {
  const inputId = useId()

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileChange(event.target.files?.[0] ?? null)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="panel">
      <p className="hint">
        Upload a CSV file with a <code>{CSV_COMMENT_COLUMN}</code> column. Up to{' '}
        {MAX_BATCH_COMMENTS.toLocaleString('en-US')} comments per file.
      </p>
      <label htmlFor={inputId}>CSV file</label>
      <input id={inputId} type="file" accept=".csv,text/csv" onChange={handleChange} />
      <button type="submit" className="button" disabled={isLoading}>
        {isLoading ? loadingLabel : submitLabel}
      </button>
      {isLoading && <p role="status">{loadingLabel}</p>}
      {children}
    </form>
  )
}
