import { citationUrl, formatCitation } from './citations'

const article = {
  type: 'article' as const, author: 'Nguyễn, A.', title: 'Không gian học tập',
  year: '2024', container: 'Tạp chí Giáo dục', url: '10.1234/example', volume: '12', issue: '2', pages: '34–42',
}

it('chuẩn hóa DOI và giữ đầy đủ số tập, số kỳ và trang', () => {
  expect(formatCitation({ ...article, format: 'apa' })).toContain('Tạp chí Giáo dục, 12(2), 34–42. https://doi.org/10.1234/example')
  expect(formatCitation({ ...article, format: 'ieee' })).toContain('vol. 12, no. 2, pp. 34–42')
})

it('yêu cầu nguồn hợp lệ để tạo bản nháp', () => {
  expect(citationUrl('khong-phai-url')).toBeNull()
  expect(formatCitation({ ...article, format: 'harvard', year: '24' })).toBe('')
})
