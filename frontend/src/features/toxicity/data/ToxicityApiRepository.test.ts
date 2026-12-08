import { describe, expect, it, vi } from 'vitest'
import type { ApiClient } from '@/core/http/ApiClient'
import { buildCsvFile } from '../testing/fixtures'
import { ToxicityApiRepository } from './ToxicityApiRepository'

const analysisDto = {
  text: 'idiot',
  is_toxic: true,
  overall_score: 0.9,
  scores: {
    toxic: 0.9,
    severe_toxic: 0,
    obscene: 0,
    threat: 0,
    insult: 0.8,
    identity_hate: 0,
  },
}

function buildClient(
  response: unknown,
): ApiClient & { [Key in keyof ApiClient]: ReturnType<typeof vi.fn> } {
  return {
    get: vi.fn().mockResolvedValue(response),
    postJson: vi.fn().mockResolvedValue(response),
    postForm: vi.fn().mockResolvedValue(response),
  } as never
}

describe('ToxicityApiRepository', () => {
  it('posts the comment as JSON to /toxicity/analyze', async () => {
    const client = buildClient({ model: 'mock', analysis: analysisDto })

    const result = await new ToxicityApiRepository(client).analyzeComment('idiot', 'dummy')

    expect(client.postJson).toHaveBeenCalledWith('/toxicity/analyze', {
      text: 'idiot',
      model: 'dummy',
    })
    expect(result.analysis.isToxic).toBe(true)
  })

  it('uploads the file as multipart form data to /toxicity/batch', async () => {
    const client = buildClient({
      model: 'mock',
      total: 1,
      toxic_count: 1,
      results: [{ row: 1, ...analysisDto }],
    })
    const file = buildCsvFile()

    const batch = await new ToxicityApiRepository(client).analyzeBatch(file)

    const [path, form] = client.postForm.mock.calls[0] as [string, FormData]
    expect(path).toBe('/toxicity/batch')
    expect(form.get('file')).toBeInstanceOf(File)
    expect(form.has('model')).toBe(false)
    expect(batch.rows).toHaveLength(1)
  })

  it('adds the model to the form when one is selected', async () => {
    const client = buildClient({ model: 'dummy', total: 0, toxic_count: 0, results: [] })

    await new ToxicityApiRepository(client).analyzeBatch(buildCsvFile(), 'dummy')

    const [, form] = client.postForm.mock.calls[0] as [string, FormData]
    expect(form.get('model')).toBe('dummy')
  })

  it('loads the model catalog from /toxicity/models', async () => {
    const client = buildClient({
      default: 'mock',
      models: [{ kind: 'mock', label: 'Mock (demo)', description: 'Demo', is_available: true }],
    })

    const catalog = await new ToxicityApiRepository(client).listModels()

    expect(client.get).toHaveBeenCalledWith('/toxicity/models')
    expect(catalog.defaultModel).toBe('mock')
    expect(catalog.models[0]).toMatchObject({ kind: 'mock', isAvailable: true })
  })
})
