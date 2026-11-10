const PALETTE_SIZE = 8

export function topicColor(topicId: number): string {
  return `var(--topic-${(topicId % PALETTE_SIZE) + 1})`
}
