import { useCallback, useEffect, useState } from 'react'
import type { ModelCatalog, ModelKind, ModelOption } from '@/shared/domain/models/ModelCatalog'
import { resolveSelectedModel } from '@/shared/domain/models/resolveSelectedModel'

export interface ModelSelection {
  options: readonly ModelOption[]
  /** Undefined until the catalog is loaded, or when it failed: the server default is used then. */
  selectedModel: ModelKind | undefined
  isLoading: boolean
  hasFailed: boolean
  select: (model: ModelKind) => void
}

enum CatalogStatus {
  Loading = 'loading',
  Loaded = 'loaded',
  Failed = 'failed',
}

interface CatalogState {
  status: CatalogStatus
  catalog: ModelCatalog | null
}

const LOADING_STATE: CatalogState = { status: CatalogStatus.Loading, catalog: null }

/** Loads the available models once and remembers the user's choice for as long as it is mounted. */
export function useModelSelection(listModels: {
  execute: () => Promise<ModelCatalog>
}): ModelSelection {
  const [state, setState] = useState<CatalogState>(LOADING_STATE)
  const [chosenModel, setChosenModel] = useState<ModelKind | null>(null)

  useEffect(() => {
    let isCurrent = true
    listModels
      .execute()
      .then((catalog) => isCurrent && setState({ status: CatalogStatus.Loaded, catalog }))
      .catch(() => isCurrent && setState({ status: CatalogStatus.Failed, catalog: null }))
    return () => {
      isCurrent = false
    }
  }, [listModels])

  const select = useCallback(
    (model: ModelKind) => {
      const option = state.catalog?.models.find((candidate) => candidate.kind === model)
      if (option?.isAvailable) setChosenModel(model)
    },
    [state.catalog],
  )

  return {
    options: state.catalog?.models ?? [],
    selectedModel: resolveSelectedModel(chosenModel, state.catalog),
    isLoading: state.status === CatalogStatus.Loading,
    hasFailed: state.status === CatalogStatus.Failed,
    select,
  }
}
