export enum ToxicityCategory {
  Toxic = 'toxic',
  SevereToxic = 'severe_toxic',
  Obscene = 'obscene',
  Threat = 'threat',
  Insult = 'insult',
  IdentityHate = 'identity_hate',
}

export const TOXICITY_CATEGORIES: readonly ToxicityCategory[] = Object.values(ToxicityCategory)
