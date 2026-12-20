import { useEffect, useId, useRef, useState } from 'react'
import { readSimilarityDocument } from '../lib/readSimilarityDocument'
import { siteHref } from '../lib/siteRoutes'
import { MAX_REVIEW_CHARACTERS, reviewCategories, reviewWordCount, reviewWriting, type ReviewCategory, type ReviewFinding } from '../lib/writingReview'
import { Icon } from './Icon'

const example = [
  'Trong bối cảnh học trực tuyến, thư viện đóng vai trò quan trọng đối với việc tự học của sinh viên. Theo nhiều báo cáo, 42% sinh viên ưu tiên sử dụng thư viện khi cần tập trung.',
  'Nhóm khảo sát sinh viên năm nhất tại thư viện. Nhóm khảo sát sinh viên năm nhất tại thư viện. Kết quả  được trình bày ở bảng 1.',
].join('\n\n')

const categoryKeys = Object.keys(reviewCategories) as ReviewCategory[]
const pageSize = 12
const number = (value: number) => value.toLocaleString('vi-VN')

export function WritingReview() {
  const baseId = useId()
  const editor = useRef<HTMLTextAreaElement>(null)
  const filePicker = useRef<HTMLInputElement>(null)
  const read = useRef<AbortController | null>(null)
  const [text, setText] = useState('')
  const [review, setReview] = useState<ReturnType<typeof reviewWriting> | null>(null)
  const [category, setCategory] = useState<ReviewCategory | 'all'>('all')
  const [page, setPage] = useState(1)
  const [undo, setUndo] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => () => read.current?.abort(), [])

  const updateText = (value: string) => {
    setText(value)
    setReview(null)
    setUndo(null)
    setNotice('')
    setPage(1)
  }

  const inspect = () => {
    if (!text.trim() || text.length > MAX_REVIEW_CHARACTERS) return
    setReview(reviewWriting(text))
    setCategory('all')
    setPage(1)
    setNotice('')
  }

  const openFile = async (file: File) => {
    read.current?.abort()
    const controller = new AbortController()
    read.current = controller
    setReading(true)
    setNotice('')
    try {
      const result = await readSimilarityDocument(file, controller.signal)
      if (controller.signal.aborted) return
      if (!result.text.trim()) {
        setNotice('Tệp không có chữ đọc được. Hãy dùng PDF có thể chọn chữ hoặc dán văn bản đã nhận dạng.')
        return
      }
      if (result.text.length > MAX_REVIEW_CHARACTERS) {
        setNotice('Tệp vượt 40.000 ký tự. Hãy chọn từng phần văn bản để rà soát.')
        return
      }
      updateText(result.text)
      setNotice(result.textlessPages.length
        ? 'Đã đọc phần có chữ. Trang ' + result.textlessPages.join(', ') + ' không có văn bản đọc được.'
        : 'Đã đọc tệp. Hãy xem lại phần văn bản trước khi rà soát.')
    } catch (error) {
      if (!controller.signal.aborted) {
        setNotice(error instanceof Error && /^(Chọn tệp|Tệp phải|PDF có tối đa)/.test(error.message)
          ? error.message
          : 'Không đọc được tệp. Hãy thử tệp Word, PDF có chữ, TXT UTF-8 hoặc dán văn bản.')
      }
    } finally {
      if (!controller.signal.aborted) setReading(false)
    }
  }

  const selectText = (finding: ReviewFinding) => {
    const input = editor.current
    if (!input) return
    input.focus()
    input.setSelectionRange(finding.start, finding.end)
  }

  const applyFix = (finding: ReviewFinding) => {
    if (finding.replacement === undefined) return
    const nextText = text.slice(0, finding.start) + finding.replacement + text.slice(finding.end)
    setUndo(text)
    setText(nextText)
    setReview(reviewWriting(nextText))
    setPage(1)
    setNotice('Đã sửa khoảng trắng.')
  }

  const copy = async (value: string, success: string, fallback: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setNotice(success)
    } catch {
      setNotice(fallback)
    }
  }

  const downloadReview = () => {
    if (!review) return
    const lines = review.findings.map((item) =>
      'Đoạn ' + item.paragraph + ' · ' + reviewCategories[item.category] + ' · ' + item.title + '\n' +
      item.excerpt + '\n' + item.advice)
    const content = [
      'RÀ SOÁT CÁCH VIẾT · LUUIW',
      number(review.wordCount) + ' từ · ' + review.sentenceCount + ' câu · ' + review.paragraphCount + ' đoạn',
      'Gợi ý biên tập theo quy tắc. Báo cáo không đối chiếu nguồn bên ngoài.',
      ...lines,
    ].join('\n\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'luuiw-ra-soat.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const matching = review?.findings.filter((finding) => category === 'all' || finding.category === category) ?? []
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize))

  return (
    <div className="toolkit-card writing-review" id="dao-van" role="tabpanel" aria-label="Rà soát cách viết">
      <div className="toolkit-grid">
        <section className="toolkit-main-panel" aria-labelledby={baseId + '-editor-title'}>
          <div className="toolkit-panel-header">
            <div>
              <h2 id={baseId + '-editor-title'}>Rà soát cách viết tiếng Việt</h2>
              <p>Nhập bài viết, xem những chỗ cần đọc lại và sửa trực tiếp trong văn bản.</p>
            </div>
          </div>
          <div className="review-actions">
            <button className="button button--small button--ghost" onClick={() => filePicker.current?.click()} disabled={reading} type="button"><Icon name="document" size={16} /> Mở tệp</button>
            <input ref={filePicker} hidden type="file" accept=".txt,.docx,.pdf" aria-label="Tệp văn bản cần rà soát" onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (file) void openFile(file)
            }} />
            <button className="button button--small button--ghost" onClick={() => updateText(example)} disabled={reading || Boolean(text)} type="button">Dán văn bản mẫu</button>
            {text && <button className="text-button" disabled={reading} type="button" onClick={() => updateText('')}>Xóa nội dung</button>}
          </div>
          <div className="field">
            <label htmlFor={baseId + '-editor'}>Nội dung bài viết cần kiểm tra</label>
            <textarea
              ref={editor}
              id={baseId + '-editor'}
              onChange={(event) => updateText(event.target.value)}
              value={text}
              rows={11}
              disabled={reading}
              placeholder="Dán bài viết hoặc mở tệp Word, PDF có chữ hay TXT."
              aria-describedby={baseId + '-length'}
            />
            <p id={baseId + '-length'} className={text.length > MAX_REVIEW_CHARACTERS ? 'field-error' : 'toolkit-footnote'}>
              {number(reviewWordCount(text))} từ · {number(text.length)}/{number(MAX_REVIEW_CHARACTERS)} ký tự
              {text.length > MAX_REVIEW_CHARACTERS && ' · Hãy chia bài thành các phần ngắn hơn.'}
            </p>
          </div>
          <div className="review-actions">
            <button className="button button--primary" disabled={reading || !text.trim() || text.length > MAX_REVIEW_CHARACTERS} onClick={inspect} type="button"><Icon name="scan" size={18} /> Rà soát văn bản</button>
            {text && <button type="button" className="button button--ghost" onClick={() => void copy(text, 'Đã sao chép văn bản.', 'Bạn có thể chọn và sao chép trực tiếp trong ô văn bản.')}><Icon name="copy" size={16} /> Sao chép văn bản</button>}
            {undo !== null && <button type="button" className="text-button" onClick={() => {
              setText(undo)
              setReview(reviewWriting(undo))
              setUndo(null)
              setPage(1)
              setNotice('Đã hoàn tác lần sửa gần nhất.')
            }}>Hoàn tác</button>}
          </div>
          <p role="status" className="toolkit-footnote">{reading ? 'Đang đọc tệp trên thiết bị của bạn…' : notice}</p>
        </section>

        <section className="toolkit-sidebar-panel review-sidebar" aria-labelledby={baseId + '-results-title'}>
          <div className="plagiarism-result-card">
            <h2 id={baseId + '-results-title'}>Kết quả rà soát</h2>
            {review ? (
              <>
                <p className="review-summary" role="status">{number(review.findings.length)} gợi ý · {number(review.sentenceCount)} câu · {number(review.paragraphCount)} đoạn</p>
                {review.findings.length === 0 ? <p>Bộ quy tắc hiện tại chưa tìm thấy chỗ cần xem lại.</p> : (
                  <>
                    <div className="review-actions" role="group" aria-label="Lọc gợi ý">
                      <button className="category-pill" type="button" aria-pressed={category === 'all'} onClick={() => { setCategory('all'); setPage(1) }}>Tất cả</button>
                      {categoryKeys.map((key) => {
                        const count = review.findings.filter((item) => item.category === key).length
                        return <button className="category-pill" key={key} type="button" aria-pressed={category === key} onClick={() => { setCategory(key); setPage(1) }}>{reviewCategories[key]} <small>{count}</small></button>
                      })}
                    </div>
                    {matching.length === 0 && <p>Chưa có gợi ý trong mục này.</p>}
                    <ul className="review-findings">
                      {matching.slice((page - 1) * pageSize, page * pageSize).map((finding) => (
                        <li key={finding.id}>
                          <p className="review-location">Đoạn {finding.paragraph} · {reviewCategories[finding.category]}</p>
                          <h3>{finding.title}</h3>
                          <blockquote>{finding.excerpt}</blockquote>
                          <p>{finding.advice}</p>
                          <div className="review-actions">
                            <button className="text-button" type="button" onClick={() => selectText(finding)}>Chọn trong bài</button>
                            {finding.replacement !== undefined && <button className="text-button" type="button" onClick={() => applyFix(finding)}>Sửa khoảng trắng</button>}
                          </div>
                        </li>
                      ))}
                    </ul>
                    {pageCount > 1 && <div className="review-actions" role="group" aria-label="Trang gợi ý">
                      <button className="button button--small button--ghost" type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Trước</button>
                      <span aria-live="polite">{page}/{pageCount}</span>
                      <button className="button button--small button--ghost" type="button" disabled={page === pageCount} onClick={() => setPage(page + 1)}>Sau</button>
                    </div>}
                    <button className="button button--small button--ghost" type="button" onClick={downloadReview}>Tải danh sách gợi ý</button>
                  </>
                )}
              </>
            ) : <p>Gợi ý sẽ xuất hiện theo nhóm dẫn nguồn, diễn đạt, lặp ý và trình bày.</p>}
            <p className="toolkit-footnote">Văn bản được xử lý trên thiết bị. Công cụ rà soát theo quy tắc và không tính tỷ lệ tương đồng.</p>
          </div>
          <div className="review-actions">
            <button className="text-button" type="button" onClick={() => void copy(
              new URL(siteHref('cong-cu/ra-soat-van-ban/'), window.location.origin).href,
              'Đã sao chép liên kết công cụ.',
              'Bạn có thể sao chép địa chỉ trang rà soát từ thanh địa chỉ.',
            )}>Sao chép liên kết công cụ</button>
          </div>
        </section>
      </div>
    </div>
  )
}
