import { useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { CSV_COMMENT_COLUMN, MAX_BATCH_COMMENTS } from '@/shared/domain/csvRules'
import { formatFileSize } from '../lib/formatFileSize'
import { UploadIcon } from './icons/UploadIcon'

interface CsvUploadFormProps {
  submitLabel: string
  loadingLabel: string
  isLoading: boolean
  onFileChange: (file: File | null) => void
  onSubmit: () => void
  modelPicker?: ReactNode
  children?: ReactNode
}

function SelectedFile({ file }: { file: File | null }) {
  if (!file) return <span className="file-picker-name">No file selected</span>
  return (
    <span className="file-picker-name file-picker-name-selected">
      <span className="file-picker-filename">{file.name}</span>
      <span className="file-picker-size">{formatFileSize(file.size)}</span>
    </span>
  )
}

export function CsvUploadForm({
  submitLabel,
  loadingLabel,
  isLoading,
  onFileChange,
  onSubmit,
  modelPicker,
  children,
}: CsvUploadFormProps) {
  const inputId = useId()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setSelectedFile(file)
    onFileChange(file)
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
      <div className="file-picker">
        <input
          id={inputId}
          type="file"
          accept=".csv,text/csv"
          className="visually-hidden"
          onChange={handleChange}
        />
        <label htmlFor={inputId} className="button button-secondary file-picker-button">
          <UploadIcon />
          {selectedFile ? 'Change file' : 'Choose file'}
        </label>
        <SelectedFile file={selectedFile} />
      </div>
      <div className="form-actions">
        {modelPicker}
        <button type="submit" className="button" disabled={isLoading}>
          {isLoading ? loadingLabel : submitLabel}
        </button>
      </div>
      {isLoading && <p role="status">{loadingLabel}</p>}
      {children}
    </form>
  )
}
