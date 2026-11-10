import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { DependenciesProvider } from '@/app/dependencies'
import type { ToxicityRepository } from '@/features/toxicity/domain/repositories/ToxicityRepository'
import { createToxicityDependencies } from '@/features/toxicity/toxicityDependencies'
import { buildFakeRepository } from '@/features/toxicity/testing/fixtures'
import type { TopicsRepository } from '@/features/topics/domain/repositories/TopicsRepository'
import { buildFakeTopicsRepository } from '@/features/topics/testing/fixtures'
import { createTopicsDependencies } from '@/features/topics/topicsDependencies'

interface Repositories {
  toxicity?: ToxicityRepository
  topics?: TopicsRepository
}

export function renderWithRepositories(ui: ReactElement, repositories: Repositories = {}) {
  const dependencies = {
    toxicity: createToxicityDependencies(repositories.toxicity ?? buildFakeRepository()),
    topics: createTopicsDependencies(repositories.topics ?? buildFakeTopicsRepository()),
  }
  return render(<DependenciesProvider value={dependencies}>{ui}</DependenciesProvider>)
}

export function renderWithRepository(ui: ReactElement, repository: ToxicityRepository) {
  return renderWithRepositories(ui, { toxicity: repository })
}
