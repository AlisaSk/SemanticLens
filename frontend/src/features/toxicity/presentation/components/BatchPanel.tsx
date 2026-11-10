import { useState } from 'react'
import { useDependencies } from '@/app/dependencies'
import { CsvUploadForm } from '@/shared/presentation/components/CsvUploadForm'
import { ModelPicker } from '@/shared/presentation/components/ModelPicker'
import type { ModelSelection } from '@/shared/presentation/hooks/useModelSelection'
import { ErrorMessage } from '@/shared/presentation/components/ErrorMessage'
import { AsyncStatus, useAsyncAction } from '@/shared/presentation/hooks/useAsyncAction'
import { downloadTextFile } from '@/shared/presentation/lib/downloadTextFile'
import type { BatchAnalysis } from '../../domain/entities/CommentAnalysis'
import { EXPORT_FILE_NAME } from '../../domain/rules'
import { BatchResultsTable } from './BatchResultsTable'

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

export function BatchPanel({ modelSelection }: { modelSelection?: ModelSelection }) {
  const { toxicity } = useDependencies()
  const [file, setFile] = useState<File | null>(null)
  const analysis = useAsyncAction((selectedFile: File | null) =>
    toxicity.analyzeBatch.execute(selectedFile, modelSelection?.selectedModel),
  )

  const handleDownload = () => {
    if (!analysis.data) return
    downloadTextFile(EXPORT_FILE_NAME, toxicity.buildBatchCsv.execute(analysis.data))
  }

  return (
    <CsvUploadForm
      submitLabel="Analyze"
      loadingLabel="Analyzing…"
      isLoading={analysis.isLoading}
      onFileChange={setFile}
      onSubmit={() => void analysis.run(file)}
      modelPicker={modelSelection && <ModelPicker selection={modelSelection} />}
    >
      {analysis.status === AsyncStatus.Failure && analysis.error && (
        <ErrorMessage error={analysis.error} onRetry={() => void analysis.run(file)} />
      )}
      {analysis.data && <BatchResults batch={analysis.data} onDownload={handleDownload} />}
    </CsvUploadForm>
  )
}
