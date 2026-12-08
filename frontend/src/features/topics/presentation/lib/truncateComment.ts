const ELLIPSIS = '…'

/** Collapses whitespace and keeps only the beginning of long comments. */
export function truncateComment(text: string, maxLength: number): string {
  const singleLine = text.replace(/\s+/g, ' ').trim()
  if (singleLine.length <= maxLength) return singleLine
  return `${singleLine.slice(0, maxLength).trimEnd()}${ELLIPSIS}`
}
