import type { ModelSelection } from '../hooks/useModelSelection'
import { ModelSelect } from './ModelSelect'

export function ModelPicker({ selection }: { selection: ModelSelection }) {
  return (
    <ModelSelect
      options={selection.options}
      value={selection.selectedModel}
      onChange={selection.select}
      isLoading={selection.isLoading}
    />
  )
}
