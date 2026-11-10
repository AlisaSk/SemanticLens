import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '@/core/http/ApiClient'
import { buildCsvFile } from '@/test/buildCsvFile'
import { TopicsApiRepository } from './TopicsApiRepository'

const responseDto = {
  model: 'mock',
  total: 1,
  topics: [{ id: 0, label: 'Video Quality', keywords: ['camera'], comment_count: 1, share: 1 }],
  points: [{ row: 1, text: 'nice camera', topic_id: 0, x: 0.1, y: 0.2 }],
}

function buildClient() {
  return {
    get: vi.fn(),
    postJson: vi.fn(),
    postForm: vi.fn().mockResolvedValue(responseDto),
  } as ApiClient & { postForm: ReturnType<typeof vi.fn> }
}

describe('TopicsApiRepository', () => {
  it('uploads the file as multipart form data to /topics/discover', async () => {
    const client = buildClient()

    const discovery = await new TopicsApiRepository(client).discoverTopics(buildCsvFile())

    const [path, form] = client.postForm.mock.calls[0] as [string, FormData]
    expect(path).toBe('/topics/discover')
    expect(form.get('file')).toBeInstanceOf(File)
    expect(form.has('model')).toBe(false)
    expect(discovery.topics[0]?.commentCount).toBe(1)
  })

  it('adds the model to the form when one is selected', async () => {
    const client = buildClient()

    await new TopicsApiRepository(client).discoverTopics(buildCsvFile(), 'mock')

    const [, form] = client.postForm.mock.calls[0] as [string, FormData]
    expect(form.get('model')).toBe('mock')
  })

  it('loads the model catalog from /topics/models', async () => {
    const client = buildClient()
    client.get = vi.fn().mockResolvedValue({
      default: 'mock',
      models: [{ kind: 'bertopic', label: 'BERTopic', description: '', is_available: false }],
    })

    const catalog = await new TopicsApiRepository(client).listModels()

    expect(client.get).toHaveBeenCalledWith('/topics/models')
    expect(catalog.models[0]).toMatchObject({ kind: 'bertopic', isAvailable: false })
  })
})
