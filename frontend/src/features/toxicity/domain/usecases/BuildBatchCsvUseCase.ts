import type { BatchAnalysis, BatchRow } from '../entities/CommentAnalysis'
import { TOXICITY_CATEGORIES } from '../entities/ToxicityCategory'
import { CSV_COMMENT_COLUMN } from '@/shared/domain/csvRules'

const LINE_BREAK = '\r\n'
const FORMULA_PREFIXES = ['=', '+', '-', '@']
const IS_TOXIC_COLUMN = 'is_toxic'

export class BuildBatchCsvUseCase {
  execute(batch: BatchAnalysis): string {
    const header = [CSV_COMMENT_COLUMN, ...TOXICITY_CATEGORIES, IS_TOXIC_COLUMN]
    const lines = batch.rows.map((row) => this.buildLine(row))
    return [header.join(','), ...lines].join(LINE_BREAK)
  }

  private buildLine(row: BatchRow): string {
    const scores = TOXICITY_CATEGORIES.map((category) => String(row.scores[category]))
    return [this.escapeText(row.text), ...scores, String(row.isToxic)].join(',')
  }

  private escapeText(text: string): string {
    const safeText = FORMULA_PREFIXES.some((prefix) => text.startsWith(prefix)) ? `'${text}` : text
    if (!/[",\r\n]/.test(safeText)) return safeText
    return `"${safeText.replaceAll('"', '""')}"`
  }
}
