export const DOCUMENT_MAX_BYTES = 48_000
export const DOCUMENT_MAX_WORDS = 3_000
export const DOCUMENT_MIN_WORDS = 30
export const ORDER_RETENTION_DAYS = 30

export function normalizeDocument(text) {
  return text.replace(/\r\n?/g, '\n').normalize('NFC').trim()
}

export function documentWordCount(text) {
  const content = normalizeDocument(text)
  return content ? content.split(/\s+/u).length : 0
}

export function documentError(text) {
  if (typeof text !== 'string' || text.includes('\0') ||
    new TextEncoder().encode(text).length > DOCUMENT_MAX_BYTES) {
    return 'Phần văn bản cần kiểm tra có dung lượng tối đa 48 KB.'
  }

  const words = documentWordCount(text)
  if (words < DOCUMENT_MIN_WORDS || words > DOCUMENT_MAX_WORDS) {
    return 'Tài liệu cần từ 30 đến 3.000 từ tính theo khoảng trắng.'
  }
  if (!/\p{L}/u.test(text)) return 'Tài liệu cần có nội dung văn bản đọc được.'
  return ''
}
