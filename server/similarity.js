import { createHash, randomBytes, randomInt, randomUUID } from 'node:crypto'
import { DOCUMENT_MAX_BYTES, DOCUMENT_MAX_WORDS, DOCUMENT_MIN_WORDS, ORDER_RETENTION_DAYS, documentError, normalizeDocument } from '../src/lib/similarityLimits.js'

const isToken = (value) => typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
const orderKey = (token) => 'order:' + token
const callbackKey = (secret) => 'callback:' + secret
const ready = (order) => [200, {
  state: order.state,
  orderCode: order.orderCode,
  amount: order.amount,
  checkoutUrl: order.state === 'awaiting-payment' ? order.checkoutUrl : undefined,
  canRetry: order.state === 'submitting' && order.retryAt <= Date.now(),
  report: order.report,
}]
const invalid = (message) => [400, { message }]
const isWordCount = (value) => Number.isSafeInteger(value) && value >= 0

function sanitizeReport(body) {
  const providerScore = body.results?.score
  const score = providerScore?.aggregatedScore
  if (typeof score !== 'number' || score < 0 || score > 100 || !Number.isFinite(score)) return null
  const totalWords = body.scannedDocument?.totalWords
  const breakdown = [providerScore.identicalWords, providerScore.minorChangedWords, providerScore.relatedMeaningWords].every(isWordCount)
    ? { identical: providerScore.identicalWords, minorChanges: providerScore.minorChangedWords, relatedMeaning: providerScore.relatedMeaningWords }
    : undefined

  const sources = []
  const urls = new Set()
  const candidates = Array.isArray(body.results.internet) ? body.results.internet : []
  const ranked = candidates.slice(0, 100).sort((left, right) => (right?.matchedWords ?? 0) - (left?.matchedWords ?? 0))
  for (const source of ranked) {
    if (!source || typeof source.url !== 'string' || source.url.length > 2048) continue
    try {
      const url = new URL(source.url)
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || urls.has(url.href)) continue
      urls.add(url.href)
      sources.push({
        url: url.href,
        title: typeof source.title === 'string' ? source.title.slice(0, 180) : url.hostname,
        matchedWords: isWordCount(source.matchedWords) ? source.matchedWords : undefined,
      })
    } catch {
      continue
    }
    if (sources.length === 20) break
  }
  return {
    score,
    sources,
    ...(isWordCount(totalWords) ? { totalWords } : {}),
    ...(breakdown ? { breakdown } : {}),
  }
}

