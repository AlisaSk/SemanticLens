import { formatPercent } from '@/shared/presentation/lib/formatPercent'
import type { ToxicityScores } from '../../domain/entities/CommentAnalysis'
import { TOXICITY_CATEGORIES } from '../../domain/entities/ToxicityCategory'
import { CATEGORY_LABELS } from '../categoryLabels'

const HIGH_SCORE = 0.5

export function ScoreMeters({ scores }: { scores: ToxicityScores }) {
  return (
    <ul className="meters">
      {TOXICITY_CATEGORIES.map((category) => {
        const score = scores[category]
        const isHigh = score >= HIGH_SCORE
        return (
          <li key={category} className="meter-row">
            <span className="meter-label">{CATEGORY_LABELS[category]}</span>
            <div
              role="meter"
              aria-label={CATEGORY_LABELS[category]}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(score * 100)}
              className="meter-track"
            >
              <div
                className={isHigh ? 'meter-fill meter-fill-high' : 'meter-fill'}
                style={{ width: formatPercent(score) }}
              />
            </div>
            <span className="meter-value">{formatPercent(score)}</span>
          </li>
        )
      })}
    </ul>
  )
}
