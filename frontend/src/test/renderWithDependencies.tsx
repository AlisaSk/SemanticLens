import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { DependenciesProvider } from '@/app/dependencies'
import { createToxicityDependencies } from '@/features/toxicity/toxicityDependencies'
import type { ToxicityRepository } from '@/features/toxicity/domain/repositories/ToxicityRepository'

export function renderWithRepository(ui: ReactElement, repository: ToxicityRepository) {
  const dependencies = { toxicity: createToxicityDependencies(repository) }
  return render(<DependenciesProvider value={dependencies}>{ui}</DependenciesProvider>)
}
