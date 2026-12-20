export type CitationFormat = 'apa' | 'ieee' | 'harvard'
export type SourceType = 'article' | 'book' | 'website'

interface CitationFields {
  format: CitationFormat
  type: SourceType
  author: string
  year: string
  title: string
  container: string
  url: string
  volume: string
  issue: string
  pages: string
}

export function citationUrl(input: string): string | null {
  const text = input.trim()
  if (!text) return ''
  const candidate = /^10\.\d{4,9}\/\S+$/i.test(text) ? 'https://doi.org/' + text : text
  try {
    const url = new URL(candidate)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export function formatCitation(fields: CitationFields): string {
  const { format, type } = fields
  const author = fields.author.trim()
  const year = fields.year.trim()
  const title = fields.title.trim().replace(/[.]$/, '')
  const container = fields.container.trim()
  const url = citationUrl(fields.url)
  if (!author || !title || !container || !/^(?:\d{4}|n\.d\.)$/.test(year) || url === null) return ''

  const volume = type === 'article' ? fields.volume.trim() : ''
  const issue = type === 'article' ? fields.issue.trim() : ''
  const pages = type === 'article' ? fields.pages.trim() : ''
  if (format === 'apa') {
    const source = [container, volume + (issue ? '(' + issue + ')' : ''), pages].filter(Boolean).join(', ')
    return author + (author.endsWith('.') ? ' ' : '. ') + '(' + year + '). ' + title + '. ' + source + '.' + (url ? ' ' + url : '')
  }
  const publicationDetails = [container, volume && 'vol. ' + volume, issue && 'no. ' + issue, pages && 'pp. ' + pages].filter(Boolean).join(', ')
  if (format === 'ieee') {
    const citedTitle = type === 'book' ? title + '.' : '"' + title + ',"'
    return author + ', ' + citedTitle + ' ' + publicationDetails + ', ' + year + '.' + (url ? ' [Online]. Available: ' + url : '')
  }
  const citedTitle = type === 'book' ? title + '.' : '‘' + title + '’,'
  return author + ' (' + year + ') ' + citedTitle + ' ' + publicationDetails + '.' + (url ? ' Available at: ' + url : '')
}
