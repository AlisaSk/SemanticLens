import { useEffect, useRef } from 'react'
import type { Topic, TopicPoint } from '../../domain/entities/TopicDiscovery'

interface TopicCommentsProps {
  topic: Topic | null
  comments: readonly TopicPoint[]
  selectedRow: number | null
}

export function TopicComments({ topic, comments, selectedRow }: TopicCommentsProps) {
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (selectedRow === null) return
    const selectedItem = listRef.current?.querySelector('[aria-current="true"]')
    selectedItem?.scrollIntoView?.({ block: 'nearest' })
  }, [selectedRow, topic])

  return (
    <section aria-label="Topic comments" className="result-card">
      {topic === null ? (
        <p className="hint">Select a topic or a point on the map to read its comments.</p>
      ) : (
        <>
          <h3>Comments in {topic.label}</h3>
          <ul ref={listRef} className="comment-list">
            {comments.map((comment) => (
              <li key={comment.row} aria-current={comment.row === selectedRow ? 'true' : undefined}>
                <span className="comment-row">#{comment.row}</span> {comment.text}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
