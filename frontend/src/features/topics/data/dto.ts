export interface TopicDto {
  id: number
  label: string
  keywords: string[]
  comment_count: number
  share: number
}

export interface TopicPointDto {
  row: number
  text: string
  topic_id: number
  x: number
  y: number
}

export interface DiscoverTopicsResponseDto {
  model: string
  total: number
  topics: TopicDto[]
  points: TopicPointDto[]
}
