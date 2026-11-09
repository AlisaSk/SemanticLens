import { formatPercent } from '@/shared/presentation/lib/formatPercent'
import type { BatchRow } from '../../domain/entities/CommentAnalysis'
import { TOXICITY_CATEGORIES } from '../../domain/entities/ToxicityCategory'
import { CATEGORY_LABELS } from '../categoryLabels'
import { Verdict } from './Verdict'

export function BatchResultsTable({ rows }: { rows: readonly BatchRow[] }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Comment</th>
            <th>Verdict</th>
            {TOXICITY_CATEGORIES.map((category) => (
              <th key={category}>{CATEGORY_LABELS[category]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.row}>
              <td>{row.row}</td>
              <td className="comment-cell">{row.text}</td>
              <td>
                <Verdict isToxic={row.isToxic} />
              </td>
              {TOXICITY_CATEGORIES.map((category) => (
                <td key={category}>{formatPercent(row.scores[category])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
