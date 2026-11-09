import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useDependencies } from '@/app/dependencies'
import { AsyncStatus, useAsyncAction } from '@/shared/presentation/hooks/useAsyncAction'
import { downloadTextFile } from '@/shared/presentation/lib/downloadTextFile'
import type { BatchAnalysis } from '../../domain/entities/CommentAnalysis'
import { CSV_COMMENT_COLUMN, EXPORT_FILE_NAME, MAX_BATCH_COMMENTS } from '../../domain/rules'
import { BatchResultsTable } from './BatchResultsTable'
import { ErrorMessage } from './ErrorMessage'

function BatchResults({ batch, onDownload }: { batch: BatchAnalysis; onDownload: () => void }) {
  return (
    <section aria-label="Batch results" className="result-card">
      <header className="result-header">
        <p>
          {batch.toxicCount} of {batch.total} comments flagged as toxic
        </p>
        <button type="button" className="button button-secondary" onClick={onDownload}>
          Download CSV
        </button>
      </header>
      <BatchResultsTable rows={batch.rows} />
    </section>
  )
}

export function BatchPanel() {
  const { toxicity } = useDependencies()
  const [file, setFile] = useState<File | null>(null)
  const analysis = useAsyncAction((selectedFile: File | null) =>
    toxicity.analyzeBatch.execute(selectedFile),
  )

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    void analysis.run(file)
  }

  const handleDownload = () => {
    if (!analysis.data) return
    downloadTextFile(EXPORT_FILE_NAME, toxicity.buildBatchCsv.execute(analysis.data))
  }

  return (
    <form onSubmit={handleSubmit} className="panel">
      <p className="hint">
        Upload a CSV file with a <code>{CSV_COMMENT_COLUMN}</code> column. Up to{' '}
        {MAX_BATCH_COMMENTS.toLocaleString('en-US')} comments per file.
      </p>
      <label htmlFor="csv-input">CSV file</label>
      <input id="csv-input" type="file" accept=".csv,text/csv" onChange={handleFileChange} />
      <button type="submit" className="button" disabled={analysis.isLoading}>
        {analysis.isLoading ? 'Analyzing…' : 'Analyze'}
      </button>
      {analysis.isLoading && <p role="status">Analyzing…</p>}
      {analysis.status === AsyncStatus.Failure && analysis.error && (
        <ErrorMessage error={analysis.error} onRetry={() => void analysis.run(file)} />
      )}
      {analysis.data && <BatchResults batch={analysis.data} onDownload={handleDownload} />}
    </form>
  )
}
