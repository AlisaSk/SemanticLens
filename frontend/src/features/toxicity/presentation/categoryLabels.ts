import { ToxicityCategory } from '../domain/entities/ToxicityCategory'

export const CATEGORY_LABELS: Record<ToxicityCategory, string> = {
  [ToxicityCategory.Toxic]: 'Toxic',
  [ToxicityCategory.SevereToxic]: 'Severe toxic',
  [ToxicityCategory.Obscene]: 'Obscene',
  [ToxicityCategory.Threat]: 'Threat',
  [ToxicityCategory.Insult]: 'Insult',
  [ToxicityCategory.IdentityHate]: 'Identity hate',
}
