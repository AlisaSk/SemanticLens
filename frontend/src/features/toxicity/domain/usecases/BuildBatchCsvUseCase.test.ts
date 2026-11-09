import { describe, expect, it } from 'vitest'
import { ToxicityCategory } from '../entities/ToxicityCategory'
import { buildBatch, buildBatchRow, buildScores } from '../../testing/fixtures'
import { BuildBatchCsvUseCase } from './BuildBatchCsvUseCase'

const build = (rows = [buildBatchRow()]) => new BuildBatchCsvUseCase().execute(buildBatch(rows))

describe('BuildBatchCsvUseCase', () => {
  it('writes the header with the comment, all six categories and the verdict', () => {
    const [header] = build().split('\r\n')

    expect(header).toBe(
      'comment_text,toxic,severe_toxic,obscene,threat,insult,identity_hate,is_toxic',
    )
  })

  it('writes one line per comment with its scores', () => {
    const csv = build([
      buildBatchRow({
        text: 'rude',
        isToxic: true,
        scores: buildScores({ [ToxicityCategory.Toxic]: 0.9, [ToxicityCategory.Insult]: 0.75 }),
      }),
      buildBatchRow({ row: 2, text: 'kind', isToxic: false, scores: buildScores() }),
    ])

    expect(csv.split('\r\n')).toEqual([
      'comment_text,toxic,severe_toxic,obscene,threat,insult,identity_hate,is_toxic',
      'rude,0.9,0,0,0,0.75,0,true',
      'kind,0,0,0,0,0,0,false',
    ])
  })

  it('quotes commas, quotes and line breaks', () => {
    const csv = build([buildBatchRow({ text: 'a, "b"\nc' })])

    expect(csv.split('\r\n')[1]).toBe('"a, ""b""\nc",0.96,0,0,0,0.91,0,true')
  })

  it.each(['=SUM(A1)', '+1', '-1', '@cmd'])('neutralizes spreadsheet formulas in %j', (text) => {
    const csv = build([buildBatchRow({ text })])

    expect(csv.split('\r\n')[1]?.startsWith(`'${text}`)).toBe(true)
  })
})
