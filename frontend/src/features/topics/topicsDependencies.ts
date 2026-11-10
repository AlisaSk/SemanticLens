import { ListModelsUseCase } from '@/shared/domain/models/ListModelsUseCase'
import type { TopicsRepository } from './domain/repositories/TopicsRepository'
import { DiscoverTopicsUseCase } from './domain/usecases/DiscoverTopicsUseCase'
import { GetTopicCommentsUseCase } from './domain/usecases/GetTopicCommentsUseCase'

export interface TopicsDependencies {
  discoverTopics: DiscoverTopicsUseCase
  getTopicComments: GetTopicCommentsUseCase
  listModels: ListModelsUseCase
}

export function createTopicsDependencies(repository: TopicsRepository): TopicsDependencies {
  return {
    discoverTopics: new DiscoverTopicsUseCase(repository),
    getTopicComments: new GetTopicCommentsUseCase(),
    listModels: new ListModelsUseCase(repository),
  }
}
