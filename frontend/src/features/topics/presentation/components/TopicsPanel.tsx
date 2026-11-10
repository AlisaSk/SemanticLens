import { useState } from 'react'
import { useDependencies } from '@/app/dependencies'
import { CsvUploadForm } from '@/shared/presentation/components/CsvUploadForm'
import { ModelPicker } from '@/shared/presentation/components/ModelPicker'
import { useModelSelection } from '@/shared/presentation/hooks/useModelSelection'
import { ErrorMessage } from '@/shared/presentation/components/ErrorMessage'
import { AsyncStatus, useAsyncAction } from '@/shared/presentation/hooks/useAsyncAction'
import { TopicsResults } from './TopicsResults'

export function TopicsPanel() {
  const { topics } = useDependencies()
  const [file, setFile] = useState<File | null>(null)
  const modelSelection = useModelSelection(topics.listModels)
  const discovery = useAsyncAction(async (selectedFile: File | null) => ({
    fileName: selectedFile?.name ?? '',
    discovery: await topics.discoverTopics.execute(selectedFile, modelSelection.selectedModel),
  }))

  return (
    <CsvUploadForm
      submitLabel="Discover topics"
      loadingLabel="Discovering topics…"
      isLoading={discovery.isLoading}
      onFileChange={setFile}
      onSubmit={() => void discovery.run(file)}
      modelPicker={<ModelPicker selection={modelSelection} />}
    >
      {discovery.status === AsyncStatus.Failure && discovery.error && (
        <ErrorMessage error={discovery.error} onRetry={() => void discovery.run(file)} />
      )}
      {discovery.data && (
        <TopicsResults fileName={discovery.data.fileName} discovery={discovery.data.discovery} />
      )}
    </CsvUploadForm>
  )
}
