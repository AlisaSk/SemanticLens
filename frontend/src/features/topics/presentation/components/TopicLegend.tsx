import { formatPercent } from '@/shared/presentation/lib/formatPercent'
import type { Topic } from '../../domain/entities/TopicDiscovery'
import { topicColor } from '../topicColors'

interface TopicLegendProps {
  topics: readonly Topic[]
  selectedTopicId: number | null
  onSelectTopic: (topicId: number) => void
}

export function TopicLegend({ topics, selectedTopicId, onSelectTopic }: TopicLegendProps) {
  return (
    <ul className="topic-cards" aria-label="Topics">
      {topics.map((topic) => (
        <li key={topic.id}>
          <button
            type="button"
            aria-pressed={topic.id === selectedTopicId}
            className={topic.id === selectedTopicId ? 'topic-card topic-card-active' : 'topic-card'}
            onClick={() => onSelectTopic(topic.id)}
          >
            <span className="topic-card-title">
              <span className="topic-dot" style={{ background: topicColor(topic.id) }} />
              {topic.label}
            </span>
            <span className="topic-card-share">{formatPercent(topic.share)}</span>
            <span className="topic-card-keywords">{topic.keywords.join(', ')}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
