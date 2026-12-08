import { useState } from 'react'
import { useDependencies } from '@/app/dependencies'
import type { TopicDiscovery, TopicPoint } from '../../domain/entities/TopicDiscovery'
import { TopicComments } from './TopicComments'
import { TopicLegend } from './TopicLegend'
import { TopicMapChart } from './TopicMapChart'

interface Selection {
  topicId: number | null
  row: number | null
}

const NO_SELECTION: Selection = { topicId: null, row: null }

function buildSummary(fileName: string, discovery: TopicDiscovery): string[] {
  const topicCount = discovery.topics.length
  return [
    fileName,
    `${discovery.total.toLocaleString('en-US')} comments`,
    `${topicCount} ${topicCount === 1 ? 'topic' : 'topics'} found`,
  ].filter(Boolean)
}

export function TopicsResults({
  fileName,
  discovery,
}: {
  fileName: string
  discovery: TopicDiscovery
}) {
  const { topics } = useDependencies()
  const [selection, setSelection] = useState<Selection>(NO_SELECTION)

  const selectedTopic = discovery.topics.find((topic) => topic.id === selection.topicId) ?? null
  const comments = selectedTopic ? topics.getTopicComments.execute(discovery, selectedTopic.id) : []

  const toggleTopic = (topicId: number) => {
    setSelection(selection.topicId === topicId ? NO_SELECTION : { topicId, row: null })
  }
  const selectPoint = (point: TopicPoint) => {
    setSelection({ topicId: point.topicId, row: point.row })
  }

  return (
    <section aria-label="Topic discovery results" className="topic-results">
      <ul className="chips">
        {buildSummary(fileName, discovery).map((chip) => (
          <li key={chip}>{chip}</li>
        ))}
      </ul>
      <div className="topic-layout">
        <div className="topic-main">
          <div className="result-card">
            <header className="result-header">
              <h3>Topic Map</h3>
              <span className="hint">2D embedding visualization</span>
            </header>
            <TopicMapChart
              discovery={discovery}
              selectedTopicId={selection.topicId}
              selectedRow={selection.row}
              onSelectPoint={selectPoint}
              onSelectTopic={toggleTopic}
            />
          </div>
          <TopicLegend
            topics={discovery.topics}
            selectedTopicId={selection.topicId}
            onSelectTopic={toggleTopic}
          />
        </div>
        <div className="topic-side">
          <TopicComments topic={selectedTopic} comments={comments} selectedRow={selection.row} />
        </div>
      </div>
    </section>
  )
}
