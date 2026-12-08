import type { ModelOption } from '@/shared/domain/models/ModelCatalog'

/**
 * Index of the next available option from `fromIndex` in the given direction (no wrapping).
 * Stays at `fromIndex` when there is none; returns -1 when `fromIndex` is outside the list
 * and no option is available.
 */
export function findNextAvailableIndex(
  options: readonly ModelOption[],
  fromIndex: number,
  step: 1 | -1,
): number {
  for (let index = fromIndex + step; index >= 0 && index < options.length; index += step) {
    if (options[index]?.isAvailable) return index
  }
  return fromIndex >= 0 && fromIndex < options.length ? fromIndex : -1
}
