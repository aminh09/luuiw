// @vitest-environment node

import { randomUUID } from 'node:crypto'
import { createSimilarityService } from './similarity.js'
import { loadSimilarityConfig } from './similarityProviders.js'

const sample = 'Đây là văn bản dùng để kiểm tra chức năng, mô tả một quy trình học tập có chủ đề, phương pháp, kết quả, thảo luận và nguồn trích dẫn rõ ràng cho người đọc.'
const origin = 'https://example.test'

function fixture(initialPaymentState = 'awaiting-payment') {
  const rows = new Map()
  const store = {
    get: async (key) => rows.get(key) ?? null,
    create: async (key, value) => {
      if (rows.has(key)) return false
      rows.set(key, value)
      return true
    },
    replace: async (key, current, next) => {
      if (rows.get(key) !== current) return false
      rows.set(key, next)
      return true
    },
    allowNewCheckout: async () => true,
  }
  const payment = {
    create: vi.fn().mockResolvedValue('https://pay.payos.vn/web/example'),
    status: vi.fn().mockResolvedValue({ state: initialPaymentState }),
  }
  const scanner = { submit: vi.fn().mockResolvedValue(undefined) }
  const handle = createSimilarityService({ config: { price: 29000, origin }, store, payment, scanner })
  const token = randomUUID()
  const customer = (action, extra) => handle({ method: 'POST', action, origin, body: { token, ...extra } })
  const callback = (event, body) => handle({ method: 'POST', action: 'callback', event, body })
  return { customer, callback, scanner, payment, rows }
}

describe('paid similarity workflow', () => {
  it('charges only one checkout per order and withholds the document until confirmed payment', async () => {
    const { customer, scanner, payment } = fixture()
    const [, first] = await customer('create')
    const [, second] = await customer('create')
    expect(first).toEqual(second)
    expect(first.amount).toBe(29000)
    expect(payment.create).toHaveBeenCalledTimes(1)

    const [, order] = await customer('scan', { text: sample, consent: true })
    expect(order.state).toBe('awaiting-payment')
    expect(scanner.submit).not.toHaveBeenCalled()

    payment.status.mockResolvedValue({ state: 'paid' })
    expect((await customer('status'))[1].state).toBe('paid')
    await Promise.all([
      customer('scan', { text: sample, consent: true }),
      customer('scan', { text: sample, consent: true }),
    ])
    expect(scanner.submit).toHaveBeenCalledTimes(1)
    expect((await customer('status'))[1].state).toBe('scanning')
  })

  it('only accepts the scan callback with its secret and exposes the report without storing the text', async () => {
    const { customer, callback, scanner, rows } = fixture('paid')
    await customer('create')
    await customer('status')
    await customer('scan', { text: sample, consent: true })
    const [{ callbackSecret, scanId }] = scanner.submit.mock.calls[0]
    const completed = {
      status: 0, developerPayload: callbackSecret, scannedDocument: { scanId },
      results: { score: { aggregatedScore: 0 }, internet: [{ url: 'https://example.org', title: 'Nguồn', matchedWords: 4 }] },
    }
    expect((await callback('completed', { ...completed, developerPayload: '' }))[0]).toBe(403)
    expect((await callback('completed', completed))[0]).toBe(200)
    expect((await callback('completed', completed))[0]).toBe(200)
    const [, order] = await customer('status')
    expect(order.state).toBe('complete')
    expect(order.report).toEqual({ score: 0, sources: [{ url: 'https://example.org/', title: 'Nguồn', matchedWords: 4 }] })
    expect(JSON.stringify([...rows.values()])).not.toContain(sample)
  })

  it('can retry an interrupted submission without a new payment and marks a scanner error for support', async () => {
    const { customer, callback, scanner, payment } = fixture('paid')
    scanner.submit.mockRejectedValueOnce(new Error('Timeout'))
    await customer('create')
    await customer('status')
    expect((await customer('scan', { text: sample, consent: true }))[1].canRetry).toBe(true)
    await customer('scan', { text: sample, consent: true })
    expect(payment.create).toHaveBeenCalledTimes(1)
    const [first, second] = scanner.submit.mock.calls.map(([payload]) => payload.scanId)
    expect(first).toBe(second)
    const [{ callbackSecret }] = scanner.submit.mock.calls[0]
    await callback('error', { status: 1, developerPayload: callbackSecret })
    expect((await customer('status'))[1].state).toBe('failed')
  })

  it('requires credentials and an explicit live provider mode before opening checkout', () => {
    expect(loadSimilarityConfig({ SIMILARITY_ENABLED: 'true', SIMILARITY_PRICE_VND: '29000' })).toBeNull()
  })
})
