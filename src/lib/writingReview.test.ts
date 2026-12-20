import { reviewWriting } from './writingReview'

it('giữ viết tắt, số thập phân và dấu tiếng Việt khi phân câu', () => {
  const text = 'PGS. Nguyễn An ghi nhận tỷ lệ 42,3% tại TP. Hà Nội (Nguyễn, 2024). Kết quả được kiểm tra lại.'
  const review = reviewWriting(text)
  expect(review.sentenceCount).toBe(2)
  expect(review.findings).toEqual([])
})

it('nhận nhiều gợi ý trên cùng câu và giữ vị trí gốc trong văn bản', () => {
  const text = 'Mở đầu.\r\n\r\nTrong bối cảnh khảo sát, 42% sinh viên chọn thư viện.'
  const review = reviewWriting(text)
  expect(review.paragraphCount).toBe(2)
  expect(review.findings.map(({ category }) => category)).toEqual(['sources', 'clarity'])
  for (const finding of review.findings) {
    expect(finding.paragraph).toBe(2)
    expect(text.slice(finding.start, finding.end)).toBe(finding.excerpt)
    expect(finding.replacement).toBeUndefined()
  }
})

it('nhận ra hình thức dẫn nguồn số, tác giả và liên kết', () => {
  expect(reviewWriting('42% sinh viên chọn thư viện. [2, 3]').findings).toEqual([])
  expect(reviewWriting('42% sinh viên chọn thư viện (Nguyễn, 2021).').findings).toEqual([])
  expect(reviewWriting('42% sinh viên chọn thư viện theo https://example.org.').findings).toEqual([])
  expect(reviewWriting('Theo nhiều báo cáo, sinh viên thích học tại thư viện.').findings[0]?.category).toBe('sources')
})

it('đánh dấu câu dài, câu lặp có khác kiểu dấu và lỗi khoảng trắng', () => {
  const sentence = 'Các sinh viên dùng thư viện vào buổi chiều'
  const long = Array.from({ length: 41 }, () => 'từ').join(' ')
  const result = reviewWriting(sentence + '.\n\n' + sentence.normalize('NFD') + '! ' + long + '. Hôm  nay anh học nhé ?')
  expect(result.findings.map(({ category }) => category)).toEqual(['repetition', 'clarity', 'typography', 'typography'])
  expect(result.findings.at(-1)?.replacement).toBe('')
})
