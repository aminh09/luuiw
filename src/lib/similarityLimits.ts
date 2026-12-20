export const DOCUMENT_MAX_BYTES = 48_000
export const DOCUMENT_MAX_WORDS = 3_000
export const DOCUMENT_MIN_WORDS = 30
export const ORDER_RETENTION_DAYS = 30

export function documentError(text: unknown) {
  if (typeof text !== 'string' || text.includes('\0') ||
    new TextEncoder().encode(text).length > DOCUMENT_MAX_BYTES) {
    return 'Chọn tệp .txt mã hóa UTF-8 có dung lượng tối đa 48 KB.'
  }

  const content = text.trim()
  const words = content ? content.split(/\s+/).length : 0
  if (words < DOCUMENT_MIN_WORDS || words > DOCUMENT_MAX_WORDS) {
    return 'Tài liệu cần từ 30 đến 3.000 từ tính theo khoảng trắng.'
  }
  return ''
}
