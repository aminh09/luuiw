import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '../config/site'
import { documentError, documentWordCount, normalizeDocument } from '../lib/similarityLimits.js'
import { documentDigest, readSimilarityDocument } from '../lib/readSimilarityDocument'
import { siteHref } from '../lib/siteRoutes'
import { Icon } from './Icon'

type Settings = { enabled: false } | { enabled: true; price: number; maxWords: number; retentionDays: number }
type Report = {
  score: number
  totalWords?: number
  breakdown?: { identical: number; minorChanges: number; relatedMeaning: number }
  sources: { url: string; title: string; matchedWords?: number }[]
}
type Order = {
  state: 'creating' | 'awaiting-payment' | 'paid' | 'submitting' | 'scanning' | 'complete' | 'failed' | 'cancelled'
  orderCode: number
  amount: number
  checkoutUrl?: string
  canRetry?: boolean
  report?: Report
}

const defaultError = 'Không nhận được phản hồi. Hãy thử kiểm tra lại đơn.'
const priceLabel = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

async function request<T>(action = '', body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/similarity' + (action ? '?action=' + action : ''), {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
    signal,
    cache: 'no-store',
  })
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error(defaultError)
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || defaultError)
  return data as T
}

const stateLabel: Record<Order['state'], string> = {
  creating: 'Đang tạo liên kết thanh toán',
  'awaiting-payment': 'Đang chờ thanh toán',
  paid: 'Đã xác nhận thanh toán',
  submitting: 'Đang chuyển tài liệu',
  scanning: 'Đang đối chiếu nguồn',
  complete: 'Đã có báo cáo',
  failed: 'Chưa có báo cáo do lỗi xử lý',
  cancelled: 'Đơn đã hết hạn hoặc bị hủy',
}

