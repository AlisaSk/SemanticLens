import { describe, expect, it } from 'vitest'
import { ToxicityModelKind } from '../domain/entities/ToxicityModelKind'
import type { AnalyzeBatchResponseDto, AnalyzeCommentResponseDto } from './dto'
import { toBatchAnalysis, toCommentAnalysisResult, toModelCatalog } from './toxicityMapper'

const scoresDto = {
  toxic: 0.96,
  severe_toxic: 0.01,
  obscene: 0.12,
  threat: 0.04,
  insult: 0.91,
  identity_hate: 0.02,
}

describe('toxicityMapper', () => {
  it('maps a single comment response to camelCase entities', () => {
    const dto: AnalyzeCommentResponseDto = {
      model: 'mock',
      analysis: { text: 'idiot', is_toxic: true, overall_score: 0.96, scores: scoresDto },
    }

    expect(toCommentAnalysisResult(dto)).toEqual({
      model: ToxicityModelKind.Mock,
      analysis: {
        text: 'idiot',
        isToxic: true,
        overallScore: 0.96,
        scores: scoresDto,
      },
    })
  })

  it('maps a batch response including row numbers and the toxic count', () => {
    const dto: AnalyzeBatchResponseDto = {
      model: 'dummy',
      total: 1,
      toxic_count: 1,
      results: [{ row: 1, text: 'idiot', is_toxic: true, overall_score: 0.96, scores: scoresDto }],
    }

    const batch = toBatchAnalysis(dto)

    expect(batch.model).toBe(ToxicityModelKind.Dummy)
    expect(batch.total).toBe(1)
    expect(batch.toxicCount).toBe(1)
    expect(batch.rows[0]).toMatchObject({
      row: 1,
      text: 'idiot',
      isToxic: true,
      overallScore: 0.96,
    })
  })

  it('maps the model catalog', () => {
    expect(toModelCatalog({ default: 'mock', available: ['mock', 'dummy'] })).toEqual({
      defaultModel: ToxicityModelKind.Mock,
      availableModels: [ToxicityModelKind.Mock, ToxicityModelKind.Dummy],
    })
  })
})
