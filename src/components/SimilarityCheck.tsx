import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '../config/site'
import { documentError, DOCUMENT_MAX_BYTES } from '../lib/similarityLimits.js'
import { siteHref } from '../lib/siteRoutes'
import { Icon } from './Icon'

type Settings = { enabled: false } | { enabled: true; price: number; maxWords: number; retentionDays: number }
type Report = { score: number; sources: { url: string; title: string; matchedWords?: number }[] }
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
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const picking = useRef(0)
  const running = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    void request<Settings>('', undefined, controller.signal)
      .then(setSettings)
      .catch(() => { if (!controller.signal.aborted) setSettings({ enabled: false }) })
    return () => controller.abort()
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
    const selection = ++picking.current
    setText('')
    setFileName('')
    setMessage('')
    if (!file) return
    if (!/\.txt$/i.test(file.name) || file.size > DOCUMENT_MAX_BYTES) {
      setMessage('Chọn tệp .txt mã hóa UTF-8 có dung lượng tối đa 48 KB.')
      return
    }
    try {
      const contents = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()).trim()
      if (selection !== picking.current) return
      const problem = documentError(contents)
      if (problem) {
        setMessage(problem)
        return
      }
      setText(contents)
      setFileName(file.name)
    } catch {
      if (selection === picking.current) setMessage('Không đọc được văn bản UTF-8 từ tệp này.')
    }
  }

  const run = async (action: 'create' | 'status' | 'scan') => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setMessage('')
    try {
      const orderToken = token || window.crypto.randomUUID()
      if (!token) {
        setToken(orderToken)
        window.history.replaceState(null, '', '#/kiem-tra-tuong-dong?don=' + orderToken)
      }
      const data = action === 'scan' ? { token: orderToken, consent, text } : { token: orderToken }
      setOrder(await request<Order>(action, data))
      if (action === 'scan') setText('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : defaultError)
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  const reset = () => {
    ++picking.current
    setOrder(null)
    setToken('')
    setConsent(false)
    setText('')
    setFileName('')
    setMessage('')
    window.history.replaceState(null, '', '#/kiem-tra-tuong-dong')
  }

  const showDocument = !order || order.state === 'paid' || order.canRetry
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
              <p>Mỗi lượt nhận một tệp văn bản UTF-8 (.txt), từ 30 đến {settings.maxWords.toLocaleString('vi-VN')} từ. Kết quả trên Luuiw có thể mở lại trong {settings.retentionDays} ngày bằng liên kết đơn.</p>
              {order && <p aria-live="polite"><strong>{stateLabel[order.state]}</strong> · Mã đơn {order.orderCode}</p>}
            </div>
            {showDocument && <div className="field similarity-file">
              <label htmlFor="similarity-document">Tài liệu cần kiểm tra</label>
              <input key={token && order?.state} accept=".txt,text/plain" id="similarity-document" type="file" disabled={busy} onChange={(event) => void pickFile(event.target.files?.[0])} />
              {fileName && <p>Đã đọc tệp {fileName}</p>}
              <div className="consent-field">
                <input checked={consent} id="similarity-consent" type="checkbox" disabled={busy} onChange={(event) => setConsent(event.target.checked)} />
                <label htmlFor="similarity-consent">Tôi có quyền xử lý tài liệu này và đồng ý gửi văn bản cho <a href="https://copyleaks.com/privacy-policy" target="_blank" rel="noopener noreferrer">Copyleaks</a> sau khi giao dịch được xác nhận. Luuiw giữ mã giao dịch và bản tóm tắt kết quả để tôi mở lại báo cáo.</label>
              </div>
            </div>}
            {message && <p className="field-error" role="alert">{message}</p>}
            <div className="modal-actions">
              {!order && <button className="button button--primary" disabled={busy || !text || !consent} type="button" onClick={() => void run('create')}>Tạo đơn thanh toán</button>}
              {order?.checkoutUrl && <a className="button button--primary" href={order.checkoutUrl} rel="noreferrer">Thanh toán qua payOS <Icon name="external" size={17} /></a>}
              {(order?.state === 'paid' || order?.canRetry) && <button className="button button--primary" disabled={busy || !text || !consent} type="button" onClick={() => void run('scan')}>{order.canRetry ? 'Gửi lại tài liệu' : 'Gửi tài liệu đối chiếu'}</button>}
              {token && order?.state !== 'complete' && <button className="button button--ghost" disabled={busy} type="button" onClick={() => void run('status')}>Kiểm tra trạng thái</button>}
              {order?.state === 'cancelled' && <button className="button button--ghost" type="button" onClick={reset}>Tạo đơn mới</button>}
            </div>
            {order?.state === 'awaiting-payment' && <p className="toolkit-footnote">Sau khi thanh toán, bạn có thể cần chọn lại tệp trước khi gửi. Hãy giữ đường dẫn đơn để kiểm tra trạng thái.</p>}
            {order?.state === 'submitting' && order.canRetry && <p className="toolkit-footnote">Chọn lại tệp đã dùng và gửi lại bằng đơn hiện tại. Lượt gửi lại dùng cùng mã kiểm tra.</p>}
            {order?.state === 'failed' && <p className="similarity-state">Liên hệ <a href={siteConfig.zaloUrl} target="_blank" rel="noopener noreferrer">Zalo Luuiw</a> hoặc <a href={'mailto:' + siteConfig.email}>email hỗ trợ</a> và cung cấp mã đơn để yêu cầu hoàn tiền.</p>}
            {order?.report && <section className="similarity-report">
              <h2>Tóm tắt báo cáo</h2>
              <p className="gpa-big-number">{order.report.score.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</p>
              <p>Tỷ lệ văn bản trùng hoặc tương đồng theo kết quả Copyleaks. Hãy kiểm tra từng nguồn và ngữ cảnh trích dẫn.</p>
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
