import { createContext, useContext, type ReactNode } from 'react'
import type { ToxicityDependencies } from '@/features/toxicity/toxicityDependencies'
import type { TopicsDependencies } from '@/features/topics/topicsDependencies'

export interface AppDependencies {
  toxicity: ToxicityDependencies
  topics: TopicsDependencies
}

const DependenciesContext = createContext<AppDependencies | null>(null)

export function DependenciesProvider({
  value,
  children,
}: {
  value: AppDependencies
  children: ReactNode
}) {
  return <DependenciesContext.Provider value={value}>{children}</DependenciesContext.Provider>
}

export function useDependencies(): AppDependencies {
  const dependencies = useContext(DependenciesContext)
  if (!dependencies) throw new Error('DependenciesProvider is missing')
  return dependencies
}
