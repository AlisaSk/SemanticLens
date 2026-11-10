export function buildCsvFile(content = 'comment_text\nhello\n', name = 'comments.csv'): File {
  return new File([content], name, { type: 'text/csv' })
}
