export const MAX_REVIEW_CHARACTERS = 40_000

export const reviewCategories = {
  sources: 'Dẫn nguồn',
  clarity: 'Diễn đạt',
  repetition: 'Lặp ý',
  typography: 'Trình bày',
} as const

export type ReviewCategory = keyof typeof reviewCategories

export interface ReviewFinding {
  id: string
  category: ReviewCategory
  paragraph: number
  start: number
  end: number
  excerpt: string
  title: string
  advice: string
  replacement?: string
}

const wordPattern = /[\p{L}\p{N}]+(?:[.,:/-][\p{L}\p{N}]+)*/gu
const referenceMarker = /\[\d+(?:\s*[,;–-]\s*\d+)*\]|\([^()\n]{1,120},\s*(?:(?:19|20)\d{2}[a-z]?|n\.d\.)\)|https?:\/\/[^\s)>]+/iu
const numericalClaim = /\d[\d.,]*\s*(?:%|phần trăm|triệu|tỷ|nghìn|ngàn|USD|VND|VNĐ|đồng)(?![\p{L}\p{N}])/iu
const vagueSource = /(?:theo\s+(?:nhiều|một số)\s+(?:nghiên cứu|báo cáo|khảo sát)|(?:nhiều|một số)\s+nghiên cứu\s+cho\s+thấy)/iu
const generalPhrase = /(^|[^\p{L}])(?:trong bối cảnh|đóng vai trò (?:quan trọng|then chốt)|để đạt được mục tiêu nêu trên|thực tiễn đã chứng minh|ngày càng phát triển)(?!\p{L})/iu
const abbreviation = /(?:^|[^\p{L}.])(?:p\.gs|pgs|gs|ts|ths|tp|vd|v\.v|et al)\.$/iu
const paragraphPattern = /[^\r\n]+(?:\r?\n(?![^\S\r\n]*\r?\n)[^\r\n]+)*/g

export function reviewWordCount(text: string): number {
  return text.match(wordPattern)?.length ?? 0
}

function sentences(paragraph: string) {
  const ranges: { start: number; end: number }[] = []
  let start = 0

  const addSentence = (end: number) => {
    const value = paragraph.slice(start, end)
    const excerpt = value.trim()
    if (excerpt) {
      const offset = start + value.length - value.trimStart().length
      ranges.push({ start: offset, end: offset + excerpt.length })
    }
    start = end
  }

  for (const punctuation of paragraph.matchAll(/[.!?…]+[”’"')\]]*(?=\s|$)/gu)) {
    const end = punctuation.index + punctuation[0].length
    const prefix = paragraph.slice(Math.max(0, end - 18), end)
    if (punctuation[0] === '.' && abbreviation.test(prefix)) continue
    addSentence(end)
  }
  addSentence(paragraph.length)
  return ranges
}

export function reviewWriting(text: string) {
  const findings: ReviewFinding[] = []
  const seenSentences = new Map<string, number>()
  let paragraphCount = 0
  let sentenceCount = 0

  for (const part of text.matchAll(paragraphPattern)) {
    const paragraph = part[0]
    if (!paragraph.trim()) continue
    paragraphCount += 1

    const add = (category: ReviewCategory, start: number, end: number, title: string, advice: string, replacement?: string) => {
      const absoluteStart = part.index + start
      const excerpt = replacement === undefined
        ? paragraph.slice(start, end)
        : paragraph.slice(Math.max(0, start - 14), end + 14)
      findings.push({
        id: category + '-' + absoluteStart + '-' + title,
        category, paragraph: paragraphCount, start: absoluteStart, end: part.index + end,
        excerpt, title, advice, replacement,
      })
    }

    for (const { start, end } of sentences(paragraph)) {
      const sentence = paragraph.slice(start, end)
      const wordCount = reviewWordCount(sentence)
      if (!wordCount) continue
      sentenceCount += 1
      const normalized = sentence.normalize('NFC')
      const following = paragraph.slice(end).match(/^\s*(?:\[\d+(?:\s*[,;–-]\s*\d+)*\]|\([^()\n]{1,120},\s*(?:(?:19|20)\d{2}[a-z]?|n\.d\.)\))/iu)
      if ((numericalClaim.test(normalized) || vagueSource.test(normalized)) && !referenceMarker.test(normalized) && !following) {
        add('sources', start, end, 'Kiểm tra nguồn dẫn', 'Ghi rõ tác giả hoặc tổ chức, năm và tài liệu gốc. Nếu đây là dữ liệu của bạn, hãy dẫn đến bảng hoặc phần phương pháp tương ứng.')
      }
      if (wordCount > 40) {
        add('clarity', start, end, 'Câu dài · ' + wordCount + ' từ', 'Tìm ý chính và tách phần giải thích hoặc ví dụ thành một câu riêng.')
      }
      if (generalPhrase.test(normalized)) {
        add('clarity', start, end, 'Cụm diễn đạt chung', 'Gọi tên đối tượng, địa điểm hoặc kết quả cụ thể mà câu đang nói đến.')
      }
      if (wordCount >= 6) {
        const sentenceKey = normalized.toLocaleLowerCase('vi').match(wordPattern)?.join(' ') ?? ''
        const previous = seenSentences.get(sentenceKey)
        if (previous !== undefined) {
          add('repetition', start, end, 'Câu lặp trong bài', 'Câu này đã xuất hiện ở đoạn ' + previous + '. Kiểm tra bạn có cần giữ cả hai lần không.')
        } else {
          seenSentences.set(sentenceKey, paragraphCount)
        }
      }
    }

    for (const match of paragraph.matchAll(/(?<=[\p{L}\p{M}\p{N}])[\t ]+(?=[,!?](?:\s|$))/gu)) {
      add('typography', match.index, match.index + match[0].length, 'Khoảng trắng trước dấu câu', 'Bỏ khoảng trắng trước dấu phẩy, dấu hỏi hoặc dấu chấm than.', '')
    }
    for (const match of paragraph.matchAll(/(?<=[\p{L}\p{M}]) {2,}(?=\p{L})/gu)) {
      add('typography', match.index, match.index + match[0].length, 'Nhiều dấu cách giữa các chữ', 'Giữ một dấu cách giữa hai chữ.', ' ')
    }
  }

  return {
    wordCount: reviewWordCount(text),
    paragraphCount,
    sentenceCount,
    findings: findings.sort((left, right) => left.start - right.start),
  }
}