export function createSimilarityService({ config, store, payment, scanner }) {
  async function createOrder(token, body) {
    const key = orderKey(token)
    const existing = await store.get(key)
    if (existing) return ready(existing)
    if (typeof body.documentDigest !== 'string' || !/^[0-9a-f]{64}$/.test(body.documentDigest) ||
      !Number.isInteger(body.wordCount) || body.wordCount < DOCUMENT_MIN_WORDS || body.wordCount > DOCUMENT_MAX_WORDS) {
      return invalid('Hãy kiểm tra nội dung tài liệu trước khi tạo đơn thanh toán.')
    }
    if (!await store.allowNewCheckout()) return [429, { message: 'Đang có nhiều lượt truy cập. Vui lòng thử lại sau một phút.' }]

    const order = {
      state: 'creating',
      orderCode: randomInt(1_000_000_000_000, 9_999_999_999_999),
      amount: config.price,
      createdAt: Date.now(),
      fingerprint: body.documentDigest,
    }
    if (!await store.create(key, order)) return ready(await store.get(key))

    try {
      const checkoutUrl = await payment.create(order, token)
      const next = { ...order, state: 'awaiting-payment', checkoutUrl }
      return ready(await store.replace(key, order, next) ? next : await store.get(key))
    } catch {
      // The merchant may have registered the order before a timeout. Recover using its original order code.
      return ready(order)
    }
  }

  async function readOrder(token, order) {
    if (!['creating', 'awaiting-payment'].includes(order.state)) return ready(order)
    if (order.state === 'creating' && Date.now() - order.createdAt < 15_000) return ready(order)

    const next = { ...order, ...await payment.status(order) }
    return ready(await store.replace(orderKey(token), order, next) ? next : await store.get(orderKey(token)))
  }

  async function startScan(token, order, body) {
    const key = orderKey(token)
    if (order.state !== 'paid' && !(order.state === 'submitting' && order.retryAt <= Date.now())) return ready(order)
    if (body.consent !== true) return invalid('Bạn cần đồng ý gửi tài liệu cho Copyleaks.')
    const problem = documentError(body.text)
    if (problem) return invalid(problem)

    const text = normalizeDocument(body.text)
    const fingerprint = createHash('sha256').update(text).digest('hex')
    if (order.fingerprint && order.fingerprint !== fingerprint) return invalid('Nội dung phải khớp với văn bản lúc tạo đơn. Hãy chọn lại đúng tệp hoặc dán lại văn bản đã dùng.')

    const next = {
      ...order,
      state: 'submitting',
      scanId: order.scanId ?? randomUUID(),
      callbackSecret: order.callbackSecret ?? randomBytes(24).toString('hex'),
      fingerprint,
      retryAt: Date.now() + 35_000,
    }
    const indexKey = callbackKey(next.callbackSecret)
    await store.create(indexKey, token)
    if (!await store.replace(key, order, next)) return ready(await store.get(key))

    try {
      await scanner.submit({ scanId: next.scanId, callbackSecret: next.callbackSecret, text })
    } catch {
      const retry = { ...next, retryAt: Date.now() }
      await store.replace(key, next, retry)
      return ready(await store.get(key))
    }

    const scanning = { ...next, state: 'scanning' }
    return ready(await store.replace(key, next, scanning) ? scanning : await store.get(key))
  }

  async function callback(event, body) {
    const secret = body.developerPayload
    if (typeof secret !== 'string' || !/^[0-9a-f]{48}$/.test(secret)) return [403, { message: 'Webhook không hợp lệ.' }]
    const token = await store.get(callbackKey(secret))
    if (!token) return [403, { message: 'Webhook không hợp lệ.' }]
    const key = orderKey(token)
    const order = await store.get(key)
    if (!order || order.callbackSecret !== secret) return [403, { message: 'Webhook không hợp lệ.' }]
    if (body.scannedDocument?.scanId && body.scannedDocument.scanId !== order.scanId) return [403, { message: 'Webhook không hợp lệ.' }]
    if (!['submitting', 'scanning'].includes(order.state)) return [200, { ok: true }]

    const report = event === 'completed' && body.status === 0 ? sanitizeReport(body) : null
    const failed = event === 'error' && body.status === 1
    if (event === 'completed' && !report) return invalid('Báo cáo chưa hợp lệ.')
    if (!report && !failed) return [200, { ok: true }]

    const next = { ...order, state: report ? 'complete' : 'failed', report, fingerprint: undefined }
    if (!await store.replace(key, order, next)) {
      const latest = await store.get(key)
      if (latest && ['submitting', 'scanning'].includes(latest.state)) return [503, { message: 'Vui lòng gửi lại webhook.' }]
    }
    return [200, { ok: true }]
  }

  return async function handle({ method, action, event, origin, body }) {
    if (method === 'GET' && !action) {
      return [200, { enabled: true, price: config.price, maxBytes: DOCUMENT_MAX_BYTES, maxWords: DOCUMENT_MAX_WORDS, retentionDays: ORDER_RETENTION_DAYS }]
    }
    if (method !== 'POST' || !body || typeof body !== 'object') return invalid('Yêu cầu không hợp lệ.')
    if (action === 'callback') return callback(event, body)
    if (origin && origin !== config.origin) return [403, { message: 'Nguồn yêu cầu không hợp lệ.' }]

    const token = body.token
    if (!isToken(token)) return invalid('Mã truy cập đơn không hợp lệ.')
    if (action === 'create') return createOrder(token, body)
    const order = await store.get(orderKey(token))
    if (!order) return [404, { message: 'Đơn đã hết hạn hoặc không tồn tại.' }]
    if (action === 'status') return readOrder(token, order)
    if (action === 'scan') return startScan(token, order, body)
    return invalid('Yêu cầu không hợp lệ.')
  }
}
