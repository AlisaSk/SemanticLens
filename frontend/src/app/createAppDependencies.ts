import { API_BASE_URL } from '@/core/config'
import { FetchApiClient } from '@/core/http/FetchApiClient'
import { ToxicityApiRepository } from '@/features/toxicity/data/ToxicityApiRepository'
import { createToxicityDependencies } from '@/features/toxicity/toxicityDependencies'
import { TopicsApiRepository } from '@/features/topics/data/TopicsApiRepository'
import { createTopicsDependencies } from '@/features/topics/topicsDependencies'
import type { AppDependencies } from './dependencies'

export function createAppDependencies(): AppDependencies {
  const client = new FetchApiClient(API_BASE_URL)
  return {
    toxicity: createToxicityDependencies(new ToxicityApiRepository(client)),
    topics: createTopicsDependencies(new TopicsApiRepository(client)),
  }
}