export function SimilarityCheck() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [token, setToken] = useState(() => new URLSearchParams(window.location.hash.split('?')[1]).get('don') ?? '')
  const [order, setOrder] = useState<Order | null>(null)
  const [fileName, setFileName] = useState('')
  const [text, setText] = useState('')
  const [textlessPages, setTextlessPages] = useState<number[]>([])
  const [reading, setReading] = useState(false)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const picking = useRef<AbortController | null>(null)
  const running = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    void request<Settings>('', undefined, controller.signal)
      .then(setSettings)
      .catch(() => { if (!controller.signal.aborted) setSettings({ enabled: false }) })
    return () => {
      controller.abort()
      picking.current?.abort()
    }
  }, [])

  const pendingStatus = order?.state === 'creating' || order?.state === 'awaiting-payment' ||
    order?.state === 'submitting' || order?.state === 'scanning'

  useEffect(() => {
    if (!token || !settings?.enabled || busy || (order && !pendingStatus)) return
    const controller = new AbortController()
    let checking = false
    const check = async () => {
      if (checking) return
      checking = true
      try {
        const result = await request<Order>('status', { token }, controller.signal)
        if (!controller.signal.aborted) {
          setOrder(result)
          setMessage('')
        }
      } catch (error) {
        if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : defaultError)
      } finally {
        checking = false
      }
    }
    if (!order) void check()
    const interval = window.setInterval(() => void check(), 8_000)
    return () => {
      controller.abort()
      window.clearInterval(interval)
    }
  }, [token, settings?.enabled, busy, order, pendingStatus])

  const pickFile = async (file?: File) => {
    picking.current?.abort()
    const controller = new AbortController()
    picking.current = controller
    setText('')
    setFileName('')
    setConsent(false)
    setTextlessPages([])
    setMessage('')
    setReading(Boolean(file))
    if (!file) return
    try {
      const contents = await readSimilarityDocument(file, controller.signal)
      if (controller.signal.aborted) return
      setText(contents.text)
      setTextlessPages(contents.textlessPages)
      setFileName(file.name)
      if (!contents.text && contents.textlessPages.length) {
        setMessage('PDF không có lớp văn bản để đối chiếu. Hãy dùng bản PDF có thể chọn chữ hoặc dán nội dung cần kiểm tra.')
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const exactMessage = error instanceof Error && /^(Chọn tệp|Tệp phải|PDF có tối đa)/.test(error.message)
        setMessage(exactMessage ? error.message : 'Không đọc được nội dung từ tệp này. Hãy thử bản có thể chọn chữ hoặc dán văn bản.')
      }
    } finally {
      if (!controller.signal.aborted) setReading(false)
    }
  }

  const run = async (action: 'create' | 'status' | 'scan') => {
    if (running.current) return
    if (action !== 'status' && (reading || documentError(text) || !consent)) return
    running.current = true
    setBusy(true)
    setMessage('')
    try {
      const orderToken = token || window.crypto.randomUUID()
      if (!token) {
        setToken(orderToken)
        window.history.replaceState(null, '', '#/kiem-tra-tuong-dong?don=' + orderToken)
      }
      const data: { token: string; consent?: boolean; text?: string; documentDigest?: string; wordCount?: number } = { token: orderToken }
      if (action === 'create') {
        data.documentDigest = await documentDigest(text)
        data.wordCount = documentWordCount(text)
      } else if (action === 'scan') {
        data.consent = consent
        data.text = normalizeDocument(text)
      }
      const result = await request<Order>(action, data)
      setOrder(result)
      if (action === 'scan' && ['scanning', 'complete'].includes(result.state)) setText('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : defaultError)
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  const reset = () => {
    picking.current?.abort()
    setOrder(null)
    setToken('')
    setConsent(false)
    setText('')
    setFileName('')
    setTextlessPages([])
    setReading(false)
    setMessage('')
    window.history.replaceState(null, '', '#/kiem-tra-tuong-dong')
  }

  const showDocument = !order || order.state === 'paid' || order.canRetry
  const textError = text ? documentError(text) : ''
  const canSubmitDocument = Boolean(text && !textError && consent && !reading && !busy)
  return (
    <section className="section similarity-section">
      <div className="container narrow">
        <a className="back-link" href={siteHref('#cong-cu')}><Icon name="arrow-right" size={17} /> Công cụ học tập</a>
        <article className="detail-card">
          <p className="eyebrow">Đối chiếu nguồn</p>
          <h1>Kiểm tra tương đồng</h1>
          <p className="detail-summary">Đối chiếu tài liệu với các nguồn do Copyleaks tìm thấy. Báo cáo hỗ trợ kiểm tra và bổ sung trích dẫn.</p>
          {settings === null && <p className="similarity-state" role="status">Đang kiểm tra trạng thái dịch vụ…</p>}
          {settings?.enabled === false && <div className="similarity-state">
            <strong>Luuiw chưa mở nhận đơn kiểm tra tương đồng.</strong>
            <p><a href={siteHref('#dao-van')}>Dùng công cụ rà soát cách viết miễn phí</a></p>
          </div>}
          {settings?.enabled && <>
            <div className="similarity-state">
              <strong>{priceLabel(order?.amount ?? settings.price)} mỗi lượt</strong>
              <p>Dùng Word (.docx), PDF có thể chọn chữ, TXT UTF-8 hoặc dán văn bản. Mỗi lượt kiểm tra từ 30 đến {settings.maxWords.toLocaleString('vi-VN')} từ. Báo cáo được giữ {settings.retentionDays} ngày.</p>
              {order && <p aria-live="polite"><strong>{stateLabel[order.state]}</strong> · Mã đơn {order.orderCode}</p>}
            </div>
            {showDocument && <div className="field similarity-file">
              <label htmlFor="similarity-document">Tài liệu cần kiểm tra</label>
              <input key={token && order?.state} accept=".txt,.docx,.pdf,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" id="similarity-document" type="file" disabled={busy} onChange={(event) => void pickFile(event.target.files?.[0])} />
              {reading && <p role="status">Đang đọc tệp trên thiết bị của bạn…</p>}
              {fileName && <p>Đã đọc tệp {fileName}</p>}
              {textlessPages.length > 0 && <p className="field-error">Trang {textlessPages.join(', ')} không có chữ đọc được. Kiểm tra nội dung bên dưới trước khi tiếp tục.</p>}
              <div className="similarity-preview">
                <label htmlFor="similarity-text">Văn bản sẽ được đối chiếu</label>
                <textarea id="similarity-text" rows={8} value={text} disabled={busy || reading} onChange={(event) => {
                  setText(event.target.value)
                  setConsent(false)
                  setMessage('')
                  setFileName('')
                }} />
                <p className="toolkit-footnote">{documentWordCount(text).toLocaleString('vi-VN')} từ tính theo khoảng trắng. Hãy xem lại nội dung trước khi trả phí.</p>
                {textError && <p className="field-error">{textError}</p>}
              </div>
              <div className="consent-field">
                <input checked={consent} id="similarity-consent" type="checkbox" disabled={busy} onChange={(event) => setConsent(event.target.checked)} />
                <label htmlFor="similarity-consent">Tôi có quyền xử lý tài liệu này và đồng ý gửi văn bản cho <a href="https://copyleaks.com/privacy-policy" target="_blank" rel="noopener noreferrer">Copyleaks</a> sau khi giao dịch được xác nhận. Luuiw giữ mã giao dịch và bản tóm tắt kết quả để tôi mở lại báo cáo.</label>
              </div>
            </div>}
            {message && <p className="field-error" role="alert">{message}</p>}
            <div className="modal-actions">
              {!order && <button className="button button--primary" disabled={!canSubmitDocument} type="button" onClick={() => void run('create')}>Tạo đơn thanh toán</button>}
              {order?.checkoutUrl && <a className="button button--primary" href={order.checkoutUrl} rel="noreferrer">Thanh toán qua payOS <Icon name="external" size={17} /></a>}
              {(order?.state === 'paid' || order?.canRetry) && <button className="button button--primary" disabled={!canSubmitDocument} type="button" onClick={() => void run('scan')}>{order.canRetry ? 'Gửi lại tài liệu' : 'Gửi tài liệu đối chiếu'}</button>}
              {token && order?.state !== 'complete' && <button className="button button--ghost" disabled={busy} type="button" onClick={() => void run('status')}>Kiểm tra trạng thái</button>}
              {order?.state === 'cancelled' && <button className="button button--ghost" type="button" onClick={reset}>Tạo đơn mới</button>}
            </div>
            {order?.state === 'awaiting-payment' && <p className="toolkit-footnote">Sau khi thanh toán, chọn lại cùng tệp hoặc dán đúng văn bản đã xem trước. Hãy giữ liên kết đơn để mở lại kết quả.</p>}
            {order?.state === 'submitting' && order.canRetry && <p className="toolkit-footnote">Chọn lại tệp đã dùng và gửi lại bằng đơn hiện tại. Lượt gửi lại dùng cùng mã kiểm tra.</p>}
            {order?.state === 'failed' && <p className="similarity-state">Liên hệ <a href={siteConfig.zaloUrl} target="_blank" rel="noopener noreferrer">Zalo Luuiw</a> hoặc <a href={'mailto:' + siteConfig.email}>email hỗ trợ</a> và cung cấp mã đơn để yêu cầu hoàn tiền.</p>}
            {order?.report && <section className="similarity-report">
              <h2>Tóm tắt báo cáo</h2>
              <p className="gpa-big-number">{order.report.score.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</p>
              <p>Tỷ lệ văn bản trùng hoặc tương đồng theo kết quả Copyleaks. Hãy kiểm tra từng nguồn và ngữ cảnh trích dẫn.</p>
              {order.report.totalWords !== undefined && <p>Số từ đã đọc theo Copyleaks {order.report.totalWords.toLocaleString('vi-VN')}</p>}
              {order.report.breakdown && (
                <dl className="similarity-breakdown">
                  <div><dt>Trùng nguyên văn</dt><dd>{order.report.breakdown.identical.toLocaleString('vi-VN')} từ</dd></div>
                  <div><dt>Thay đổi nhỏ</dt><dd>{order.report.breakdown.minorChanges.toLocaleString('vi-VN')} từ</dd></div>
                  <div><dt>Gần nghĩa</dt><dd>{order.report.breakdown.relatedMeaning.toLocaleString('vi-VN')} từ</dd></div>
                </dl>
              )}
              <h3>Nguồn công khai tham khảo</h3>
              {order.report.sources.length > 0 ? <ol>{order.report.sources.map((source) => <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title || source.url}</a>
                {source.matchedWords !== undefined && <small> · {source.matchedWords} từ tương đồng</small>}
              </li>)}</ol> : <p>Báo cáo không có liên kết công khai để hiển thị.</p>}
            </section>}
          </>}
        </article>
      </div>
    </section>
  )
}
